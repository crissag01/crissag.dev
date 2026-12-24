import posthog from 'posthog-js'

// Public project key: it can only write events.
const POSTHOG_KEY = 'phc_ABzJwwzQMgBfwGvBScJSkEmkbTKyVq9gTeogggKLpvEN'
const PRODUCTION_HOSTS = ['crissag.dev', 'www.crissag.dev']

let enabled = false

export function initAnalytics() {
  if (!PRODUCTION_HOSTS.includes(window.location.hostname)) return
  posthog.init(POSTHOG_KEY, {
    api_host: 'https://us.i.posthog.com',
    // Nothing is stored on the visitor's device: no cookies, no localStorage.
    persistence: 'memory',
    person_profiles: 'identified_only',
    autocapture: false,
    disable_session_recording: true,
    disable_surveys: true,
    disable_external_dependency_loading: true,
  })
  enabled = true
}

type EventName =
  | 'cta_clicked'
  | 'whatsapp_clicked'
  | 'project_opened'
  | 'contact_submitted'
  | 'contact_failed'
  | 'tool_opened'
  | 'cfdi_processed'
  | 'cfdi_exported'

/** Never pass anything a visitor typed: names, emails or messages. */
export function track(event: EventName, properties?: Record<string, string | number>) {
  if (enabled) posthog.capture(event, properties)
}
