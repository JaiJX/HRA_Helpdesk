<p align="center">
  <img src="docs/images/banner.png" alt="HRA Help desk banner: the headline 'I need help with my password' on a white service ticket, torn away to show a dark carbon sheet underneath." width="100%">
</p>

<p align="center">
  <strong>Type the problem. Read the fix. Open a ticket only if you're still stuck.</strong>
</p>

<p align="center">
  <a href="#get-it-running">Get it running</a> &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="#publish-an-article">Publish an article</a> &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="#the-design">The design</a> &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="#whats-not-built-yet">What's not built yet</a>
</p>

<br>

HRA Help desk is a self-service IT help site. People search in plain language and read guides written by the IT team. Admins publish those guides by uploading Markdown or filling in a form.

> [!WARNING]
> **This is a frontend-only app for now.** Articles are saved in each browser's `localStorage`, so anything an admin publishes is visible only in that admin's browser. See [what's not built yet](#whats-not-built-yet).

<table>
  <tr>
    <td width="50%"><img src="docs/images/home-light.png" alt="Home page in the light theme, with the search headline and a list of popular articles."></td>
    <td width="50%"><img src="docs/images/article-dark.png" alt="An article in the dark theme, with keyboard keys, a callout and a code block."></td>
  </tr>
  <tr>
    <td align="center"><strong>Search as you type</strong><br>Light theme, the ticket's top copy</td>
    <td align="center"><strong>Guides rendered from Markdown</strong><br>Dark theme, the carbon sheet beneath</td>
  </tr>
</table>

<sub>Screenshots use sample articles.</sub>

## What it does

| Feature | What you get |
| --- | --- |
| **Search first** | The home page is one sentence, "I need help with…", and you finish it. Results update as you type. |
| **Article library** | Every guide, grouped by category, with a filter. |
| **Markdown guides** | Articles are rendered by the project's own converter, with shortcuts styled as keyboard keys. |
| **Admin page** | Upload, publish, filter and delete articles. |
| **Sign-in** | Handled by Clerk, themed to match the site. |
| **Light and dark** | Follows the system setting until someone picks a mode in the header. |

**Built with** React 19, TypeScript, Vite, Tailwind CSS 4, React Router 7 and Clerk.

## Get it running

You need Node.js 22.6 or newer (`npm test` relies on `--experimental-strip-types`) and a [Clerk](https://clerk.com) application.

**1. Install dependencies**

```sh
npm install
```

**2. Add your Clerk key to `.env` in the project root**

```sh
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
```

**3. Start the dev server**

```sh
npm run dev
```

### Make someone an admin

In the Clerk Dashboard, open **Users**, choose the user, and add this to their public metadata:

```json
{ "role": "admin" }
```

An **Admin** link then appears in the header when they sign in, and `/admin` opens for them.

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the Vite dev server |
| `npm run build` | Type-checks and builds to `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Runs ESLint |
| `npm test` | Runs the tests in `tests/` |
| `npm run server` | Starts the article API on port 3000 (needs `DATABASE_URL` in `.env`) and restarts it on changes |
| `npm run test:db` | Creates, reads, updates and deletes a test article in the database |
| `npm run convert -- <file.md> [out.json]` | Converts a Markdown file to the project's JSON block format |

## Publish an article

On the admin page, upload a `.md`, `.markdown` or `.txt` file of up to 1 MB, or fill in the form by hand. An upload fills in the form for you to review:

| Field | Where it comes from |
| --- | --- |
| **Title** | A leading `# Heading`, otherwise the file name |
| **Summary** | The first paragraph, shortened to 160 characters |
| **Body** | The rest of the file |
| **Category** | Always typed by hand |

**Supported Markdown**

- **Blocks:** headings, paragraphs, ordered and unordered lists, blockquotes, code blocks and horizontal rules
- **Inline:** bold, italic, inline code, links and images

> [!NOTE]
> Links and images are limited to `http`, `https`, `mailto` and relative URLs, which blocks `javascript:` and `data:` URLs in uploaded files.

## The design

The look comes from a carbonless service ticket. Each theme is a layer of the form.

| Token | Light: the top copy | Dark: the carbon sheet |
| --- | --- | --- |
| `paper` | `#f4f5f1` | `#141831` |
| `sheet` | `#ffffff` | `#1e2345` |
| `ink` | `#1a1c26` | `#eeeee6` |
| `muted` | `#585e6e` | `#a9afca` |
| `rule` | `#cdd0d6` | `#3b4168` |
| `pen` | `#1d2f9c` | `#aab8ff` |
| `canary` | `#f7e8a4` | `#5a480c` |
| `pink` | `#f5d3da` | `#4b2235` |

The type is Atkinson Hyperlegible, chosen for legibility.

> [!TIP]
> Use tokens such as `bg-paper`, `text-ink` and `text-pen` rather than fixed colors, and components work in both themes without `dark:` variants. Tokens live in `src/index.css`. Clerk can't read them, so its colors are repeated in `src/auth/ClerkWithRouter.tsx`; when you change a theme color, update both files.

## Project layout

```text
content/            Markdown article source
docs/images/        README banner and screenshots
scripts/convert.ts  Markdown to JSON command
server/             Article API (Express + Postgres)
src/
  Pages/            Home, articles, article, admin and login pages
  components/       Layout, article row and Markdown renderer
  auth/             Clerk provider, admin check and route guard
  data/             Article store, search and date formatting
  theme/            Light and dark theme state
  Utlis/            Markdown converter and draft API client
tests/              Markdown converter tests
```

## What's not built yet

- [ ] **Shared article storage.** Articles live in one browser's `localStorage` and are lost if its site data is cleared.
- [ ] **Backend.** The Express + Postgres API runs and the Articles page reads from it, but the Admin page still publishes to `localStorage` and S3 uploads aren't wired in.
- [ ] **Server-side admin checks.** The admin check only controls what the UI shows, so the backend must enforce it too.
- [ ] **Ticketing.** The "Open a ticket" button is a placeholder.
- [ ] **Footer links.** These are placeholders too.

<details>
<summary><strong>Backend status, file by file</strong></summary>

<br>

| File | State |
| --- | --- |
| `server/index.ts` | Express server: serves `dist/` and the API under `/api`: `GET /api/articles?q=`, `GET /api/articles/:slugOrId`, `POST /api/articles`, `PUT /api/articles/:id`, `DELETE /api/articles/:id`, `POST /api/chat`. Responses use `toArticle` from `db.ts`. No auth yet |
| `server/db.ts` | Postgres queries; creates and upgrades the `articles` table on startup |
| `server/s3.ts` | Storage helpers, not used by the API yet; the endpoint is hard-coded to LocalStack |
| `src/Utlis/api.ts` | API client (`VITE_API_URL`, default `http://localhost:3000/api` in dev, `/api` in builds). The Articles page and article view use it, and fall back to locally published articles when the server can't be reached |

</details>

<details>
<summary><strong>Backend environment variables</strong></summary>

<br>

These are for the unfinished backend, and the site runs without them. Keep real values out of git; `.gitignore` already covers `*.local`.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Postgres connection string |
| `S3_ENDPOINT` | S3 or LocalStack endpoint (`server/s3.ts` doesn't read this yet) |
| `S3_BUCKET` | Bucket for article data |
| `AWS_ACCESS_KEY_ID` | S3 credentials |
| `AWS_SECRET_ACCESS_KEY` | S3 credentials |
| `AWS_REGION` | S3 region |

</details>

## Sharing it with ngrok

`npm run server` serves the built site and the API (under `/api`) on port 3000, so one ngrok tunnel covers the whole app.

```bash
npm run build          # build the site into dist/
npm run server         # site + API on http://localhost:3000
ngrok http 3000        # prints a public https://….ngrok-free.app URL
```

- The API has no auth yet: anyone with the ngrok URL can create, edit and delete articles and use the chat (billed to `RADIUM_API_KEY`). Stop the tunnel when you're done.
- After front-end changes, run `npm run build` again and refresh.
