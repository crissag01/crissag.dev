import { Fragment, useRef, useState, type DragEvent } from 'react'
import { track } from '../analytics'
import { parseCfdi, TIPOS, toCsv, type Cfdi } from './parseCfdi'
import './CfdiApp.css'

const WHATSAPP_URL =
  'https://wa.me/528132653893?text=' +
  encodeURIComponent('Hola Cristofer, usé tu lector de CFDI y quiero automatizar mis facturas.')

interface Failure {
  archivo: string
  motivo: string
}

const EXAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<cfdi:Comprobante xmlns:cfdi="http://www.sat.gob.mx/cfd/4" xmlns:tfd="http://www.sat.gob.mx/TimbreFiscalDigital" Version="4.0" Serie="DEMO" Folio="101" Fecha="2026-12-01T10:30:00" TipoDeComprobante="I" SubTotal="10000.00" Total="11600.00" Moneda="MXN" MetodoPago="PUE" FormaPago="03">
  <cfdi:Emisor Rfc="AAA010101AAA" Nombre="PROVEEDOR DE EJEMPLO" RegimenFiscal="601"/>
  <cfdi:Receptor Rfc="XAXX010101000" Nombre="CLIENTE DE EJEMPLO" UsoCFDI="G03"/>
  <cfdi:Impuestos TotalImpuestosTrasladados="1600.00"><cfdi:Traslados><cfdi:Traslado Base="10000.00" Impuesto="002" TipoFactor="Tasa" TasaOCuota="0.160000" Importe="1600.00"/></cfdi:Traslados></cfdi:Impuestos>
  <cfdi:Complemento><tfd:TimbreFiscalDigital Version="1.1" UUID="00000000-0000-4000-8000-000000000101"/></cfdi:Complemento>
</cfdi:Comprobante>`

const money = (value: number) =>
  value.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** Totals are only added up within the same document type and currency. */
function summarize(rows: Cfdi[]) {
  const groups = new Map<string, { label: string; count: number; total: number }>()
  for (const row of rows) {
    const key = `${row.tipo}|${row.moneda}`
    const group = groups.get(key) ?? { label: `${TIPOS[row.tipo] ?? row.tipo} · ${row.moneda}`, count: 0, total: 0 }
    group.count += 1
    group.total += row.total
    groups.set(key, group)
  }
  return [...groups.entries()]
}

export function CfdiApp() {
  const [rows, setRows] = useState<Cfdi[]>([])
  const [failures, setFailures] = useState<Failure[]>([])
  const [duplicates, setDuplicates] = useState(0)
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const addFiles = async (files: File[]) => {
    if (files.length === 0) return
    const parsed: Cfdi[] = []
    const failed: Failure[] = []
    for (const file of files) {
      try {
        parsed.push(parseCfdi(await file.text(), file.name))
      } catch (error) {
        failed.push({ archivo: file.name, motivo: error instanceof Error ? error.message : 'No se pudo leer' })
      }
    }

    const seen = new Set(rows.map((row) => row.uuid).filter(Boolean))
    const fresh = parsed.filter((row) => {
      if (!row.uuid) return true
      if (seen.has(row.uuid)) return false
      seen.add(row.uuid)
      return true
    })
    setRows([...rows, ...fresh])
    setDuplicates(duplicates + parsed.length - fresh.length)
    setFailures([...failures, ...failed])
    track('cfdi_processed', { files: files.length, failed: failed.length })
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    void addFiles([...event.dataTransfer.files])
  }

  const download = () => {
    const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'facturas-cfdi.csv'
    link.click()
    URL.revokeObjectURL(url)
    track('cfdi_exported', { rows: rows.length })
  }

  const clear = () => {
    setRows([])
    setFailures([])
    setDuplicates(0)
  }

  return (
    <div className="cfdi">
      <header className="cfdi-header">
        <a href="/" className="cfdi-home">← Cristofer Aguilar</a>
        <h1>Pasa tus facturas CFDI a Excel</h1>
        <p>
          Suelta los XML y obtén una tabla con emisor, IVA, retenciones y total de cada factura. Es gratis, sin
          registro, y tus archivos no salen de tu navegador.
        </p>
      </header>

      <main>
        <div
          className={`cfdi-drop ${dragging ? 'is-dragging' : ''}`}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <p>Arrastra aquí tus archivos XML</p>
          <div className="cfdi-actions">
            <button type="button" className="cfdi-primary" onClick={() => inputRef.current?.click()}>
              Elegir archivos
            </button>
            <button
              type="button"
              className="cfdi-secondary"
              onClick={() => void addFiles([new File([EXAMPLE], 'factura-de-ejemplo.xml')])}
            >
              Probar con un ejemplo
            </button>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept=".xml,text/xml,application/xml"
            multiple
            hidden
            aria-label="Archivos XML"
            onChange={(event) => {
              void addFiles([...(event.target.files ?? [])])
              event.target.value = ''
            }}
          />
          <small>CFDI 3.3 y 4.0. Puedes soltar muchos a la vez.</small>
        </div>

        <div role="status">
          {duplicates > 0 && (
            <p className="cfdi-note">
              {duplicates === 1 ? 'Se omitió 1 factura repetida' : `Se omitieron ${duplicates} facturas repetidas`} (mismo
              UUID).
            </p>
          )}
          {failures.length > 0 && (
            <div className="cfdi-note cfdi-failures">
              <p>No se pudieron leer:</p>
              <ul>
                {failures.map((failure, index) => (
                  <li key={index}>
                    <strong>{failure.archivo}</strong>: {failure.motivo}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {rows.length > 0 && (
          <section aria-label="Resultados">
            <div className="cfdi-toolbar">
              <ul className="cfdi-summary">
                {summarize(rows).map(([key, group]) => (
                  <li key={key}>
                    <span>
                      {group.label} ({group.count})
                    </span>
                    <strong>{money(group.total)}</strong>
                  </li>
                ))}
              </ul>
              <div className="cfdi-actions">
                <button type="button" className="cfdi-primary" onClick={download}>Descargar para Excel (CSV)</button>
                <button type="button" className="cfdi-secondary" onClick={clear}>Vaciar</button>
              </div>
            </div>

            <div className="cfdi-table" tabIndex={0} role="region" aria-label="Tabla de facturas">
              <table>
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Tipo</th>
                    <th>Folio</th>
                    <th>Emisor</th>
                    <th>Receptor</th>
                    <th className="num">Subtotal</th>
                    <th className="num">IVA</th>
                    <th className="num">Retenciones</th>
                    <th className="num">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => (
                    <Fragment key={index}>
                      <tr>
                        <td>{row.fecha.slice(0, 10)}</td>
                        <td>{TIPOS[row.tipo] ?? row.tipo}</td>
                        <td>{[row.serie, row.folio].filter(Boolean).join('-') || '—'}</td>
                        <td>{row.emisor}<small>{row.rfcEmisor}</small></td>
                        <td>{row.receptor}<small>{row.rfcReceptor}</small></td>
                        <td className="num">{money(row.subtotal)}</td>
                        <td className="num">{money(row.iva)}</td>
                        <td className="num">{money(row.retIsr + row.retIva)}</td>
                        <td className="num">{money(row.total)} <small>{row.moneda}</small></td>
                      </tr>
                      {row.avisos.length > 0 && (
                        <tr className="cfdi-warning">
                          <td colSpan={9}>Revisar: {row.avisos.join('. ')}</td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section className="cfdi-cta">
          <h2>¿Lo haces cada semana?</h2>
          <p>
            Puedo conectarlo a tu correo, WhatsApp o Google Drive para que cada factura llegue sola a tu hoja de cálculo
            y te avise cuando algo no cuadre.
          </p>
          <div className="cfdi-actions">
            <a
              className="cfdi-primary"
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('whatsapp_clicked', { location: 'cfdi' })}
            >
              Escríbeme por WhatsApp
            </a>
            <a className="cfdi-secondary" href="/#contact" onClick={() => track('cta_clicked', { location: 'cfdi' })}>
              Cuéntame tu proceso
            </a>
          </div>
        </section>

        <section className="cfdi-limits">
          <h2>Qué revisa y qué no</h2>
          <ul>
            <li>Detecta facturas repetidas, sin timbre o cuyo total no cuadra con sus impuestos.</li>
            <li>No consulta al SAT: no confirma si una factura está vigente o cancelada.</li>
            <li>En los complementos de pago no desglosa los pagos; aparecen con total cero.</li>
          </ul>
          <p>
            Solo mido cuántos archivos se procesan, nunca su contenido. <a href="/privacidad.html">Aviso de privacidad</a>
          </p>
        </section>
      </main>
    </div>
  )
}
