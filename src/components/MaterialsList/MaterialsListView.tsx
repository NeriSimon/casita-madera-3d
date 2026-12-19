import { useEffect, useState } from 'react';
import { CheckSquare, Printer, RotateCcw, Square } from 'lucide-react';
import { TIMBER_CUT_PLAN } from '../../utils/cuttingOptimizer';

interface MaterialItem {
  id: string;
  name: string;
  spec: string;
  qty: string;
  note?: string;
}

interface MaterialCategory {
  id: string;
  title: string;
  accent: string;
  items: MaterialItem[];
}

const MATERIAL_CATEGORIES: MaterialCategory[] = [
  {
    id: 'placas',
    title: 'Placas de Madera',
    accent: 'text-amber-700 bg-amber-50 border-amber-200',
    items: [
      {
        id: 'fenolico-18',
        name: 'Fenólico industrial 18 mm',
        spec: '1.22 × 2.44 m',
        qty: '9 placas',
        note: '2.5 para piso, 0.5 para los 2 mojinetes, 6 para paredes y hoja de puerta.',
      },
    ],
  },
  {
    id: 'listones',
    title: 'Estructura en Pino Bruto 2"×2"',
    accent: 'text-orange-700 bg-orange-50 border-orange-200',
    items: [
      {
        id: 'pino-2x2',
        name: 'Listones de pino bruto 2"×2" (~5×5 cm)',
        spec: 'Largo comercial 3.05 m',
        qty: `${TIMBER_CUT_PLAN.totalBarsWithMargin} listones`,
        note: `Cálculo optimizado exacto: ${TIMBER_CUT_PLAN.totalBars} listones (+10% margen para nudos o errores).`,
      },
    ],
  },
  {
    id: 'techo',
    title: 'Techo de Chapa a 2 Aguas',
    accent: 'text-slate-700 bg-slate-100 border-slate-300',
    items: [
      {
        id: 'chapas',
        name: 'Chapa acanalada galvanizada cal. 25 o 27',
        spec: '1.75 m largo × 1.10 m ancho',
        qty: '8 chapas',
        note: '4 por cada faldón (solape 1½ a 2 ondas).',
      },
      {
        id: 'cumbrera',
        name: 'Cumbrera galvanizada (áng. ~125°)',
        spec: 'Tramo de 3.50 m (o 2 × 1.80 m)',
        qty: '1 juego',
        note: 'Cubre los 3.45 m con aleros de 20 cm adelante y atrás.',
      },
      {
        id: 'aislante',
        name: 'Membrana aislante espuma aluminizada 5–10 mm (opcional muy recomendado)',
        spec: 'Rollo 1.00 × 15 m',
        qty: '1 rollo',
        note: 'Reduce calor y ruido de lluvia.',
      },
    ],
  },
  {
    id: 'fijaciones',
    title: 'Tornillería, Conectores y Herrajes',
    accent: 'text-sky-700 bg-sky-50 border-sky-200',
    items: [
      {
        id: 'torn-estructura',
        name: 'Tornillos tirafondo / madera 3½" (90 mm) p/estructura 2"×2"',
        spec: 'Cabeza frezada / torx o phillips',
        qty: '~200 un.',
        note: 'Para base, bastidores, galería y unión de cabriadas.',
      },
      {
        id: 'torn-placas',
        name: 'Tornillos p/madera 1½" (40 mm) zincados o dorados',
        spec: 'Para fijar fenólico 18 mm',
        qty: '~300 un.',
        note: 'Cada 20 cm en bordes y 25–30 cm en parantes.',
      },
      {
        id: 'torn-chapa',
        name: 'Tornillos autoperforantes punta aguja/madera c/arandela EPDM',
        spec: '2" (50 mm) p/chapa a madera',
        qty: '~100 un.',
        note: 'Fijar siempre en la cresta (parte alta) de la onda.',
      },
      {
        id: 'escuadras-l',
        name: 'Escuadras metálicas en L reforzadas + conectores planos',
        spec: '50×50 mm para postes galería y vértices de cabriadas',
        qty: '24 un.',
        note: 'Da muchísima rigidez a las 6 cabriadas y a los 3 postes.',
      },
      {
        id: 'bisagras-pta',
        name: 'Bisagras libro de 3" + manija / picaporte infantil',
        spec: 'Acero galvanizado o bronceado',
        qty: '3 bisagras + 1 kit',
        note: 'Puerta abre hacia afuera sobre la galería.',
      },
    ],
  },
  {
    id: 'proteccion',
    title: 'Protección, Sellado y Base',
    accent: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    items: [
      {
        id: 'membrana-base',
        name: 'Film polietileno 200 micrones o tiras de membrana asfáltica',
        spec: 'Para aislar la base de la carpeta',
        qty: '1 rollo chico',
        note: 'Evita que la humedad suba a los listones inferiores.',
      },
      {
        id: 'imprimacion',
        name: 'Imprimación / protector impregnante exterior para madera',
        spec: 'Cetol / Lasur exterior (2 manos mín.)',
        qty: '4 litros',
        note: 'Insistir especialmente en cantos de placas fenólicas y piso galería.',
      },
      {
        id: 'sellador',
        name: 'Sellador poliuretánico o acrílico exterior pintable',
        spec: 'Cartucho 300 ml (juntas de placas)',
        qty: '2 cartuchos',
        note: 'Sella junta horizontal a 122 cm y uniones de piso.',
      },
      {
        id: 'lija-cola',
        name: 'Cola vinílica exterior (D3) + lijas grano 80 y 120',
        spec: 'Para uniones y bordes sin astillas',
        qty: '1 L + 6 pliegos',
        note: 'Muy importante lijar barandas, puerta y bordes de ventanas.',
      },
    ],
  },
];

const STORAGE_KEY = 'casita-madera-materiales-v1';

export function MaterialsListView() {
  const [checked, setChecked] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checked));
    } catch {
      // ignorar si localStorage no está disponible
    }
  }, [checked]);

  const allItems = MATERIAL_CATEGORIES.flatMap((c) => c.items);
  const doneCount = allItems.filter((i) => checked[i.id]).length;
  const pct = Math.round((doneCount / allItems.length) * 100);

  const toggle = (id: string) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-12">
      {/* Encabezado y progreso */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-stone-900">Lista de Compras y Materiales</h2>
            <p className="mt-0.5 text-sm text-stone-600">
              Checklist interactivo guardado automáticamente en tu navegador.
            </p>
          </div>
          <div className="flex items-center gap-2 print:hidden">
            <button
              onClick={() => setChecked({})}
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

      {/* Categorías */}
      <div className="space-y-4">
        {MATERIAL_CATEGORIES.map((cat) => (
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
                    onClick={() => toggle(item.id)}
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
