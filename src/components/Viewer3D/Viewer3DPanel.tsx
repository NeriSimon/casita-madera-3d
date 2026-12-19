import { useEffect, useState } from 'react';
import {
  Camera,
  DoorOpen,
  Eye,
  EyeOff,
  Info,
  Layers,
  Move,
  RotateCcw,
  Ruler,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  LAYER_META,
  type LayerId,
  type PanelPiece,
  type RoofSheetPiece,
  type TimberPiece,
} from '../../data/houseModel';
import type { HouseVariantSpec } from '../../data/variants';
import {
  HouseScene,
  type CameraPreset,
  type InteractionMode,
  type SelectedItem,
} from './HouseScene';

interface Viewer3DPanelProps {
  variant: HouseVariantSpec;
  visibleLayers: Record<LayerId, boolean>;
  onToggleLayer: (layer: LayerId) => void;
  onSetLayers: (layers: Record<LayerId, boolean>) => void;
  cameraPreset: CameraPreset;
  cameraTrigger: number;
  onSelectCamera: (preset: CameraPreset) => void;
  compact?: boolean;
}

const LAYER_ORDER: LayerId[] = [
  'base',
  'floor',
  'wallFrame',
  'porch',
  'wallPanels',
  'roofFrame',
  'roofMetal',
];

const CAMERA_BUTTONS: { id: CameraPreset; label: string }[] = [
  { id: 'iso', label: 'Perspectiva' },
  { id: 'front', label: 'Frente' },
  { id: 'left', label: 'Izquierda' },
  { id: 'right', label: 'Derecha' },
  { id: 'back', label: 'Fondo' },
  { id: 'top', label: 'Planta' },
  { id: 'inside', label: 'Interior' },
];

export function Viewer3DPanel({
  variant,
  visibleLayers,
  onToggleLayer,
  onSetLayers,
  cameraPreset,
  cameraTrigger,
  onSelectCamera,
  compact = false,
}: Viewer3DPanelProps) {
  const [slidIds, setSlidIds] = useState<Record<string, boolean>>({});
  const [hiddenIds, setHiddenIds] = useState<Record<string, boolean>>({});
  const [doorOpen, setDoorOpen] = useState(false);
  const [explosion, setExplosion] = useState(0);
  const [showDimensions, setShowDimensions] = useState(true);
  const [interactionMode, setInteractionMode] = useState<InteractionMode>('slide');
  const [selected, setSelected] = useState<SelectedItem>(null);
  const [hoverInfo, setHoverInfo] = useState<{ name: string; measure: string; hint: string } | null>(null);
  const [panelOpen, setPanelOpen] = useState(!compact);

  // Limpiar piezas corridas/ocultas/seleccionadas al cambiar de modelo
  useEffect(() => {
    setSlidIds({});
    setHiddenIds({});
    setSelected(null);
    setDoorOpen(false);
    setExplosion(0);
    setHoverInfo(null);
  }, [variant.id]);

  const handlePanelClick = (panel: PanelPiece) => {
    setSelected({ kind: 'panel', data: panel });
    if (interactionMode === 'hide') {
      setHiddenIds((prev) => ({ ...prev, [panel.id]: true }));
    } else {
      setSlidIds((prev) => ({ ...prev, [panel.id]: !prev[panel.id] }));
    }
  };

  const handleSheetClick = (sheet: RoofSheetPiece) => {
    setSelected({ kind: 'sheet', data: sheet });
    if (interactionMode === 'hide') {
      setHiddenIds((prev) => ({ ...prev, [sheet.id]: true }));
    } else {
      setSlidIds((prev) => ({ ...prev, [sheet.id]: !prev[sheet.id] }));
    }
  };

  const handleTimberClick = (timber: TimberPiece) => {
    setSelected({ kind: 'timber', data: timber });
  };

  const handleResetAll = () => {
    setSlidIds({});
    setHiddenIds({});
    setExplosion(0);
    setDoorOpen(false);
    setSelected(null);
    onSetLayers({
      base: true,
      floor: true,
      wallFrame: true,
      porch: variant.hasPorch,
      wallPanels: true,
      roofFrame: true,
      roofMetal: true,
    });
    onSelectCamera('iso');
  };

  const handleShowOnlyFrame = () => {
    setSlidIds({});
    setHiddenIds({});
    onSetLayers({
      base: true,
      floor: true,
      wallFrame: true,
      porch: variant.hasPorch,
      wallPanels: false,
      roofFrame: true,
      roofMetal: false,
    });
  };

  const slidCount = Object.values(slidIds).filter(Boolean).length;
  const hiddenCount = Object.values(hiddenIds).filter(Boolean).length;
  const availableLayers = LAYER_ORDER.filter((id) => id !== 'porch' || variant.hasPorch);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-stone-300 bg-slate-100 shadow-inner ${
        compact ? 'h-[480px] lg:h-[640px]' : 'h-[calc(100vh-9.5rem)] min-h-[520px]'
      }`}
    >
      <HouseScene
        variant={variant}
        visibleLayers={visibleLayers}
        slidIds={slidIds}
        hiddenIds={hiddenIds}
        doorOpen={doorOpen}
        explosion={explosion}
        showDimensions={showDimensions}
        interactionMode={interactionMode}
        selectedId={selected?.data.id ?? null}
        cameraPreset={cameraPreset}
        cameraTrigger={cameraTrigger}
        onPanelClick={handlePanelClick}
        onSheetClick={handleSheetClick}
        onTimberClick={handleTimberClick}
        onDoorToggle={() => setDoorOpen((v) => !v)}
        onHoverChange={setHoverInfo}
        onClearSelection={() => setSelected(null)}
      />

      {/* Ayuda rápida arriba a la izquierda */}
      <div className="pointer-events-none absolute left-3 top-3 flex max-w-md flex-col gap-2">
        <div className="inline-flex items-center gap-2 rounded-xl border border-white/80 bg-white/85 px-3 py-1.5 text-xs text-stone-700 shadow-sm backdrop-blur-md">
          <Info className="h-3.5 w-3.5 shrink-0 text-amber-600" />
          <span>
            <strong>Clic en cualquier placa o chapa</strong> para{' '}
            {interactionMode === 'slide' ? 'correrla y ver los tirantes' : 'ocultarla'} ·{' '}
            <strong>Clic en la puerta</strong> para abrirla
          </span>
        </div>

        {hoverInfo && (
          <div className="rounded-xl border border-amber-300 bg-amber-50/95 px-3 py-2 shadow-md backdrop-blur-md">
            <div className="text-xs font-bold text-stone-900">{hoverInfo.name}</div>
            <div className="font-mono text-[11px] text-amber-800">{hoverInfo.measure}</div>
            <div className="text-[10px] text-stone-600">{hoverInfo.hint}</div>
          </div>
        )}
      </div>

      {!panelOpen && (
        <button
          onClick={() => setPanelOpen(true)}
          className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white/95 px-3 py-2 text-xs font-semibold text-stone-800 shadow-md backdrop-blur hover:bg-amber-50"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-amber-600" />
          Controles
        </button>
      )}

      {panelOpen && (
        <aside className="absolute right-3 top-3 max-h-[calc(100%-1.5rem)] w-64 overflow-y-auto rounded-2xl border border-white/90 bg-white/90 p-3 shadow-lg backdrop-blur-md">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-700">
              <Layers className="h-3.5 w-3.5 text-amber-600" />
              Capas y controles
            </span>
            <button
              onClick={() => setPanelOpen(false)}
              className="rounded-md p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
              title="Minimizar panel"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mb-3 grid grid-cols-2 gap-1 rounded-lg bg-stone-100 p-0.5">
            <button
              onClick={() => setInteractionMode('slide')}
              className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                interactionMode === 'slide' ? 'bg-white text-amber-700 shadow-sm' : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              <Move className="h-3 w-3" /> Correr placa
            </button>
            <button
              onClick={() => setInteractionMode('hide')}
              className={`inline-flex items-center justify-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                interactionMode === 'hide' ? 'bg-white text-rose-700 shadow-sm' : 'text-stone-500 hover:text-stone-800'
              }`}
            >
              <EyeOff className="h-3 w-3" /> Ocultar
            </button>
          </div>

          <div className="mb-3 space-y-1">
            {availableLayers.map((id) => {
              const meta = LAYER_META[id];
              const active = visibleLayers[id];
              return (
                <button
                  key={id}
                  onClick={() => onToggleLayer(id)}
                  className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-medium transition ${
                    active
                      ? 'border-stone-200 bg-white text-stone-800 shadow-xs'
                      : 'border-transparent bg-stone-100/70 text-stone-400 line-through'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: active ? meta.color : '#cbd5e1' }}
                    />
                    <span className="truncate">{meta.label}</span>
                  </span>
                  {active ? <Eye className="h-3 w-3 shrink-0 text-stone-500" /> : <EyeOff className="h-3 w-3 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="mb-3 rounded-xl border border-stone-200 bg-stone-50/80 p-2">
            <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-stone-700">
              <span>Desarmar (Explosión)</span>
              <span className="font-mono text-amber-700">{Math.round(explosion * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={explosion}
              onChange={(e) => setExplosion(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-stone-300 accent-amber-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => setDoorOpen((v) => !v)}
              className={`inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition ${
                doorOpen
                  ? 'border-amber-400 bg-amber-100 text-amber-900'
                  : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
              }`}
            >
              <DoorOpen className="h-3 w-3" /> {doorOpen ? 'Cerrar pta.' : 'Abrir pta.'}
            </button>
            <button
              onClick={() => setShowDimensions((v) => !v)}
              className={`inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition ${
                showDimensions
                  ? 'border-teal-400 bg-teal-50 text-teal-800'
                  : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
              }`}
            >
              <Ruler className="h-3 w-3" /> Cotas
            </button>
            <button
              onClick={handleShowOnlyFrame}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-stone-700 hover:bg-amber-50"
            >
              Solo esqueleto
            </button>
            <button
              onClick={handleResetAll}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-stone-700 hover:bg-stone-100"
            >
              <RotateCcw className="h-3 w-3" /> Reiniciar
            </button>
          </div>

          {(slidCount > 0 || hiddenCount > 0) && (
            <button
              onClick={() => {
                setSlidIds({});
                setHiddenIds({});
              }}
              className="mt-2 w-full rounded-lg border border-amber-300 bg-amber-50 py-1.5 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
            >
              Restaurar {slidCount > 0 ? `${slidCount} corridas` : ''}
              {slidCount > 0 && hiddenCount > 0 ? ' · ' : ''}
              {hiddenCount > 0 ? `${hiddenCount} ocultas` : ''}
            </button>
          )}
        </aside>
      )}

      {selected && (
        <div className="absolute bottom-14 left-3 max-w-xs rounded-2xl border border-sky-300 bg-white/95 p-3 shadow-lg backdrop-blur-md">
          <div className="mb-1 flex items-start justify-between gap-2">
            <div>
              <span className="inline-block rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-sky-800">
                {selected.kind === 'timber'
                  ? 'Listón 2"×2"'
                  : selected.kind === 'panel'
                    ? `Placa #${selected.data.plateNumber} · ${selected.data.pieceCode}`
                    : 'Chapa de techo'}
              </span>
              <h4 className="mt-1 text-xs font-bold text-stone-900">
                {selected.kind === 'timber' ? selected.data.label : selected.data.name}
              </h4>
            </div>
            <button
              onClick={() => setSelected(null)}
              className="rounded p-0.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="font-mono text-[11px] font-semibold text-stone-700">
            {selected.kind === 'timber' && (
              <>
                Corte exacto: {(selected.data.lengthM * 100).toFixed(1)} cm · Listón comercial #
                {variant.timberCutPlan.pieceToBarMap[selected.data.id] ?? '-'}
              </>
            )}
            {selected.kind === 'panel' && (
              <>
                Medida: {selected.data.widthCm} × {selected.data.heightCm} cm · Fenólico 18 mm
              </>
            )}
            {selected.kind === 'sheet' && (
              <>
                Cubre: {selected.data.widthCm} × {selected.data.lengthCm} cm
              </>
            )}
          </div>
          <p className="mt-1 text-[11px] leading-snug text-stone-600">{selected.data.notes}</p>
        </div>
      )}

      <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-center">
        <div className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl border border-white/90 bg-white/90 px-2 py-1.5 shadow-md backdrop-blur-md">
          <Camera className="mx-1 h-3.5 w-3.5 shrink-0 text-stone-400" />
          {CAMERA_BUTTONS.map((btn) => (
            <button
              key={btn.id}
              onClick={() => onSelectCamera(btn.id)}
              className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                cameraPreset === btn.id
                  ? 'bg-stone-900 text-white shadow-sm'
                  : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
