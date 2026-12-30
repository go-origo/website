import { useState, type ReactNode } from 'react';

export interface LandingProps {
  docsRoute: string;
}

const INSTALL = 'go get github.com/go-origo/origo';

// Hand-placed on the sides of the orbit so no label lands on the hero copy.
const TRANSPORTS: ReadonlyArray<[label: string, deg: number]> = [
  ['HTTP', 156],
  ['CLI', 180],
  ['MCP', 204],
  ['WS', -36],
  ['gRPC', -12],
  ['CRON', 12],
  ['CALL', 36],
];

type ChannelDemoId = 'http' | 'cli' | 'mcp' | 'call';

interface ChannelDemo {
  id: ChannelDemoId;
  label: string;
  subtitle: string;
  invoke: string;
  ok: string;
  errLabel: string;
  err: string;
}

const CHANNEL_DEMOS: ReadonlyArray<ChannelDemo> = [
  {
    id: 'http',
    label: 'HTTP + OpenAPI',
    subtitle: 'Decodes JSON, validates tags, and serves OpenAPI 3.1 at /openapi.json.',
    invoke: `curl -sS -X POST http://127.0.0.1:8080/api/hello \\
  -H 'Content-Type: application/json' \\
  -d '{"name":"Ada"}'`,
    ok: `200 OK
{"message":"Hello, Ada!"}`,
    errLabel: 'When Greet returns NameBlocked',
    err: `403 Forbidden  application/problem+json
{"title":"Forbidden","status":403,"code":"name_blocked","detail":"name is reserved"}`,
  },
  {
    id: 'cli',
    label: 'CLI',
    subtitle: 'Derives flags, --help, typo suggestions, and exit codes from the same struct.',
    invoke: `origo hello --name Ada`,
    ok: `{"message":"Hello, Ada!"}`,
    errLabel: 'When Greet returns NameBlocked',
    err: `exit status 4 (Forbidden)
name is reserved`,
  },
  {
    id: 'mcp',
    label: 'MCP',
    subtitle: 'Exposes a JSON Schema tool over stdio and Streamable HTTP at /mcp.',
    invoke: `{"jsonrpc":"2.0","id":1,"method":"tools/call",
 "params":{"name":"hello","arguments":{"name":"Ada"}}}`,
    ok: `{"result":{"content":[{"type":"text","text":"{\\"message\\":\\"Hello, Ada!\\"}"}]}}`,
    errLabel: 'When Greet returns NameBlocked',
    err: `{"result":{"isError":true,"content":[{"type":"text","text":"name is reserved"}]}}`,
  },
  {
    id: 'call',
    label: 'Go Call',
    subtitle: 'Runs the same validation, resolvers, and middleware in-process.',
    invoke: `out, err := greetCmd.Call(ctx, greet.Input{Name: "Ada"})`,
    ok: `out == greet.Output{Message: "Hello, Ada!"}  // err == nil`,
    errLabel: 'When Greet returns NameBlocked',
    err: `errors.AsType[greet.NameBlocked](err)  // true`,
  },
];

const PILLARS: ReadonlyArray<{ title: string; text: string }> = [
  {
    title: 'Checked at Build()',
    text: 'Struct tags, validation rules, routes, resolvers, and OpenAPI/MCP/proto schemas compile once at startup. Mistakes fail with file:line before a port opens.',
  },
  {
    title: 'Fail-closed defaults',
    text: 'Unknown JSON keys are rejected, ext dependencies cannot be set by callers, and undeclared errors or panics never leak internal details.',
  },
  {
    title: 'Zero-dependency core',
    text: 'The core and built-in channels use only the Go standard library. Add database, auth, cache, queue, mail, drive, or AI modules only when needed.',
  },
];

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
    >
      {children}
    </svg>
  );
}

const CARDS: ReadonlyArray<{ title: string; text: string; path: string; icon: ReactNode }> = [
  {
    title: 'Overview',
    text: 'How commands, channels, modules, and extensions fit together.',
    path: '',
    icon: (
      <Icon>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1" />
      </Icon>
    ),
  },
  {
    title: 'Quickstart',
    text: 'Create an app, bind one function to HTTP, CLI, and MCP, and add a second command.',
    path: '/tutorials/quickstart',
    icon: (
      <Icon>
        <path d="M5 12h14M13 6l6 6-6 6" />
      </Icon>
    ),
  },
  {
    title: 'Core tour',
    text: 'Validation, typed errors, resolvers, middleware, and cross-channel tests in one file.',
    path: '/tutorials/build-a-service',
    icon: (
      <Icon>
        <rect x="4" y="4" width="7" height="7" rx="1" />
        <rect x="13" y="13" width="7" height="7" rx="1" />
        <path d="M11 7.5h3.5a2 2 0 0 1 2 2V13" />
      </Icon>
    ),
  },
  {
    title: 'App structure',
    text: 'Where each file goes: main, app, bootstrap, routes, and domain commands.',
    path: '/how-to/app-structure',
    icon: (
      <Icon>
        <path d="M4 6h6v5H4zM14 6h6v5h-6zM9 14h6v5H9zM7 11v1.5a1.5 1.5 0 0 0 1.5 1.5h7a1.5 1.5 0 0 0 1.5-1.5V11" />
      </Icon>
    ),
  },
  {
    title: 'How Origo works',
    text: 'Startup compilation, the per-call pipeline, and fail-closed guarantees.',
    path: '/explanation/architecture',
    icon: (
      <Icon>
        <path d="M4 7h16M4 12h10M4 17h6" />
      </Icon>
    ),
  },
  {
    title: 'Extensions & modules',
    text: 'Add chain methods with Ext[S] and plug in database, auth, cache, or queues.',
    path: '/explanation/extensions',
    icon: (
      <Icon>
        <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
        <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
      </Icon>
    ),
  },
];

const ORBIT = 470;

function polar(r: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r };
}

/** Static astrolabe: the hero copy sits at the origin, transports orbit around it. */
function OriginRings() {
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);
  return (
    <svg
      aria-hidden="true"
      viewBox="-720 -720 1440 1440"
      className="origo-rings pointer-events-none absolute left-1/2 top-1/2 w-[1440px] max-w-none -translate-x-1/2 -translate-y-1/2 text-[var(--origo-accent)]"
    >
      <circle r="300" fill="url(#origo-glow)" />
      <defs>
        <radialGradient id="origo-glow">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.14" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle r="350" fill="none" stroke="currentColor" opacity="0.22" />
      <circle r="600" fill="none" stroke="currentColor" opacity="0.16" />
      <circle r="700" fill="none" stroke="currentColor" opacity="0.1" />
      <g className="origo-spin">
        <circle r="410" fill="none" stroke="currentColor" strokeDasharray="2 7" opacity="0.55" />
      </g>
      <g className="origo-spin origo-spin-reverse">
        <circle r="540" fill="none" stroke="currentColor" strokeDasharray="1 9" opacity="0.6" />
      </g>

      <circle r={ORBIT} fill="none" stroke="currentColor" opacity="0.4" />
      {ticks.map((deg) => {
        const major = deg % 30 === 0;
        const a = polar(ORBIT, deg);
        const b = polar(ORBIT - (major ? 12 : 5), deg);
        return (
          <line
            key={deg}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke="currentColor"
            opacity={major ? 0.7 : 0.35}
          />
        );
      })}

      {TRANSPORTS.map(([label, deg]) => {
        const dot = polar(ORBIT, deg);
        const ray = polar(ORBIT - 60, deg);
        const text = polar(ORBIT + 20, deg);
        const left = Math.cos((deg * Math.PI) / 180) < 0;
        return (
          <g key={label}>
            <line x1={ray.x} y1={ray.y} x2={dot.x} y2={dot.y} stroke="currentColor" opacity="0.5" />
            <circle cx={dot.x} cy={dot.y} r="7" fill="none" stroke="currentColor" opacity="0.35" />
            <circle cx={dot.x} cy={dot.y} r="3" fill="currentColor" />
            <text
              x={text.x}
              y={text.y}
              textAnchor={left ? 'end' : 'start'}
              dominantBaseline="middle"
              className="origo-mono fill-fd-muted-foreground"
              fontSize="12"
              letterSpacing="1.5"
            >
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Crosshair({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 11 11"
      className={`pointer-events-none absolute z-10 size-[11px] text-fd-muted-foreground/65 ${className}`}
    >
      <path d="M5.5 0v11M0 5.5h11" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

function FrameworkPreview({ docsRoute }: LandingProps) {
  const [active, setActive] = useState<ChannelDemoId>('http');
  const demo = CHANNEL_DEMOS.find((d) => d.id === active) ?? CHANNEL_DEMOS[0]!;

  return (
    <section className="relative mx-auto w-full max-w-6xl px-6 pb-24">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="origo-mono text-xs uppercase tracking-[0.14em] text-[var(--origo-accent)]">
            How it works
          </p>
          <h2 className="mt-3 text-3xl font-medium tracking-[-0.025em] sm:text-4xl">
            Write a Go function. Bind channels in routes.
          </h2>
        </div>
        <p className="max-w-[46ch] text-sm leading-relaxed text-fd-muted-foreground">
          The command package imports only <code className="text-fd-foreground">core</code>. Origo
          derives input decoding, validation, error responses, OpenAPI 3.1, and MCP schemas from its
          Go types.
        </p>
      </div>

      <div className="relative grid gap-px overflow-hidden rounded-xl border border-fd-border bg-fd-border lg:grid-cols-12">
        {/* Left: Command + Binding */}
        <div className="flex flex-col bg-[var(--origo-code-bg)] text-[#e2eef2] lg:col-span-7">
          <div className="origo-code-bar origo-mono flex items-center justify-between px-5 py-3 text-[11px] tracking-wide text-[#8fb3c0]">
            <span>greet/greet.go</span>
            <span className="text-[#69d7e4]">core + stdlib only</span>
          </div>
          <pre className="origo-mono overflow-x-auto px-5 py-4 text-[12.5px] leading-[1.65]">
            <code>{`type Input struct {
    Name string \`json:"name" validate:"required,max=80"\`
}

type Output struct {
    Message string \`json:"message"\`
}

type NameBlocked struct {
    core.Forbidden[NameBlocked] \`message:"name is reserved"\`
}

func Greet(_ context.Context, in Input) (Output, core.Err[NameBlocked]) {
    if in.Name == "root" {
        return Output{}, NameBlocked{}
    }
    return Output{Message: "Hello, " + in.Name + "!"}, nil
}`}</code>
          </pre>

          <div className="origo-code-bar origo-mono flex items-center justify-between border-t border-[var(--origo-code-border)] px-5 py-3 text-[11px] tracking-wide text-[#8fb3c0]">
            <span>routes/routes.go</span>
            <span>attached to HTTP, CLI, and MCP</span>
          </div>
          <pre className="origo-mono overflow-x-auto px-5 py-4 text-[12.5px] leading-[1.65]">
            <code>{`func Register(app *app.App) {
    app.HTTP("POST /api/hello").
        CLI("hello").
        MCP("hello").
        Command(greet.Greet)
}`}</code>
          </pre>
        </div>

        {/* Right: Same function across channels */}
        <div className="flex flex-col bg-fd-background lg:col-span-5">
          <div
            role="tablist"
            aria-label="Channel output examples"
            className="flex flex-wrap border-b border-fd-border bg-fd-card"
          >
            {CHANNEL_DEMOS.map((item) => {
              const selected = item.id === active;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActive(item.id)}
                  className={`origo-mono flex-1 cursor-pointer border-b-2 px-3 py-3 text-[11px] uppercase tracking-[0.1em] transition-colors ${
                    selected
                      ? 'border-[var(--origo-accent)] bg-fd-background font-medium text-fd-foreground'
                      : 'border-transparent text-fd-muted-foreground hover:text-fd-foreground'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-1 flex-col justify-between gap-5 p-6">
            <div>
              <p className="text-xs leading-relaxed text-fd-muted-foreground">{demo.subtitle}</p>

              <p className="origo-mono mt-5 text-[10px] uppercase tracking-[0.12em] text-fd-muted-foreground">
                Call
              </p>
              <pre className="origo-mono mt-2 overflow-x-auto rounded border border-fd-border bg-fd-card p-3.5 text-[12px] leading-relaxed text-fd-foreground">
                <code>{demo.invoke}</code>
              </pre>

              <p className="origo-mono mt-5 text-[10px] uppercase tracking-[0.12em] text-[var(--origo-accent)]">
                Success
              </p>
              <pre className="origo-mono mt-2 overflow-x-auto rounded border border-fd-border bg-fd-card p-3.5 text-[12px] leading-relaxed text-fd-foreground">
                <code>{demo.ok}</code>
              </pre>

              <p className="origo-mono mt-5 text-[10px] uppercase tracking-[0.12em] text-fd-muted-foreground">
                {demo.errLabel}
              </p>
              <pre className="origo-mono mt-2 overflow-x-auto rounded border border-fd-border bg-fd-card p-3.5 text-[12px] leading-relaxed text-fd-muted-foreground">
                <code>{demo.err}</code>
              </pre>
            </div>

            <div className="flex items-center justify-between border-t border-fd-border pt-4 text-xs">
              <span className="text-fd-muted-foreground">
                Also supports WebSocket, gRPC, Cron, and Queue.
              </span>
              <a
                href={`${docsRoute}/explanation/architecture`}
                className="origo-mono shrink-0 text-[11px] uppercase tracking-[0.1em] text-[var(--origo-accent)] hover:underline"
              >
                How it works →
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-px overflow-hidden rounded-xl border border-fd-border bg-fd-border md:grid-cols-3">
        {PILLARS.map((pillar) => (
          <div key={pillar.title} className="bg-fd-background p-7 sm:p-8">
            <h3 className="text-base font-medium">{pillar.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">{pillar.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Footer({ docsRoute }: LandingProps) {
  const links = [
    { label: 'Docs', href: docsRoute },
    { label: 'Quickstart', href: `${docsRoute}/tutorials/quickstart` },
    { label: 'Benchmarks', href: `${docsRoute}/reference/benchmarks` },
    { label: 'pkg.go.dev', href: 'https://pkg.go.dev/github.com/go-origo/origo/core' },
    { label: 'GitHub', href: 'https://github.com/go-origo/origo' },
  ];
  return (
    <footer className="border-t border-fd-border">
      <div className="relative mx-auto max-w-6xl border-x border-fd-border">
        <div className="origo-drafting-grid relative flex flex-wrap items-end justify-between gap-10 px-8 py-20 sm:px-14 sm:py-24">
          <Crosshair className="-left-[5.5px] -top-[5.5px]" />
          <Crosshair className="-right-[5.5px] -top-[5.5px]" />
          <Crosshair className="-bottom-[5.5px] -left-[5.5px]" />
          <Crosshair className="-bottom-[5.5px] -right-[5.5px]" />
          <div>
            <p className="origo-serif text-5xl italic leading-[1.05] tracking-tight sm:text-6xl">
              Write once.
              <br />
              <span className="text-[var(--origo-accent)]">Run everywhere.</span>
            </p>
            <p className="origo-mono mt-5 text-xs text-fd-muted-foreground">
              go get github.com/go-origo/origo · MIT License
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`${docsRoute}/tutorials/quickstart`}
              className="origo-mono inline-flex items-center gap-2 rounded-full bg-fd-primary px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-fd-primary-foreground transition-opacity hover:opacity-85"
            >
              Start building <span aria-hidden="true">→</span>
            </a>
            <a
              href="https://github.com/go-origo/origo"
              target="_blank"
              rel="noreferrer"
              className="origo-mono inline-flex items-center gap-2 rounded-full border border-fd-border bg-fd-background px-6 py-3 text-xs uppercase tracking-[0.12em] text-fd-foreground transition-colors hover:border-[var(--origo-accent)]"
            >
              GitHub <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
        <div className="origo-mono flex flex-wrap items-center justify-between gap-4 border-t border-fd-border px-8 py-6 text-xs text-fd-muted-foreground sm:px-14">
          <span>
            <em className="origo-serif text-base italic text-fd-foreground">ŏrīgo</em> · one origin,
            every transport
          </span>
          <nav className="flex flex-wrap gap-6">
            {links.map((l) => (
              <a key={l.label} href={l.href} className="transition-colors hover:text-fd-foreground">
                {l.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}

export function Landing({ docsRoute }: LandingProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="relative flex flex-1 flex-col overflow-x-clip bg-fd-background text-fd-foreground">
      <section className="relative isolate -mt-14 flex min-h-[760px] flex-col items-center justify-center px-6 pb-24 pt-[172px] text-center">
        <OriginRings />

        <h1 className="text-5xl font-medium leading-[1.02] tracking-[-0.03em] sm:text-7xl lg:text-[5.75rem]">
          One{' '}
          <em className="origo-serif font-normal italic tracking-normal text-[var(--origo-accent)]">
            origin.
          </em>
          <br />
          Every transport.
        </h1>

        <p className="mx-auto mt-8 max-w-[52ch] text-lg leading-relaxed text-fd-muted-foreground sm:text-xl">
          Write a typed Go function once. Origo serves it over HTTP, CLI, MCP, WebSocket, gRPC,
          Cron, and background queues, with the same validation, errors, and docs on every channel.
        </p>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
          <a
            href={`${docsRoute}/tutorials/quickstart`}
            className="origo-mono inline-flex items-center gap-2 rounded-full bg-fd-primary px-7 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-fd-primary-foreground transition-opacity hover:opacity-85"
          >
            Quick start <span aria-hidden="true">→</span>
          </a>
          <a
            href={docsRoute}
            className="origo-mono inline-flex items-center gap-2 rounded-full border border-fd-border bg-fd-background/75 px-6 py-3.5 text-xs uppercase tracking-[0.14em] text-fd-foreground backdrop-blur-sm transition-colors hover:border-[var(--origo-accent)]"
          >
            Read the docs
          </a>
          <button
            type="button"
            onClick={copy}
            title="Copy install command"
            className="origo-mono inline-flex items-center gap-3 rounded-full border border-fd-border bg-fd-background/70 px-5 py-3.5 text-[13px] text-fd-muted-foreground backdrop-blur-sm transition-colors hover:border-[var(--origo-accent)] hover:text-fd-foreground"
          >
            <span className="text-[var(--origo-accent)]">$</span>
            <span>{INSTALL}</span>
            <span className="w-10 text-left text-[10px] uppercase tracking-wider opacity-60">
              {copied ? 'done' : 'copy'}
            </span>
          </button>
        </div>

        <p className="origo-mono mt-8 text-xs tracking-wide text-fd-muted-foreground/70">
          Go 1.27+ · zero dependencies · MIT
        </p>
      </section>

      <FrameworkPreview docsRoute={docsRoute} />

      <section className="relative mx-auto w-full max-w-6xl px-6 pb-36">
        <div className="mb-8 flex items-end justify-between gap-4">
          <p className="origo-mono text-xs uppercase tracking-[0.14em] text-[var(--origo-accent)]">
            Start reading
          </p>
          <a
            href={docsRoute}
            className="origo-mono text-xs text-fd-muted-foreground hover:text-fd-foreground"
          >
            All documentation →
          </a>
        </div>
        <div className="grid gap-px overflow-hidden rounded-xl border border-fd-border bg-fd-border sm:grid-cols-2 lg:grid-cols-3">
          {CARDS.map((c) => (
            <a
              key={c.path || 'index'}
              href={`${docsRoute}${c.path}`}
              className="group relative bg-fd-background p-8 transition-colors hover:bg-fd-card sm:p-10"
            >
              <span className="text-fd-muted-foreground transition-colors group-hover:text-[var(--origo-accent)]">
                {c.icon}
              </span>
              <h2 className="mt-8 text-base font-medium">{c.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">{c.text}</p>
              <span
                aria-hidden="true"
                className="origo-mono absolute right-8 top-8 text-sm text-fd-muted-foreground opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100 sm:right-10 sm:top-10"
              >
                →
              </span>
            </a>
          ))}
        </div>
      </section>

      <Footer docsRoute={docsRoute} />
    </main>
  );
}
