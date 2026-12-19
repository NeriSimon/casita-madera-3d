import { useState } from 'react';
import { Layers, Printer, Scissors, Sparkles } from 'lucide-react';
import type { HouseVariantSpec } from '../../data/variants';

const GROUP_COLORS: Record<string, string> = {
  'Base y vigas': '#d97706',
  'Bastidor pared trasera': '#0284c7',
  'Bastidor pared frontal': '#2563eb',
  'Bastidor pared izq.': '#0d9488',
  'Bastidor pared der.': '#059669',
  'Galería y baranda': '#7c3aed',
  'Cabriadas de techo': '#b45309',
  'Clavaderas de techo': '#475569',
};

export function CuttingPlansView({ variant }: { variant: HouseVariantSpec }) {
  const [subTab, setSubTab] = useState<'plates' | 'timbers'>('plates');
  const cutPlan = variant.timberCutPlan;
  const sheetLayouts = variant.sheetLayouts;

  const avgPlateUsage = Math.round(
    sheetLayouts.reduce((acc, s) => acc + s.usagePercent, 0) / sheetLayouts.length
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12">
      <div className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm md:flex-row md:items-center md:justify-between">
        <div>
          <div className="inline-flex items-center gap-2">
            <h2 className="text-xl font-bold text-stone-900">Planos de Corte a Escala</h2>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
              {variant.name}
            </span>
          </div>
          <p className="mt-1 text-sm text-stone-600">
            Optimización exacta para{' '}
            <strong>
              {variant.plateCount} placas de fenólico 18 mm (244 × 122 cm)
            </strong>{' '}
            y{' '}
            <strong>
              {cutPlan.totalBars} listones de pino bruto 2"×2" de 3.05 m
            </strong>{' '}
            (sierra kerf 3 mm).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0 md:flex-nowrap print:hidden">
          <button
            onClick={() => setSubTab('plates')}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              subTab === 'plates'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
            }`}
          >
            <Layers className="h-4 w-4" /> {variant.plateCount} Placas Fenólico
          </button>
          <button
            onClick={() => setSubTab('timbers')}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              subTab === 'timbers'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
            }`}
          >
            <Scissors className="h-4 w-4" /> Listones 2"×2" ({cutPlan.totalBars})
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 sm:text-sm"
          >
            <Printer className="h-4 w-4" /> Imprimir
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="text-xs font-medium text-stone-500">Placas Fenólico 18 mm</div>
          <div className="mt-1 font-mono text-2xl font-bold text-stone-900">{variant.plateCount} un.</div>
          <div className="text-[11px] text-emerald-700">
            {avgPlateUsage}% aprovech. incl. sobrantes útiles
          </div>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="text-xs font-medium text-stone-500">Listones 2"×2" (3.05 m)</div>
          <div className="mt-1 font-mono text-2xl font-bold text-stone-900">{cutPlan.totalBars} un.</div>
          <div className="text-[11px] text-amber-700">
            Comprar {cutPlan.totalBarsWithMargin} con 10% margen
          </div>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="text-xs font-medium text-stone-500">Piezas de madera cortadas</div>
          <div className="mt-1 font-mono text-2xl font-bold text-stone-900">{cutPlan.totalPieces}</div>
          <div className="text-[11px] text-stone-500">
            Desperdicio optimizado: {cutPlan.wastePercent}%
          </div>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="text-xs font-medium text-stone-500">
            {variant.id === 'compact' ? 'Placa 1 (Piso)' : 'Placa 3 (Mojinetes)'}
          </div>
          <div className="mt-1 inline-flex items-center gap-1 font-mono text-2xl font-bold text-emerald-700">
            <Sparkles className="h-5 w-5" /> 100%
          </div>
          <div className="text-[11px] text-emerald-700">0% desperdicio real</div>
        </div>
      </div>

      {subTab === 'plates' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 text-xs text-stone-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-amber-700/40 bg-amber-200" /> Pieza a instalar
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-blue-700/40 bg-blue-200" /> Hoja de puerta
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-emerald-700/40 bg-emerald-200" /> Mojinete / Sobrante útil
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-rose-700/40 bg-rose-200" /> Calado (puerta/ventana)
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {sheetLayouts.map((sheet) => (
              <div
                key={`${variant.id}-${sheet.plateNumber}`}
                className="flex flex-col rounded-2xl border border-stone-200 bg-white p-4 shadow-sm break-inside-avoid"
              >
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-stone-900">{sheet.title}</h3>
                    <div className="font-mono text-[11px] text-stone-500">
                      Medida comercial: 244 × 122 cm · Espesor 18 mm
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-stone-800">
                      Uso {sheet.usagePercent}%
                    </span>
                    {sheet.highlightNote && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        {sheet.highlightNote}
                      </span>
                    )}
                  </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-stone-300 bg-stone-50 p-2">
                  <svg
                    viewBox="-14 -14 272 148"
                    className="h-auto w-full"
                    role="img"
                    aria-label={`Diagrama de corte de ${sheet.title}`}
                  >
                    <defs>
                      <pattern
                        id={`hatch-${variant.id}-${sheet.plateNumber}`}
                        width="8"
                        height="8"
                        patternTransform="rotate(45 0 0)"
                        patternUnits="userSpaceOnUse"
                      >
                        <line x1="0" y1="0" x2="0" y2="8" stroke="#be123c" strokeWidth="1.2" opacity="0.35" />
                      </pattern>
                    </defs>

                    <line x1="0" y1="-6" x2="244" y2="-6" stroke="#64748b" strokeWidth="0.9" />
                    <line x1="0" y1="-9" x2="0" y2="-3" stroke="#64748b" strokeWidth="0.9" />
                    <line x1="244" y1="-9" x2="244" y2="-3" stroke="#64748b" strokeWidth="0.9" />
                    <text
                      x="122"
                      y="-8.2"
                      textAnchor="middle"
                      fontSize="6.5"
                      fill="#334155"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      244 cm
                    </text>

                    <line x1="-6" y1="0" x2="-6" y2="122" stroke="#64748b" strokeWidth="0.9" />
                    <line x1="-9" y1="0" x2="-3" y2="0" stroke="#64748b" strokeWidth="0.9" />
                    <line x1="-9" y1="122" x2="-3" y2="122" stroke="#64748b" strokeWidth="0.9" />
                    <text
                      x="-8.5"
                      y="61"
                      textAnchor="middle"
                      fontSize="6.5"
                      fill="#334155"
                      fontFamily="JetBrains Mono, monospace"
                      transform="rotate(-90 -8.5 61)"
                    >
                      122 cm
                    </text>

                    <rect x="0" y="0" width="244" height="122" fill="#e7e5e4" stroke="#57534e" strokeWidth="1.2" />

                    {sheet.regions.map((r) => {
                      const pts = r.points.map(([x, y]) => `${x},${y}`).join(' ');
                      const strokeColor =
                        r.kind === 'cutout'
                          ? '#be123c'
                          : r.kind === 'spare'
                            ? '#15803d'
                            : '#78350f';
                      return (
                        <g key={r.id}>
                          <polygon
                            points={pts}
                            fill={r.color}
                            stroke={strokeColor}
                            strokeWidth={r.kind === 'cutout' ? 1 : 1.3}
                            strokeDasharray={r.kind === 'cutout' || r.kind === 'spare' ? '3 2' : undefined}
                          />
                          {r.kind === 'cutout' && (
                            <polygon points={pts} fill={`url(#hatch-${variant.id}-${sheet.plateNumber})`} />
                          )}
                          <text
                            x={r.textX}
                            y={r.sublabel ? r.textY - 2.5 : r.textY + 1.5}
                            textAnchor="middle"
                            fontSize={r.kind === 'cutout' ? 5.3 : 6.8}
                            fontWeight="700"
                            fill="#1c1917"
                            fontFamily="Inter, sans-serif"
                          >
                            {r.label}
                          </text>
                          {r.sublabel && (
                            <text
                              x={r.textX}
                              y={r.textY + 5.6}
                              textAnchor="middle"
                              fontSize="5.4"
                              fill="#44403c"
                              fontFamily="JetBrains Mono, monospace"
                            >
                              {r.sublabel}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <ul className="mt-3 space-y-1 text-xs text-stone-600">
                  {sheet.cutsDescription.map((line, i) => (
                    <li key={i} className="flex gap-1.5">
                      <span className="font-bold text-amber-600">•</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'timbers' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-base font-bold text-stone-900">
              Resumen de cortes agrupados por largo (Pino bruto 2"×2")
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-stone-200 text-stone-500">
                    <th className="py-2 pr-4 font-semibold">Largo de corte</th>
                    <th className="py-2 pr-4 font-semibold">Cantidad</th>
                    <th className="py-2 pr-4 font-semibold">Se usa en</th>
                    <th className="py-2 font-semibold">Ejemplo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {cutPlan.summaryByLength.map((row) => (
                    <tr key={row.lengthCm} className="hover:bg-stone-50">
                      <td className="py-2 pr-4 font-mono font-bold text-stone-900">
                        {row.lengthCm.toFixed(1)} cm
                      </td>
                      <td className="py-2 pr-4">
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono font-bold text-amber-900">
                          {row.count} un.
                        </span>
                      </td>
                      <td className="py-2 pr-4 text-stone-700">{row.groups.join(', ')}</td>
                      <td className="py-2 text-stone-500">{row.sampleLabel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 text-[11px] font-medium text-stone-600">
            {Object.entries(GROUP_COLORS)
              .filter(([group]) => variant.hasPorch || group !== 'Galería y baranda')
              .map(([group, color]) => (
                <span key={group} className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: color }} />
                  {group}
                </span>
              ))}
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-base font-bold text-stone-900">
              Plan de corte por cada listón comercial de 305 cm ({cutPlan.totalBars} listones)
            </h3>
            <div className="space-y-2.5">
              {cutPlan.bars.map((bar) => (
                <div
                  key={`${variant.id}-bar-${bar.barNumber}`}
                  className="rounded-xl border border-stone-200 bg-stone-50/70 p-2.5 break-inside-avoid"
                >
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-stone-900">
                      Listón #{bar.barNumber} <span className="font-normal text-stone-500">(305 cm)</span>
                    </span>
                    <span className="font-mono text-[11px] text-stone-600">
                      Usado: <strong>{bar.usedCm.toFixed(1)} cm</strong> · Sobra:{' '}
                      <strong className={bar.wasteCm > 40 ? 'text-amber-700' : 'text-emerald-700'}>
                        {bar.wasteCm.toFixed(1)} cm
                      </strong>
                    </span>
                  </div>

                  <div className="flex h-7 w-full overflow-hidden rounded-lg border border-stone-300 bg-stone-200/80">
                    {bar.cuts.map((cut) => {
                      const pct = (cut.lengthCm / bar.stockCm) * 100;
                      const bg = GROUP_COLORS[cut.group] ?? '#78716c';
                      return (
                        <div
                          key={cut.pieceId}
                          style={{ width: `${pct}%`, backgroundColor: bg }}
                          title={`${cut.label} — ${cut.lengthCm.toFixed(1)} cm`}
                          className="flex h-full items-center justify-center overflow-hidden border-r border-white/70 px-1 text-[10px] font-bold text-white"
                        >
                          {pct >= 7 ? `${cut.lengthCm.toFixed(0)}` : ''}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-stone-600">
                    {bar.cuts.map((cut) => (
                      <span key={cut.pieceId}>
                        <strong className="font-mono text-stone-800">{cut.lengthCm.toFixed(1)} cm</strong> ({cut.label})
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
