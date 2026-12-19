import { Html, Line } from '@react-three/drei';
import type { LayerId } from '../../data/houseModel';
import type { HouseVariantSpec } from '../../data/variants';

interface DimSegmentProps {
  start: [number, number, number];
  end: [number, number, number];
  label: string;
  color?: string;
}

function DimSegment({ start, end, label, color = '#0f766e' }: DimSegmentProps) {
  const mid: [number, number, number] = [
    (start[0] + end[0]) / 2,
    (start[1] + end[1]) / 2,
    (start[2] + end[2]) / 2,
  ];
  return (
    <group>
      <Line points={[start, end]} color={color} lineWidth={1.6} dashed dashSize={0.06} gapSize={0.03} />
      <Html position={mid} center distanceFactor={9} style={{ pointerEvents: 'none' }}>
        <span
          className="px-1.5 py-0.5 rounded bg-white/95 text-[10px] font-semibold font-mono shadow-sm border whitespace-nowrap"
          style={{ color, borderColor: color }}
        >
          {label}
        </span>
      </Html>
    </group>
  );
}

export function DimensionLines({
  variant,
  visibleLayers,
}: {
  variant: HouseVariantSpec;
  visibleLayers: Record<LayerId, boolean>;
}) {
  const d = variant.dims;
  const W = d.TOTAL_W;
  const D = d.TOTAL_D;
  const H = d.HOUSE_D;
  const hasWalls = visibleLayers.wallFrame || visibleLayers.wallPanels;
  const hasRoof = visibleLayers.roofFrame || visibleLayers.roofMetal;

  return (
    <group>
      {/* Ancho total */}
      <DimSegment
        start={[0, 0.02, D + 0.38]}
        end={[W, 0.02, D + 0.38]}
        label={`Ancho ${W.toFixed(2)} m`}
        color="#0f766e"
      />
      {/* Profundidad total */}
      <DimSegment
        start={[W + 0.4, 0.02, 0]}
        end={[W + 0.4, 0.02, D]}
        label={`Total ${D.toFixed(2)} m`}
        color="#0f766e"
      />

      {/* Casita interior + Galería si corresponde */}
      {variant.hasPorch ? (
        <>
          <DimSegment
            start={[-0.4, 0.02, 0]}
            end={[-0.4, 0.02, H]}
            label={`Casita ${H.toFixed(2)} m`}
            color="#b45309"
          />
          <DimSegment
            start={[-0.4, 0.02, H]}
            end={[-0.4, 0.02, D]}
            label={`Galería ${d.PORCH_D.toFixed(2)} m`}
            color="#0369a1"
          />
        </>
      ) : (
        <DimSegment
          start={[-0.38, 0.02, 0]}
          end={[-0.38, 0.02, D]}
          label={`Fondo ${D.toFixed(2)} m`}
          color="#b45309"
        />
      )}

      {/* Altura lateral */}
      {hasWalls && (
        <DimSegment
          start={[W + 0.4, d.WALL_Y0, 0.02]}
          end={[W + 0.4, d.WALL_Y1, 0.02]}
          label={`Pared ${d.WALL_H.toFixed(2)} m`}
          color="#b45309"
        />
      )}

      {/* Altura cumbrera desde el piso */}
      {hasRoof && (
        <DimSegment
          start={[W / 2, d.WALL_Y0, -0.52]}
          end={[W / 2, d.RIDGE_Y, -0.52]}
          label={`Cumbrera ${(d.RIDGE_Y - d.WALL_Y0).toFixed(2)} m`}
          color="#7c2d12"
        />
      )}

      {/* Aberturas */}
      {hasWalls && (
        <>
          <Html
            position={[(d.DOOR_X0 + d.DOOR_X1) / 2, d.WALL_Y0 + 0.34, d.HOUSE_D + 0.16]}
            center
            distanceFactor={9}
            style={{ pointerEvents: 'none' }}
          >
            <span className="px-1.5 py-0.5 rounded bg-amber-50/95 border border-amber-400 text-amber-900 text-[9px] font-semibold font-mono whitespace-nowrap shadow-sm">
              {d.DOOR_LABEL}
            </span>
          </Html>
          <Html
            position={[(d.FRONT_WIN_X0 + d.FRONT_WIN_X1) / 2, d.WALL_Y0 + 1.08, d.HOUSE_D + 0.16]}
            center
            distanceFactor={9}
            style={{ pointerEvents: 'none' }}
          >
            <span className="px-1.5 py-0.5 rounded bg-sky-50/95 border border-sky-400 text-sky-900 text-[9px] font-semibold font-mono whitespace-nowrap shadow-sm">
              {d.WIN_LABEL}
            </span>
          </Html>
          <Html
            position={[-0.16, d.WALL_Y0 + 1.08, (d.LEFT_WIN_Z0 + d.LEFT_WIN_Z1) / 2]}
            center
            distanceFactor={9}
            style={{ pointerEvents: 'none' }}
          >
            <span className="px-1.5 py-0.5 rounded bg-sky-50/95 border border-sky-400 text-sky-900 text-[9px] font-semibold font-mono whitespace-nowrap shadow-sm">
              {d.WIN_LABEL}
            </span>
          </Html>
        </>
      )}
    </group>
  );
}
