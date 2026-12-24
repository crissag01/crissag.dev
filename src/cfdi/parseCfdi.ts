export interface Cfdi {
  archivo: string
  version: string
  tipo: string
  uuid: string
  serie: string
  folio: string
  fecha: string
  rfcEmisor: string
  emisor: string
  rfcReceptor: string
  receptor: string
  usoCfdi: string
  metodoPago: string
  formaPago: string
  moneda: string
  tipoCambio: string
  subtotal: number
  descuento: number
  iva: number
  ieps: number
  retIsr: number
  retIva: number
  otrosImpuestos: number
  total: number
  avisos: string[]
}

export const TIPOS: Record<string, string> = {
  I: 'Ingreso',
  E: 'Egreso',
  P: 'Pago',
  N: 'Nómina',
  T: 'Traslado',
}

const IVA = '002'
const ISR = '001'
const IEPS = '003'

const round = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100

/** Matches by local name: the namespace changes between CFDI 3.3 and 4.0. */
const child = (parent: Element | undefined, name: string) =>
  parent && [...parent.children].find((node) => node.localName === name)

const descendants = (parent: Element, name: string) =>
  [...parent.getElementsByTagName('*')].filter((node) => node.localName === name)

const text = (node: Element | undefined, name: string) => node?.getAttribute(name)?.trim() ?? ''

export function parseCfdi(xml: string, archivo: string): Cfdi {
  const doc = new DOMParser().parseFromString(xml.replace(/^\uFEFF/, ''), 'application/xml')
  if (doc.getElementsByTagName('parsererror').length > 0) throw new Error('El archivo no es un XML válido')

  const root = doc.documentElement
  if (root.localName !== 'Comprobante') throw new Error('No es un CFDI (falta el nodo Comprobante)')
  const version = text(root, 'Version')
  if (version !== '4.0' && version !== '3.3') throw new Error('Solo se admiten CFDI 3.3 y 4.0')

  const avisos: string[] = []
  const amount = (node: Element | undefined, name: string) => {
    const raw = text(node, name)
    if (!raw) return 0
    const value = Number(raw)
    if (Number.isFinite(value)) return value
    avisos.push(`Importe ilegible en ${name}`)
    return 0
  }

  // Only the totals of the whole invoice: each line item has its own Impuestos node.
  const impuestos = child(root, 'Impuestos')
  const sumTaxes = (group: string, item: string, matches: (code: string) => boolean) =>
    [...(child(impuestos, group)?.children ?? [])]
      .filter((node) => node.localName === item && matches(text(node, 'Impuesto')))
      .reduce((sum, node) => sum + amount(node, 'Importe'), 0)

  const known = (code: string) => [IVA, IEPS].includes(code)
  const iva = sumTaxes('Traslados', 'Traslado', (code) => code === IVA)
  const ieps = sumTaxes('Traslados', 'Traslado', (code) => code === IEPS)
  const retIsr = sumTaxes('Retenciones', 'Retencion', (code) => code === ISR)
  const retIva = sumTaxes('Retenciones', 'Retencion', (code) => code === IVA)
  let otrosImpuestos =
    sumTaxes('Traslados', 'Traslado', (code) => !known(code)) -
    sumTaxes('Retenciones', 'Retencion', (code) => code !== ISR && code !== IVA)
  for (const local of descendants(root, 'ImpuestosLocales')) {
    otrosImpuestos += amount(local, 'TotaldeTraslados') - amount(local, 'TotaldeRetenciones')
  }

  const emisor = child(root, 'Emisor')
  const receptor = child(root, 'Receptor')
  const subtotal = amount(root, 'SubTotal')
  const descuento = amount(root, 'Descuento')
  const total = amount(root, 'Total')
  const uuid = text(descendants(root, 'TimbreFiscalDigital')[0], 'UUID').toUpperCase()

  if (!uuid) avisos.push('Sin timbre fiscal')
  const expected = subtotal - descuento + iva + ieps - retIsr - retIva + otrosImpuestos
  if (Math.abs(expected - total) > 1) {
    avisos.push(`El total no cuadra: la suma da ${round(expected).toFixed(2)}`)
  }

  return {
    archivo,
    version,
    tipo: text(root, 'TipoDeComprobante'),
    uuid,
    serie: text(root, 'Serie'),
    folio: text(root, 'Folio'),
    fecha: text(root, 'Fecha'),
    rfcEmisor: text(emisor, 'Rfc'),
    emisor: text(emisor, 'Nombre'),
    rfcReceptor: text(receptor, 'Rfc'),
    receptor: text(receptor, 'Nombre'),
    usoCfdi: text(receptor, 'UsoCFDI'),
    metodoPago: text(root, 'MetodoPago'),
    formaPago: text(root, 'FormaPago'),
    moneda: text(root, 'Moneda'),
    tipoCambio: text(root, 'TipoCambio'),
    subtotal,
    descuento,
    iva: round(iva),
    ieps: round(ieps),
    retIsr: round(retIsr),
    retIva: round(retIva),
    otrosImpuestos: round(otrosImpuestos),
    total,
    avisos,
  }
}

const COLUMNS: [string, (row: Cfdi) => string | number][] = [
  ['Fecha', (r) => r.fecha],
  ['Tipo', (r) => TIPOS[r.tipo] ?? r.tipo],
  ['Serie', (r) => r.serie],
  ['Folio', (r) => r.folio],
  ['UUID', (r) => r.uuid],
  ['RFC emisor', (r) => r.rfcEmisor],
  ['Emisor', (r) => r.emisor],
  ['RFC receptor', (r) => r.rfcReceptor],
  ['Receptor', (r) => r.receptor],
  ['Uso CFDI', (r) => r.usoCfdi],
  ['Método de pago', (r) => r.metodoPago],
  ['Forma de pago', (r) => r.formaPago],
  ['Moneda', (r) => r.moneda],
  ['Tipo de cambio', (r) => r.tipoCambio],
  ['Subtotal', (r) => r.subtotal],
  ['Descuento', (r) => r.descuento],
  ['IVA', (r) => r.iva],
  ['IEPS', (r) => r.ieps],
  ['ISR retenido', (r) => r.retIsr],
  ['IVA retenido', (r) => r.retIva],
  ['Otros impuestos', (r) => r.otrosImpuestos],
  ['Total', (r) => r.total],
  ['Avisos', (r) => r.avisos.join('; ')],
  ['Archivo', (r) => r.archivo],
]

function cell(value: string | number): string {
  if (typeof value === 'number') return String(value)
  // A name starting with one of these would run as a formula in Excel.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return `"${safe.replace(/"/g, '""')}"`
}

/** Starts with a BOM so Excel reads the accents correctly. */
export function toCsv(rows: Cfdi[]): string {
  const lines = [COLUMNS.map(([name]) => cell(name)), ...rows.map((row) => COLUMNS.map(([, get]) => cell(get(row))))]
  return '\uFEFF' + lines.map((line) => line.join(',')).join('\r\n') + '\r\n'
}
