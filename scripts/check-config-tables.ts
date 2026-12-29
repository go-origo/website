// Checks that every table in content/docs/reference/configuration.mdx lists exactly the
// exported fields of the matching Go Config struct in the origo source tree.
//
// Usage: ORIGO_DIR=path/to/origo bun scripts/check-config-tables.ts
// ORIGO_DIR defaults to "..", where origo lives when this repository is checked out inside it.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const origoDir = process.env.ORIGO_DIR ?? "..";
const page = "content/docs/reference/configuration.mdx";

// Go source file that declares each package's Config struct.
const sources: Record<string, string> = {
  origo: "origo.go",
  web: "web/web.go",
  cli: "cli/cli.go",
  mcp: "mcp/mcp.go",
  ws: "ws/ws.go",
  grpc: "grpc/grpc.go",
  cron: "cron/cron.go",
  db: "database/db.go",
  hash: "hash/hash.go",
  cache: "cache/cache.go",
  mail: "mail/mail.go",
  drive: "drive/drive.go",
  session: "session/session.go",
  queue: "queue/queue.go",
  notification: "notification/notification.go",
  auth: "auth/auth.go",
  ai: "ai/ai.go",
  social: "auth/social/config.go",
  passkeys: "auth/passkeys/passkeys.go",
  billing: "billing/billing.go",
  sms: "sms/sms.go",
  webhook: "webhook/webhook.go",
  tracing: "tracing/config.go",
  sentry: "sentry/sentry.go",
  feature: "feature/config.go",
  httpclient: "httpclient/httpclient.go",
  image: "image/image.go",
  log: "log/log.go",
  search: "database/search/search.go",
};

function goFields(file: string): Set<string> {
  const src = readFileSync(join(origoDir, file), "utf8");
  const start = src.search(/^type Config struct \{$/m);
  if (start < 0) throw new Error(`${file}: type Config struct not found`);
  const body = src.slice(start, src.indexOf("\n}", start)).split("\n").slice(1);
  const fields = new Set<string>();
  for (const raw of body) {
    const line = raw.replace(/\/\/.*$/, "").trim();
    // "Name Type", "Name, Version string"; embedded fields have no exported name list.
    const m = line.match(/^([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)\s+\S/);
    if (!m?.[1]) continue;
    for (const name of m[1].split(",").map((s: string) => s.trim())) {
      if (/^[A-Z]/.test(name)) fields.add(name);
    }
  }
  return fields;
}

function docTables(): Map<string, Set<string>> {
  const tables = new Map<string, Set<string>>();
  let pkg: string | undefined;
  for (const line of readFileSync(page, "utf8").split("\n")) {
    const heading = line.match(/^##\s.*\(`(\w+)\.Config`\)/);
    if (heading?.[1]) {
      pkg = heading[1];
      tables.set(pkg, new Set());
      continue;
    }
    // Any other heading, including ### subsections, ends the table.
    if (/^#{2,}\s/.test(line)) pkg = undefined;
    if (!pkg || !line.startsWith("|")) continue;
    const first = line.split("|")[1] ?? "";
    for (const m of first.matchAll(/`([A-Z]\w*)`/g)) if (m[1]) tables.get(pkg)!.add(m[1]);
  }
  return tables;
}

const tables = docTables();
const problems: string[] = [];
for (const [pkg, file] of Object.entries(sources)) {
  const documented = tables.get(pkg);
  if (!documented) {
    problems.push(`${page}: no table for ${pkg}.Config`);
    continue;
  }
  const actual = goFields(file);
  for (const f of actual) {
    if (!documented.has(f)) problems.push(`${pkg}.Config.${f} is missing from ${page} (declared in ${file})`);
  }
  for (const f of documented) {
    if (!actual.has(f)) problems.push(`${page} documents ${pkg}.Config.${f}, which does not exist in ${file}`);
  }
}
for (const pkg of tables.keys()) {
  if (!(pkg in sources)) problems.push(`${page}: table for ${pkg}.Config has no source file in this script`);
}

if (problems.length > 0) {
  for (const p of problems) console.error(p);
  process.exit(1);
}
console.log(`${page}: ${tables.size} Config tables match origo at ${origoDir}`);
