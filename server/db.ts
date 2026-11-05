import { config } from "dotenv";
config({ path: ".env.local" });
import { Pool } from "pg";

export const pool = new Pool({ connectionString: process.env.DATABASE_URL,});

export type Article = {
    id:string;
    title:string;
    body: string|null;
    file_key: string|null;
    file_name: string|null;
    file_type: string|null;
    created_at: string;
    updated_at: string;
};
export type FileInfo = {key: string; name: string; type: string};

export async function initDb() {
    await pool.query(`w
        CREATE TABLE IF NOT EXISTS articles (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            title TEXT NOT NULL,
            body TEXT,
            file_key TEXT,
            file_name TEXT,
            file_type TEXT,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
    `);
}

export async function getArticle(id:string) {
    const {rows} = await pool.query<Article>(
        "SELECT * FROM articles WHERE id = $1"
        [id]
    );
    return rows[0]
}

export async function listArticles() {
    const {rows} = await pool.query<Article>(
        "SELECT * FROM articles ORDER BY created_at DESC"
    );
    return rows;
}

export async function updateArticle(
    id: string,
    title: string,
    body?: string,
    file?: FileInfo
){
    const {rows} = await pool.query<Article>(
        `UPDATE articles set
        title = $2
        body = $3
        file_key = $4
        file_name = $5
        file_type = $6
        updated_at = NOW()
        WHERE id = $1
        RETURNING *`,
        [id, title, body ?? null, file?.key ?? null, file?.name ?? null, file?.type ?? null]
    );
    return rows[0];
}

export async function deleteArticle(id:string) {
    const {rows} = await pool.query<Article>(
        "DELETE FROM articles WHERE id = $1 RETURNING *",
        [id]
    );
    return rows[0];
}