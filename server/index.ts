import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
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

app.get("/articles", async (req, res) => {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const rows = q ? await db.searchArticles(q) : await db.listArticles();
    res.json(rows.map(db.toArticle));
});

app.get("/articles/:key", async (req, res) => {
    const row = await findArticle(req.params.key);
    if (!row) return void res.status(404).json({ error: "Article not found" });
    res.json(db.toArticle(row));
});

app.post("/articles", async (req, res) => {
    const input = readInput(req.body);
    if (typeof input === "string") return void res.status(400).json({ error: input });
    const row = await withFreeSlug(input, db.createArticle);
    res.status(201).json(db.toArticle(row));
});

app.put("/articles/:id", async (req, res) => {
    if (!UUID.test(req.params.id)) return void res.status(404).json({ error: "Article not found" });
    const input = readInput(req.body);
    if (typeof input === "string") return void res.status(400).json({ error: input });
    const row = await withFreeSlug(input, (a) => db.updateArticle(req.params.id, a));
    if (!row) return void res.status(404).json({ error: "Article not found" });
    res.json(db.toArticle(row));
});

app.delete("/articles/:id", async (req, res) => {
    const row = UUID.test(req.params.id) ? await db.deleteArticle(req.params.id) : undefined;
    if (!row) return void res.status(404).json({ error: "Article not found" });
    res.status(204).end();
});

// Express recognises an error handler by its four parameters, so _next must stay.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const onError: ErrorRequestHandler = (err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: "Server error" });
};
app.use(onError);

await db.initDb();
app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
