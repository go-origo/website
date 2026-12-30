# AGENTS.md

Operational guide for AI agents and contributors writing or editing Origo's documentation in `go-origo/website`.

## Writing Origo documentation

Judge every page by how it reads to someone seeing Origo for the first time. Accuracy is not enough. The reader should finish a page knowing how Origo works, why it is built that way, and how the pieces connect.

### 1. Explain the framework, not a demo app

- **Follow the five-step order on every package and channel guide:**
  1. **What it is for**, in one plain sentence.
  2. **The smallest example that works:** show the core usage first (for example, `User models.User` `` `ext:"auth"` `` in a command) before installation, migrations, keys, or flowcharts.
  3. **Install & wire steps** (`go get`, import in `bootstrap/bootstrap.go`, embed extension in `app/app.go` if needed, `.env`).
  4. **One feature at a time**, starting with the most common ones.
  5. **Advanced options and internals** at the end (or on their own page).
- **Cut code that is not about Origo.** Examples exist only to show an Origo API. Do not add `sync.Mutex`, slice-search loops, fake in-memory repositories, or realistic business logic. If a command needs data to return, use a two-line literal or a tiny stub so every line on screen is about Origo.
- **Introduce one concept at a time.** Do not introduce authentication, resolvers, or extensions before the reader has seen a plain command run.

### 2. Anchor every snippet

A reader should never wonder where a line goes or where a symbol came from.

- **Name the file** on every code block that belongs to an app (`title="main.go"`, `title="app/app.go"`, `title="bootstrap/bootstrap.go"`, `title="routes/routes.go"`, `title="greet/greet.go"`, `title=".env"`).
- **Define before use.** Never reference a function, type, or variable (`logCall`, `resolveUser`, `TitleTaken`, `api`) before defining it in that snippet or right above it.
- **Show the enclosing function** when needed (`func Register(app *app.App)`, `func Options() origo.Options[app.App]`) so placement is obvious.
- **Use consistent names across the site:** `app` for `*core.App` / `*app.App`, `ctx` for `context.Context`, `in` for input structs, `cfg` for `*origo.Config`, `env` for `*origo.Env`.

### 3. Follow one canonical app layout

After single-file intro snippets, anchor every guide to the standard Origo layout:

- `main.go`: calls `origo.Run(bootstrap.Options())`
- `app/app.go`: declares `type App struct { core.Core[App] /* + extensions */ }`
- `bootstrap/bootstrap.go`: builds `origo.Options[app.App]` (`Name`, `Channels`, module blank imports, `Configure`, `Register`)
- `routes/routes.go`: `func Register(app *app.App)` binding commands, branches, middleware, hooks, and resolvers
- `<domain>/<command>.go`: plain Go commands importing only `core` (and modules called through `ctx`), never transport packages (`web`, `cli`, `mcp`, `ws`, `grpc`, `cron`, `queue`)

When a package requires wiring in several files (install, import in `bootstrap/bootstrap.go`, embed extension in `app/app.go`, bind in `routes/routes.go`, call from a command), present those steps in that order.

### 4. Write plain, direct English (no AI filler)

Write like Go's own documentation: short sentences, concrete facts, no sales copy.

- **No em-dashes (`—`) in prose.** Use periods, commas, colons, or parentheses instead.
- **Cut throat-clearing and hype.** Avoid phrases like *"In most Go services..."*, *"turns that inside out"*, *"Why teams choose..."*, *"Notice how..."*, *"Now that you have..."*, *"Want to...?"*, *"zero boilerplate"*, *"immediately predictable"*, *"single source of truth"*, *"seamlessly"*, or *"crystal clear"*.
- **Avoid repetitive `Not X, Y` contrasts and bold-lead-in bullet lists.** If a short paragraph says it clearly, write a paragraph.
- **Keep transitions short.** End onboarding and core pages with one plain line linking to the next page, not a cheerleading recap.

### 5. Stay accurate with `origo` `main`

- Check the actual Go source in `origo` before documenting an API (for example, `origo.Options.Register`, not the removed `Routes`; add modules with `go get`, an import, and `.env`, not the removed `origo add`).
- Keep URL slugs stable so existing links do not break.
- Every `.mdx` file under `content/docs/` must appear once in the sidebar `meta.json` tree (`src/lib/source.ts` fails the build on missing or duplicate links).
- `content/docs/reference/configuration.mdx` tables are checked against every exported field of each package's `Config` struct via `scripts/check-config-tables.ts`.

### 6. Verify before finishing

Run all checks from the `website/` directory:

```bash
bun run types:check
bun run check:config   # set ORIGO_DIR=/path/to/origo if not checked out inside origo
bun run build
```

---

## Fumadocs & Astro platform notes

This site is built with [Fumadocs](https://fumadocs.dev) on Astro. Check its docs when changing site UI, MDX components, or routing:

- Writing pages: https://fumadocs.dev/docs/astro/markdown.md
- Organizing pages and folders: https://fumadocs.dev/docs/astro/page-conventions.md
- Customizing the UI: https://fumadocs.dev/docs/astro/guides/customize-ui.md
- Changing the theme and colors: https://fumadocs.dev/docs/ui/theme.md
- Upgrading Fumadocs: https://fumadocs.dev/docs/astro/upgrade.md
- Full index: https://fumadocs.dev/llms.txt
