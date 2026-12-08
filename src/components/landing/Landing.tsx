import { useCallback, useEffect, useRef, useState } from 'react';

export interface LandingProps {
  docsRoute: string;
}

type TransportId = 'http' | 'cli' | 'mcp' | 'ws' | 'grpc' | 'cron' | 'call';

interface TransportSpec {
  id: TransportId;
  short: string;
  label: string;
  protocol: string;
  angleDeg: number;
  highlightLine: number;
  docPath: string;
  docLabel: string;
  requestLabel: string;
  requestCode: string;
  responseLabel: string;
  responseCode: string;
  artifactLabel: string;
  artifactBadge: string;
  artifactCode: string;
}

const DEFAULT_TRANSPORT: TransportSpec = {
  id: 'http',
  short: 'HTTP',
  label: 'HTTP & OpenAPI 3.1',
  protocol: 'POST /greet',
  angleDeg: -68,
  highlightLine: 15,
  docPath: '/how-to/http-openapi',
  docLabel: 'HTTP & OpenAPI guide',
  requestLabel: 'Request',
  requestCode: `curl -sS -X POST http://localhost:8080/greet \\
  -H 'Content-Type: application/json' \\
  -d '{"name":"Ada"}'`,
  responseLabel: '200 OK',
  responseCode: `{
  "message": "Hello, Ada!"
}`,
  artifactLabel: 'Generated OpenAPI 3.1',
  artifactBadge: 'GET /openapi.json',
  artifactCode: `"/greet": {
  "post": {
    "summary": "Greet someone by name",
    "requestBody": { "$ref": "#/components/schemas/GreetInput" },
    "responses": {
      "200": { "$ref": "#/components/schemas/Greeting" },
      "400": { "content": { "application/problem+json": {} } }
    }
  }
}`,
};

const TRANSPORTS: readonly TransportSpec[] = [
  DEFAULT_TRANSPORT,
  {
    id: 'cli',
    short: 'CLI',
    label: 'Command Line',
    protocol: 'hello greet --name Ada',
    angleDeg: -22,
    highlightLine: 16,
    docPath: '/how-to/cli',
    docLabel: 'CLI guide',
    requestLabel: 'Shell',
    requestCode: `$ hello greet --name Ada`,
    responseLabel: 'stdout · exit 0',
    responseCode: `{
  "message": "Hello, Ada!"
}`,
    artifactLabel: 'Built-in help & exit codes',
    artifactBadge: 'hello greet --help',
    artifactCode: `Usage: hello greet [flags]
  Greet someone by name

Flags:
  --name string   max=40 (default "")
  -h, --help      show command help

Exit codes: 0 ok · 2 invalid · 3 unauth · 5 not_found`,
  },
  {
    id: 'mcp',
    short: 'MCP',
    label: 'Model Context Protocol',
    protocol: 'JSON-RPC 2.0 · stdio & Streamable HTTP',
    angleDeg: 24,
    highlightLine: 17,
    docPath: '/how-to/mcp',
    docLabel: 'MCP guide',
    requestLabel: 'tools/call',
    requestCode: `{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": { "name": "greet", "arguments": { "name": "Ada" } }
}`,
    responseLabel: 'Result',
    responseCode: `{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "structuredContent": { "message": "Hello, Ada!" },
    "content": [{ "type": "text", "text": "{\\"message\\":\\"Hello, Ada!\\"}" }]
  }
}`,
    artifactLabel: 'tools/list schema',
    artifactBadge: 'JSON Schema 2020-12',
    artifactCode: `{
  "name": "greet",
  "description": "Greet someone by name",
  "inputSchema": {
    "type": "object",
    "properties": { "name": { "type": "string", "maxLength": 40 } },
    "additionalProperties": false
  }
}`,
  },
  {
    id: 'ws',
    short: 'WS',
    label: 'WebSocket',
    protocol: 'ws://localhost:8080/ws',
    angleDeg: 74,
    highlightLine: 18,
    docPath: '/how-to/websocket',
    docLabel: 'WebSocket guide',
    requestLabel: 'Client frame',
    requestCode: `{"id": 1, "method": "greet", "input": {"name": "Ada"}}`,
    responseLabel: 'Server frame',
    responseCode: `{"id": 1, "output": {"message": "Hello, Ada!"}}`,
    artifactLabel: '$methods discovery',
    artifactBadge: 'MaxInFlight: 16',
    artifactCode: `→ {"id": 0, "method": "$methods"}
← {"id": 0, "output": [
    { "method": "greet", "summary": "Greet someone by name",
      "inputSchema": { "type": "object", "properties": { "name": { "type": "string" } } } }
  ]}`,
  },
  {
    id: 'grpc',
    short: 'gRPC',
    label: 'Unary gRPC',
    protocol: 'origo.v1.Greeter/Greet',
    angleDeg: 132,
    highlightLine: 19,
    docPath: '/how-to/grpc',
    docLabel: 'gRPC guide',
    requestLabel: 'grpcurl',
    requestCode: `$ grpcurl -plaintext -d '{"name":"Ada"}' \\
  127.0.0.1:9090 origo.v1.Greeter/Greet`,
    responseLabel: 'OK',
    responseCode: `{
  "message": "Hello, Ada!"
}`,
    artifactLabel: 'Exported .proto',
    artifactBadge: 'grpc.Proto(app)',
    artifactCode: `syntax = "proto3";
package origo.v1;

service Greeter {
  rpc Greet(GreetInput) returns (Greeting);
}
message GreetInput { string name = 1; }
message Greeting   { string message = 1; }`,
  },
  {
    id: 'cron',
    short: 'CRON',
    label: 'Scheduled Jobs',
    protocol: '0 9 * * 1-5 · UTC',
    angleDeg: 188,
    highlightLine: 20,
    docPath: '/how-to/cron',
    docLabel: 'Cron guide',
    requestLabel: 'Trigger in tests',
    requestCode: `// Runs weekdays at 09:00 UTC alongside web & grpc,
// or run on demand in tests:
err := cron.Trigger(ctx, app, jobInfo)`,
    responseLabel: 'Output',
    responseCode: `Greeting{Message: "Hello, world!"}
// Overlap: false returns cron.ErrJobRunning when busy`,
    artifactLabel: 'Checked at Build()',
    artifactBadge: 'app.Build()',
    artifactCode: `✓ Schedule "0 9 * * 1-5" valid
✓ GreetInput has no required client fields
✓ Graceful drain coordinated with app.Run()`,
  },
  {
    id: 'call',
    short: 'CALL',
    label: 'Direct Go Call',
    protocol: 'greet.Call(ctx, in)',
    angleDeg: 242,
    highlightLine: 14,
    docPath: '/how-to/middleware-and-di',
    docLabel: 'Middleware & Call guide',
    requestLabel: 'Go call',
    requestCode: `out, err := greet.Call(ctx, GreetInput{Name: "Ada"})`,
    responseLabel: 'Return value',
    responseCode: `out == Greeting{Message: "Hello, Ada!"}
err == nil`,
    artifactLabel: 'Same middleware & validation',
    artifactBadge: 'In-process',
    artifactCode: `// Runs the exact same middleware, resolvers, and validation
// rules as every external channel:
_, err = greet.Call(ctx, GreetInput{Name: strings.Repeat("a", 41)})
// err -> invalid_input (name: max=40)`,
  },
];

interface CodeLine {
  num: number;
  tokens: Array<{ text: string; cls?: string }>;
}

const ORIGIN_CODE_LINES: readonly CodeLine[] = [
  {
    num: 1,
    tokens: [
      { text: 'type ', cls: 'text-[#69D7E4]' },
      { text: 'GreetInput ', cls: 'text-[#e8f6f9]' },
      { text: 'struct ', cls: 'text-[#69D7E4]' },
      { text: '{', cls: 'text-[#89b1be]' },
    ],
  },
  {
    num: 2,
    tokens: [
      { text: '    Name ', cls: 'text-[#e8f6f9]' },
      { text: 'string ', cls: 'text-[#82E1EC]' },
      {
        text: '`json:"name" grpc:"field=1" validate:"max=40"`',
        cls: 'text-[#F4DEC7]',
      },
    ],
  },
  { num: 3, tokens: [{ text: '}', cls: 'text-[#89b1be]' }] },
  { num: 4, tokens: [{ text: '' }] },
  {
    num: 5,
    tokens: [
      { text: 'type ', cls: 'text-[#69D7E4]' },
      { text: 'Greeting ', cls: 'text-[#e8f6f9]' },
      { text: 'struct ', cls: 'text-[#69D7E4]' },
      { text: '{ ', cls: 'text-[#89b1be]' },
      { text: 'Message ', cls: 'text-[#e8f6f9]' },
      { text: 'string ', cls: 'text-[#82E1EC]' },
      { text: '`json:"message" grpc:"field=1"` ', cls: 'text-[#F4DEC7]' },
      { text: '}', cls: 'text-[#89b1be]' },
    ],
  },
  { num: 6, tokens: [{ text: '' }] },
  {
    num: 7,
    tokens: [
      { text: 'func ', cls: 'text-[#69D7E4]' },
      { text: 'Greet', cls: 'text-[#ffffff] font-medium' },
      { text: '(_ context.Context, in GreetInput) (Greeting, core.NoErrors) {', cls: 'text-[#c3dee6]' },
    ],
  },
  {
    num: 8,
    tokens: [{ text: '    name := in.Name', cls: 'text-[#d9eff5]' }],
  },
  {
    num: 9,
    tokens: [
      { text: '    if ', cls: 'text-[#69D7E4]' },
      { text: 'name == ', cls: 'text-[#d9eff5]' },
      { text: '""', cls: 'text-[#F4DEC7]' },
      { text: ' { name = ', cls: 'text-[#d9eff5]' },
      { text: '"world"', cls: 'text-[#F4DEC7]' },
      { text: ' }', cls: 'text-[#d9eff5]' },
    ],
  },
  {
    num: 10,
    tokens: [
      { text: '    return ', cls: 'text-[#69D7E4]' },
      { text: 'Greeting{Message: ', cls: 'text-[#d9eff5]' },
      { text: '"Hello, "', cls: 'text-[#F4DEC7]' },
      { text: ' + name + ', cls: 'text-[#d9eff5]' },
      { text: '"!"', cls: 'text-[#F4DEC7]' },
      { text: '}, ', cls: 'text-[#d9eff5]' },
      { text: 'nil', cls: 'text-[#82E1EC]' },
    ],
  },
  { num: 11, tokens: [{ text: '}', cls: 'text-[#89b1be]' }] },
  { num: 12, tokens: [{ text: '' }] },
  {
    num: 13,
    tokens: [{ text: '// Register once, serve everywhere', cls: 'text-[#6d93a1]' }],
  },
  {
    num: 14,
    tokens: [{ text: 'greet := app.', cls: 'text-[#e8f6f9]' }],
  },
  {
    num: 15,
    tokens: [
      { text: '    HTTP', cls: 'text-[#69D7E4]' },
      { text: '(', cls: 'text-[#89b1be]' },
      { text: '"POST /greet"', cls: 'text-[#F4DEC7]' },
      { text: ').', cls: 'text-[#89b1be]' },
    ],
  },
  {
    num: 16,
    tokens: [
      { text: '    CLI', cls: 'text-[#69D7E4]' },
      { text: '(', cls: 'text-[#89b1be]' },
      { text: '"greet"', cls: 'text-[#F4DEC7]' },
      { text: ').', cls: 'text-[#89b1be]' },
    ],
  },
  {
    num: 17,
    tokens: [
      { text: '    MCP', cls: 'text-[#69D7E4]' },
      { text: '(', cls: 'text-[#89b1be]' },
      { text: '"greet"', cls: 'text-[#F4DEC7]' },
      { text: ').', cls: 'text-[#89b1be]' },
    ],
  },
  {
    num: 18,
    tokens: [
      { text: '    WS', cls: 'text-[#69D7E4]' },
      { text: '(', cls: 'text-[#89b1be]' },
      { text: '"greet"', cls: 'text-[#F4DEC7]' },
      { text: ').', cls: 'text-[#89b1be]' },
    ],
  },
  {
    num: 19,
    tokens: [
      { text: '    GRPC', cls: 'text-[#69D7E4]' },
      { text: '(', cls: 'text-[#89b1be]' },
      { text: '"origo.v1.Greeter/Greet"', cls: 'text-[#F4DEC7]' },
      { text: ').', cls: 'text-[#89b1be]' },
    ],
  },
  {
    num: 20,
    tokens: [
      { text: '    Cron', cls: 'text-[#69D7E4]' },
      { text: '(', cls: 'text-[#89b1be]' },
      { text: '"0 9 * * 1-5"', cls: 'text-[#F4DEC7]' },
      { text: ').', cls: 'text-[#89b1be]' },
    ],
  },
  {
    num: 21,
    tokens: [
      { text: '    Doc', cls: 'text-[#69D7E4]' },
      { text: '(core.Doc{Summary: ', cls: 'text-[#c3dee6]' },
      { text: '"Greet someone by name"', cls: 'text-[#F4DEC7]' },
      { text: '}).', cls: 'text-[#c3dee6]' },
    ],
  },
  {
    num: 22,
    tokens: [
      { text: '    Command', cls: 'text-[#69D7E4]' },
      { text: '(Greet)', cls: 'text-[#ffffff] font-medium' },
    ],
  },
];

function Crosshair({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 11 11"
      className={`pointer-events-none absolute z-20 size-[11px] text-fd-muted-foreground/65 ${className}`}
    >
      <path d="M5.5 0v11M0 5.5h11" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

interface AstrolabeProps {
  activeTransport: TransportId;
  onSelectTransport: (id: TransportId) => void;
}

function HalftoneAstrolabeCanvas({ activeTransport, onSelectTransport }: AstrolabeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0.74, y: 0.5, tx: 0.74, ty: 0.5, active: false });
  const activeTransportRef = useRef<TransportId>(activeTransport);
  const redrawRef = useRef<(() => void) | null>(null);
  const [hoveredNode, setHoveredNode] = useState<TransportId | null>(null);

  useEffect(() => {
    activeTransportRef.current = activeTransport;
    redrawRef.current?.();
  }, [activeTransport]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let isDark = document.documentElement.classList.contains('dark');
    let rafId = 0;
    let time = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const getOrigin = () => {
      const compact = width < 960;
      return {
        cx: compact ? width * 0.78 : width * 0.75,
        cy: compact ? height * 0.48 : height * 0.5,
        scale: compact ? Math.min(width, height) * 0.5 : Math.min(width * 0.43, height * 0.76),
      };
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const p = pointerRef.current;
      p.x += (p.tx - p.x) * 0.08;
      p.y += (p.ty - p.y) * 0.08;

      const { cx: baseCx, cy: baseCy, scale } = getOrigin();
      const parallaxX = p.active ? (p.x * width - baseCx) * 0.022 : 0;
      const parallaxY = p.active ? (p.y * height - baseCy) * 0.022 : 0;
      const cx = baseCx + parallaxX;
      const cy = baseCy + parallaxY;

      const primaryRgb = isDark ? '105, 215, 228' : '23, 122, 141';
      const brightRgb = isDark ? '130, 225, 236' : '29, 153, 174';
      const sandRgb = isDark ? '244, 222, 199' : '168, 121, 70';
      const inkRgb = isDark ? '220, 240, 246' : '15, 42, 54';

      const maxR = Math.max(210, scale * 1.04);
      const px = p.x * width;
      const py = p.y * height;

      // Concentric astrolabe rings
      const ringRadii = [0.16, 0.34, 0.54, 0.74, 0.94];
      ctx.save();
      ringRadii.forEach((factor, idx) => {
        const r = maxR * factor;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${primaryRgb}, ${idx === 3 ? (isDark ? 0.24 : 0.22) : (isDark ? 0.11 : 0.1)})`;
        ctx.lineWidth = idx === 3 ? 1 : 0.75;
        ctx.setLineDash(idx === 1 || idx === 4 ? [2, 5] : []);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Cardinal axes
      ctx.beginPath();
      ctx.moveTo(cx - maxR * 1.12, cy);
      ctx.lineTo(cx + maxR * 1.12, cy);
      ctx.moveTo(cx, cy - maxR * 1.12);
      ctx.lineTo(cx, cy + maxR * 1.12);
      ctx.strokeStyle = `rgba(${primaryRgb}, ${isDark ? 0.13 : 0.12})`;
      ctx.lineWidth = 0.75;
      ctx.stroke();

      // Compass ticks along the orbital ring
      const tickR = maxR * 0.74;
      for (let deg = 0; deg < 360; deg += 5) {
        const rad = (deg * Math.PI) / 180;
        const major = deg % 30 === 0;
        const inner = tickR - (major ? 7 : 3);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(rad) * inner, cy + Math.sin(rad) * inner);
        ctx.lineTo(cx + Math.cos(rad) * tickR, cy + Math.sin(rad) * tickR);
        ctx.strokeStyle = `rgba(${primaryRgb}, ${major ? (isDark ? 0.32 : 0.28) : (isDark ? 0.13 : 0.13)})`;
        ctx.lineWidth = major ? 1 : 0.7;
        ctx.stroke();
      }

      // Radial halftone dot matrix
      const activeSpec =
        TRANSPORTS.find((t) => t.id === activeTransportRef.current) ?? DEFAULT_TRANSPORT;
      const activeRad = (activeSpec.angleDeg * Math.PI) / 180;

      const rings = 17;
      for (let ring = 2; ring <= rings; ring++) {
        const t = ring / rings;
        const r = maxR * (0.1 + t * 0.96);
        const circumference = 2 * Math.PI * r;
        const count = Math.max(16, Math.round(circumference / 14.5));
        const slowDrift = reducedMotion ? 0 : time * (ring % 2 === 0 ? 0.012 : -0.008);

        for (let i = 0; i < count; i++) {
          const theta = (i / count) * Math.PI * 2 + slowDrift;
          const x = cx + Math.cos(theta) * r;
          const y = cy + Math.sin(theta) * r;

          if (x < -10 || x > width + 10 || y < -10 || y > height + 10) continue;

          const leftFade = Math.min(1, Math.max(0, (x - width * 0.2) / (width * 0.36)));
          if (leftFade <= 0.02) continue;

          const harmonic = 0.5 + 0.5 * Math.cos(7 * (theta - activeRad));
          const radialBell = Math.sin(Math.min(1, t) * Math.PI);
          const angleDiff = Math.abs(Math.atan2(Math.sin(theta - activeRad), Math.cos(theta - activeRad)));
          const beamBoost = Math.exp(-(angleDiff * angleDiff) / 0.06);

          let pointerBoost = 0;
          if (p.active) {
            const dx = x - px;
            const dy = y - py;
            pointerBoost = Math.exp(-(dx * dx + dy * dy) / (135 * 135));
          }

          const dotRadius =
            0.55 +
            radialBell * 1.15 +
            harmonic * 0.85 * radialBell +
            beamBoost * 1.15 +
            pointerBoost * 1.3;

          const isSandAccent = (ring + i) % 11 === 0 && harmonic > 0.65;
          const baseAlpha = isDark ? 0.16 : 0.17;
          const alpha =
            Math.min(
              isDark ? 0.84 : 0.76,
              baseAlpha + radialBell * 0.2 + harmonic * 0.14 + beamBoost * 0.38 + pointerBoost * 0.34
            ) * leftFade;

          ctx.beginPath();
          ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
          ctx.fillStyle = isSandAccent
            ? `rgba(${sandRgb}, ${Math.min(0.84, alpha * 1.15)})`
            : `rgba(${beamBoost > 0.45 ? brightRgb : primaryRgb}, ${alpha})`;
          ctx.fill();
        }
      }

      // Seven radial transport nodes
      const nodeRingR = maxR * 0.74;
      TRANSPORTS.forEach((tr) => {
        const rad = (tr.angleDeg * Math.PI) / 180;
        const isActive = tr.id === activeTransportRef.current;
        const nx = cx + Math.cos(rad) * nodeRingR;
        const ny = cy + Math.sin(rad) * nodeRingR;

        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(rad) * 14, cy + Math.sin(rad) * 14);
        ctx.lineTo(nx, ny);
        ctx.strokeStyle = isActive
          ? `rgba(${brightRgb}, ${isDark ? 0.72 : 0.65})`
          : `rgba(${primaryRgb}, ${isDark ? 0.15 : 0.14})`;
        ctx.lineWidth = isActive ? 1.4 : 0.8;
        ctx.stroke();

        if (isActive) {
          ctx.beginPath();
          ctx.arc(nx, ny, 9.5, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${brightRgb}, ${isDark ? 0.45 : 0.4})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(nx, ny, isActive ? 4 : 2.6, 0, Math.PI * 2);
        ctx.fillStyle = isActive
          ? `rgba(${brightRgb}, 1)`
          : `rgba(${primaryRgb}, ${isDark ? 0.55 : 0.5})`;
        ctx.fill();

        const labelR = nodeRingR + 18;
        const lx = cx + Math.cos(rad) * labelR;
        const ly = cy + Math.sin(rad) * labelR;
        ctx.font = `${isActive ? '600' : '500'} 10px "JetBrains Mono", ui-monospace, monospace`;
        ctx.textAlign = Math.cos(rad) >= -0.15 ? 'left' : 'right';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = isActive
          ? `rgba(${inkRgb}, ${isDark ? 0.96 : 0.95})`
          : `rgba(${inkRgb}, ${isDark ? 0.46 : 0.52})`;
        ctx.fillText(tr.short, lx, ly);
      });

      // Center origin point (clean reticle, no floating coordinate text)
      ctx.beginPath();
      ctx.arc(cx, cy, 13, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${brightRgb}, ${isDark ? 0.68 : 0.62})`;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${sandRgb}, 0.95)`;
      ctx.fill();

      ctx.restore();
    };

    const tick = () => {
      time += 0.016;
      draw();
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    resize();
    redrawRef.current = draw;
    draw();
    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reducedMotion) draw();
    });
    resizeObserver.observe(container);

    const themeObserver = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains('dark');
      if (reducedMotion) draw();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerRef.current.tx = (e.clientX - rect.left) / Math.max(1, rect.width);
      pointerRef.current.ty = (e.clientY - rect.top) / Math.max(1, rect.height);
      pointerRef.current.active = true;

      const { cx, cy, scale } = getOrigin();
      const maxR = Math.max(210, scale * 1.04);
      const nodeRingR = maxR * 0.74;
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      let hit: TransportId | null = null;
      for (const tr of TRANSPORTS) {
        const rad = (tr.angleDeg * Math.PI) / 180;
        const nx = cx + Math.cos(rad) * nodeRingR;
        const ny = cy + Math.sin(rad) * nodeRingR;
        if (Math.hypot(mx - nx, my - ny) <= 24) {
          hit = tr.id;
          break;
        }
      }
      setHoveredNode(hit);
      if (reducedMotion) draw();
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
      setHoveredNode(null);
    };

    const onClick = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const { cx, cy, scale } = getOrigin();
      const maxR = Math.max(210, scale * 1.04);
      const nodeRingR = maxR * 0.74;
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      for (const tr of TRANSPORTS) {
        const rad = (tr.angleDeg * Math.PI) / 180;
        const nx = cx + Math.cos(rad) * nodeRingR;
        const ny = cy + Math.sin(rad) * nodeRingR;
        if (Math.hypot(mx - nx, my - ny) <= 24) {
          onSelectTransport(tr.id);
          break;
        }
      }
    };

    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);
    container.addEventListener('click', onClick);

    return () => {
      redrawRef.current = null;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      container.removeEventListener('click', onClick);
    };
  }, [onSelectTransport]);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 overflow-hidden ${hoveredNode ? 'cursor-pointer' : ''}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block size-full" />
      <div className="origo-hero-veil pointer-events-none absolute inset-0" />
    </div>
  );
}

export function Landing({ docsRoute }: LandingProps) {
  const [activeId, setActiveId] = useState<TransportId>('http');
  const [copiedInstall, setCopiedInstall] = useState(false);
  const [copiedWire, setCopiedWire] = useState(false);

  const active = TRANSPORTS.find((t) => t.id === activeId) ?? DEFAULT_TRANSPORT;

  const handleSelectTransport = useCallback((id: TransportId) => {
    setActiveId(id);
    setCopiedWire(false);
  }, []);

  const copyText = async (text: string, setFlag: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      setFlag(true);
      window.setTimeout(() => setFlag(false), 1600);
    } catch {
      setFlag(false);
    }
  };

  return (
    <div className="origo-blueprint relative flex flex-1 flex-col overflow-x-clip bg-fd-background text-fd-foreground">
      <div className="relative mx-auto flex w-full max-w-[1220px] flex-1 flex-col border-x border-fd-border">
        {/* Hero */}
        <section className="origo-drafting-grid relative border-b border-fd-border">
          <Crosshair className="-bottom-[5.5px] -left-[5.5px]" />
          <Crosshair className="-bottom-[5.5px] -right-[5.5px]" />

          <HalftoneAstrolabeCanvas
            activeTransport={activeId}
            onSelectTransport={handleSelectTransport}
          />

          <div className="relative z-10 grid lg:grid-cols-12">
            <div className="px-6 pb-16 pt-14 sm:px-10 sm:pb-20 sm:pt-20 lg:col-span-7 lg:px-12 lg:py-24">
              <div className="inline-flex items-center gap-2.5 border border-fd-border bg-fd-background/90 px-3 py-1 backdrop-blur-xs">
                <span className="size-1.5 rounded-full bg-[var(--origo-accent)]" aria-hidden="true" />
                <span className="origo-mono text-[11px] tracking-[0.08em] text-fd-muted-foreground">
                  <em className="origo-serif text-[15px] italic tracking-normal text-fd-foreground">
                    ŏrīgo
                  </em>{' '}
                  · Go 1.27+ · Zero dependencies
                </span>
              </div>

              <h1 className="mt-7 text-[2.85rem] font-semibold leading-[1.02] tracking-[-0.035em] text-fd-foreground sm:text-[3.9rem] lg:text-[4.5rem]">
                One{' '}
                <em className="origo-serif font-normal italic tracking-[-0.01em] text-[var(--origo-accent)]">
                  origin.
                </em>
                <br />
                Every transport.
              </h1>

              <p className="mt-6 max-w-[52ch] text-[1.02rem] leading-[1.7] text-fd-muted-foreground sm:text-[1.08rem]">
                Write a typed Go command once.{' '}
                <strong className="font-medium text-fd-foreground">Origo</strong> compiles input
                binding, validation, middleware, OpenAPI 3.1, protobuf, and typed errors at{' '}
                <code className="origo-mono border border-fd-border bg-fd-card px-1.5 py-0.5 text-[0.86em] text-fd-foreground">
                  Build()
                </code>
                , then serves it across HTTP, CLI, MCP, WebSocket, gRPC, Cron, and direct Go calls.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href={`${docsRoute}/tutorials/quickstart`}
                  className="inline-flex items-center gap-2.5 bg-fd-primary px-6 py-3 text-sm font-medium text-fd-primary-foreground transition-opacity hover:opacity-90"
                >
                  <span>Quickstart</span>
                  <span className="origo-mono text-xs" aria-hidden="true">
                    →
                  </span>
                </a>
                <a
                  href={docsRoute}
                  className="inline-flex items-center gap-2 border border-fd-border bg-fd-background/90 px-5 py-3 text-sm font-medium text-fd-foreground backdrop-blur-xs transition-colors hover:border-[var(--origo-accent)] hover:bg-fd-card"
                >
                  <span>Browse Docs</span>
                </a>
                <a
                  href="https://pkg.go.dev/github.com/go-origo/origo/core"
                  target="_blank"
                  rel="noreferrer"
                  className="origo-mono inline-flex items-center gap-1 px-3 py-3 text-xs tracking-wide text-fd-muted-foreground transition-colors hover:text-fd-foreground"
                >
                  <span>GoDoc</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => copyText('go get github.com/go-origo/origo', setCopiedInstall)}
                  className="group inline-flex max-w-full items-center gap-3 border border-fd-border bg-fd-card/90 px-4 py-2.5 text-left backdrop-blur-xs transition-colors hover:border-[var(--origo-accent)]"
                  title="Copy go get install command"
                >
                  <span className="origo-mono select-none text-xs text-[var(--origo-accent)]">$</span>
                  <span className="origo-mono truncate text-xs text-fd-foreground sm:text-[13px]">
                    go get github.com/go-origo/origo
                  </span>
                  <span className="origo-mono ml-1 border-l border-fd-border pl-3 text-[10.5px] tracking-wider text-fd-muted-foreground uppercase transition-colors group-hover:text-[var(--origo-accent)]">
                    {copiedInstall ? 'Copied ✓' : 'Copy'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* I. Interactive 7-transport switcher */}
        <section id="transports" className="relative border-b border-fd-border">
          <Crosshair className="-bottom-[5.5px] -left-[5.5px]" />
          <Crosshair className="-bottom-[5.5px] -right-[5.5px]" />

          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-fd-border px-6 py-7 sm:px-10">
            <div className="flex items-baseline gap-4">
              <span className="origo-serif text-4xl italic leading-none text-[var(--origo-accent)] sm:text-5xl">
                I.
              </span>
              <h2 className="text-xl font-semibold tracking-tight text-fd-foreground sm:text-2xl">
                One Go command, seven transports.
              </h2>
            </div>
            <span className="origo-mono text-xs text-fd-muted-foreground">
              Switch channels to inspect the wire output
            </span>
          </div>

          <div className="grid lg:grid-cols-12">
            {/* Pinned Go command */}
            <div className="flex flex-col border-b border-fd-border lg:col-span-5 lg:border-b-0 lg:border-r">
              <div className="origo-code-bar flex items-center justify-between px-4 py-2.5 text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="size-2 rounded-full bg-[#69D7E4]" aria-hidden="true" />
                  <span className="origo-mono text-[12px] text-[#d9f3f8]">main.go</span>
                </div>
                <span className="origo-mono text-[11px] text-[#7ca4b2]">
                  1 command · 7 transports
                </span>
              </div>

              <div className="origo-code-surface flex-1 overflow-x-auto py-4">
                <pre className="origo-mono text-[12px] leading-[1.68]">
                  <code>
                    {ORIGIN_CODE_LINES.map((line) => {
                      const isHighlighted = line.num === active.highlightLine;
                      return (
                        <div
                          key={line.num}
                          className={`flex px-4 transition-colors duration-200 ${
                            isHighlighted
                              ? 'border-l-2 border-[#69D7E4] bg-[#69D7E4]/14 pl-[14px]'
                              : 'border-l-2 border-transparent pl-[14px]'
                          }`}
                        >
                          <span className="mr-4 w-5 shrink-0 select-none text-right text-[11px] text-[#4c7180]">
                            {line.num}
                          </span>
                          <span className="whitespace-pre">
                            {line.tokens.map((tok, i) => (
                              <span key={i} className={tok.cls}>
                                {tok.text}
                              </span>
                            ))}
                          </span>
                        </div>
                      );
                    })}
                  </code>
                </pre>
              </div>

              <div className="flex items-center justify-between border-t border-fd-border bg-fd-card/50 px-4 py-2.5 origo-mono text-[11px] text-fd-muted-foreground">
                <span>Shared auth, middleware, and validation</span>
                <span className="text-[var(--origo-accent)]">7 bindings</span>
              </div>
            </div>

            {/* Interactive transport output */}
            <div className="flex flex-col lg:col-span-7">
              <div
                role="tablist"
                aria-label="Origo transports"
                className="flex overflow-x-auto border-b border-fd-border bg-fd-card/40"
              >
                {TRANSPORTS.map((t) => {
                  const selected = t.id === activeId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => handleSelectTransport(t.id)}
                      className={`origo-mono relative flex shrink-0 items-center border-r border-fd-border px-4 py-3 text-xs tracking-wide transition-colors ${
                        selected
                          ? 'bg-fd-background font-medium text-fd-foreground'
                          : 'text-fd-muted-foreground hover:bg-fd-card hover:text-fd-foreground'
                      }`}
                    >
                      <span>{t.short}</span>
                      {selected && (
                        <span
                          className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--origo-accent)]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border px-5 py-3.5 sm:px-6">
                <div>
                  <div className="text-sm font-semibold text-fd-foreground">{active.label}</div>
                  <div className="origo-mono mt-0.5 text-[11.5px] text-fd-muted-foreground">
                    {active.protocol}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(active.requestCode, setCopiedWire)}
                  className="origo-mono border border-fd-border bg-fd-card px-2.5 py-1 text-[10.5px] tracking-wider text-fd-muted-foreground uppercase transition-colors hover:border-[var(--origo-accent)] hover:text-fd-foreground"
                >
                  {copiedWire ? 'Copied ✓' : 'Copy'}
                </button>
              </div>

              <div className="flex flex-1 flex-col divide-y divide-fd-border">
                <div className="grid divide-y divide-fd-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                  <div className="p-5 sm:px-6">
                    <div className="origo-mono mb-2.5 text-[10.5px] tracking-[0.1em] text-[var(--origo-accent)] uppercase">
                      {active.requestLabel}
                    </div>
                    <pre className="origo-code-surface overflow-x-auto border border-[#1a303b] p-3.5 origo-mono text-[11.5px] leading-relaxed text-[#e4f4f7]">
                      <code>{active.requestCode}</code>
                    </pre>
                  </div>

                  <div className="p-5 sm:px-6">
                    <div className="origo-mono mb-2.5 text-[10.5px] tracking-[0.1em] text-fd-muted-foreground uppercase">
                      {active.responseLabel}
                    </div>
                    <pre className="origo-code-surface overflow-x-auto border border-[#1a303b] p-3.5 origo-mono text-[11.5px] leading-relaxed text-[#F4DEC7]">
                      <code>{active.responseCode}</code>
                    </pre>
                  </div>
                </div>

                <div className="flex-1 bg-fd-card/30 p-5 sm:px-6">
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="origo-mono text-[10.5px] tracking-[0.1em] text-fd-muted-foreground uppercase">
                      {active.artifactLabel}
                    </span>
                    <span className="origo-mono border border-fd-border bg-fd-background px-2 py-0.5 text-[10.5px] text-[var(--origo-accent)]">
                      {active.artifactBadge}
                    </span>
                  </div>
                  <pre className="origo-code-surface overflow-x-auto border border-[#1a303b] p-3.5 origo-mono text-[11.5px] leading-relaxed text-[#b9dce6]">
                    <code>{active.artifactCode}</code>
                  </pre>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-fd-border bg-fd-card/50 px-5 py-2.5 sm:px-6">
                <span className="origo-mono text-[11px] text-fd-muted-foreground">
                  Line {active.highlightLine} in <code className="text-fd-foreground">main.go</code>
                </span>
                <a
                  href={`${docsRoute}${active.docPath}`}
                  className="origo-mono inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--origo-accent)] transition-opacity hover:opacity-80"
                >
                  <span>Read {active.docLabel}</span>
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* II. Startup checks & fail-closed design */}
        <section className="relative border-b border-fd-border">
          <Crosshair className="-bottom-[5.5px] -left-[5.5px]" />
          <Crosshair className="-bottom-[5.5px] -right-[5.5px]" />

          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-fd-border px-6 py-7 sm:px-10">
            <div className="flex items-baseline gap-4">
              <span className="origo-serif text-4xl italic leading-none text-[var(--origo-accent)] sm:text-5xl">
                II.
              </span>
              <h2 className="text-xl font-semibold tracking-tight text-fd-foreground sm:text-2xl">
                Checked at startup. Safe by default.
              </h2>
            </div>
          </div>

          <div className="grid divide-y divide-fd-border md:grid-cols-3 md:divide-x md:divide-y-0">
            <article className="flex flex-col justify-between p-6 sm:p-8">
              <div>
                <h3 className="text-lg font-semibold tracking-tight text-fd-foreground">
                  One pipeline everywhere
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">
                  Auth resolvers, middleware, validation, and typed errors behave the same way
                  across every channel without writing glue code.
                </p>

                <div className="origo-code-surface mt-5 border border-[#1a303b] p-3.5 origo-mono text-[11px] leading-[1.68] text-[#cde7ee]">
                  <div className="mb-2 border-b border-[#1a303b] pb-1.5 text-[10px] tracking-wider text-[#69D7E4] uppercase">
                    core.NotFound → every channel
                  </div>
                  <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
                    <span className="text-[#7ca4b2]">HTTP</span>
                    <span className="text-[#F4DEC7]">404 application/problem+json</span>
                    <span className="text-[#7ca4b2]">CLI</span>
                    <span className="text-[#e4f4f7]">stderr + exit code 5</span>
                    <span className="text-[#7ca4b2]">gRPC</span>
                    <span className="text-[#e4f4f7]">codes.NotFound</span>
                    <span className="text-[#7ca4b2]">WS</span>
                    <span className="text-[#e4f4f7]">category: &quot;not_found&quot;</span>
                    <span className="text-[#7ca4b2]">MCP</span>
                    <span className="text-[#e4f4f7]">isError: true</span>
                  </div>
                </div>
              </div>

              <a
                href={`${docsRoute}/explanation/execution-pipeline`}
                className="origo-mono mt-6 inline-flex items-center gap-1.5 text-xs text-[var(--origo-accent)] transition-opacity hover:opacity-80"
              >
                <span>Execution pipeline</span>
                <span aria-hidden="true">→</span>
              </a>
            </article>

            <article className="flex flex-col justify-between p-6 sm:p-8">
              <div>
                <h3 className="text-lg font-semibold tracking-tight text-fd-foreground">
                  Fail-closed inputs
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">
                  Unknown JSON keys and protobuf fields are rejected, server dependencies can never
                  be spoofed by callers, and undeclared errors stay private.
                </p>

                <div className="origo-code-surface mt-5 border border-[#1a303b] p-3.5 origo-mono text-[11px] leading-[1.6] text-[#cde7ee]">
                  <div className="mb-2 border-b border-[#1a303b] pb-1.5 text-[10px] tracking-wider text-[#F4DEC7] uppercase">
                    POST /todos · unknown key rejected
                  </div>
                  <pre className="overflow-x-auto text-[11px]">
                    <code>{`← 400 Bad Request
{
  "code": "invalid_body",
  "detail": "unknown field \"role\"",
  "status": 400
}`}</code>
                  </pre>
                </div>
              </div>

              <a
                href={`${docsRoute}/reference/error-mapping`}
                className="origo-mono mt-6 inline-flex items-center gap-1.5 text-xs text-[var(--origo-accent)] transition-opacity hover:opacity-80"
              >
                <span>Error mapping &amp; codes</span>
                <span aria-hidden="true">→</span>
              </a>
            </article>

            <article className="flex flex-col justify-between p-6 sm:p-8">
              <div>
                <h3 className="text-lg font-semibold tracking-tight text-fd-foreground">
                  Errors caught at Build()
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">
                  Unbound exported fields, invalid tags, duplicate routes, and missing auth rules
                  fail fast with exact{' '}
                  <code className="origo-mono text-xs text-fd-foreground">file:line</code>{' '}
                  diagnostics before opening a port.
                </p>

                <div className="origo-code-surface mt-5 border border-[#1a303b] p-3.5 origo-mono text-[11px] leading-[1.6] text-[#cde7ee]">
                  <div className="mb-2 border-b border-[#1a303b] pb-1.5 text-[10px] tracking-wider text-[#69D7E4] uppercase">
                    $ go run .
                  </div>
                  <pre className="overflow-x-auto text-[11px]">
                    <code>
                      <span className="text-[#F4DEC7]">todos/create.go:42:</span>
                      {' unbound input field "TenantID"\n'}
                      <span className="text-[#F4DEC7]">todos/delete.go:19:</span>
                      {' route missing auth policy\n'}
                      <span className="text-[#7ca4b2]">exit status 1</span>
                    </code>
                  </pre>
                </div>
              </div>

              <a
                href={`${docsRoute}/explanation/architecture`}
                className="origo-mono mt-6 inline-flex items-center gap-1.5 text-xs text-[var(--origo-accent)] transition-opacity hover:opacity-80"
              >
                <span>Architecture &amp; design</span>
                <span aria-hidden="true">→</span>
              </a>
            </article>
          </div>
        </section>

        {/* III. Benchmarks */}
        <section className="relative border-b border-fd-border">
          <Crosshair className="-bottom-[5.5px] -left-[5.5px]" />
          <Crosshair className="-bottom-[5.5px] -right-[5.5px]" />

          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-fd-border px-6 py-7 sm:px-10">
            <div className="flex items-baseline gap-4">
              <span className="origo-serif text-4xl italic leading-none text-[var(--origo-accent)] sm:text-5xl">
                III.
              </span>
              <h2 className="text-xl font-semibold tracking-tight text-fd-foreground sm:text-2xl">
                Compiled once. Minimal runtime overhead.
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 divide-y divide-fd-border sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
            <div className="p-6 sm:p-7">
              <div className="origo-mono text-[10.5px] tracking-[0.08em] text-fd-muted-foreground uppercase">
                GET /ping
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="origo-mono text-3xl font-semibold tracking-tight text-fd-foreground sm:text-[2.05rem]">
                  187,524
                </span>
                <span className="origo-mono text-xs text-[var(--origo-accent)]">req/s</span>
              </div>
              <div className="mt-4 h-[3px] w-full bg-fd-border">
                <div className="h-full w-[94%] bg-[var(--origo-accent)]" />
              </div>
              <p className="mt-3 text-xs text-fd-muted-foreground">
                Standalone server over loopback TCP.
              </p>
            </div>

            <div className="p-6 sm:p-7">
              <div className="origo-mono text-[10.5px] tracking-[0.08em] text-fd-muted-foreground uppercase">
                POST /jobs
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="origo-mono text-3xl font-semibold tracking-tight text-fd-foreground sm:text-[2.05rem]">
                  140,864
                </span>
                <span className="origo-mono text-xs text-[var(--origo-accent)]">req/s</span>
              </div>
              <div className="mt-4 h-[3px] w-full bg-fd-border">
                <div className="h-full w-[76%] bg-[var(--origo-accent)]" />
              </div>
              <p className="mt-3 text-xs text-fd-muted-foreground">
                Strict JSON decode, validation, and encode.
              </p>
            </div>

            <div className="p-6 sm:p-7">
              <div className="origo-mono text-[10.5px] tracking-[0.08em] text-fd-muted-foreground uppercase">
                Median latency
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="origo-mono text-3xl font-semibold tracking-tight text-fd-foreground sm:text-[2.05rem]">
                  0.30
                </span>
                <span className="origo-mono text-xs text-[var(--origo-accent)]">ms p50</span>
              </div>
              <div className="mt-4 flex items-center gap-1">
                {Array.from({ length: 16 }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-[5px] flex-1 ${
                      idx < 3 ? 'bg-[var(--origo-accent)]' : 'bg-fd-border'
                    }`}
                  />
                ))}
              </div>
              <p className="mt-3 text-xs text-fd-muted-foreground">
                <strong className="origo-mono font-medium text-fd-foreground">30.7 allocs</strong>{' '}
                per request on POST /jobs.
              </p>
            </div>

            <div className="p-6 sm:p-7">
              <div className="origo-mono text-[10.5px] tracking-[0.08em] text-fd-muted-foreground uppercase">
                MCP tools/call
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="origo-mono text-3xl font-semibold tracking-tight text-fd-foreground sm:text-[2.05rem]">
                  83,947
                </span>
                <span className="origo-mono text-xs text-[var(--origo-accent)]">req/s</span>
              </div>
              <div className="mt-4 h-[3px] w-full bg-fd-border">
                <div className="h-full w-[58%] bg-[var(--origo-sand-accent)]" />
              </div>
              <p className="mt-3 text-xs text-fd-muted-foreground">
                Streamable HTTP with{' '}
                <strong className="origo-mono font-medium text-fd-foreground">0 external deps</strong>
                .
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-fd-border bg-fd-card/40 px-6 py-3 origo-mono text-[11px] text-fd-muted-foreground sm:px-10">
            <span>Median of repeated runs on Go 1.27</span>
            <a
              href={`${docsRoute}/reference/benchmarks`}
              className="text-fd-foreground transition-colors hover:text-[var(--origo-accent)]"
            >
              Compare vs net/http, chi, gin, echo, huma →
            </a>
          </div>
        </section>

        {/* IV. Documentation index */}
        <section className="relative">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-fd-border px-6 py-7 sm:px-10">
            <div className="flex items-baseline gap-4">
              <span className="origo-serif text-4xl italic leading-none text-[var(--origo-accent)] sm:text-5xl">
                IV.
              </span>
              <h2 className="text-xl font-semibold tracking-tight text-fd-foreground sm:text-2xl">
                Documentation
              </h2>
            </div>
            <a
              href={docsRoute}
              className="origo-mono inline-flex items-center gap-1.5 text-xs text-fd-muted-foreground transition-colors hover:text-fd-foreground"
            >
              <span>Browse all</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>

          <div className="grid divide-y divide-fd-border sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
            <div className="p-6 sm:p-7">
              <div className="origo-mono text-[11px] font-medium tracking-[0.08em] text-[var(--origo-accent)] uppercase">
                Tutorials
              </div>
              <p className="mt-1 text-xs text-fd-muted-foreground">Start from scratch</p>
              <ul className="mt-5 space-y-2.5 text-sm">
                {[
                  { label: 'Quickstart', path: '/tutorials/quickstart' },
                  { label: 'Build a service', path: '/tutorials/build-a-service' },
                ].map((item) => (
                  <li key={item.path}>
                    <a
                      href={`${docsRoute}${item.path}`}
                      className="group flex items-center justify-between text-fd-foreground transition-colors hover:text-[var(--origo-accent)]"
                    >
                      <span>{item.label}</span>
                      <span className="origo-mono text-xs opacity-40 transition-opacity group-hover:opacity-100">
                        →
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 sm:p-7">
              <div className="origo-mono text-[11px] font-medium tracking-[0.08em] text-[var(--origo-accent)] uppercase">
                How-to guides
              </div>
              <p className="mt-1 text-xs text-fd-muted-foreground">Channels &amp; everyday tasks</p>
              <ul className="mt-5 space-y-2 text-sm">
                {[
                  { label: 'HTTP & OpenAPI', path: '/how-to/http-openapi' },
                  { label: 'CLI & Help', path: '/how-to/cli' },
                  { label: 'MCP Server', path: '/how-to/mcp' },
                  { label: 'WebSocket', path: '/how-to/websocket' },
                  { label: 'Unary gRPC', path: '/how-to/grpc' },
                  { label: 'Cron Jobs', path: '/how-to/cron' },
                  { label: 'Testing', path: '/how-to/testing' },
                ].map((item) => (
                  <li key={item.path}>
                    <a
                      href={`${docsRoute}${item.path}`}
                      className="group flex items-center justify-between text-fd-foreground transition-colors hover:text-[var(--origo-accent)]"
                    >
                      <span>{item.label}</span>
                      <span className="origo-mono text-xs opacity-40 transition-opacity group-hover:opacity-100">
                        →
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 sm:p-7">
              <div className="origo-mono text-[11px] font-medium tracking-[0.08em] text-[var(--origo-accent)] uppercase">
                Reference
              </div>
              <p className="mt-1 text-xs text-fd-muted-foreground">Options, tags &amp; codes</p>
              <ul className="mt-5 space-y-2.5 text-sm">
                {[
                  { label: 'Installation', path: '/reference/installation' },
                  { label: 'Configuration', path: '/reference/configuration' },
                  { label: 'Struct Tags & Rules', path: '/reference/struct-tags' },
                  { label: 'Error Mapping', path: '/reference/error-mapping' },
                  { label: 'Benchmarks', path: '/reference/benchmarks' },
                ].map((item) => (
                  <li key={item.path}>
                    <a
                      href={`${docsRoute}${item.path}`}
                      className="group flex items-center justify-between text-fd-foreground transition-colors hover:text-[var(--origo-accent)]"
                    >
                      <span>{item.label}</span>
                      <span className="origo-mono text-xs opacity-40 transition-opacity group-hover:opacity-100">
                        →
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 sm:p-7">
              <div className="origo-mono text-[11px] font-medium tracking-[0.08em] text-[var(--origo-accent)] uppercase">
                Explanation
              </div>
              <p className="mt-1 text-xs text-fd-muted-foreground">How Origo works</p>
              <ul className="mt-5 space-y-2.5 text-sm">
                {[
                  { label: 'Architecture', path: '/explanation/architecture' },
                  { label: 'Execution Pipeline', path: '/explanation/execution-pipeline' },
                ].map((item) => (
                  <li key={item.path}>
                    <a
                      href={`${docsRoute}${item.path}`}
                      className="group flex items-center justify-between text-fd-foreground transition-colors hover:text-[var(--origo-accent)]"
                    >
                      <span>{item.label}</span>
                      <span className="origo-mono text-xs opacity-40 transition-opacity group-hover:opacity-100">
                        →
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Closing CTA */}
          <div className="origo-drafting-grid relative flex flex-wrap items-center justify-between gap-6 border-t border-fd-border px-6 py-10 sm:px-10">
            <Crosshair className="-left-[5.5px] -top-[5.5px]" />
            <Crosshair className="-right-[5.5px] -top-[5.5px]" />
            <div>
              <p className="origo-serif text-3xl italic tracking-tight text-fd-foreground sm:text-4xl">
                Write once. <span className="text-[var(--origo-accent)]">Run everywhere.</span>
              </p>
              <p className="origo-mono mt-1.5 text-xs text-fd-muted-foreground">
                go get github.com/go-origo/origo · MIT License
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`${docsRoute}/tutorials/quickstart`}
                className="inline-flex items-center gap-2 bg-fd-primary px-6 py-2.5 text-sm font-medium text-fd-primary-foreground transition-opacity hover:opacity-90"
              >
                <span>Start the Quickstart</span>
                <span className="origo-mono text-xs" aria-hidden="true">
                  →
                </span>
              </a>
              <a
                href="https://github.com/go-origo/origo"
                target="_blank"
                rel="noreferrer"
                className="border border-fd-border bg-fd-background px-5 py-2.5 text-sm font-medium text-fd-foreground transition-colors hover:border-[var(--origo-accent)]"
              >
                GitHub ↗
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
