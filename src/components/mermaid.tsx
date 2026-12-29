import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

type MermaidTheme = 'light' | 'dark';

interface Transform {
  x: number;
  y: number;
  scale: number;
}

const DEFAULT_TRANSFORM: Transform = { x: 0, y: 0, scale: 1 };
const MIN_SCALE = 0.4;
const MAX_SCALE = 5;
const ZOOM_STEP = 1.25;

let renderQueue: Promise<void> = Promise.resolve();

function clampScale(scale: number) {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
}

function diagramLabel(chart: string): string {
  const first = chart.trim().split(/\s+/)[0]?.toLowerCase() ?? '';
  if (first === 'flowchart' || first === 'graph') return 'Flowchart';
  if (first === 'sequencediagram') return 'Sequence';
  if (first === 'statediagram' || first === 'statediagram-v2') return 'State';
  if (first === 'erdiagram') return 'ER Diagram';
  if (first === 'classdiagram') return 'Class';
  return 'Diagram';
}

function getThemeVars(theme: MermaidTheme) {
  if (theme === 'dark') {
    return {
      darkMode: true,
      background: 'transparent',
      fontFamily: "var(--origo-font-mono, 'JetBrains Mono', ui-monospace, monospace)",
      fontSize: '13px',
      primaryColor: '#0e222b',
      primaryBorderColor: '#69d7e4',
      primaryTextColor: '#e6f6f9',
      secondaryColor: '#111b22',
      secondaryBorderColor: '#3bbcd0',
      secondaryTextColor: '#dbe8ee',
      tertiaryColor: '#231b13',
      tertiaryBorderColor: '#f4dec7',
      tertiaryTextColor: '#f4dec7',
      lineColor: '#69d7e4',
      textColor: '#e6f6f9',
      mainBkg: '#0e222b',
      nodeBorder: '#69d7e4',
      clusterBkg: 'rgba(14, 34, 43, 0.5)',
      clusterBorder: '#1d99ae',
      titleColor: '#69d7e4',
      edgeLabelBackground: '#09141a',
      actorBkg: '#0e222b',
      actorBorder: '#69d7e4',
      actorTextColor: '#e6f6f9',
      actorLineColor: '#3bbcd0',
      signalColor: '#a4ebf3',
      signalTextColor: '#e6f6f9',
      labelBoxBkgColor: '#0d1c24',
      labelBoxBorderColor: '#1d99ae',
      labelTextColor: '#e6f6f9',
      loopTextColor: '#69d7e4',
      noteBkgColor: '#231b13',
      noteBorderColor: '#f4dec7',
      noteTextColor: '#f4dec7',
      activationBkgColor: '#13313d',
      activationBorderColor: '#69d7e4',
    };
  }

  return {
    darkMode: false,
    background: 'transparent',
    fontFamily: "var(--origo-font-mono, 'JetBrains Mono', ui-monospace, monospace)",
    fontSize: '13px',
    primaryColor: '#ecfbfe',
    primaryBorderColor: '#177a8d',
    primaryTextColor: '#0a1f28',
    secondaryColor: '#f8fafc',
    secondaryBorderColor: '#64748b',
    secondaryTextColor: '#0f172a',
    tertiaryColor: '#fbf2e6',
    tertiaryBorderColor: '#9e7346',
    tertiaryTextColor: '#0a1f28',
    lineColor: '#177a8d',
    textColor: '#0a1f28',
    mainBkg: '#ecfbfe',
    nodeBorder: '#177a8d',
    clusterBkg: 'rgba(236, 251, 254, 0.5)',
    clusterBorder: '#3bbcd0',
    titleColor: '#177a8d',
    edgeLabelBackground: '#ffffff',
    actorBkg: '#ecfbfe',
    actorBorder: '#177a8d',
    actorTextColor: '#0a1f28',
    actorLineColor: '#1d99ae',
    signalColor: '#156172',
    signalTextColor: '#0a1f28',
    labelBoxBkgColor: '#f8fafc',
    labelBoxBorderColor: '#3bbcd0',
    labelTextColor: '#0a1f28',
    loopTextColor: '#177a8d',
    noteBkgColor: '#fbf2e6',
    noteBorderColor: '#9e7346',
    noteTextColor: '#0a1f28',
    activationBkgColor: '#cff5f9',
    activationBorderColor: '#177a8d',
  };
}

function readTheme(): MermaidTheme {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

interface ViewportProps {
  svg: string | null;
  chart: string;
  label: string;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
}

function MermaidViewport({ svg, chart, label, fullscreen, onToggleFullscreen }: ViewportProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<{ dist: number; cx: number; cy: number } | null>(null);
  const [transform, setTransform] = useState<Transform>(DEFAULT_TRANSFORM);
  const [dragging, setDragging] = useState(false);
  const [copied, setCopied] = useState(false);

  const reset = useCallback(() => {
    setTransform(DEFAULT_TRANSFORM);
  }, []);

  const zoomAt = useCallback((factor: number, clientX?: number, clientY?: number) => {
    setTransform((prev) => {
      const nextScale = clampScale(prev.scale * factor);
      if (nextScale === prev.scale) return prev;
      const el = viewportRef.current;
      if (!el || clientX === undefined || clientY === undefined) {
        return { ...prev, scale: nextScale };
      }
      const rect = el.getBoundingClientRect();
      const px = clientX - (rect.left + rect.width / 2);
      const py = clientY - (rect.top + rect.height / 2);
      const ratio = nextScale / prev.scale;
      return {
        x: px - (px - prev.x) * ratio,
        y: py - (py - prev.y) * ratio,
        scale: nextScale,
      };
    });
  }, []);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(chart.trim());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  }, [chart]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (!fullscreen && !e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const factor = Math.exp(-e.deltaY * 0.0022);
      zoomAt(factor, e.clientX, e.clientY);
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [fullscreen, zoomAt]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onToggleFullscreen();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        zoomAt(ZOOM_STEP);
      } else if (e.key === '-') {
        e.preventDefault();
        zoomAt(1 / ZOOM_STEP);
      } else if (e.key === '0') {
        e.preventDefault();
        reset();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fullscreen, onToggleFullscreen, reset, zoomAt]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointersRef.current.size === 1) {
      setDragging(true);
      pinchRef.current = null;
    } else if (pointersRef.current.size === 2) {
      const [a, b] = Array.from(pointersRef.current.values());
      pinchRef.current = {
        dist: Math.hypot(b.x - a.x, b.y - a.y),
        cx: (a.x + b.x) / 2,
        cy: (a.y + b.y) / 2,
      };
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const prev = pointersRef.current.get(e.pointerId);
    if (!prev) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      setTransform((t) => ({ ...t, x: t.x + dx, y: t.y + dy }));
      return;
    }

    if (pointersRef.current.size === 2) {
      const [a, b] = Array.from(pointersRef.current.values());
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      const cx = (a.x + b.x) / 2;
      const cy = (a.y + b.y) / 2;
      const last = pinchRef.current;
      if (last && last.dist > 0) {
        const factor = dist / last.dist;
        const panX = cx - last.cx;
        const panY = cy - last.cy;
        setTransform((t) => {
          const nextScale = clampScale(t.scale * factor);
          const el = viewportRef.current;
          if (!el) return { x: t.x + panX, y: t.y + panY, scale: nextScale };
          const rect = el.getBoundingClientRect();
          const px = cx - (rect.left + rect.width / 2);
          const py = cy - (rect.top + rect.height / 2);
          const ratio = nextScale / t.scale;
          return {
            x: px - (px - t.x) * ratio + panX,
            y: py - (py - t.y) * ratio + panY,
            scale: nextScale,
          };
        });
      }
      pinchRef.current = { dist, cx, cy };
    }
  };

  const endPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      setDragging(false);
    }
  };

  const onDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (transform.scale !== 1 || transform.x !== 0 || transform.y !== 0) {
      reset();
    } else {
      zoomAt(1.75, e.clientX, e.clientY);
    }
  };

  const isModified = transform.scale !== 1 || transform.x !== 0 || transform.y !== 0;
  const pct = Math.round(transform.scale * 100);

  return (
    <div className={fullscreen ? 'origo-mermaid-modal-shell' : 'origo-mermaid-shell'}>
      <div className="origo-mermaid-toolbar">
        <span className="origo-mermaid-label">{label}</span>
        <div className="origo-mermaid-controls">
          <button
            type="button"
            className="origo-mermaid-btn"
            onClick={() => zoomAt(1 / ZOOM_STEP)}
            disabled={transform.scale <= MIN_SCALE}
            aria-label="Zoom out"
            title="Zoom out (−)"
          >
            <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M3.5 8h9" strokeLinecap="round" />
            </svg>
          </button>
          <button
            type="button"
            className="origo-mermaid-btn origo-mermaid-zoom-readout"
            onClick={reset}
            disabled={!isModified}
            aria-label="Reset zoom and position"
            title="Reset view (0)"
          >
            {pct}%
          </button>
          <button
            type="button"
            className="origo-mermaid-btn"
            onClick={() => zoomAt(ZOOM_STEP)}
            disabled={transform.scale >= MAX_SCALE}
            aria-label="Zoom in"
            title="Zoom in (+)"
          >
            <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M8 3.5v9M3.5 8h9" strokeLinecap="round" />
            </svg>
          </button>
          <span className="origo-mermaid-sep" aria-hidden="true" />
          <button
            type="button"
            className="origo-mermaid-btn"
            onClick={handleCopy}
            aria-label="Copy Mermaid source"
            title="Copy Mermaid source"
          >
            {copied ? (
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M3.5 8.5 6.5 11.5 12.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="5.5" y="5.5" width="7" height="7" rx="1" />
                <path d="M10.5 5.5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v5.5a1 1 0 0 0 1 1h1.5" />
              </svg>
            )}
          </button>
          <button
            type="button"
            className="origo-mermaid-btn"
            onClick={onToggleFullscreen}
            aria-label={fullscreen ? 'Close fullscreen' : 'Open fullscreen'}
            title={fullscreen ? 'Close fullscreen (Esc)' : 'Expand diagram'}
          >
            {fullscreen ? (
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M6 2.5H2.5V6M10 2.5h3.5V6M6 13.5H2.5V10M10 13.5h3.5V10" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <div
        ref={viewportRef}
        className={`origo-mermaid-viewport${fullscreen ? ' is-fullscreen' : ''}${dragging ? ' is-dragging' : ''}${isModified ? ' is-interactive-touch' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onDoubleClick={onDoubleClick}
      >
        {svg ? (
          <div
            className="origo-mermaid-stage"
            style={{
              transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
            }}
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        ) : (
          <div className="origo-mermaid-loading">
            <span>Rendering diagram…</span>
          </div>
        )}
      </div>

      <div className="origo-mermaid-hint">
        {fullscreen
          ? 'Drag to pan · Scroll or pinch to zoom · Double-click or 0 to reset · Esc to close'
          : 'Drag to pan · Ctrl/⌘ + scroll or double-click to zoom · Expand for fullscreen'}
      </div>
    </div>
  );
}

export function Mermaid({ chart }: { chart: string }) {
  const rawId = useId();
  const baseId = `origo-mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const [theme, setTheme] = useState<MermaidTheme>('light');
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fullscreen, setFullscreen] = useState(false);

  const label = diagramLabel(chart);

  useEffect(() => {
    setTheme(readTheme());
    const observer = new MutationObserver(() => {
      setTheme(readTheme());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!fullscreen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [fullscreen]);

  useEffect(() => {
    let cancelled = false;
    const normalized = chart.trim();

    const task = renderQueue.then(async () => {
      if (cancelled) return;
      try {
        const { default: mermaid } = await import('mermaid');
        if (cancelled) return;

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'base',
          themeVariables: getThemeVars(theme),
          flowchart: {
            useMaxWidth: true,
            curve: 'basis',
            padding: 14,
          },
          sequence: {
            useMaxWidth: true,
            actorMargin: 44,
            messageMargin: 32,
            boxMargin: 10,
          },
        });

        const renderId = `${baseId}-${theme}-${Math.random().toString(36).slice(2, 7)}`;
        const { svg: rendered } = await mermaid.render(renderId, normalized);
        if (!cancelled) {
          setSvg(rendered);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to render diagram');
        }
      }
    });

    renderQueue = task.catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [baseId, chart, theme]);

  if (error) {
    return (
      <figure className="origo-mermaid origo-mermaid-fallback" role="img" aria-label={label}>
        <pre className="overflow-x-auto p-4 text-xs leading-relaxed text-fd-muted-foreground">
          <code>{chart}</code>
        </pre>
      </figure>
    );
  }

  return (
    <>
      <figure className="origo-mermaid" role="img" aria-label={`${label} diagram`}>
        <MermaidViewport
          svg={svg}
          chart={chart}
          label={label}
          fullscreen={false}
          onToggleFullscreen={() => setFullscreen(true)}
        />
      </figure>

      {fullscreen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="origo-mermaid-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`${label} diagram fullscreen`}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setFullscreen(false);
            }}
          >
            <MermaidViewport
              svg={svg}
              chart={chart}
              label={label}
              fullscreen
              onToggleFullscreen={() => setFullscreen(false)}
            />
          </div>,
          document.body,
        )}
    </>
  );
}
