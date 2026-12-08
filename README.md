# Origo documentation

This repository holds the Origo landing page and documentation. Origo is a Go library that lets you register a typed function once and run it over HTTP, from the command line, or through transports such as MCP and WebSocket.

Start with the [quickstart](content/docs/tutorials/quickstart.mdx), then pick a [how-to guide](content/docs/how-to/) for the transport you're using. For the Go source and examples, go to the [Origo repository](https://github.com/go-origo/origo).

## Run the docs locally

Install [Bun](https://bun.sh/). From this repository, install the dependencies and start the dev server.

```sh
bun install --frozen-lockfile
bun run dev
```

Open the URL printed in your terminal and go to `/docs`.

## Edit a page

Docs live in `content/docs/` as MDX. When you add or rename a page, check the nearest `meta.json` for the sidebar order. Pages can include React components from `src/components/`.

The site uses Astro and Fumadocs. Run the same checks as GitHub Actions before opening a pull request.

```sh
bun run types:check
bun run build
```

The build writes the static site to `dist/`.
