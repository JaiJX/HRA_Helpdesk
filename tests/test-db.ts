import "dotenv/config"; // must load before db.ts reads DATABASE_URL
import { initDb, createArticle, getArticle, getArticleBySlug, listArticles, updateArticle, deleteArticle, toArticle } from "../server/db.ts";

async function main() {
    await initDb();
    console.log("table ready");

    const slug = `test-article-${Date.now()}`;
    const a = await createArticle({ title: "Test article", slug, category: "Testing", summary: "A test.", body: "hello" });
    console.log("created:", toArticle(a));

    console.log("fetched by id:", (await getArticle(a.id))?.id === a.id);
    console.log("fetched by slug:", (await getArticleBySlug(slug))?.id === a.id);

    const u = await updateArticle(a.id, { title: "Renamed", slug, category: "Testing", body: "hello again" });
    console.log("updated:", toArticle(u));

    console.log("count:", (await listArticles()).length);

    console.log("deleted:", (await deleteArticle(a.id))?.id === a.id);
}

main().catch(e => { console.error(e); process.exit(1); });
