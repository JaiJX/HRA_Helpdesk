export type Inline =
    | {type: "text"; value: string}
    | {type: "code"; value: string}
    | {type: "strong"; children: Inline[]}
    | {type: "em"; children: Inline[]}
    | {type: "link"; href: string; children: Inline[]}
    | {type: "image"; src: string; alt: string};

export type Block =
    | {type: "heading"; depth: 1 | 2 | 3 | 4 | 5 | 6; children: Inline[]}
    | {type: "paragraph"; children: Inline[]}
    | {type: "code"; lang: string | null; value: string}
    | {type: "hr"}
    | {type: "list"; ordered: boolean; items: Inline[][]}
    | {type: "blockquote"; children: Block[]};

const INLINE_PATTERNS: {re: RegExp; build: (m: RegExpExecArray) => Inline}[] = [
    {re: /`([^`]+)`/, build: (m) => ({type: "code", value: m[1]})},
    {re: /!\[([^\]]*)\]\(([^)\s]+)\)/, build: (m) => ({type: "image", alt: m[1], src: m[2]})},
    {re: /\[([^\]]+)\]\(([^)\s]+)\)/, build: (m) => ({type: "link", href: m[2], children: parseInline(m[1])})},
    {re: /\*\*(?!\s)(.+?)(?<!\s)\*\*|__(?!\s)(.+?)(?<!\s)__/, build: (m) => ({type: "strong", children: parseInline(m[1] ?? m[2])})},
    {re: /\*(?!\s)(.+?)(?<!\s)\*|\b_(?!\s)(.+?)(?<!\s)_\b/, build: (m) => ({type: "em", children: parseInline(m[1] ?? m[2])})},
];

export function parseInline(text: string): Inline[] {
    const out: Inline[] = [];
    let rest = text;

    while (rest) {
        // find the earliest inline token in the remaining text
        let best: {m: RegExpExecArray; build: (m: RegExpExecArray) => Inline} | null = null;
        for (const {re, build} of INLINE_PATTERNS) {
            const m = re.exec(rest);
            if (m && (!best || m.index < best.m.index)) best = {m, build};
        }

        if (!best) {
            out.push({type: "text", value: rest});
            break;
        }

        if (best.m.index > 0) out.push({type: "text", value: rest.slice(0, best.m.index)});
        out.push(best.build(best.m));
        rest = rest.slice(best.m.index + best.m[0].length);
    }

    return out;
}

// flattens inline nodes to plain text (images contribute their alt text)
export function inlineText(nodes: Inline[]): string {
    return nodes
        .map((n) => ("value" in n ? n.value : "children" in n ? inlineText(n.children) : n.alt))
        .join("");
}

export function mdToJson(md: string): Block[] {
    const lines = md.replace(/\r\n/g, '\n').split("\n");
    const blocks: Block[] = [];
    let i = 0;

    while (i < lines.length) {
        const line = lines[i];

        if (!line.trim()) {
            i++;
            continue;
        }

        const fence = line.match(/^```(\w*)\s*$/);
        if (fence) {
            const buf: string[] = [];
            i++;
            while (i < lines.length && !lines[i].startsWith("```")) buf.push(lines[i++]);
            i++;
            blocks.push({type: "code", lang: fence[1] || null, value: buf.join("\n")});
            continue;
        }

        const h = line.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/);
        if (h) {
            blocks.push({type: "heading", depth: h[1].length as 1 | 2 | 3 | 4 | 5 | 6, children: parseInline(h[2])});
            i++;
            continue;
        }

        if (/^(\*{3,}|-{3,}|_{3,})\s*$/.test(line)) {
            blocks.push({type: "hr"});
            i++;
            continue;
        }

        const li = line.match(/^\s*([-*+]|\d+\.)\s+(.*)$/);
        if (li) {
            const ordered = /^\d/.test(li[1]);
            const items: Inline[][] = [];
            while (i < lines.length) {
                const m = lines[i].match(/^\s*([-*+]|\d+\.)\s+(.*)$/);
                if (!m || /^\d/.test(m[1]) !== ordered) break;
                items.push(parseInline(m[2]));
                i++;
            }
            blocks.push({type: "list", ordered, items});
            continue;
        }

        if (line.startsWith(">")) {
            const buf: string[] = [];
            while (i < lines.length && lines[i].startsWith(">")) {
                buf.push(lines[i++].replace(/^>\s?/, ""));
            }
            blocks.push({type: "blockquote", children: mdToJson(buf.join("\n"))});
            continue;
        }

        // always consume the first line so an unmatched block start can't loop forever
        const buf: string[] = [lines[i++]];
        while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|```|>|[-*+]\s|\d+\.\s|(\*{3,}|-{3,}|_{3,})\s*$)/.test(lines[i])) {
            buf.push(lines[i++]);
        }
        blocks.push({type: "paragraph", children: parseInline(buf.join(" "))});
    }

    return blocks;
}
