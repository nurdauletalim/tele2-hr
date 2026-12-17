// Load only on the server, only when an internal traffic destination is configured.
if (process.env.OTEL_EXPORTER_OTLP_ENDPOINT) {
  process.env.OTEL_METRICS_EXPORTER ||= 'none'
  process.env.OTEL_LOGS_EXPORTER ||= 'none'
  process.env.OTEL_NODE_DISABLED_INSTRUMENTATIONS ||= 'fs,net,dns,pg,http,undici'
  require('@opentelemetry/auto-instrumentations-node/register')
}
if (process.env.SENTRY_DSN) {
  require('@sentry/node').init({
    dsn:process.env.SENTRY_DSN,sendDefaultPii:false,skipOpenTelemetrySetup:true,
    beforeSend(event){delete event.request;delete event.user;delete event.breadcrumbs;delete event.extra;return event}
  })
}
