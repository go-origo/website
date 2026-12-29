import { useEffect, useId, useState } from 'react';

type MermaidTheme = 'light' | 'dark';

let renderQueue: Promise<void> = Promise.resolve();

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

export function Mermaid({ chart }: { chart: string }) {
  const rawId = useId();
  const baseId = `origo-mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const [theme, setTheme] = useState<MermaidTheme>('light');
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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
      <figure className="origo-mermaid origo-mermaid-fallback" role="img" aria-label="Diagram">
        <pre className="overflow-x-auto p-4 text-xs leading-relaxed text-fd-muted-foreground">
          <code>{chart}</code>
        </pre>
      </figure>
    );
  }

  return (
    <figure className="origo-mermaid" role="img" aria-label="Architecture diagram">
      {svg ? (
        <div className="origo-mermaid-canvas" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <div className="origo-mermaid-loading">
          <span>Rendering diagram…</span>
        </div>
      )}
    </figure>
  );
}
