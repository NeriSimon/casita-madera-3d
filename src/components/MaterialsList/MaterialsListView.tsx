import { useEffect, useState } from 'react';
import { CheckSquare, Printer, RotateCcw, Scale, Square } from 'lucide-react';
import {
  HOUSE_VARIANTS,
  PLATE_SAVING_PERCENT,
  ROOF_SAVING_PERCENT,
  TIMBER_SAVING_PERCENT,
  type HouseVariantSpec,
  type VariantId,
} from '../../data/variants';

interface MaterialsListViewProps {
  variant: HouseVariantSpec;
  onSelectVariant: (id: VariantId) => void;
}

export function MaterialsListView({ variant, onSelectVariant }: MaterialsListViewProps) {
  const storageKey = `casita-madera-materiales-${variant.id}-v1`;

  const [checked, setChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setChecked(saved ? JSON.parse(saved) : {});
    } catch {
      setChecked({});
    }
  }, [storageKey]);

  const updateChecked = (next: Record<string, boolean>) => {
    setChecked(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignorar si localStorage no está disponible
    }
  };

  const categories = variant.materialCategories;
  const allItems = categories.flatMap((c) => c.items);
  const doneCount = allItems.filter((i) => checked[i.id]).length;
  const pct = allItems.length > 0 ? Math.round((doneCount / allItems.length) * 100) : 0;

  const classic = HOUSE_VARIANTS.classic;
  const compact = HOUSE_VARIANTS.compact;

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-12">
      {/* Comparativa rápida de las 2 opciones */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm break-inside-avoid">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-sm font-bold text-stone-900">
            <Scale className="h-4 w-4 text-amber-600" />
            Comparativa de ahorro: Clásica vs. Económica
          </div>
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
            Ahorrás hasta {TIMBER_SAVING_PERCENT}% en listones 2"×2"
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500">
                <th className="py-2 pr-3 font-semibold">Rubro</th>
                <th className="py-2 px-3 font-semibold">Clásica c/ Galería</th>
                <th className="py-2 px-3 font-semibold text-emerald-800">Económica sin Galería</th>
                <th className="py-2 pl-3 font-semibold text-right">Ahorro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              <tr>
                <td className="py-2 pr-3 font-medium text-stone-700">Planta / Galería</td>
                <td className="py-2 px-3 font-mono text-stone-700">{classic.sizeLabel} (c/ galería)</td>
                <td className="py-2 px-3 font-mono font-semibold text-stone-900">
                  {compact.sizeLabel} (sin galería)
                </td>
                <td className="py-2 pl-3 text-right font-mono text-stone-500">Compacta</td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium text-stone-700">Fenólico 18 mm</td>
                <td className="py-2 px-3 font-mono text-stone-700">{classic.plateCount} placas</td>
                <td className="py-2 px-3 font-mono font-bold text-emerald-800">
                  {compact.plateCount} placas
                </td>
                <td className="py-2 pl-3 text-right font-mono font-bold text-emerald-700">
                  -{PLATE_SAVING_PERCENT}%
                </td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium text-stone-700">Listones 2"×2" (3.05 m)</td>
                <td className="py-2 px-3 font-mono text-stone-700">
                  {classic.timberCutPlan.totalBars} exactos (comprar {classic.timberCutPlan.totalBarsWithMargin})
                </td>
                <td className="py-2 px-3 font-mono font-bold text-emerald-800">
                  {compact.timberCutPlan.totalBars} exactos (comprar {compact.timberCutPlan.totalBarsWithMargin})
                </td>
                <td className="py-2 pl-3 text-right font-mono font-bold text-emerald-700">
                  -{TIMBER_SAVING_PERCENT}%
                </td>
              </tr>
              <tr>
                <td className="py-2 pr-3 font-medium text-stone-700">Chapa techo acanalada</td>
                <td className="py-2 px-3 font-mono text-stone-700">{classic.roofSummary} ({classic.roofLinearM} m)</td>
                <td className="py-2 px-3 font-mono font-bold text-emerald-800">
                  {compact.roofSummary} ({compact.roofLinearM} m)
                </td>
                <td className="py-2 pl-3 text-right font-mono font-bold text-emerald-700">
                  -{ROOF_SAVING_PERCENT}%
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex flex-wrap gap-2 print:hidden">
          {(['classic', 'compact'] as VariantId[]).map((id) => (
            <button
              key={id}
              onClick={() => onSelectVariant(id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                variant.id === id
                  ? id === 'compact'
                    ? 'border-emerald-500 bg-emerald-600 text-white'
                    : 'border-amber-500 bg-amber-600 text-white'
                  : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
              }`}
            >
              {variant.id === id ? 'Viendo: ' : 'Cambiar a '}
              {HOUSE_VARIANTS[id].name}
            </button>
          ))}
        </div>
      </div>

      {/* Encabezado y progreso del checklist activo */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-stone-900">
              Lista de Compras · {variant.name}
            </h2>
            <p className="mt-0.5 text-sm text-stone-600">
              Checklist independiente guardado automáticamente para esta opción.
            </p>
          </div>
          <div className="flex items-center gap-2 print:hidden">
            <button
              onClick={() => updateChecked({})}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Limpiar
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-stone-800"
            >
              <Printer className="h-3.5 w-3.5" /> Imprimir / PDF
            </button>
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-1 flex items-center justify-between text-xs font-semibold text-stone-700">
            <span>Progreso de compras</span>
            <span className="font-mono">
              {doneCount} / {allItems.length} ({pct}%)
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-200">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm break-inside-avoid"
          >
            <div className={`border-b px-5 py-3 text-sm font-bold ${cat.accent}`}>
              {cat.title}
            </div>
            <div className="divide-y divide-stone-100">
              {cat.items.map((item) => {
                const isChecked = !!checked[item.id];
                return (
                  <button
                    key={item.id}
                    onClick={() => updateChecked({ ...checked, [item.id]: !checked[item.id] })}
                    className={`flex w-full items-start gap-3 px-5 py-3.5 text-left transition hover:bg-stone-50 ${
                      isChecked ? 'bg-emerald-50/40' : ''
                    }`}
                  >
                    {isChecked ? (
                      <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    ) : (
                      <Square className="mt-0.5 h-5 w-5 shrink-0 text-stone-400" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            isChecked ? 'text-stone-400 line-through' : 'text-stone-900'
                          }`}
                        >
                          {item.name}
                        </span>
                        <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-900">
                          {item.qty}
                        </span>
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-stone-500">{item.spec}</div>
                      {item.note && <p className="mt-1 text-xs text-stone-600">{item.note}</p>}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
