// Plain Node server for the API alone (npm run server). `npm run dev` already runs the API inside
// Vite through the Cloudflare plugin, so this is only needed when you want the API on its own port.
import * as Sentry from "@sentry/node";
import { createApp } from "./index.ts";

const PORT = Number(process.env.PORT ?? 3000);

createApp((err) => Sentry.captureException(err))
    .listen(PORT, () => console.log(`API on http://localhost:${PORT}/api`));
