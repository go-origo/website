import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ScalingPoint } from '../types';
import {
  CARD_CLASS,
  PRIMARY_FRAMEWORK,
  TOOLTIP_SURFACE_CLASS,
  compareByRank,
  formatLatencyMs,
  formatRps,
  formatRpsShort,
  frameworkColor,
  useMounted,
} from '../format';
import { workloadMeta } from '../publicData';

export interface PublicFootprintRowProps {
  scaling: ScalingPoint[];
  allFrameworks: string[];
}

interface ScalingRow {
  concurrency: number;
  [fw: string]: number;
}

export function PublicFootprintRow({
  scaling,
  allFrameworks,
}: PublicFootprintRowProps) {
  const mounted = useMounted();
  const [scalingMetric, setScalingMetric] = useState<'rps' | 'p99'>('rps');

  const scenarioIds = useMemo(() => {
    const seen = new Set<string>();
    for (const p of scaling) seen.add(p.scenario);
    return [...seen];
  }, [scaling]);

  const [selectedScenario, setSelectedScenario] = useState<string>(
    () => scenarioIds[0] ?? '',
  );

  const activeScenario = scenarioIds.includes(selectedScenario)
    ? selectedScenario
    : (scenarioIds[0] ?? '');

  const { rows, frameworks, concurrencies } = useMemo(() => {
    const filtered = scaling.filter((p) => p.scenario === activeScenario);
    const byConc = new Map<number, ScalingRow>();
    const bestPointByFw = new Map<string, ScalingPoint>();
    for (const p of filtered) {
      const row = byConc.get(p.concurrency) ?? { concurrency: p.concurrency };
      row[p.framework] = scalingMetric === 'rps' ? p.rps : p.p99Ms;
      byConc.set(p.concurrency, row);

      const prev = bestPointByFw.get(p.framework);
      if (!prev || p.concurrency > prev.concurrency) {
        bestPointByFw.set(p.framework, p);
      }
    }
    const lowerIsBetter = scalingMetric === 'p99';
    const fws = [...bestPointByFw.keys()].sort((a, b) => {
      const pa = bestPointByFw.get(a)!;
      const pb = bestPointByFw.get(b)!;
      const aVal = lowerIsBetter ? pa.p99Ms : pa.rps;
      const bVal = lowerIsBetter ? pb.p99Ms : pb.rps;
      return compareByRank(aVal, bVal, lowerIsBetter, a, b);
    });
    const sorted = [...byConc.values()].sort(
      (a, b) => a.concurrency - b.concurrency,
    );
    return {
      rows: sorted,
      frameworks: fws,
      concurrencies: sorted.map((r) => r.concurrency),
    };
  }, [scaling, activeScenario, scalingMetric]);

  const showScaling = concurrencies.length >= 2;
  if (!showScaling) return null;

  return (
    <section
      className={CARD_CLASS}
      aria-label="Throughput and latency scaling under concurrency"
    >
          <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="m-0 text-sm font-semibold tracking-tight text-fd-foreground">
                Scaling Under Concurrency
              </h3>
              <p className="m-0 mt-0.5 text-xs text-fd-muted-foreground">
                {scalingMetric === 'rps'
                  ? 'Throughput as concurrent connections increase'
                  : 'p99 latency as concurrent connections increase'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {scenarioIds.length > 1 && (
                <div
                  className="inline-flex max-w-full shrink-0 flex-nowrap overflow-x-auto rounded-lg border border-fd-border bg-fd-background p-0.5 text-xs"
                  role="group"
                  aria-label="Scaling route"
                >
                  {scenarioIds.map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelectedScenario(id)}
                      aria-pressed={activeScenario === id}
                      className={`cursor-pointer whitespace-nowrap rounded-md px-2 py-1 font-medium transition-colors ${
                        activeScenario === id
                          ? 'bg-fd-secondary text-fd-secondary-foreground'
                          : 'text-fd-muted-foreground hover:text-fd-foreground'
                      }`}
                    >
                      {workloadMeta({ id, title: id }).shortLabel}
                    </button>
                  ))}
                </div>
              )}

              <div
                className="inline-flex shrink-0 flex-nowrap rounded-lg border border-fd-border bg-fd-background p-0.5 text-xs"
                role="group"
                aria-label="Scaling metric"
              >
                <button
                  type="button"
                  onClick={() => setScalingMetric('rps')}
                  aria-pressed={scalingMetric === 'rps'}
                  className={`cursor-pointer whitespace-nowrap rounded-md px-2 py-1 font-medium transition-colors ${
                    scalingMetric === 'rps'
                      ? 'bg-fd-primary text-fd-primary-foreground'
                      : 'text-fd-muted-foreground hover:text-fd-foreground'
                  }`}
                >
                  Throughput
                </button>
                <button
                  type="button"
                  onClick={() => setScalingMetric('p99')}
                  aria-pressed={scalingMetric === 'p99'}
                  className={`cursor-pointer whitespace-nowrap rounded-md px-2 py-1 font-medium transition-colors ${
                    scalingMetric === 'p99'
                      ? 'bg-fd-primary text-fd-primary-foreground'
                      : 'text-fd-muted-foreground hover:text-fd-foreground'
                  }`}
                >
                  p99 Latency
                </button>
              </div>
            </div>
          </div>

          <div className="h-[280px] w-full min-w-0">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={rows}
                  margin={{ top: 10, right: 16, left: 4, bottom: 4 }}
                >
                  <CartesianGrid stroke="var(--bench-grid)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="concurrency"
                    type="number"
                    scale="log"
                    domain={['dataMin', 'dataMax']}
                    ticks={concurrencies}
                    tickFormatter={(v: number) => `${v} conn`}
                    stroke="var(--bench-axis)"
                    tick={{ fontSize: 11, fill: 'var(--bench-axis)' }}
                  />
                  <YAxis
                    tickFormatter={(v: number) =>
                      scalingMetric === 'rps'
                        ? formatRpsShort(v)
                        : formatLatencyMs(v)
                    }
                    stroke="var(--bench-axis)"
                    tick={{ fontSize: 11, fill: 'var(--bench-axis)' }}
                    width={58}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const row = payload[0]?.payload as ScalingRow | undefined;
                      if (!row) return null;
                      const lowerIsBetter = scalingMetric === 'p99';
                      const ranked = frameworks
                        .map((fw) => ({ fw, val: row[fw] }))
                        .filter((item): item is { fw: string; val: number } => item.val !== undefined)
                        .sort((a, b) =>
                          compareByRank(a.val, b.val, lowerIsBetter, a.fw, b.fw),
                        );
                      return (
                        <div className={TOOLTIP_SURFACE_CLASS}>
                          <div className="mb-1 font-mono font-semibold text-fd-foreground">
                            {row.concurrency} concurrent connections
                          </div>
                          <div className="space-y-1 font-mono text-[11px] tabular-nums">
                            {ranked.map(({ fw, val }, idx) => (
                              <div
                                key={fw}
                                className="flex items-center justify-between gap-4"
                              >
                                <span className="inline-flex items-center gap-1.5">
                                  <span className="w-4 text-[10px] text-fd-muted-foreground">
                                    #{idx + 1}
                                  </span>
                                  <span
                                    className="inline-block size-2 rounded-full"
                                    style={{
                                      background: frameworkColor(fw, allFrameworks),
                                    }}
                                  />
                                  <span>{fw}</span>
                                </span>
                                <span className="font-medium">
                                  {scalingMetric === 'rps'
                                    ? formatRps(val)
                                    : `p99 ${formatLatencyMs(val)}`}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    }}
                  />
                  {frameworks.length > 1 && (
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
                  )}
                  {frameworks.map((fw) => (
                    <Line
                      key={fw}
                      type="monotone"
                      dataKey={fw}
                      name={fw}
                      stroke={frameworkColor(fw, allFrameworks)}
                      strokeWidth={fw === PRIMARY_FRAMEWORK ? 2.4 : 2}
                      dot={{ r: 3.5 }}
                      activeDot={{ r: 5 }}
                      isAnimationActive={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-fd-border text-xs text-fd-muted-foreground">
                Loading scaling chart…
              </div>
            )}
          </div>
    </section>
  );
}
