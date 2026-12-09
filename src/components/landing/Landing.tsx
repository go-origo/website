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
    title: 'Quickstart',
    text: 'One typed command served over every transport in a few minutes.',
    path: '/tutorials/quickstart',
    icon: (
      <Icon>
        <path d="M5 12h14M13 6l6 6-6 6" />
      </Icon>
    ),
  },
  {
    title: 'Build a service',
    text: 'Auth, validation, typed errors and middleware in a real app.',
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
    title: 'Transports',
    text: 'HTTP with OpenAPI 3.1, CLI, MCP, WebSocket, gRPC and cron.',
    path: '/how-to/http-openapi',
    icon: (
      <Icon>
        <circle cx="12" cy="12" r="2" />
        <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8" />
      </Icon>
    ),
  },
  {
    title: 'Struct tags',
    text: 'Input binding and validation rules, checked before the app starts.',
    path: '/reference/struct-tags',
    icon: (
      <Icon>
        <path d="M8 6l-5 6 5 6M16 6l5 6-5 6" />
      </Icon>
    ),
  },
  {
    title: 'Error mapping',
    text: 'One typed error, the right status code on every channel.',
    path: '/reference/error-mapping',
    icon: (
      <Icon>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 8v4.5M12 16h.01" />
      </Icon>
    ),
  },
  {
    title: 'Architecture',
    text: 'How plans compile once and run on a shared pipeline.',
    path: '/explanation/architecture',
    icon: (
      <Icon>
        <path d="M4 7h16M4 12h10M4 17h6" />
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
      <section className="relative isolate -mt-14 flex min-h-[916px] flex-col items-center justify-center px-6 pb-32 pt-[184px] text-center">
        <OriginRings />

        <h1 className="text-5xl font-medium leading-[1.02] tracking-[-0.03em] sm:text-7xl lg:text-[5.75rem]">
          One{' '}
          <em className="origo-serif font-normal italic tracking-normal text-[var(--origo-accent)]">
            origin.
          </em>
          <br />
          Every transport.
        </h1>

        <p className="mx-auto mt-8 max-w-[50ch] text-lg leading-relaxed text-fd-muted-foreground sm:text-xl">
          Write a typed Go function once. Origo serves it over HTTP, CLI, MCP, WebSocket, gRPC
          and cron, with the same validation, errors and docs on every channel.
        </p>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
          <a
            href={`${docsRoute}/tutorials/quickstart`}
            className="origo-mono inline-flex items-center gap-2 rounded-full bg-fd-primary px-7 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-fd-primary-foreground transition-opacity hover:opacity-85"
          >
            Quick start <span aria-hidden="true">→</span>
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

      <section className="relative mx-auto w-full max-w-6xl px-6 pb-36">
        <div className="grid gap-px overflow-hidden rounded-xl border border-fd-border bg-fd-border sm:grid-cols-2 lg:grid-cols-3">
          {CARDS.map((c) => (
            <a
              key={c.path}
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
