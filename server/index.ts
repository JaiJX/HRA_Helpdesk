import * as Sentry from "@sentry/node";
import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import { fileURLToPath } from "node:url";
import * as chat from "./chat.ts";
import * as db from "./db.ts";

const PORT = Number(process.env.PORT ?? 3000);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const slugify = (s: string) =>
    s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

// Looks an article up by slug, or by id when the key is a UUID (pg rejects non-UUIDs for the id column).
async function findArticle(key: string) {
    return (await db.getArticleBySlug(key)) ?? (UUID.test(key) ? await db.getArticle(key) : undefined);
}

// Validates a request body; returns an error message or the input with a slug filled in from the title.
function readInput(body: unknown): string | db.ArticleInput {
    const b = (body ?? {}) as Record<string, unknown>;
    const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);
    const title = str(b.title);
    if (!title) return "title is required";
    const slug = slugify(str(b.slug) ?? title) || "article";
    return { title, slug, summary: str(b.summary), category: str(b.category), body: typeof b.body === "string" ? b.body : undefined };
}

const isUniqueViolation = (e: unknown) => (e as { code?: string }).code === "23505";

// Saves with the requested slug, adding -2, -3, … when another article already has it.
async function withFreeSlug<T>(input: db.ArticleInput, save: (a: db.ArticleInput) => Promise<T>): Promise<T> {
    for (let i = 1; ; i++) {
        try {
            return await save(i === 1 ? input : { ...input, slug: `${input.slug}-${i}` });
        } catch (e) {
            if (!isUniqueViolation(e) || i >= 50) throw e;
        }
    }
}

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

// The API lives under /api because /articles is also a page route in the React app.
const api = express.Router();

api.get("/articles", async (req, res) => {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const rows = q ? await db.searchArticles(q) : await db.listArticles();
    res.json(rows.map(db.toArticle));
});

api.get("/articles/:key", async (req, res) => {
    const row = await findArticle(req.params.key);
    if (!row) return void res.status(404).json({ error: "Article not found" });
    res.json(db.toArticle(row));
});

api.post("/articles", async (req, res) => {
    const input = readInput(req.body);
    if (typeof input === "string") return void res.status(400).json({ error: input });
    const row = await withFreeSlug(input, db.createArticle);
    res.status(201).json(db.toArticle(row));
});

api.put("/articles/:id", async (req, res) => {
    if (!UUID.test(req.params.id)) return void res.status(404).json({ error: "Article not found" });
    const input = readInput(req.body);
    if (typeof input === "string") return void res.status(400).json({ error: input });
    const row = await withFreeSlug(input, (a) => db.updateArticle(req.params.id, a));
    if (!row) return void res.status(404).json({ error: "Article not found" });
    res.json(db.toArticle(row));
});

api.delete("/articles/:id", async (req, res) => {
    const row = UUID.test(req.params.id) ? await db.deleteArticle(req.params.id) : undefined;
    if (!row) return void res.status(404).json({ error: "Article not found" });
    res.status(204).end();
});

api.post("/chat", async (req, res) => {
    const messages = chat.readMessages(req.body);
    if (typeof messages === "string") return void res.status(400).json({ error: messages });
    res.json({ reply: await chat.reply(messages) });
});

// TEMPORARY: proves errors reach Sentry. Remove once verified.
api.get("/sentry-test-error", () => {
    throw new Error(`Sentry test error (server) ${Date.now()}`);
});

api.use((_req, res) => void res.status(404).json({ error: "Not found" }));
app.use("/api", api);

// Serves the built site (npm run build) too, so one port, and one ngrok tunnel, covers the whole app.
const DIST = fileURLToPath(new URL("../dist", import.meta.url));
// Vite puts a content hash in these file names, so they can be cached for good.
app.use("/assets", express.static(`${DIST}/assets`, { immutable: true, maxAge: "1y" }));
app.use(express.static(DIST));
// React Router owns every other path; unknown paths get the app shell.
app.get("/{*path}", (_req, res, next) => res.sendFile(`${DIST}/index.html`, (err) => err && next()));

// Reports 5xx errors to Sentry, then hands them on to onError. Must come after the routes.
Sentry.setupExpressErrorHandler(app);

// Express recognises an error handler by its four parameters, so _next must stay.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const onError: ErrorRequestHandler = (err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: "Server error" });
};
app.use(onError);

await db.initDb();
app.listen(PORT, () => console.log(`Site and API on http://localhost:${PORT} (API under /api)`));
