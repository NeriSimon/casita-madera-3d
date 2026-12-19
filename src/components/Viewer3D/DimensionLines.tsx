import { Html, Line } from '@react-three/drei';
import { DIMS, type LayerId } from '../../data/houseModel';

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

export function DimensionLines({ visibleLayers }: { visibleLayers: Record<LayerId, boolean> }) {
  const W = DIMS.TOTAL_W;
  const D = DIMS.TOTAL_D;
  const H = DIMS.HOUSE_D;
  const hasWalls = visibleLayers.wallFrame || visibleLayers.wallPanels;
  const hasRoof = visibleLayers.roofFrame || visibleLayers.roofMetal;

  return (
    <group>
      {/* Ancho total 2.44 m */}
      <DimSegment
        start={[0, 0.02, D + 0.42]}
        end={[W, 0.02, D + 0.42]}
        label="Ancho 2.44 m"
        color="#0f766e"
      />
      {/* Profundidad total 3.05 m */}
      <DimSegment
        start={[W + 0.45, 0.02, 0]}
        end={[W + 0.45, 0.02, D]}
        label="Total 3.05 m"
        color="#0f766e"
      />
      {/* Casita interior 1.83 m */}
      <DimSegment
        start={[-0.45, 0.02, 0]}
        end={[-0.45, 0.02, H]}
        label="Casita 1.83 m"
        color="#b45309"
      />
      {/* Galería 1.22 m */}
      <DimSegment
        start={[-0.45, 0.02, H]}
        end={[-0.45, 0.02, D]}
        label="Galería 1.22 m"
        color="#0369a1"
      />

      {/* Altura lateral 1.83 m (solo cuando hay paredes) */}
      {hasWalls && (
        <DimSegment
          start={[W + 0.45, DIMS.WALL_Y0, 0.02]}
          end={[W + 0.45, DIMS.WALL_Y1, 0.02]}
          label="Pared 1.83 m"
          color="#b45309"
        />
      )}

      {/* Altura cumbrera 2.44 m desde el piso (solo cuando hay techo o mojinete) */}
      {hasRoof && (
        <DimSegment
          start={[W / 2, DIMS.WALL_Y0, -0.58]}
          end={[W / 2, DIMS.RIDGE_Y, -0.58]}
          label="Cumbrera 2.44 m"
          color="#7c2d12"
        />
      )}

      {/* Aberturas (solo cuando hay paredes) */}
      {hasWalls && (
        <>
          <Html
            position={[(DIMS.DOOR_X0 + DIMS.DOOR_X1) / 2, DIMS.WALL_Y0 + 0.35, DIMS.HOUSE_D + 0.16]}
            center
            distanceFactor={9}
            style={{ pointerEvents: 'none' }}
          >
            <span className="px-1.5 py-0.5 rounded bg-amber-50/95 border border-amber-400 text-amber-900 text-[9px] font-semibold font-mono whitespace-nowrap shadow-sm">
              Puerta 60×140
            </span>
          </Html>
          <Html
            position={[(DIMS.FRONT_WIN_X0 + DIMS.FRONT_WIN_X1) / 2, DIMS.WALL_Y0 + 1.15, DIMS.HOUSE_D + 0.16]}
            center
            distanceFactor={9}
            style={{ pointerEvents: 'none' }}
          >
            <span className="px-1.5 py-0.5 rounded bg-sky-50/95 border border-sky-400 text-sky-900 text-[9px] font-semibold font-mono whitespace-nowrap shadow-sm">
              Vent. 60×60
            </span>
          </Html>
          <Html
            position={[-0.16, DIMS.WALL_Y0 + 1.15, (DIMS.LEFT_WIN_Z0 + DIMS.LEFT_WIN_Z1) / 2]}
            center
            distanceFactor={9}
            style={{ pointerEvents: 'none' }}
          >
            <span className="px-1.5 py-0.5 rounded bg-sky-50/95 border border-sky-400 text-sky-900 text-[9px] font-semibold font-mono whitespace-nowrap shadow-sm">
              Vent. 60×60
            </span>
          </Html>
        </>
      )}
    </group>
  );
}
