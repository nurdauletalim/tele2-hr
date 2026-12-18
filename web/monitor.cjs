// Preloaded on the server only; each integration stays off unless its destination is configured.
const env = process.env

if (env.OTEL_EXPORTER_OTLP_ENDPOINT) {
    env.OTEL_METRICS_EXPORTER ||= 'none'
    env.OTEL_LOGS_EXPORTER ||= 'none'
    env.OTEL_NODE_DISABLED_INSTRUMENTATIONS ||= 'fs,net,dns,pg,http,undici'
    require('@opentelemetry/auto-instrumentations-node/register')
}

if (env.SENTRY_DSN) {
    require('@sentry/node').init({
        dsn: env.SENTRY_DSN,
        sendDefaultPii: false,
        skipOpenTelemetrySetup: true,
        beforeSend(event) {
            delete event.request
            delete event.user
            delete event.breadcrumbs
            delete event.extra
            return event
        },
    })
}
