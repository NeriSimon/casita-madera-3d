import { useEffect, useState } from 'react';
import { Box, ClipboardList, Home, ListChecks, Scissors, Sparkles } from 'lucide-react';
import { APP_VERSION, type LayerId } from './data/houseModel';
import {
  HOUSE_VARIANTS,
  TIMBER_SAVING_PERCENT,
  type VariantId,
} from './data/variants';
import type { CameraPreset } from './components/Viewer3D/HouseScene';
import { Viewer3DPanel } from './components/Viewer3D/Viewer3DPanel';
import { BuildGuideView } from './components/BuildGuide/BuildGuideView';
import { CuttingPlansView } from './components/CuttingPlans/CuttingPlansView';
import { MaterialsListView } from './components/MaterialsList/MaterialsListView';

type TabId = 'viewer' | 'guide' | 'cuts' | 'materials';

function getDefaultLayers(hasPorch: boolean): Record<LayerId, boolean> {
  return {
    base: true,
    floor: true,
    wallFrame: true,
    porch: hasPorch,
    wallPanels: true,
    roofFrame: true,
    roofMetal: true,
  };
}

export default function App() {
  const [variantId, setVariantId] = useState<VariantId>('classic');
  const [tab, setTab] = useState<TabId>('viewer');
  const [visibleLayers, setVisibleLayers] = useState<Record<LayerId, boolean>>(
    getDefaultLayers(true)
  );
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('iso');
  const [cameraTrigger, setCameraTrigger] = useState(0);

  const variant = HOUSE_VARIANTS[variantId];

  useEffect(() => {
    document.title = `Casita de Madera · ${variant.name} (${variant.sizeLabel})`;
  }, [variant.name, variant.sizeLabel]);

  const handleSelectVariant = (nextId: VariantId) => {
    if (nextId === variantId) return;
    const next = HOUSE_VARIANTS[nextId];
    setVariantId(nextId);
    setVisibleLayers(getDefaultLayers(next.hasPorch));
    setCameraPreset('iso');
    setCameraTrigger((n) => n + 1);
  };

  const navItems: { id: TabId; label: string; icon: typeof Box }[] = [
    { id: 'viewer', label: 'Visor 3D', icon: Box },
    { id: 'guide', label: 'Paso a Paso', icon: ListChecks },
    { id: 'cuts', label: 'Planos de Corte', icon: Scissors },
    { id: 'materials', label: 'Materiales', icon: ClipboardList },
  ];

  const handleOpenStepIn3D = (layers: Record<LayerId, boolean>, preset: CameraPreset) => {
    setVisibleLayers(layers);
    setCameraPreset(preset);
    setCameraTrigger((n) => n + 1);
    setTab('viewer');
  };

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 flex flex-col">
      {/* Barra de menú fija superior con versión y selector de 2 modelos */}
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur-md shadow-xs">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-2">
          {/* Logo + Título + Versión */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm transition ${
                variantId === 'compact' ? 'bg-emerald-600' : 'bg-amber-600'
              }`}
            >
              <Home className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-sm font-extrabold tracking-tight text-stone-900 sm:text-base">
                  Casita de Madera · Planos 3D
                </h1>
                <span className="shrink-0 rounded-full border border-amber-300 bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                  {APP_VERSION}
                </span>
              </div>
              <p className="hidden truncate text-[11px] text-stone-500 sm:block">
                {variant.sizeLabel} · {variant.plateCount} placas fenólico 18 mm ·{' '}
                {variant.timberCutPlan.totalBars} listones pino 2"×2" · {variant.roofSummary}
              </p>
            </div>
          </div>

          {/* Navegación principal */}
          <nav className="flex items-center gap-1 overflow-x-auto print:hidden">
            {navItems.map(({ id, label, icon: Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? 'bg-stone-900 text-white shadow-sm'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden md:inline">{label}</span>
                  <span className="md:hidden">
                    {id === 'cuts' ? 'Cortes' : id === 'guide' ? 'Pasos' : id === 'materials' ? 'Lista' : '3D'}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Selector destacado de las 2 opciones de casita */}
        <div className="border-t border-stone-100 bg-stone-50/90 px-4 py-1.5 print:hidden">
          <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-bold uppercase tracking-wide text-stone-500">
                Modelo:
              </span>
              {(['classic', 'compact'] as VariantId[]).map((id) => {
                const v = HOUSE_VARIANTS[id];
                const active = variantId === id;
                const isCompact = id === 'compact';
                return (
                  <button
                    key={id}
                    onClick={() => handleSelectVariant(id)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1 text-xs font-semibold transition ${
                      active
                        ? isCompact
                          ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                          : 'border-amber-600 bg-amber-600 text-white shadow-xs'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50'
                    }`}
                  >
                    <span>{v.name}</span>
                    <span
                      className={`font-mono text-[10px] ${
                        active ? 'text-white/90' : 'text-stone-500'
                      }`}
                    >
                      {v.sizeLabel} · {v.plateCount} pl. · {v.timberCutPlan.totalBars} list.
                    </span>
                    {isCompact && (
                      <span
                        className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        <Sparkles className="h-2.5 w-2.5" /> -{TIMBER_SAVING_PERCENT}% mad.
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="hidden text-[11px] text-stone-500 lg:block">
              {variant.description}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 p-3 sm:p-4">
        {tab === 'viewer' && (
          <Viewer3DPanel
            variant={variant}
            visibleLayers={visibleLayers}
            onToggleLayer={(layer) =>
              setVisibleLayers((prev) => ({ ...prev, [layer]: !prev[layer] }))
            }
            onSetLayers={setVisibleLayers}
            cameraPreset={cameraPreset}
            cameraTrigger={cameraTrigger}
            onSelectCamera={(preset) => {
              setCameraPreset(preset);
              setCameraTrigger((n) => n + 1);
            }}
          />
        )}

        {tab === 'guide' && (
          <BuildGuideView variant={variant} onOpenStepIn3D={handleOpenStepIn3D} />
        )}

        {tab === 'cuts' && <CuttingPlansView variant={variant} />}

        {tab === 'materials' && (
          <MaterialsListView variant={variant} onSelectVariant={handleSelectVariant} />
        )}
      </main>
    </div>
  );
}
