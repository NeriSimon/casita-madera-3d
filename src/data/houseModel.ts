export const APP_VERSION = 'v1.1.0';

/**
 * Dimensiones exactas del proyecto en metros.
 * Fuente única de verdad para el modelo 3D, planos de corte 2D y lista de materiales.
 */
export const DIMS = {
  PLATE_W: 2.44,
  PLATE_H: 1.22,
  PLATE_T: 0.018,
  STUD: 0.05, // Pino bruto 2"x2" real (~5.0 x 5.0 cm)
  STOCK_LEN: 3.05, // Largo comercial de listones

  TOTAL_W: 2.44,
  TOTAL_D: 3.05,
  HOUSE_D: 1.83,
  PORCH_D: 1.22,

  BASE_Y0: 0.0,
  BASE_Y1: 0.05,
  FLOOR_Y0: 0.05,
  FLOOR_Y1: 0.068,

  WALL_H: 1.83,
  WALL_Y0: 0.068,
  WALL_Y1: 1.898,

  GABLE_H: 0.61,
  RIDGE_Y: 2.508, // 1.898 + 0.610 (2.440 m desde el piso terminado)
  PITCH_RAD: Math.atan2(0.61, 1.22), // 26.565° (pendiente 50%)

  EAVE_X: 0.25,
  EAVE_Z: 0.2,

  // Aberturas (coordenadas desde el piso terminado Y_floor = 0.068)
  DOOR_X0: 0.35,
  DOOR_X1: 0.95,
  DOOR_H: 1.4,

  FRONT_WIN_X0: 1.45,
  FRONT_WIN_X1: 2.05,
  WIN_Y0_FROM_FLOOR: 0.8,
  WIN_Y1_FROM_FLOOR: 1.4,

  LEFT_WIN_Z0: 0.615,
  LEFT_WIN_Z1: 1.215,
} as const;

export const COS_PITCH = Math.cos(DIMS.PITCH_RAD);
export const SIN_PITCH = Math.sin(DIMS.PITCH_RAD);

export type LayerId =
  | 'base'
  | 'floor'
  | 'wallFrame'
  | 'porch'
  | 'wallPanels'
  | 'roofFrame'
  | 'roofMetal';

export const LAYER_META: Record<
  LayerId,
  { label: string; shortLabel: string; color: string; step: number }
> = {
  base: { label: 'Base y vigas (2"×2")', shortLabel: 'Base', color: '#a16207', step: 1 },
  floor: { label: 'Piso fenólico 18 mm', shortLabel: 'Piso', color: '#d97706', step: 2 },
  wallFrame: { label: 'Bastidores paredes (2"×2")', shortLabel: 'Bastidores', color: '#ca8a04', step: 3 },
  porch: { label: 'Galería y baranda', shortLabel: 'Galería', color: '#0d9488', step: 4 },
  wallPanels: { label: 'Placas paredes y mojinetes', shortLabel: 'Placas', color: '#b45309', step: 5 },
  roofFrame: { label: 'Cabriadas y clavaderas', shortLabel: 'Techo mad.', color: '#92400e', step: 6 },
  roofMetal: { label: 'Chapas acanaladas y cumbrera', shortLabel: 'Chapas', color: '#475569', step: 6 },
};

export interface TimberPiece {
  id: string;
  label: string;
  group: string;
  layer: LayerId;
  stepNumber: number;
  /** Centro en coordenadas de mundo (m) */
  pos: [number, number, number];
  /** Tamaño [sx, sy, sz] en metros antes de rotar */
  size: [number, number, number];
  /** Rotación Euler [rx, ry, rz] en radianes */
  rot?: [number, number, number];
  /** Largo real de corte en metros (para optimizador) */
  lengthM: number;
  /** Dirección de vista explosiva */
  explodeDir: [number, number, number];
  notes: string;
}

export type PanelAxis = 'xy' | 'zy' | 'xz';

export interface PanelPiece {
  id: string;
  plateNumber: number; // 1..9
  pieceCode: string; // ej. '5b', '3B-F'
  name: string;
  layer: LayerId;
  stepNumber: number;
  widthCm: number;
  heightCm: number;
  kind: 'box' | 'extrude' | 'door';
  /** Para 'box': centro y tamaño */
  pos?: [number, number, number];
  size?: [number, number, number];
  /** Para 'extrude': vértices 2D en metros (en plano local), profundidad y posición/rotación base */
  points2D?: [number, number][];
  extrudeDepth?: number;
  origin?: [number, number, number];
  rot?: [number, number, number];
  /** Vector de desplazamiento al hacer clic (m) */
  slideVector: [number, number, number];
  /** Dirección de vista explosiva */
  explodeDir: [number, number, number];
  notes: string;
}

export interface RoofSheetPiece {
  id: string;
  name: string;
  side: 'left' | 'right' | 'ridge';
  stepNumber: number;
  widthCm: number;
  lengthCm: number;
  pos: [number, number, number];
  size: [number, number, number];
  rot: [number, number, number];
  slideVector: [number, number, number];
  explodeDir: [number, number, number];
  notes: string;
}

function roundMm(n: number): number {
  return Math.round(n * 1000) / 1000;
}

function buildTimbers(): TimberPiece[] {
  const pieces: TimberPiece[] = [];
  const S = DIMS.STUD; // 0.050
  const halfS = S / 2;

  const pushBox = (
    id: string,
    label: string,
    group: string,
    layer: LayerId,
    stepNumber: number,
    x0: number,
    x1: number,
    y0: number,
    y1: number,
    z0: number,
    z1: number,
    explodeDir: [number, number, number],
    notes = ''
  ) => {
    const sx = roundMm(x1 - x0);
    const sy = roundMm(y1 - y0);
    const sz = roundMm(z1 - z0);
    const lengthM = Math.max(sx, sy, sz);
    pieces.push({
      id,
      label,
      group,
      layer,
      stepNumber,
      pos: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2],
      size: [sx, sy, sz],
      lengthM,
      explodeDir,
      notes,
    });
  };

  // ==================== PASO 1: BASE (Y: 0.000 .. 0.050) ====================
  pushBox(
    'base-larg-izq',
    'Larguero izquierdo de base',
    'Base y vigas',
    'base',
    1,
    0, S, DIMS.BASE_Y0, DIMS.BASE_Y1, 0, DIMS.TOTAL_D,
    [0, -0.55, 0],
    'Largo total sin cortar (listón entero de 3.05 m). Apoyar sobre membrana asfáltica/nylon.'
  );
  pushBox(
    'base-larg-der',
    'Larguero derecho de base',
    'Base y vigas',
    'base',
    1,
    DIMS.TOTAL_W - S, DIMS.TOTAL_W, DIMS.BASE_Y0, DIMS.BASE_Y1, 0, DIMS.TOTAL_D,
    [0, -0.55, 0],
    'Largo total sin cortar (listón entero de 3.05 m). Apoyar sobre membrana asfáltica/nylon.'
  );

  const joistCentersZ = [0.025, 0.425, 0.825, 1.22, 1.525, 1.83, 2.23, 2.63, 3.025];
  joistCentersZ.forEach((zc, i) => {
    const isSeam = zc === 1.22 || zc === 1.83;
    pushBox(
      `base-trav-${i + 1}`,
      `Travesaño de base #${i + 1}${isSeam ? ' (junta de placa)' : ''}`,
      'Base y vigas',
      'base',
      1,
      S, DIMS.TOTAL_W - S, DIMS.BASE_Y0, DIMS.BASE_Y1, zc - halfS, zc + halfS,
      [0, -0.55, 0],
      isSeam
        ? `Eje a ${Math.round(zc * 100)} cm: coincide exacto con el borde de unión del piso fenólico.`
        : `Eje a ${Math.round(zc * 100)} cm desde el fondo.`
    );
  });

  for (let i = 0; i < joistCentersZ.length - 1; i++) {
    const z0 = joistCentersZ[i] + halfS;
    const z1 = joistCentersZ[i + 1] - halfS;
    pushBox(
      `base-bloq-${i + 1}`,
      `Bloqueo central #${i + 1}`,
      'Base y vigas',
      'base',
      1,
      DIMS.TOTAL_W / 2 - halfS, DIMS.TOTAL_W / 2 + halfS, DIMS.BASE_Y0, DIMS.BASE_Y1, z0, z1,
      [0, -0.55, 0],
      'Traba antipandeo al eje X = 122 cm; también da rigidez para atornillar las placas.'
    );
  }

  // ==================== PASO 3: BASTIDORES DE PAREDES ====================
  const wy0 = DIMS.WALL_Y0; // 0.068
  const wy1 = DIMS.WALL_Y1; // 1.898
  const seamMidY0 = wy0 + 1.22 - halfS; // 1.263
  const seamMidY1 = wy0 + 1.22 + halfS; // 1.313
  const T = DIMS.PLATE_T; // 0.018

  // --- Pared Trasera (Z: 0.018 .. 0.068, X: 0.018 .. 2.422) ---
  pushBox('tras-sol-inf', 'Solera inferior trasera', 'Bastidor pared trasera', 'wallFrame', 3,
    T, DIMS.TOTAL_W - T, wy0, wy0 + S, T, T + S, [0, 0, -0.45], 'Atornillar atravesando el fenólico hasta los travesaños de base.');
  pushBox('tras-sol-sup', 'Solera superior trasera', 'Bastidor pared trasera', 'wallFrame', 3,
    T, DIMS.TOTAL_W - T, wy1 - S, wy1, T, T + S, [0, 0, -0.45], 'Recibe el apoyo de la cabriada trasera.');

  const backStudsX = [
    [T, T + S],
    [0.595, 0.645],
    [1.195, 1.245],
    [1.795, 1.845],
    [DIMS.TOTAL_W - T - S, DIMS.TOTAL_W - T],
  ];
  backStudsX.forEach(([x0, x1], i) => {
    pushBox(`tras-par-${i + 1}`, `Parante trasero #${i + 1}`, 'Bastidor pared trasera', 'wallFrame', 3,
      x0, x1, wy0 + S, wy1 - S, T, T + S, [0, 0, -0.45], 'Parante estándar de 173 cm.');
  });
  for (let i = 0; i < backStudsX.length - 1; i++) {
    pushBox(`tras-junta-${i + 1}`, `Travesaño junta trasera #${i + 1}`, 'Bastidor pared trasera', 'wallFrame', 3,
      backStudsX[i][1], backStudsX[i + 1][0], seamMidY0, seamMidY1, T, T + S, [0, 0, -0.45],
      'Centrado en Y = 122 cm desde el piso para clavar la unión entre placa baja y alta.');
  }

  // --- Pared Frontal (Z: 1.762 .. 1.812, X: 0.018 .. 2.422) ---
  const fz0 = DIMS.HOUSE_D - T - S; // 1.762
  const fz1 = DIMS.HOUSE_D - T; // 1.812
  pushBox('fren-sol-inf-izq', 'Solera inf. frontal (izq. puerta)', 'Bastidor pared frontal', 'wallFrame', 3,
    T, DIMS.DOOR_X0, wy0, wy0 + S, fz0, fz1, [0, 0, 0.45], 'Se puede dejar entera al armar y cortar en el vano de puerta al fijar al piso.');
  pushBox('fren-sol-inf-der', 'Solera inf. frontal (der. puerta)', 'Bastidor pared frontal', 'wallFrame', 3,
    DIMS.DOOR_X1, DIMS.TOTAL_W - T, wy0, wy0 + S, fz0, fz1, [0, 0, 0.45], 'Tramo a la derecha de la puerta.');
  pushBox('fren-sol-sup', 'Solera superior frontal', 'Bastidor pared frontal', 'wallFrame', 3,
    T, DIMS.TOTAL_W - T, wy1 - S, wy1, fz0, fz1, [0, 0, 0.45], 'Recibe la cabriada #4 sobre la línea de fachada.');

  const frontStuds: Array<[number, number, string]> = [
    [T, T + S, 'Parante frontal extremo izq.'],
    [DIMS.DOOR_X0 - S, DIMS.DOOR_X0, 'Jamba izquierda de puerta'],
    [DIMS.DOOR_X1, DIMS.DOOR_X1 + S, 'Jamba derecha de puerta'],
    [DIMS.FRONT_WIN_X0 - S, DIMS.FRONT_WIN_X0, 'Jamba izquierda ventana frontal'],
    [DIMS.FRONT_WIN_X1, DIMS.FRONT_WIN_X1 + S, 'Jamba derecha ventana frontal'],
    [DIMS.TOTAL_W - T - S, DIMS.TOTAL_W - T, 'Parante frontal extremo der.'],
  ];
  frontStuds.forEach(([x0, x1, label], i) => {
    pushBox(`fren-par-${i + 1}`, label, 'Bastidor pared frontal', 'wallFrame', 3,
      x0, x1, wy0 + S, wy1 - S, fz0, fz1, [0, 0, 0.45], 'Parante estándar de 173 cm.');
  });

  // Dintel y cripple de puerta
  const doorTopY = wy0 + DIMS.DOOR_H; // 1.468
  pushBox('fren-dintel-pta', 'Dintel de puerta', 'Bastidor pared frontal', 'wallFrame', 3,
    DIMS.DOOR_X0, DIMS.DOOR_X1, doorTopY, doorTopY + S, fz0, fz1, [0, 0, 0.45],
    'Marca la altura libre de puerta (140 cm desde piso).');
  pushBox('fren-crip-pta', 'Puntal superior de puerta', 'Bastidor pared frontal', 'wallFrame', 3,
    (DIMS.DOOR_X0 + DIMS.DOOR_X1) / 2 - halfS, (DIMS.DOOR_X0 + DIMS.DOOR_X1) / 2 + halfS,
    doorTopY + S, wy1 - S, fz0, fz1, [0, 0, 0.45], 'Une dintel con solera superior.');

  // Ventana frontal
  const winBotY = wy0 + DIMS.WIN_Y0_FROM_FLOOR; // 0.868
  const winTopY = wy0 + DIMS.WIN_Y1_FROM_FLOOR; // 1.468
  pushBox('fren-antep-vent', 'Antepecho ventana frontal', 'Bastidor pared frontal', 'wallFrame', 3,
    DIMS.FRONT_WIN_X0, DIMS.FRONT_WIN_X1, winBotY - S, winBotY, fz0, fz1, [0, 0, 0.45],
    'Base del vano a 80 cm del piso terminado.');
  pushBox('fren-dintel-vent', 'Dintel ventana frontal', 'Bastidor pared frontal', 'wallFrame', 3,
    DIMS.FRONT_WIN_X0, DIMS.FRONT_WIN_X1, winTopY, winTopY + S, fz0, fz1, [0, 0, 0.45],
    'Alineado arriba con la puerta (140 cm desde piso).');
  pushBox('fren-crip-vent-inf', 'Puntal inferior ventana frontal', 'Bastidor pared frontal', 'wallFrame', 3,
    (DIMS.FRONT_WIN_X0 + DIMS.FRONT_WIN_X1) / 2 - halfS, (DIMS.FRONT_WIN_X0 + DIMS.FRONT_WIN_X1) / 2 + halfS,
    wy0 + S, winBotY - S, fz0, fz1, [0, 0, 0.45], 'Transmite carga del antepecho a la solera inferior.');
  pushBox('fren-crip-vent-sup', 'Puntal superior ventana frontal', 'Bastidor pared frontal', 'wallFrame', 3,
    (DIMS.FRONT_WIN_X0 + DIMS.FRONT_WIN_X1) / 2 - halfS, (DIMS.FRONT_WIN_X0 + DIMS.FRONT_WIN_X1) / 2 + halfS,
    winTopY + S, wy1 - S, fz0, fz1, [0, 0, 0.45], 'Une dintel con solera superior.');

  // Travesaños de junta frontal en paños ciegos
  const frontSeams: Array<[number, number, string]> = [
    [frontStuds[0][1], frontStuds[1][0], 'Travesaño junta frontal izq.'],
    [frontStuds[2][1], frontStuds[3][0], 'Travesaño junta frontal centro'],
    [frontStuds[4][1], frontStuds[5][0], 'Travesaño junta frontal der.'],
  ];
  frontSeams.forEach(([x0, x1, label], i) => {
    pushBox(`fren-junta-${i + 1}`, label, 'Bastidor pared frontal', 'wallFrame', 3,
      x0, x1, seamMidY0, seamMidY1, fz0, fz1, [0, 0, 0.45], 'Sostiene la junta horizontal a 122 cm.');
  });

  // --- Pared Lateral Izquierda (X: 0.018 .. 0.068, Z: 0.068 .. 1.762) ---
  const lz0 = T + S; // 0.068
  const lz1 = DIMS.HOUSE_D - T - S; // 1.762
  pushBox('izq-sol-inf', 'Solera inferior lateral izq.', 'Bastidor pared izq.', 'wallFrame', 3,
    T, T + S, wy0, wy0 + S, lz0, lz1, [-0.45, 0, 0], 'Encaja entre los bastidores trasero y frontal.');
  pushBox('izq-sol-sup', 'Solera superior lateral izq.', 'Bastidor pared izq.', 'wallFrame', 3,
    T, T + S, wy1 - S, wy1, lz0, lz1, [-0.45, 0, 0], 'Encaja entre los bastidores trasero y frontal.');

  const leftStudsZ: Array<[number, number, string]> = [
    [lz0, lz0 + S, 'Parante lat. izq. trasero'],
    [DIMS.LEFT_WIN_Z0 - S, DIMS.LEFT_WIN_Z0, 'Jamba trasera ventana lateral'],
    [DIMS.LEFT_WIN_Z1, DIMS.LEFT_WIN_Z1 + S, 'Jamba delantera ventana lateral'],
    [lz1 - S, lz1, 'Parante lat. izq. delantero'],
  ];
  leftStudsZ.forEach(([z0, z1, label], i) => {
    pushBox(`izq-par-${i + 1}`, label, 'Bastidor pared izq.', 'wallFrame', 3,
      T, T + S, wy0 + S, wy1 - S, z0, z1, [-0.45, 0, 0], 'Parante estándar de 173 cm.');
  });

  pushBox('izq-antep-vent', 'Antepecho ventana lateral', 'Bastidor pared izq.', 'wallFrame', 3,
    T, T + S, winBotY - S, winBotY, DIMS.LEFT_WIN_Z0, DIMS.LEFT_WIN_Z1, [-0.45, 0, 0],
    'Base del vano a 80 cm del piso terminado.');
  pushBox('izq-dintel-vent', 'Dintel ventana lateral', 'Bastidor pared izq.', 'wallFrame', 3,
    T, T + S, winTopY, winTopY + S, DIMS.LEFT_WIN_Z0, DIMS.LEFT_WIN_Z1, [-0.45, 0, 0],
    'Altura libre 60 cm (80 a 140 cm).');
  pushBox('izq-crip-vent-inf', 'Puntal inferior ventana lateral', 'Bastidor pared izq.', 'wallFrame', 3,
    T, T + S, wy0 + S, winBotY - S,
    (DIMS.LEFT_WIN_Z0 + DIMS.LEFT_WIN_Z1) / 2 - halfS, (DIMS.LEFT_WIN_Z0 + DIMS.LEFT_WIN_Z1) / 2 + halfS,
    [-0.45, 0, 0], 'Apoyo central del antepecho.');
  pushBox('izq-crip-vent-sup', 'Puntal superior ventana lateral', 'Bastidor pared izq.', 'wallFrame', 3,
    T, T + S, winTopY + S, wy1 - S,
    (DIMS.LEFT_WIN_Z0 + DIMS.LEFT_WIN_Z1) / 2 - halfS, (DIMS.LEFT_WIN_Z0 + DIMS.LEFT_WIN_Z1) / 2 + halfS,
    [-0.45, 0, 0], 'Une dintel con solera superior.');

  pushBox('izq-junta-1', 'Travesaño junta lat. izq. trasero', 'Bastidor pared izq.', 'wallFrame', 3,
    T, T + S, seamMidY0, seamMidY1, leftStudsZ[0][1], leftStudsZ[1][0], [-0.45, 0, 0],
    'Sostiene la junta horizontal a 122 cm.');
  pushBox('izq-junta-2', 'Travesaño junta lat. izq. delantero', 'Bastidor pared izq.', 'wallFrame', 3,
    T, T + S, seamMidY0, seamMidY1, leftStudsZ[2][1], leftStudsZ[3][0], [-0.45, 0, 0],
    'Sostiene la junta horizontal a 122 cm.');

  // --- Pared Lateral Derecha (X: 2.372 .. 2.422, Z: 0.068 .. 1.762) ---
  const rx0 = DIMS.TOTAL_W - T - S;
  const rx1 = DIMS.TOTAL_W - T;
  pushBox('der-sol-inf', 'Solera inferior lateral der.', 'Bastidor pared der.', 'wallFrame', 3,
    rx0, rx1, wy0, wy0 + S, lz0, lz1, [0.45, 0, 0], 'Encaja entre bastidores trasero y frontal.');
  pushBox('der-sol-sup', 'Solera superior lateral der.', 'Bastidor pared der.', 'wallFrame', 3,
    rx0, rx1, wy1 - S, wy1, lz0, lz1, [0.45, 0, 0], 'Encaja entre bastidores trasero y frontal.');

  const rightStudsZ: Array<[number, number]> = [
    [lz0, lz0 + S],
    [0.616, 0.666],
    [1.164, 1.214],
    [lz1 - S, lz1],
  ];
  rightStudsZ.forEach(([z0, z1], i) => {
    pushBox(`der-par-${i + 1}`, `Parante lat. der. #${i + 1}`, 'Bastidor pared der.', 'wallFrame', 3,
      rx0, rx1, wy0 + S, wy1 - S, z0, z1, [0.45, 0, 0], 'Parante estándar de 173 cm.');
  });
  for (let i = 0; i < rightStudsZ.length - 1; i++) {
    pushBox(`der-junta-${i + 1}`, `Travesaño junta lat. der. #${i + 1}`, 'Bastidor pared der.', 'wallFrame', 3,
      rx0, rx1, seamMidY0, seamMidY1, rightStudsZ[i][1], rightStudsZ[i + 1][0], [0.45, 0, 0],
      'Sostiene la junta horizontal a 122 cm.');
  }

  // ==================== PASO 4: GALERÍA Y BARANDA ====================
  const pz0 = DIMS.TOTAL_D - T - S; // 2.982
  const pz1 = DIMS.TOTAL_D - T; // 3.032

  pushBox('gal-poste-izq', 'Poste frontal izquierdo galería', 'Galería y baranda', 'porch', 4,
    T, T + S, wy0, wy1 - S, pz0, pz1, [0, 0, 0.6], 'Fijado con escuadra metálica al piso y atornillado a la base.');
  pushBox('gal-poste-ctr', 'Poste central galería (junto a puerta)', 'Galería y baranda', 'porch', 4,
    1.0, 1.05, wy0, wy1 - S, pz0, pz1, [0, 0, 0.6], 'Deja paso libre de 93.2 cm frente a la puerta.');
  pushBox('gal-poste-der', 'Poste frontal derecho galería', 'Galería y baranda', 'porch', 4,
    DIMS.TOTAL_W - T - S, DIMS.TOTAL_W - T, wy0, wy1 - S, pz0, pz1, [0, 0, 0.6], 'Fijado con escuadra metálica al piso.');

  pushBox('gal-viga-frente', 'Viga superior frontal galería', 'Galería y baranda', 'porch', 4,
    T, DIMS.TOTAL_W - T, wy1 - S, wy1, pz0, pz1, [0, 0.3, 0.6], 'Apoya la cabriada delantera #6.');
  pushBox('gal-viga-izq', 'Viga superior lateral izq. galería', 'Galería y baranda', 'porch', 4,
    T, T + S, wy1 - S, wy1, fz1, pz0, [-0.25, 0.3, 0.3], 'Vincula el frente de la casita con el poste izq.');
  pushBox('gal-viga-der', 'Viga superior lateral der. galería', 'Galería y baranda', 'porch', 4,
    DIMS.TOTAL_W - T - S, DIMS.TOTAL_W - T, wy1 - S, wy1, fz1, pz0, [0.25, 0.3, 0.3], 'Vincula el frente de la casita con el poste der.');

  // Barandas (pasamanos superior a 75 cm del piso terminado)
  const railTopY0 = wy0 + 0.7; // 0.768
  const railTopY1 = wy0 + 0.75; // 0.818
  const railBotY0 = wy0 + 0.1; // 0.168
  const railBotY1 = wy0 + 0.15; // 0.218

  // Baranda lateral izquierda
  pushBox('bar-izq-sup', 'Pasamanos baranda lateral izq.', 'Galería y baranda', 'porch', 4,
    T, T + S, railTopY0, railTopY1, DIMS.HOUSE_D, pz0, [-0.35, 0, 0.3], 'Altura segura para niños: 75 cm.');
  pushBox('bar-izq-inf', 'Travesaño inferior baranda izq.', 'Galería y baranda', 'porch', 4,
    T, T + S, railBotY0, railBotY1, DIMS.HOUSE_D, pz0, [-0.35, 0, 0.3], 'Separación de 10 cm al piso para barrido y lluvia.');
  [2.04, 2.27, 2.5, 2.73].forEach((zc, i) => {
    pushBox(`bar-izq-bal-${i + 1}`, `Barrote baranda izq. #${i + 1}`, 'Galería y baranda', 'porch', 4,
      T, T + S, railBotY1, railTopY0, zc - halfS, zc + halfS, [-0.35, 0, 0.3], 'Luz libre < 18 cm entre barrotes.');
  });

  // Baranda lateral derecha
  pushBox('bar-der-sup', 'Pasamanos baranda lateral der.', 'Galería y baranda', 'porch', 4,
    DIMS.TOTAL_W - T - S, DIMS.TOTAL_W - T, railTopY0, railTopY1, DIMS.HOUSE_D, pz0, [0.35, 0, 0.3], 'Altura segura para niños: 75 cm.');
  pushBox('bar-der-inf', 'Travesaño inferior baranda der.', 'Galería y baranda', 'porch', 4,
    DIMS.TOTAL_W - T - S, DIMS.TOTAL_W - T, railBotY0, railBotY1, DIMS.HOUSE_D, pz0, [0.35, 0, 0.3], 'Separación de 10 cm al piso.');
  [2.04, 2.27, 2.5, 2.73].forEach((zc, i) => {
    pushBox(`bar-der-bal-${i + 1}`, `Barrote baranda der. #${i + 1}`, 'Galería y baranda', 'porch', 4,
      DIMS.TOTAL_W - T - S, DIMS.TOTAL_W - T, railBotY1, railTopY0, zc - halfS, zc + halfS, [0.35, 0, 0.3], 'Luz libre < 18 cm entre barrotes.');
  });

  // Baranda frontal derecha (de poste central X=1.05 a poste derecho X=2.372)
  pushBox('bar-fren-sup', 'Pasamanos baranda frontal', 'Galería y baranda', 'porch', 4,
    1.05, DIMS.TOTAL_W - T - S, railTopY0, railTopY1, pz0, pz1, [0, 0, 0.7], 'Cierra el lado derecho de la galería.');
  pushBox('bar-fren-inf', 'Travesaño inferior baranda frontal', 'Galería y baranda', 'porch', 4,
    1.05, DIMS.TOTAL_W - T - S, railBotY0, railBotY1, pz0, pz1, [0, 0, 0.7], 'Separación de 10 cm al piso.');
  [1.26, 1.49, 1.72, 1.95, 2.18].forEach((xc, i) => {
    pushBox(`bar-fren-bal-${i + 1}`, `Barrote baranda frontal #${i + 1}`, 'Galería y baranda', 'porch', 4,
      xc - halfS, xc + halfS, railBotY1, railTopY0, pz0, pz1, [0, 0, 0.7], 'Luz libre < 18 cm entre barrotes.');
  });

  // ==================== PASO 6: CABRIADAS Y CLAVADERAS ====================
  const trussZ = [0.043, 0.625, 1.205, 1.787, 2.397, 3.007];
  const rafterHoriz = DIMS.TOTAL_W / 2 + DIMS.EAVE_X; // 1.470 m
  const rafterLen = roundMm(rafterHoriz / COS_PITCH); // 1.644 m
  const leftTopMidX = (-DIMS.EAVE_X + DIMS.TOTAL_W / 2) / 2; // 0.485
  const leftTopMidY = DIMS.WALL_Y1 + 0.5 * leftTopMidX; // 2.1405
  // Offset centro cabio hacia abajo perpendicular al faldón
  const leftRafterCX = leftTopMidX + SIN_PITCH * halfS;
  const leftRafterCY = leftTopMidY - COS_PITCH * halfS;
  const rightRafterCX = DIMS.TOTAL_W - leftRafterCX;
  const rightRafterCY = leftRafterCY;

  const tieY0 = wy1; // 1.898
  const tieY1 = wy1 + S; // 1.948
  const tieX0 = 0.215; // calza exacto bajo la cara inferior del cabio
  const tieX1 = DIMS.TOTAL_W - 0.215;
  const kingTopY = DIMS.RIDGE_Y - S / COS_PITCH - 0.012; // 2.440

  trussZ.forEach((zc, i) => {
    const n = i + 1;
    // Tensor inferior
    pushBox(
      `cab-tensor-${n}`,
      `Tensor cabriada #${n}`,
      'Cabriadas de techo',
      'roofFrame',
      6,
      tieX0, tieX1, tieY0, tieY1, zc - halfS, zc + halfS,
      [0, 0.9, 0],
      'Cortar extremos a inglete si se desea apoyar al ras; así calza limpio bajo los cabios.'
    );
    // Pendolón central
    pushBox(
      `cab-pend-${n}`,
      `Pendolón cabriada #${n}`,
      'Cabriadas de techo',
      'roofFrame',
      6,
      DIMS.TOTAL_W / 2 - halfS, DIMS.TOTAL_W / 2 + halfS, tieY1, kingTopY, zc - halfS, zc + halfS,
      [0, 0.9, 0],
      'Une el tensor con el vértice de los cabios.'
    );
    // Cabio izquierdo
    pieces.push({
      id: `cab-izq-${n}`,
      label: `Cabio izquierdo #${n}`,
      group: 'Cabriadas de techo',
      layer: 'roofFrame',
      stepNumber: 6,
      pos: [leftRafterCX, leftRafterCY, zc],
      size: [rafterLen, S, S],
      rot: [0, 0, DIMS.PITCH_RAD],
      lengthM: rafterLen,
      explodeDir: [-0.35, 1.0, 0],
      notes: 'Pendiente exacta 26.6° (50%). Incluye 25 cm de alero lateral.',
    });
    // Cabio derecho
    pieces.push({
      id: `cab-der-${n}`,
      label: `Cabio derecho #${n}`,
      group: 'Cabriadas de techo',
      layer: 'roofFrame',
      stepNumber: 6,
      pos: [rightRafterCX, rightRafterCY, zc],
      size: [rafterLen, S, S],
      rot: [0, 0, -DIMS.PITCH_RAD],
      lengthM: rafterLen,
      explodeDir: [0.35, 1.0, 0],
      notes: 'Pendiente exacta 26.6° (50%). Incluye 25 cm de alero lateral.',
    });
  });

  // 8 Clavaderas longitudinales (4 por faldón), empalmadas sobre cabriada #5 (Z = 2.397)
  const purlinS = [0.08, 0.56, 1.04, 1.52];
  const eaveTopY = DIMS.WALL_Y1 - 0.5 * DIMS.EAVE_X; // 1.773
  const purlinZStart = -DIMS.EAVE_Z; // -0.200
  const purlinZJoint = trussZ[4]; // 2.397
  const purlinZEnd = DIMS.TOTAL_D + DIMS.EAVE_Z; // 3.250
  const purlinLenA = roundMm(purlinZJoint - purlinZStart); // 2.597
  const purlinLenB = roundMm(purlinZEnd - purlinZJoint); // 0.853

  purlinS.forEach((s, i) => {
    const xt = -DIMS.EAVE_X + s * COS_PITCH;
    const yt = eaveTopY + s * SIN_PITCH;
    const lcx = xt - SIN_PITCH * halfS;
    const lcy = yt + COS_PITCH * halfS;
    const rcx = DIMS.TOTAL_W - lcx;
    const rcy = lcy;

    // Lado izquierdo - tramo A y B
    pieces.push({
      id: `clav-izq-${i + 1}-a`,
      label: `Clavadera izq. #${i + 1} (tramo A)`,
      group: 'Clavaderas de techo',
      layer: 'roofFrame',
      stepNumber: 6,
      pos: [lcx, lcy, (purlinZStart + purlinZJoint) / 2],
      size: [S, S, purlinLenA],
      rot: [0, 0, DIMS.PITCH_RAD],
      lengthM: purlinLenA,
      explodeDir: [-0.45, 1.35, -0.1],
      notes: 'Empalma sobre la cabriada #5 (Z = 239.7 cm). Recibe tornillos autoperforantes de chapa.',
    });
    pieces.push({
      id: `clav-izq-${i + 1}-b`,
      label: `Clavadera izq. #${i + 1} (tramo B)`,
      group: 'Clavaderas de techo',
      layer: 'roofFrame',
      stepNumber: 6,
      pos: [lcx, lcy, (purlinZJoint + purlinZEnd) / 2],
      size: [S, S, purlinLenB],
      rot: [0, 0, DIMS.PITCH_RAD],
      lengthM: purlinLenB,
      explodeDir: [-0.45, 1.35, 0.2],
      notes: 'Tramo delantero hasta el alero frontal (+20 cm).',
    });

    // Lado derecho - tramo A y B
    pieces.push({
      id: `clav-der-${i + 1}-a`,
      label: `Clavadera der. #${i + 1} (tramo A)`,
      group: 'Clavaderas de techo',
      layer: 'roofFrame',
      stepNumber: 6,
      pos: [rcx, rcy, (purlinZStart + purlinZJoint) / 2],
      size: [S, S, purlinLenA],
      rot: [0, 0, -DIMS.PITCH_RAD],
      lengthM: purlinLenA,
      explodeDir: [0.45, 1.35, -0.1],
      notes: 'Empalma sobre la cabriada #5 (Z = 239.7 cm). Recibe tornillos autoperforantes de chapa.',
    });
    pieces.push({
      id: `clav-der-${i + 1}-b`,
      label: `Clavadera der. #${i + 1} (tramo B)`,
      group: 'Clavaderas de techo',
      layer: 'roofFrame',
      stepNumber: 6,
      pos: [rcx, rcy, (purlinZJoint + purlinZEnd) / 2],
      size: [S, S, purlinLenB],
      rot: [0, 0, -DIMS.PITCH_RAD],
      lengthM: purlinLenB,
      explodeDir: [0.45, 1.35, 0.2],
      notes: 'Tramo delantero hasta el alero frontal (+20 cm).',
    });
  });

  return pieces;
}

function buildPanels(): PanelPiece[] {
  const T = DIMS.PLATE_T; // 0.018
  const wy0 = DIMS.WALL_Y0; // 0.068
  const seamY = wy0 + 1.22; // 1.288
  const wy1 = DIMS.WALL_Y1; // 1.898
  const winBot = wy0 + DIMS.WIN_Y0_FROM_FLOOR; // 0.868
  const winTop = wy0 + DIMS.WIN_Y1_FROM_FLOOR; // 1.468
  const doorTop = wy0 + DIMS.DOOR_H; // 1.468

  return [
    // ==================== PISO (Paso 2) ====================
    {
      id: 'piso-1',
      plateNumber: 1,
      pieceCode: '1',
      name: 'Piso fondo (Placa 1 entera)',
      layer: 'floor',
      stepNumber: 2,
      widthCm: 244,
      heightCm: 122,
      kind: 'box',
      pos: [DIMS.TOTAL_W / 2, DIMS.FLOOR_Y0 + T / 2, 0.61],
      size: [DIMS.TOTAL_W, T, 1.22],
      slideVector: [0, 0.85, -0.35],
      explodeDir: [0, -0.15, -0.2],
      notes: 'Placa completa SIN CORTES. Apoya sobre travesaños 1 a 4 (Z: 0 a 122 cm).',
    },
    {
      id: 'piso-3a',
      plateNumber: 3,
      pieceCode: '3A',
      name: 'Piso centro (media Placa 3)',
      layer: 'floor',
      stepNumber: 2,
      widthCm: 244,
      heightCm: 61,
      kind: 'box',
      pos: [DIMS.TOTAL_W / 2, DIMS.FLOOR_Y0 + T / 2, 1.525],
      size: [DIMS.TOTAL_W, T, 0.61],
      slideVector: [0, 0.85, 0],
      explodeDir: [0, -0.15, 0],
      notes: 'Un único corte recto al medio de la Placa 3. La otra mitad se convierte en los 2 mojinetes sin desperdicio.',
    },
    {
      id: 'piso-2',
      plateNumber: 2,
      pieceCode: '2',
      name: 'Piso galería (Placa 2 entera)',
      layer: 'floor',
      stepNumber: 2,
      widthCm: 244,
      heightCm: 122,
      kind: 'box',
      pos: [DIMS.TOTAL_W / 2, DIMS.FLOOR_Y0 + T / 2, 2.44],
      size: [DIMS.TOTAL_W, T, 1.22],
      slideVector: [0, 0.85, 0.35],
      explodeDir: [0, -0.15, 0.2],
      notes: 'Placa completa SIN CORTES para toda la galería. Aplicar protector exterior extra.',
    },

    // ==================== PARED TRASERA (Paso 5) ====================
    {
      id: 'tras-baja',
      plateNumber: 4,
      pieceCode: '4',
      name: 'Pared trasera baja (Placa 4 entera)',
      layer: 'wallPanels',
      stepNumber: 5,
      widthCm: 244,
      heightCm: 122,
      kind: 'box',
      pos: [DIMS.TOTAL_W / 2, wy0 + 0.61, T / 2],
      size: [DIMS.TOTAL_W, 1.22, T],
      slideVector: [0, 0, -1.1],
      explodeDir: [0, 0, -1.2],
      notes: 'Placa completa SIN CORTES. Cubre todo el ancho de la casita (244 cm).',
    },
    {
      id: 'tras-alta',
      plateNumber: 6,
      pieceCode: '6A',
      name: 'Pared trasera alta (media Placa 6)',
      layer: 'wallPanels',
      stepNumber: 5,
      widthCm: 244,
      heightCm: 61,
      kind: 'box',
      pos: [DIMS.TOTAL_W / 2, seamY + 0.305, T / 2],
      size: [DIMS.TOTAL_W, 0.61, T],
      slideVector: [0, 0, -1.1],
      explodeDir: [0, 0.12, -1.2],
      notes: 'Corte recto al medio de la Placa 6. Sella sobre el travesaño de junta a 122 cm.',
    },

    // ==================== PARED FRONTAL (Paso 5) ====================
    {
      id: 'fren-baja-izq',
      plateNumber: 5,
      pieceCode: '5a',
      name: 'Frontal baja izq. puerta',
      layer: 'wallPanels',
      stepNumber: 5,
      widthCm: 35,
      heightCm: 122,
      kind: 'box',
      pos: [DIMS.DOOR_X0 / 2, wy0 + 0.61, DIMS.HOUSE_D - T / 2],
      size: [DIMS.DOOR_X0, 1.22, T],
      slideVector: [0, 0, 1.1],
      explodeDir: [-0.1, 0, 1.2],
      notes: 'Tramo angosto a la izquierda de la puerta (Placa 5).',
    },
    {
      id: 'fren-baja-der',
      plateNumber: 5,
      pieceCode: '5b',
      name: 'Frontal baja der. (c/muesca ventana)',
      layer: 'wallPanels',
      stepNumber: 5,
      widthCm: 149,
      heightCm: 122,
      kind: 'extrude',
      origin: [0, 0, DIMS.HOUSE_D - T],
      extrudeDepth: T,
      points2D: [
        [DIMS.DOOR_X1, wy0],
        [DIMS.TOTAL_W, wy0],
        [DIMS.TOTAL_W, seamY],
        [DIMS.FRONT_WIN_X1, seamY],
        [DIMS.FRONT_WIN_X1, winBot],
        [DIMS.FRONT_WIN_X0, winBot],
        [DIMS.FRONT_WIN_X0, seamY],
        [DIMS.DOOR_X1, seamY],
      ],
      slideVector: [0, 0, 1.1],
      explodeDir: [0.1, 0, 1.2],
      notes: 'Sale de Placa 5 con muesca superior de 60 × 42 cm para la ventana frontal.',
    },
    {
      id: 'fren-alta',
      plateNumber: 6,
      pieceCode: '6B',
      name: 'Frontal alta (muescas puerta y ventana)',
      layer: 'wallPanels',
      stepNumber: 5,
      widthCm: 244,
      heightCm: 61,
      kind: 'extrude',
      origin: [0, 0, DIMS.HOUSE_D - T],
      extrudeDepth: T,
      points2D: [
        [0, seamY],
        [DIMS.DOOR_X0, seamY],
        [DIMS.DOOR_X0, doorTop],
        [DIMS.DOOR_X1, doorTop],
        [DIMS.DOOR_X1, seamY],
        [DIMS.FRONT_WIN_X0, seamY],
        [DIMS.FRONT_WIN_X0, winTop],
        [DIMS.FRONT_WIN_X1, winTop],
        [DIMS.FRONT_WIN_X1, seamY],
        [DIMS.TOTAL_W, seamY],
        [DIMS.TOTAL_W, wy1],
        [0, wy1],
      ],
      slideVector: [0, 0, 1.1],
      explodeDir: [0, 0.12, 1.2],
      notes: 'Segunda mitad de Placa 6: lleva 2 rebajes inferiores de 60 × 18 cm (cabeza de puerta y ventana).',
    },

    // ==================== PUERTA INTERACTIVA ====================
    {
      id: 'puerta-hoja',
      plateNumber: 5,
      pieceCode: 'Pta',
      name: 'Hoja de puerta infantil (interactiva)',
      layer: 'wallPanels',
      stepNumber: 5,
      widthCm: 59,
      heightCm: 139,
      kind: 'door',
      pos: [DIMS.DOOR_X0 + 0.005, wy0 + 0.005, DIMS.HOUSE_D - T],
      size: [0.59, 1.39, T],
      slideVector: [0, 0, 0],
      explodeDir: [-0.25, 0, 1.4],
      notes: '¡Sale del mismo recorte de puerta de la Placa 5 (sumando un listón superior de 17 cm o usando recorte 5c de 60×122 + refuerzo)! Clic para abrir o cerrar.',
    },

    // ==================== PARED LATERAL IZQUIERDA (Paso 5) ====================
    {
      id: 'izq-baja',
      plateNumber: 7,
      pieceCode: '7',
      name: 'Lateral izq. baja (c/muesca ventana)',
      layer: 'wallPanels',
      stepNumber: 5,
      widthCm: 179.4,
      heightCm: 122,
      kind: 'extrude',
      origin: [T, 0, 0],
      rot: [0, -Math.PI / 2, 0],
      extrudeDepth: T,
      // En local después de rotar -90° en Y: local +X -> mundo +Z, local +Z -> mundo -X
      // Así que extruimos con origin x=T, rot=[0, -PI/2, 0] -> ocupa mundo X:[0..T] y Z:[0.018..1.812]
      points2D: [
        [T, wy0],
        [DIMS.HOUSE_D - T, wy0],
        [DIMS.HOUSE_D - T, seamY],
        [DIMS.LEFT_WIN_Z1, seamY],
        [DIMS.LEFT_WIN_Z1, winBot],
        [DIMS.LEFT_WIN_Z0, winBot],
        [DIMS.LEFT_WIN_Z0, seamY],
        [T, seamY],
      ],
      slideVector: [-1.1, 0, 0],
      explodeDir: [-1.2, 0, 0],
      notes: 'Sale de Placa 7 con muesca superior de 60 × 42 cm centrada en la ventana lateral.',
    },
    {
      id: 'izq-alta',
      plateNumber: 9,
      pieceCode: '9A',
      name: 'Lateral izq. alta (c/muesca ventana)',
      layer: 'wallPanels',
      stepNumber: 5,
      widthCm: 179.4,
      heightCm: 61,
      kind: 'extrude',
      origin: [T, 0, 0],
      rot: [0, -Math.PI / 2, 0],
      extrudeDepth: T,
      points2D: [
        [T, seamY],
        [DIMS.LEFT_WIN_Z0, seamY],
        [DIMS.LEFT_WIN_Z0, winTop],
        [DIMS.LEFT_WIN_Z1, winTop],
        [DIMS.LEFT_WIN_Z1, seamY],
        [DIMS.HOUSE_D - T, seamY],
        [DIMS.HOUSE_D - T, wy1],
        [T, wy1],
      ],
      slideVector: [-1.1, 0, 0],
      explodeDir: [-1.2, 0.12, 0],
      notes: 'Mitad de la Placa 9 con rebaje inferior de 60 × 18 cm para completar la ventana lateral.',
    },

    // ==================== PARED LATERAL DERECHA (Paso 5) ====================
    {
      id: 'der-baja',
      plateNumber: 8,
      pieceCode: '8',
      name: 'Lateral der. baja (Placa 8)',
      layer: 'wallPanels',
      stepNumber: 5,
      widthCm: 179.4,
      heightCm: 122,
      kind: 'box',
      pos: [DIMS.TOTAL_W - T / 2, wy0 + 0.61, DIMS.HOUSE_D / 2],
      size: [T, 1.22, DIMS.HOUSE_D - 2 * T],
      slideVector: [1.1, 0, 0],
      explodeDir: [1.2, 0, 0],
      notes: 'Un solo corte recto en Placa 8 (sobra un recorte útil de 64.6 × 122 cm para muebles o postigos).',
    },
    {
      id: 'der-alta',
      plateNumber: 9,
      pieceCode: '9B',
      name: 'Lateral der. alta (media Placa 9)',
      layer: 'wallPanels',
      stepNumber: 5,
      widthCm: 179.4,
      heightCm: 61,
      kind: 'box',
      pos: [DIMS.TOTAL_W - T / 2, seamY + 0.305, DIMS.HOUSE_D / 2],
      size: [T, 0.61, DIMS.HOUSE_D - 2 * T],
      slideVector: [1.1, 0, 0],
      explodeDir: [1.2, 0.12, 0],
      notes: 'Segunda mitad de la Placa 9 (sobra un recorte de 64.6 × 61 cm para postigos).',
    },

    // ==================== MOJINETES (Paso 5 / cero desperdicio de Placa 3B) ====================
    {
      id: 'moj-frente',
      plateNumber: 3,
      pieceCode: '3B-F',
      name: 'Mojinete frontal (triángulo entero)',
      layer: 'wallPanels',
      stepNumber: 5,
      widthCm: 244,
      heightCm: 61,
      kind: 'extrude',
      origin: [0, 0, DIMS.HOUSE_D - T],
      extrudeDepth: T,
      points2D: [
        [0, wy1],
        [DIMS.TOTAL_W, wy1],
        [DIMS.TOTAL_W / 2, DIMS.RIDGE_Y],
      ],
      slideVector: [0, 0.35, 1.1],
      explodeDir: [0, 0.55, 1.2],
      notes: '¡Cero desperdicio! Sale del centro de la segunda mitad de la Placa 3.',
    },
    {
      id: 'moj-fondo-izq',
      plateNumber: 3,
      pieceCode: '3B-Ti',
      name: 'Mojinete trasero (mitad izq.)',
      layer: 'wallPanels',
      stepNumber: 5,
      widthCm: 122,
      heightCm: 61,
      kind: 'extrude',
      origin: [0, 0, 0],
      extrudeDepth: T,
      points2D: [
        [0, wy1],
        [DIMS.TOTAL_W / 2, wy1],
        [DIMS.TOTAL_W / 2, DIMS.RIDGE_Y],
      ],
      slideVector: [-0.25, 0.35, -1.1],
      explodeDir: [-0.1, 0.55, -1.2],
      notes: 'Sale de una esquina sobrante de la Placa 3B. Unir por detrás sobre el pendolón de la cabriada #1.',
    },
    {
      id: 'moj-fondo-der',
      plateNumber: 3,
      pieceCode: '3B-Td',
      name: 'Mojinete trasero (mitad der.)',
      layer: 'wallPanels',
      stepNumber: 5,
      widthCm: 122,
      heightCm: 61,
      kind: 'extrude',
      origin: [0, 0, 0],
      extrudeDepth: T,
      points2D: [
        [DIMS.TOTAL_W / 2, wy1],
        [DIMS.TOTAL_W, wy1],
        [DIMS.TOTAL_W / 2, DIMS.RIDGE_Y],
      ],
      slideVector: [0.25, 0.35, -1.1],
      explodeDir: [0.1, 0.55, -1.2],
      notes: 'Sale de la otra esquina sobrante de la Placa 3B. Sellado con silicona exterior en la unión central.',
    },
  ];
}

function buildRoofSheets(): RoofSheetPiece[] {
  const sheets: RoofSheetPiece[] = [];
  const totalZ = DIMS.TOTAL_D + 2 * DIMS.EAVE_Z; // 3.450
  const count = 4;
  const coverZ = totalZ / count; // 0.8625 m efectivo por chapa
  const sheetLen = 1.70; // 1.70 m en pendiente (compra comercial 1.75 m)
  const sheetT = 0.016;
  const offsetNormal = DIMS.STUD + sheetT / 2; // apoyado encima de las clavaderas (5 cm + mitad chapa)

  const leftTopMidX = (-DIMS.EAVE_X + DIMS.TOTAL_W / 2) / 2 - 0.025 * COS_PITCH;
  const leftTopMidY = DIMS.WALL_Y1 + 0.5 * (-DIMS.EAVE_X + DIMS.TOTAL_W / 2) / 2 - 0.025 * SIN_PITCH;
  const lcx = leftTopMidX - SIN_PITCH * offsetNormal;
  const lcy = leftTopMidY + COS_PITCH * offsetNormal;
  const rcx = DIMS.TOTAL_W - lcx;
  const rcy = lcy;

  for (let i = 0; i < count; i++) {
    const zc = -DIMS.EAVE_Z + coverZ * (i + 0.5);
    sheets.push({
      id: `chapa-izq-${i + 1}`,
      name: `Chapa faldón izquierdo #${i + 1}`,
      side: 'left',
      stepNumber: 6,
      widthCm: 86.3,
      lengthCm: 175,
      pos: [lcx, lcy, zc],
      size: [sheetLen, sheetT, coverZ + 0.03],
      rot: [0, 0, DIMS.PITCH_RAD],
      slideVector: [-0.8 * SIN_PITCH - 0.35, 0.85 * COS_PITCH, 0],
      explodeDir: [-0.8, 1.8, (i - 1.5) * 0.12],
      notes: 'Chapa acanalada cal. 25/27 de 1.75 m (solape ~2 ondas entre chapas). Clic para correrla.',
    });
    sheets.push({
      id: `chapa-der-${i + 1}`,
      name: `Chapa faldón derecho #${i + 1}`,
      side: 'right',
      stepNumber: 6,
      widthCm: 86.3,
      lengthCm: 175,
      pos: [rcx, rcy, zc],
      size: [sheetLen, sheetT, coverZ + 0.03],
      rot: [0, 0, -DIMS.PITCH_RAD],
      slideVector: [0.8 * SIN_PITCH + 0.35, 0.85 * COS_PITCH, 0],
      explodeDir: [0.8, 1.8, (i - 1.5) * 0.12],
      notes: 'Chapa acanalada cal. 25/27 de 1.75 m (solape ~2 ondas entre chapas). Clic para correrla.',
    });
  }

  // Cumbrera central
  sheets.push({
    id: 'chapa-cumbrera',
    name: 'Cumbrera galvanizada',
    side: 'ridge',
    stepNumber: 6,
    widthCm: 30,
    lengthCm: 350,
    pos: [DIMS.TOTAL_W / 2, DIMS.RIDGE_Y + (DIMS.STUD + 0.025) / COS_PITCH, DIMS.TOTAL_D / 2],
    size: [0.28, 0.022, totalZ + 0.04],
    rot: [0, 0, 0],
    slideVector: [0, 0.9, 0],
    explodeDir: [0, 2.25, 0],
    notes: 'Cubre el encuentro de ambos faldones a lo largo de los 3.45 m del techo.',
  });

  return sheets;
}

export const TIMBER_PIECES: TimberPiece[] = buildTimbers();
export const PANEL_PIECES: PanelPiece[] = buildPanels();
export const ROOF_SHEETS: RoofSheetPiece[] = buildRoofSheets();
