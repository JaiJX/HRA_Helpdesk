// Cloudflare Worker entry. `vite build` bundles this with the site; `wrangler deploy` uploads both.
// Only /api/* reaches it (run_worker_first in wrangler.jsonc); everything else is a static asset.
import * as Sentry from "@sentry/cloudflare";
import { httpServerHandler } from "cloudflare:node";
import { createApp } from "./index.ts";

const PORT = 3000; // internal only: httpServerHandler routes Worker requests to this listener

createApp(Sentry.captureException).listen(PORT);

type Env = { SENTRY_DSN?: string; SENTRY_ENVIRONMENT?: string; SENTRY_RELEASE?: string };

export default Sentry.withSentry(
    (env: Env) => ({
        dsn: env.SENTRY_DSN,
        environment: env.SENTRY_ENVIRONMENT ?? "production",
        release: env.SENTRY_RELEASE,
        tracesSampleRate: 0.1,
    }),
    httpServerHandler({ port: PORT }),
);
