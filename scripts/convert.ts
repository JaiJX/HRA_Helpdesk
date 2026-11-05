import { readFileSync, writeFileSync } from "node:fs";
import { basename, extname } from "node:path";
import { mdToJson } from "../src/Utlis/jsonconverter";

const input = process.argv[2];
if (!input) {
    console.error("usage: npm run convert -- <file.md> [out.json]");
    process.exit(1);
}

const md = readFileSync(input, "utf8");
const slug = basename(input, extname(input));
const out = process.argv[3] ?? `${slug}.json`;

writeFileSync(out, JSON.stringify({ slug, blocks: mdToJson(md) }, null, 2));
console.log(`wrote ${out}`);