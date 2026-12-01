import { neon } from "@neondatabase/serverless";

// Neon over HTTP: each query is one stateless request, which suits Cloudflare Workers
// (no connections survive between requests there) and works the same from Node scripts.
// process.env comes from Worker secrets/vars on Cloudflare, or from .env via dotenv in scripts.
// The client is created on the first query, not at import: Cloudflare loads the Worker while
// validating a deploy, and a missing env value must not stop it from starting.
let sql: ReturnType<typeof neon> | undefined;

function client() {
    if (sql) return sql;
    const url = process.env.DATABASE_URL ?? process.env.DATABASE_URL_POOLED;
    if (!url) throw new Error("DATABASE_URL is not set — add your Neon connection string to .env (local) or as a Worker secret");
    return (sql = neon(url));
}

// Runs a parameterised query and returns the rows, like pg's pool.query(...).rows.
const query = <T>(text: string, params: unknown[] = []) => client().query(text, params) as Promise<T[]>;

export type Article = {
    id: string;
    slug: string | null;
    title: string;
    summary: string | null;
    category: string;
    body: string | null;
    file_key: string | null;
    file_name: string | null;
    file_type: string | null;
    created_at: string;
    updated_at: string;
};
export type FileInfo = { key: string; name: string; type: string };

export type ArticleInput = {
    title: string;
    slug: string;
    summary?: string;
    category?: string;
    body?: string;
    file?: FileInfo;
};

// converts a DB row into the shape the React pages use
export function toArticle(r: Article) {
    return {
        id: r.id,
        slug: r.slug,
        title: r.title,
        summary: r.summary,
        category: r.category,
        body: r.body ?? "",
        fileName: r.file_name,
        updatedAt: r.updated_at,
    };
}

export async function initDb() {
    await query(
        "CREATE TABLE IF NOT EXISTS articles (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), slug TEXT UNIQUE, title TEXT NOT NULL, summary TEXT, category TEXT NOT NULL DEFAULT 'General', body TEXT, file_key TEXT, file_name TEXT, file_type TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())"
    );
    // upgrades a table created by the older version of this file
    await query(
        "ALTER TABLE articles ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE, ADD COLUMN IF NOT EXISTS summary TEXT, ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'General'"
    );
}

export async function getArticle(id: string) {
    const rows = await query<Article>(
        "SELECT * FROM articles WHERE id = $1",
        [id]
    );
    return rows[0];
}

export async function getArticleBySlug(slug: string) {
    const rows = await query<Article>(
        "SELECT * FROM articles WHERE slug = $1",
        [slug]
    );
    return rows[0];
}

export async function listArticles() {
    const rows = await query<Article>(
        "SELECT * FROM articles ORDER BY updated_at DESC"
    );
    return rows;
}

export async function searchArticles(q: string) {
    const rows = await query<Article>(
        "SELECT * FROM articles WHERE title ILIKE $1 OR summary ILIKE $1 OR category ILIKE $1 OR body ILIKE $1 ORDER BY updated_at DESC LIMIT 50",
        [`%${q}%`]
    );
    return rows;
}

export async function createArticle(a: ArticleInput) {
    const rows = await query<Article>(
        "INSERT INTO articles (title, slug, summary, category, body, file_key, file_name, file_type) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *",
        [a.title, a.slug, a.summary ?? null, a.category ?? "General", a.body ?? "", a.file?.key ?? null, a.file?.name ?? null, a.file?.type ?? null]
    );
    return rows[0];
}

export async function updateArticle(id: string, a: ArticleInput) {
    const rows = await query<Article>(
        "UPDATE articles SET title = $2, slug = $3, summary = $4, category = $5, body = $6, file_key = COALESCE($7, file_key), file_name = COALESCE($8, file_name), file_type = COALESCE($9, file_type), updated_at = now() WHERE id = $1 RETURNING *",
        [id, a.title, a.slug, a.summary ?? null, a.category ?? "General", a.body ?? "", a.file?.key ?? null, a.file?.name ?? null, a.file?.type ?? null]
    );
    return rows[0];
}

export async function deleteArticle(id: string) {
    const rows = await query<Article>(
        "DELETE FROM articles WHERE id = $1 RETURNING *",
        [id]
    );
    return rows[0];
}