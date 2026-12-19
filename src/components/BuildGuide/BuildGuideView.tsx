import { useEffect, useState } from 'react';
import { CheckCircle2, ChevronRight, Clock, Eye, Lightbulb } from 'lucide-react';
import type { BuildStep } from '../../data/buildSteps';
import type { LayerId } from '../../data/houseModel';
import type { HouseVariantSpec } from '../../data/variants';
import type { CameraPreset } from '../Viewer3D/HouseScene';
import { Viewer3DPanel } from '../Viewer3D/Viewer3DPanel';

interface BuildGuideViewProps {
  variant: HouseVariantSpec;
  onOpenStepIn3D: (layers: Record<LayerId, boolean>, preset: CameraPreset) => void;
}

export function BuildGuideView({ variant, onOpenStepIn3D }: BuildGuideViewProps) {
  const steps = variant.buildSteps;
  const [activeNum, setActiveNum] = useState(1);
  const [doneSteps, setDoneSteps] = useState<Record<number, boolean>>({});
  const [previewPresetTrigger, setPreviewPresetTrigger] = useState(0);

  const step: BuildStep = steps.find((s) => s.number === activeNum) ?? steps[0];
  const [previewLayers, setPreviewLayers] = useState<Record<LayerId, boolean>>(step.visibleLayers);
  const [previewCamera, setPreviewCamera] = useState<CameraPreset>(step.cameraPreset);

  // Sincronizar al cambiar de variante
  useEffect(() => {
    const first = variant.buildSteps[0];
    setActiveNum(first.number);
    setDoneSteps({});
    setPreviewLayers(first.visibleLayers);
    setPreviewCamera(first.cameraPreset);
    setPreviewPresetTrigger((n) => n + 1);
  }, [variant.id, variant.buildSteps]);

  const selectStep = (next: BuildStep) => {
    setActiveNum(next.number);
    setPreviewLayers(next.visibleLayers);
    setPreviewCamera(next.cameraPreset);
    setPreviewPresetTrigger((n) => n + 1);
  };

  const toggleDone = (num: number) => {
    setDoneSteps((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-12">
      <div
        className={`grid grid-cols-2 gap-2 sm:grid-cols-3 ${
          steps.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-6'
        }`}
      >
        {steps.map((s) => {
          const isActive = s.number === activeNum;
          const isDone = !!doneSteps[s.number];
          return (
            <button
              key={s.number}
              onClick={() => selectStep(s)}
              className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                isActive
                  ? 'border-amber-500 bg-amber-50 shadow-sm'
                  : isDone
                    ? 'border-emerald-200 bg-emerald-50/70 hover:border-emerald-300'
                    : 'border-stone-200 bg-white hover:border-stone-300'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-bold ${
                    isActive
                      ? 'bg-amber-600 text-white'
                      : isDone
                        ? 'bg-emerald-600 text-white'
                        : 'bg-stone-100 text-stone-700'
                  }`}
                >
                  {s.number}
                </span>
                {isDone && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
              </div>
              <div className="mt-2 text-xs font-bold leading-tight text-stone-900">{s.title}</div>
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                    Paso {step.number} de {steps.length}
                  </span>
                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-700">
                    {variant.shortName}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-stone-500">
                    <Clock className="h-3.5 w-3.5" /> {step.estimatedTime}
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-bold text-stone-900">{step.title}</h2>
                <p className="text-sm text-stone-600">{step.subtitle}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={() => toggleDone(step.number)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  doneSteps[step.number]
                    ? 'border-emerald-300 bg-emerald-100 text-emerald-900'
                    : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {doneSteps[step.number] ? 'Paso completado' : 'Marcar como hecho'}
              </button>
              <button
                onClick={() => onOpenStepIn3D(step.visibleLayers, step.cameraPreset)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800"
              >
                <Eye className="h-3.5 w-3.5" /> Pantalla completa en 3D
              </button>
            </div>

            <div className="mt-5">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-stone-500">
                Medidas exactas de este paso
              </h3>
              <div className="overflow-hidden rounded-xl border border-stone-200">
                <table className="w-full text-left text-xs">
                  <tbody className="divide-y divide-stone-100">
                    {step.cutList.map((row, idx) => (
                      <tr key={idx} className="bg-stone-50/50">
                        <td className="px-3 py-2 font-medium text-stone-800">{row.item}</td>
                        <td className="whitespace-nowrap px-2 py-2 font-mono font-bold text-amber-800">
                          {row.qty}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-right font-mono text-stone-700">
                          {row.measure}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-5">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-stone-500">
                Cómo armarlo
              </h3>
              <ol className="space-y-2.5 text-sm text-stone-700">
                {step.instructions.map((text, idx) => (
                  <li key={idx} className="flex gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-stone-900 font-mono text-[10px] font-bold text-white">
                      {idx + 1}
                    </span>
                    <span className="leading-snug">{text}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
              <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-amber-900">
                <Lightbulb className="h-3.5 w-3.5" /> Consejos de obra
              </div>
              <ul className="space-y-1 text-xs text-amber-950/90">
                {step.tips.map((tip, idx) => (
                  <li key={idx} className="flex gap-1.5">
                    <span>•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {step.number < steps.length && (
              <button
                onClick={() => selectStep(steps[step.number])}
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-100/70 py-2.5 text-xs font-bold text-amber-900 hover:bg-amber-200/70"
              >
                Ir al Paso {step.number + 1}: {steps[step.number].title}
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-7">
          <Viewer3DPanel
            variant={variant}
            visibleLayers={previewLayers}
            onToggleLayer={(layer) =>
              setPreviewLayers((prev) => ({ ...prev, [layer]: !prev[layer] }))
            }
            onSetLayers={setPreviewLayers}
            cameraPreset={previewCamera}
            cameraTrigger={previewPresetTrigger}
            onSelectCamera={(p) => {
              setPreviewCamera(p);
              setPreviewPresetTrigger((n) => n + 1);
            }}
            compact
          />
        </div>
      </div>
    </div>
  );
}
