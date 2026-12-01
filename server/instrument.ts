// Loaded before the app with `--import` (see the "server" script) so Sentry can instrument Express, http and pg.
import { config } from "dotenv";
config({ path: ".env" });
import * as Sentry from "@sentry/node";

const isProd = process.env.NODE_ENV === "production";

Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.SENTRY_ENVIRONMENT ?? (isProd ? "production" : "development"),
    release: process.env.SENTRY_RELEASE,
    // Every trace locally so you can see them; 10% in production.
    tracesSampleRate: isProd ? 0.1 : 1.0,
    integrations: [
        // Sends console.log/warn/error output to Sentry Logs.
        Sentry.consoleLoggingIntegration({ levels: ["log", "warn", "error"] }),
    ],
});
