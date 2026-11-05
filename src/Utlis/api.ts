const API = "https://localhost:3000";

export type Article = {title:string, body?:string};

export async function createArticles(a:Article): Promise<string> {
    const r = await fetch (`${API}/articles`, {
        method: "POST",
        headers: {"Content-Type": "application/json",},
        body: JSON.stringify(a),
    });
    if (!r.ok) throw new Error(`POST failed: ${r.status}`);
    return (await r.json()).id;
}

export async function getArticles(id:string): Promise<Article[]> {
    const r = await fetch(`${API}/articles/${id}`,);
    if (!r.ok) throw new Error(`GET failed: ${r.status}`);
    return r.json();
}

export async function updateArticle(id:string, a: Article) {
    const r = await fetch(`${API}/articles/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(a),
    });
    if (!r.ok) throw new Error(`PUT failed: ${r.status}`);
}