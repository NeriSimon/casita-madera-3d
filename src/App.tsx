import { useState } from 'react';
import { Box, ClipboardList, Home, ListChecks, Scissors } from 'lucide-react';
import { APP_VERSION, type LayerId } from './data/houseModel';
import { TIMBER_CUT_PLAN } from './utils/cuttingOptimizer';
import type { CameraPreset } from './components/Viewer3D/HouseScene';
import { Viewer3DPanel } from './components/Viewer3D/Viewer3DPanel';
import { BuildGuideView } from './components/BuildGuide/BuildGuideView';
import { CuttingPlansView } from './components/CuttingPlans/CuttingPlansView';
import { MaterialsListView } from './components/MaterialsList/MaterialsListView';

type TabId = 'viewer' | 'guide' | 'cuts' | 'materials';

const ALL_LAYERS_ON: Record<LayerId, boolean> = {
  base: true,
  floor: true,
  wallFrame: true,
  porch: true,
  wallPanels: true,
  roofFrame: true,
  roofMetal: true,
};

export default function App() {
  const [tab, setTab] = useState<TabId>('viewer');
  const [visibleLayers, setVisibleLayers] = useState<Record<LayerId, boolean>>(ALL_LAYERS_ON);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('iso');
  const [cameraTrigger, setCameraTrigger] = useState(0);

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
      {/* Barra de menú fija superior con versión */}
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur-md shadow-xs">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-2.5">
          {/* Logo + Título + Versión */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-600 text-white shadow-sm">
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
                2.44 × 3.05 m · 9 placas fenólico 18 mm · {TIMBER_CUT_PLAN.totalBars} listones pino 2"×2" · Techo 2 aguas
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
      </header>

      {/* Contenido principal */}
      <main className="flex-1 p-3 sm:p-5">
        {tab === 'viewer' && (
          <Viewer3DPanel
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

        {tab === 'guide' && <BuildGuideView onOpenStepIn3D={handleOpenStepIn3D} />}

        {tab === 'cuts' && <CuttingPlansView />}

        {tab === 'materials' && <MaterialsListView />}
      </main>
    </div>
  );
}
