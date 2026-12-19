import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { ContactShadows, Grid, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type {
  LayerId,
  PanelPiece,
  RoofSheetPiece,
  TimberPiece,
} from '../../data/houseModel';
import type { HouseVariantSpec } from '../../data/variants';
import { getProceduralTextures } from '../../utils/textures';
import { DimensionLines } from './DimensionLines';

export type CameraPreset = 'iso' | 'front' | 'left' | 'right' | 'back' | 'top' | 'inside';
export type InteractionMode = 'slide' | 'hide';

export type SelectedItem =
  | { kind: 'timber'; data: TimberPiece }
  | { kind: 'panel'; data: PanelPiece }
  | { kind: 'sheet'; data: RoofSheetPiece }
  | null;

export interface HouseSceneProps {
  variant: HouseVariantSpec;
  visibleLayers: Record<LayerId, boolean>;
  slidIds: Record<string, boolean>;
  hiddenIds: Record<string, boolean>;
  doorOpen: boolean;
  explosion: number;
  showDimensions: boolean;
  interactionMode: InteractionMode;
  selectedId: string | null;
  cameraPreset: CameraPreset;
  cameraTrigger: number;
  onPanelClick: (panel: PanelPiece) => void;
  onSheetClick: (sheet: RoofSheetPiece) => void;
  onTimberClick: (timber: TimberPiece) => void;
  onDoorToggle: () => void;
  onHoverChange: (info: { name: string; measure: string; hint: string } | null) => void;
  onClearSelection: () => void;
}

function getCameraPresets(variant: HouseVariantSpec): Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> {
  const { TOTAL_W: W, TOTAL_D: D, RIDGE_Y: R } = variant.dims;
  const cx = W / 2;
  const cz = D / 2;
  const cy = R * 0.45;
  const scale = variant.id === 'compact' ? 0.78 : 1;

  return {
    iso: { pos: [cx + 4.2 * scale, cy + 2.4 * scale, cz + 4.7 * scale], target: [cx, cy, cz] },
    front: { pos: [cx, cy + 0.35, D + 5.1 * scale], target: [cx, cy, cz] },
    left: { pos: [-4.5 * scale, cy + 0.55, cz], target: [cx, cy, cz] },
    right: { pos: [W + 4.5 * scale, cy + 0.55, cz], target: [cx, cy, cz] },
    back: { pos: [cx, cy + 0.55, -4.3 * scale], target: [cx, cy, cz] },
    top: { pos: [cx, 7.2 * scale, cz + 0.05], target: [cx, 0.2, cz] },
    inside: {
      pos: [cx + 0.1, variant.id === 'compact' ? 0.92 : 1.1, D - 0.25],
      target: [cx - 0.08, 0.85, 0.55],
    },
  };
}

function CameraRig({
  variant,
  preset,
  trigger,
}: {
  variant: HouseVariantSpec;
  preset: CameraPreset;
  trigger: number;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const animating = useRef(false);
  const presets = useMemo(() => getCameraPresets(variant), [variant]);
  const desiredPos = useRef(new THREE.Vector3(...presets.iso.pos));
  const desiredTarget = useRef(new THREE.Vector3(...presets.iso.target));

  useEffect(() => {
    const p = presets[preset];
    desiredPos.current.set(...p.pos);
    desiredTarget.current.set(...p.target);
    animating.current = true;
  }, [presets, preset, trigger]);

  useFrame((_, delta) => {
    if (!animating.current || !controlsRef.current) return;
    const step = 1 - Math.exp(-delta * 6.5);
    camera.position.lerp(desiredPos.current, step);
    controlsRef.current.target.lerp(desiredTarget.current, step);
    controlsRef.current.update();
    if (
      camera.position.distanceTo(desiredPos.current) < 0.015 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.015
    ) {
      animating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={1.0}
      maxDistance={15}
      maxPolarAngle={Math.PI / 2 - 0.03}
      target={[variant.dims.TOTAL_W / 2, variant.dims.RIDGE_Y * 0.45, variant.dims.TOTAL_D / 2]}
      onStart={() => {
        animating.current = false;
      }}
    />
  );
}

function TimberMesh({
  piece,
  explosion,
  selected,
  onClick,
  onHover,
}: {
  piece: TimberPiece;
  explosion: number;
  selected: boolean;
  onClick: (p: TimberPiece) => void;
  onHover: (info: { name: string; measure: string; hint: string } | null) => void;
}) {
  const textures = useMemo(() => getProceduralTextures(), []);
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const color = selected
    ? '#0ea5e9'
    : hovered
      ? '#f59e0b'
      : piece.layer === 'porch'
        ? '#edd09e'
        : piece.layer === 'base'
          ? '#d8b173'
          : '#e7c68c';

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const s = 1 - Math.exp(-delta * 8);
    const tx = piece.pos[0] + piece.explodeDir[0] * explosion;
    const ty = piece.pos[1] + piece.explodeDir[1] * explosion;
    const tz = piece.pos[2] + piece.explodeDir[2] * explosion;
    groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, tx, s);
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, ty, s);
    groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, tz, s);
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 5) return;
    e.stopPropagation();
    onClick(piece);
  };

  return (
    <group ref={groupRef} position={piece.pos} rotation={piece.rot ?? [0, 0, 0]}>
      <mesh
        castShadow
        receiveShadow
        onClick={handleClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
          onHover({
            name: piece.label,
            measure: `2"×2" · ${(piece.lengthM * 100).toFixed(1)} cm`,
            hint: 'Clic para ver corte y detalle',
          });
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
          document.body.style.cursor = 'auto';
          onHover(null);
        }}
      >
        <boxGeometry args={piece.size} />
        <meshStandardMaterial
          map={textures.pine}
          color={color}
          roughness={0.78}
          metalness={0.02}
          emissive={selected ? '#0284c7' : hovered ? '#b45309' : '#000000'}
          emissiveIntensity={selected ? 0.3 : hovered ? 0.14 : 0}
        />
      </mesh>
    </group>
  );
}

function PanelMesh({
  panel,
  slid,
  doorOpen,
  explosion,
  selected,
  interactionMode,
  onClick,
  onDoorToggle,
  onHover,
}: {
  panel: PanelPiece;
  slid: boolean;
  doorOpen: boolean;
  explosion: number;
  selected: boolean;
  interactionMode: InteractionMode;
  onClick: (p: PanelPiece) => void;
  onDoorToggle: () => void;
  onHover: (info: { name: string; measure: string; hint: string } | null) => void;
}) {
  const textures = useMemo(() => getProceduralTextures(), []);
  const slideRef = useRef<THREE.Group>(null);
  const doorPivotRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const extrudeGeom = useMemo(() => {
    if (panel.kind !== 'extrude' || !panel.points2D || !panel.extrudeDepth) return null;
    const shape = new THREE.Shape();
    panel.points2D.forEach(([x, y], idx) => {
      if (idx === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
    shape.closePath();
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: panel.extrudeDepth,
      bevelEnabled: false,
    });
    geom.computeVertexNormals();
    return geom;
  }, [panel]);

  useEffect(() => {
    return () => {
      extrudeGeom?.dispose();
    };
  }, [extrudeGeom]);

  const basePos: [number, number, number] =
    panel.kind === 'box'
      ? panel.pos!
      : panel.kind === 'door'
        ? panel.pos!
        : panel.origin!;

  useFrame((_, delta) => {
    const s = 1 - Math.exp(-delta * 7.5);
    if (slideRef.current) {
      const k = slid ? 1 : 0;
      const tx = basePos[0] + panel.slideVector[0] * k + panel.explodeDir[0] * explosion;
      const ty = basePos[1] + panel.slideVector[1] * k + panel.explodeDir[1] * explosion;
      const tz = basePos[2] + panel.slideVector[2] * k + panel.explodeDir[2] * explosion;
      slideRef.current.position.x = THREE.MathUtils.lerp(slideRef.current.position.x, tx, s);
      slideRef.current.position.y = THREE.MathUtils.lerp(slideRef.current.position.y, ty, s);
      slideRef.current.position.z = THREE.MathUtils.lerp(slideRef.current.position.z, tz, s);
    }
    if (panel.kind === 'door' && doorPivotRef.current) {
      const targetRot = doorOpen ? (-98 * Math.PI) / 180 : 0;
      doorPivotRef.current.rotation.y = THREE.MathUtils.lerp(doorPivotRef.current.rotation.y, targetRot, s);
    }
  });

  const isFloor = panel.layer === 'floor';
  const matColor = selected
    ? '#38bdf8'
    : hovered
      ? '#f5c784'
      : slid
        ? '#e9c89b'
        : isFloor
          ? '#be8d57'
          : panel.kind === 'door'
            ? '#9a6435'
            : panel.plateNumber === 3
              ? '#c59761'
              : '#cc9c64';

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 5) return;
    e.stopPropagation();
    if (panel.kind === 'door') {
      onDoorToggle();
    } else {
      onClick(panel);
    }
  };

  const hintText =
    panel.kind === 'door'
      ? doorOpen
        ? 'Clic para cerrar la puerta'
        : 'Clic para abrir la puerta'
      : interactionMode === 'hide'
        ? 'Clic para ocultar placa'
        : slid
          ? 'Clic para volver placa a su lugar'
          : 'Clic para correr placa y ver tirantes';

  const pointerProps = {
    onClick: handleClick,
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      setHovered(true);
      document.body.style.cursor = 'pointer';
      onHover({
        name: panel.name,
        measure: `Placa #${panel.plateNumber} (${panel.pieceCode}) · ${panel.widthCm} × ${panel.heightCm} cm`,
        hint: hintText,
      });
    },
    onPointerOut: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      setHovered(false);
      document.body.style.cursor = 'auto';
      onHover(null);
    },
  };

  if (panel.kind === 'door') {
    const [w, h, d] = panel.size!;
    return (
      <group ref={slideRef} position={basePos}>
        <group ref={doorPivotRef} position={[0, 0, d]}>
          <mesh castShadow receiveShadow position={[w / 2, h / 2, -d / 2]} {...pointerProps}>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial
              map={textures.plywood}
              color={matColor}
              roughness={0.68}
              metalness={0.04}
              emissive={hovered ? '#92400e' : '#000000'}
              emissiveIntensity={hovered ? 0.16 : 0}
            />
          </mesh>
          <mesh position={[w / 2, h / 2, 0.008]} castShadow>
            <boxGeometry args={[w - 0.1, h - 0.1, 0.012]} />
            <meshStandardMaterial color="#b98349" roughness={0.75} />
          </mesh>
          <mesh position={[w - 0.08, h * 0.48, 0.025]} castShadow rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 0.032, 16]} />
            <meshStandardMaterial color="#eab308" metalness={0.7} roughness={0.28} />
          </mesh>
          {[0.22, h - 0.22].map((hy, i) => (
            <mesh key={i} position={[0.002, hy, 0.004]}>
              <cylinderGeometry args={[0.009, 0.009, 0.07, 10]} />
              <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.35} />
            </mesh>
          ))}
        </group>
      </group>
    );
  }

  return (
    <group ref={slideRef} position={basePos} rotation={panel.rot ?? [0, 0, 0]}>
      {panel.kind === 'box' ? (
        <mesh castShadow receiveShadow {...pointerProps}>
          <boxGeometry args={panel.size!} />
          <meshStandardMaterial
            map={textures.plywood}
            color={matColor}
            roughness={0.72}
            metalness={0.02}
            transparent={slid}
            opacity={slid ? 0.78 : 1}
            emissive={selected ? '#0284c7' : hovered ? '#b45309' : '#000000'}
            emissiveIntensity={selected ? 0.22 : hovered ? 0.15 : 0}
          />
        </mesh>
      ) : (
        <mesh castShadow receiveShadow geometry={extrudeGeom!} {...pointerProps}>
          <meshStandardMaterial
            map={textures.plywoodExtrude}
            color={matColor}
            roughness={0.72}
            metalness={0.02}
            transparent={slid}
            opacity={slid ? 0.78 : 1}
            emissive={selected ? '#0284c7' : hovered ? '#b45309' : '#000000'}
            emissiveIntensity={selected ? 0.22 : hovered ? 0.15 : 0}
          />
        </mesh>
      )}
    </group>
  );
}

function RoofSheetMesh({
  sheet,
  slid,
  explosion,
  selected,
  interactionMode,
  onClick,
  onHover,
}: {
  sheet: RoofSheetPiece;
  slid: boolean;
  explosion: number;
  selected: boolean;
  interactionMode: InteractionMode;
  onClick: (s: RoofSheetPiece) => void;
  onHover: (info: { name: string; measure: string; hint: string } | null) => void;
}) {
  const textures = useMemo(() => getProceduralTextures(), []);
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const s = 1 - Math.exp(-delta * 7.5);
    const k = slid ? 1 : 0;
    const tx = sheet.pos[0] + sheet.slideVector[0] * k + sheet.explodeDir[0] * explosion;
    const ty = sheet.pos[1] + sheet.slideVector[1] * k + sheet.explodeDir[1] * explosion;
    const tz = sheet.pos[2] + sheet.slideVector[2] * k + sheet.explodeDir[2] * explosion;
    groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, tx, s);
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, ty, s);
    groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, tz, s);
  });

  const baseColor = selected
    ? '#38bdf8'
    : hovered
      ? '#94a3b8'
      : sheet.side === 'ridge'
        ? '#334155'
        : '#64748b';

  return (
    <group ref={groupRef} position={sheet.pos} rotation={sheet.rot}>
      <mesh
        castShadow
        receiveShadow
        onClick={(e) => {
          if (e.delta > 5) return;
          e.stopPropagation();
          onClick(sheet);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
          onHover({
            name: sheet.name,
            measure: `${sheet.widthCm} × ${sheet.lengthCm} cm`,
            hint:
              interactionMode === 'hide'
                ? 'Clic para ocultar chapa'
                : slid
                  ? 'Clic para devolver chapa'
                  : 'Clic para correr chapa y ver cabriadas',
          });
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
          document.body.style.cursor = 'auto';
          onHover(null);
        }}
      >
        <boxGeometry args={sheet.size} />
        <meshStandardMaterial
          map={sheet.side === 'ridge' ? undefined : textures.metal}
          bumpMap={sheet.side === 'ridge' ? undefined : textures.metalBump}
          bumpScale={0.015}
          color={baseColor}
          metalness={0.55}
          roughness={0.42}
          transparent={slid}
          opacity={slid ? 0.72 : 1}
        />
      </mesh>
    </group>
  );
}

function GroundSlab({ variant }: { variant: HouseVariantSpec }) {
  const textures = useMemo(() => getProceduralTextures(), []);
  const W = variant.dims.TOTAL_W;
  const D = variant.dims.TOTAL_D;
  return (
    <group>
      <mesh receiveShadow position={[W / 2, -0.025, D / 2]}>
        <boxGeometry args={[W + 1.0, 0.05, D + 1.0]} />
        <meshStandardMaterial map={textures.concrete} color="#dcdad4" roughness={0.95} />
      </mesh>
      <Grid
        position={[W / 2, -0.049, D / 2]}
        args={[24, 24]}
        cellSize={0.5}
        cellThickness={0.5}
        cellColor="#cbd5e1"
        sectionSize={2}
        sectionThickness={1}
        sectionColor="#94a3b8"
        fadeDistance={16}
        fadeStrength={1}
      />
    </group>
  );
}

export function HouseScene(props: HouseSceneProps) {
  const { variant } = props;
  const initialPos = getCameraPresets(variant).iso.pos;

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: initialPos, fov: 38, near: 0.1, far: 60 }}
      onPointerMissed={() => props.onClearSelection()}
      className="w-full h-full"
    >
      <color attach="background" args={['#eef2f6']} />
      <fog attach="fog" args={['#eef2f6', 14, 30]} />

      <hemisphereLight args={['#ffffff', '#b8a992', 0.9]} />
      <directionalLight
        castShadow
        position={[7, 10, 8]}
        intensity={1.35}
        color="#fff7ea"
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-camera-near={1}
        shadow-camera-far={25}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-6, 4, -5]} intensity={0.4} color="#dbeafe" />

      <GroundSlab variant={variant} />
      <ContactShadows
        position={[variant.dims.TOTAL_W / 2, 0.002, variant.dims.TOTAL_D / 2]}
        opacity={0.28}
        scale={10}
        blur={2}
        far={4}
      />

      {variant.timbers.map((piece) =>
        props.visibleLayers[piece.layer] ? (
          <TimberMesh
            key={piece.id}
            piece={piece}
            explosion={props.explosion}
            selected={props.selectedId === piece.id}
            onClick={props.onTimberClick}
            onHover={props.onHoverChange}
          />
        ) : null
      )}

      {variant.panels.map((panel) =>
        props.visibleLayers[panel.layer] && !props.hiddenIds[panel.id] ? (
          <PanelMesh
            key={panel.id}
            panel={panel}
            slid={!!props.slidIds[panel.id]}
            doorOpen={props.doorOpen}
            explosion={props.explosion}
            selected={props.selectedId === panel.id}
            interactionMode={props.interactionMode}
            onClick={props.onPanelClick}
            onDoorToggle={props.onDoorToggle}
            onHover={props.onHoverChange}
          />
        ) : null
      )}

      {props.visibleLayers.roofMetal &&
        variant.roofSheets.map((sheet) =>
          !props.hiddenIds[sheet.id] ? (
            <RoofSheetMesh
              key={sheet.id}
              sheet={sheet}
              slid={!!props.slidIds[sheet.id]}
              explosion={props.explosion}
              selected={props.selectedId === sheet.id}
              interactionMode={props.interactionMode}
              onClick={props.onSheetClick}
              onHover={props.onHoverChange}
            />
          ) : null
        )}

      {props.showDimensions && <DimensionLines variant={variant} visibleLayers={props.visibleLayers} />}

      <CameraRig variant={variant} preset={props.cameraPreset} trigger={props.cameraTrigger} />
    </Canvas>
  );
}
