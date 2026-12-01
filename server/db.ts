import { config } from "dotenv";
config({ path: ".env" });
import { Pool } from "pg";

// Neon Postgres. The API server is long-running, so it talks to Neon's pooled
// (PgBouncer) endpoint; the direct URL is the fallback.
const rawUrl = process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL;
if (!rawUrl) throw new Error("DATABASE_URL (or DATABASE_URL_POOLED) is not set — add your Neon connection string to .env");
// Neon's strings use sslmode=require, which pg treats as verify-full but warns about; say verify-full explicitly
const connectionString = rawUrl.replace("sslmode=require", "sslmode=verify-full");

export const pool = new Pool({
    connectionString,
    ssl: true, // Neon requires TLS and serves a valid certificate, so keep verification on
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000, // allows for Neon waking a suspended compute
});

// Neon closes idle connections when the compute scales to zero; log it instead of crashing the process
pool.on("error", (err) => console.error("Postgres pool error:", err.message));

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
    await pool.query(
        "CREATE TABLE IF NOT EXISTS articles (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), slug TEXT UNIQUE, title TEXT NOT NULL, summary TEXT, category TEXT NOT NULL DEFAULT 'General', body TEXT, file_key TEXT, file_name TEXT, file_type TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())"
    );
    // upgrades a table created by the older version of this file
    await pool.query(
        "ALTER TABLE articles ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE, ADD COLUMN IF NOT EXISTS summary TEXT, ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'General'"
    );
}

export async function getArticle(id: string) {
    const { rows } = await pool.query<Article>(
        "SELECT * FROM articles WHERE id = $1",
        [id]
    );
    return rows[0];
}

export async function getArticleBySlug(slug: string) {
    const { rows } = await pool.query<Article>(
        "SELECT * FROM articles WHERE slug = $1",
        [slug]
    );
    return rows[0];
}

export async function listArticles() {
    const { rows } = await pool.query<Article>(
        "SELECT * FROM articles ORDER BY updated_at DESC"
    );
    return rows;
}

export async function searchArticles(q: string) {
    const { rows } = await pool.query<Article>(
        "SELECT * FROM articles WHERE title ILIKE $1 OR summary ILIKE $1 OR category ILIKE $1 OR body ILIKE $1 ORDER BY updated_at DESC LIMIT 50",
        [`%${q}%`]
    );
    return rows;
}

export async function createArticle(a: ArticleInput) {
    const { rows } = await pool.query<Article>(
        "INSERT INTO articles (title, slug, summary, category, body, file_key, file_name, file_type) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *",
        [a.title, a.slug, a.summary ?? null, a.category ?? "General", a.body ?? "", a.file?.key ?? null, a.file?.name ?? null, a.file?.type ?? null]
    );
    return rows[0];
}

export async function updateArticle(id: string, a: ArticleInput) {
    const { rows } = await pool.query<Article>(
        "UPDATE articles SET title = $2, slug = $3, summary = $4, category = $5, body = $6, file_key = COALESCE($7, file_key), file_name = COALESCE($8, file_name), file_type = COALESCE($9, file_type), updated_at = now() WHERE id = $1 RETURNING *",
        [id, a.title, a.slug, a.summary ?? null, a.category ?? "General", a.body ?? "", a.file?.key ?? null, a.file?.name ?? null, a.file?.type ?? null]
    );
    return rows[0];
}

export async function deleteArticle(id: string) {
    const { rows } = await pool.query<Article>(
        "DELETE FROM articles WHERE id = $1 RETURNING *",
        [id]
    );
    return rows[0];
}