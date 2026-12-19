import {
  DIMS as CLASSIC_DIMS,
  type LayerId,
  type PanelPiece,
  type RoofSheetPiece,
  type TimberPiece,
} from './houseModel';

export interface VariantDims {
  TOTAL_W: number;
  TOTAL_D: number;
  HOUSE_D: number;
  PORCH_D: number;
  BASE_Y0: number;
  BASE_Y1: number;
  FLOOR_Y0: number;
  FLOOR_Y1: number;
  WALL_H: number;
  WALL_Y0: number;
  WALL_Y1: number;
  GABLE_H: number;
  RIDGE_Y: number;
  PITCH_RAD: number;
  EAVE_X: number;
  EAVE_Z: number;
  DOOR_X0: number;
  DOOR_X1: number;
  DOOR_H: number;
  FRONT_WIN_X0: number;
  FRONT_WIN_X1: number;
  LEFT_WIN_Z0: number;
  LEFT_WIN_Z1: number;
  WIN_Y0_FROM_FLOOR: number;
  WIN_Y1_FROM_FLOOR: number;
  DOOR_LABEL: string;
  WIN_LABEL: string;
  PLATE_T: number;
  STUD: number;
  STOCK_LEN: number;
}

export const COMPACT_DIMS: VariantDims = {
  PLATE_T: CLASSIC_DIMS.PLATE_T, // 0.018
  STUD: CLASSIC_DIMS.STUD, // 0.050
  STOCK_LEN: CLASSIC_DIMS.STOCK_LEN, // 3.050

  TOTAL_W: 1.83,
  TOTAL_D: 1.83,
  HOUSE_D: 1.83,
  PORCH_D: 0,

  BASE_Y0: 0,
  BASE_Y1: 0.05,
  FLOOR_Y0: 0.05,
  FLOOR_Y1: 0.068,

  WALL_H: 1.525, // 1.220 + 0.305
  WALL_Y0: 0.068,
  WALL_Y1: 1.593,

  GABLE_H: 0.4575, // pendiente exacta 50% (26.565°)
  RIDGE_Y: 2.0505, // 1.983 m desde el piso terminado
  PITCH_RAD: Math.atan2(0.4575, 0.915),

  EAVE_X: 0.2,
  EAVE_Z: 0.2,

  DOOR_X0: 0.25,
  DOOR_X1: 0.85,
  DOOR_H: 1.35,

  FRONT_WIN_X0: 1.08,
  FRONT_WIN_X1: 1.63,
  LEFT_WIN_Z0: 0.64,
  LEFT_WIN_Z1: 1.19,
  WIN_Y0_FROM_FLOOR: 0.8,
  WIN_Y1_FROM_FLOOR: 1.35,

  DOOR_LABEL: 'Puerta 60×135',
  WIN_LABEL: 'Vent. 55×55',
};

const COS_P = Math.cos(COMPACT_DIMS.PITCH_RAD);
const SIN_P = Math.sin(COMPACT_DIMS.PITCH_RAD);

function rMm(n: number): number {
  return Math.round(n * 1000) / 1000;
}

export function buildCompactTimbers(): TimberPiece[] {
  const pieces: TimberPiece[] = [];
  const S = COMPACT_DIMS.STUD;
  const hS = S / 2;
  const T = COMPACT_DIMS.PLATE_T;
  const W = COMPACT_DIMS.TOTAL_W;
  const D = COMPACT_DIMS.TOTAL_D;
  const wy0 = COMPACT_DIMS.WALL_Y0; // 0.068
  const wy1 = COMPACT_DIMS.WALL_Y1; // 1.593
  const seamMidY0 = wy0 + 1.22 - hS; // 1.263
  const seamMidY1 = wy0 + 1.22 + hS; // 1.313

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
    const sx = rMm(x1 - x0);
    const sy = rMm(y1 - y0);
    const sz = rMm(z1 - z0);
    pieces.push({
      id,
      label,
      group,
      layer,
      stepNumber,
      pos: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2],
      size: [sx, sy, sz],
      lengthM: Math.max(sx, sy, sz),
      explodeDir,
      notes,
    });
  };

  // ==================== PASO 1: BASE ECONÓMICA (Y: 0..0.050) ====================
  pushBox('c-base-larg-izq', 'Larguero izquierdo de base', 'Base y vigas', 'base', 1,
    0, S, 0, S, 0, D, [0, -0.5, 0], 'Listón 2"×2" de 183 cm. Apoyar sobre membrana/film.');
  pushBox('c-base-larg-der', 'Larguero derecho de base', 'Base y vigas', 'base', 1,
    W - S, W, 0, S, 0, D, [0, -0.5, 0], 'Listón 2"×2" de 183 cm.');

  const joistZ = [0.025, 0.62, 1.22, 1.515, 1.805];
  joistZ.forEach((zc, i) => {
    pushBox(
      `c-base-trav-${i + 1}`,
      `Travesaño base #${i + 1}${zc === 1.22 ? ' (junta piso)' : ''}`,
      'Base y vigas',
      'base',
      1,
      S, W - S, 0, S, zc - hS, zc + hS, [0, -0.5, 0],
      zc === 1.22
        ? 'Coincide con la junta horizontal entre placa trasera y delantera del piso.'
        : `Eje a ${(zc * 100).toFixed(1)} cm desde el fondo.`
    );
  });

  // 2 trabas bajo la unión longitudinal de piso frente (X = 122 cm, Z = 122..183)
  pushBox('c-base-traba-1', 'Traba junta piso frente #1', 'Base y vigas', 'base', 1,
    1.22 - hS, 1.22 + hS, 0, S, 1.245, 1.49, [0, -0.5, 0],
    'Sostiene la unión entre piezas de piso 1B y 2B en X = 122 cm.');
  pushBox('c-base-traba-2', 'Traba junta piso frente #2', 'Base y vigas', 'base', 1,
    1.22 - hS, 1.22 + hS, 0, S, 1.54, 1.78, [0, -0.5, 0],
    'Sostiene la unión entre piezas de piso 1B y 2B en X = 122 cm.');

  // ==================== PASO 3: BASTIDORES (Y: 0.068..1.593) ====================
  // Pared Trasera (Z: 0.018..0.068, X: 0.018..1.812)
  pushBox('c-tras-sol-inf', 'Solera inf. trasera', 'Bastidor pared trasera', 'wallFrame', 3,
    T, W - T, wy0, wy0 + S, T, T + S, [0, 0, -0.45], 'Largo 179.4 cm.');
  pushBox('c-tras-sol-sup', 'Solera sup. trasera', 'Bastidor pared trasera', 'wallFrame', 3,
    T, W - T, wy1 - S, wy1, T, T + S, [0, 0, -0.45], 'Recibe la cabriada trasera #1.');
  const backX = [[T, T + S], [0.89, 0.94], [W - T - S, W - T]];
  backX.forEach(([x0, x1], i) => {
    pushBox(`c-tras-par-${i + 1}`, `Parante trasero #${i + 1}`, 'Bastidor pared trasera', 'wallFrame', 3,
      x0, x1, wy0 + S, wy1 - S, T, T + S, [0, 0, -0.45],
      'Parante optimizado de 142.5 cm: ¡entran 2 exactos por listón de 3.05 m!');
  });
  pushBox('c-tras-junta-1', 'Travesaño junta trasera izq.', 'Bastidor pared trasera', 'wallFrame', 3,
    backX[0][1], backX[1][0], seamMidY0, seamMidY1, T, T + S, [0, 0, -0.45], 'Junta horizontal a 122 cm.');
  pushBox('c-tras-junta-2', 'Travesaño junta trasera der.', 'Bastidor pared trasera', 'wallFrame', 3,
    backX[1][1], backX[2][0], seamMidY0, seamMidY1, T, T + S, [0, 0, -0.45], 'Junta horizontal a 122 cm.');

  // Pared Frontal (Z: 1.762..1.812, X: 0.018..1.812)
  const fz0 = D - T - S;
  const fz1 = D - T;
  const d0 = COMPACT_DIMS.DOOR_X0;
  const d1 = COMPACT_DIMS.DOOR_X1;
  const fw0 = COMPACT_DIMS.FRONT_WIN_X0;
  const fw1 = COMPACT_DIMS.FRONT_WIN_X1;
  const doorTop = wy0 + COMPACT_DIMS.DOOR_H; // 1.418
  const winBot = wy0 + COMPACT_DIMS.WIN_Y0_FROM_FLOOR; // 0.868
  const winTop = wy0 + COMPACT_DIMS.WIN_Y1_FROM_FLOOR; // 1.418

  pushBox('c-fren-sol-inf-izq', 'Solera inf. frontal (izq. puerta)', 'Bastidor pared frontal', 'wallFrame', 3,
    T, d0, wy0, wy0 + S, fz0, fz1, [0, 0, 0.45], 'Tramo de 23.2 cm.');
  pushBox('c-fren-sol-inf-der', 'Solera inf. frontal (der. puerta)', 'Bastidor pared frontal', 'wallFrame', 3,
    d1, W - T, wy0, wy0 + S, fz0, fz1, [0, 0, 0.45], 'Tramo de 96.2 cm.');
  pushBox('c-fren-sol-sup', 'Solera sup. frontal', 'Bastidor pared frontal', 'wallFrame', 3,
    T, W - T, wy1 - S, wy1, fz0, fz1, [0, 0, 0.45], 'Recibe la cabriada delantera #3.');

  const frontStuds: Array<[number, number, string]> = [
    [T, T + S, 'Parante frontal extremo izq.'],
    [d0 - S, d0, 'Jamba izq. puerta'],
    [d1, d1 + S, 'Jamba der. puerta'],
    [fw0 - S, fw0, 'Jamba izq. ventana frontal'],
    [fw1, fw1 + S, 'Jamba der. ventana frontal'],
    [W - T - S, W - T, 'Parante frontal extremo der.'],
  ];
  frontStuds.forEach(([x0, x1, label], i) => {
    pushBox(`c-fren-par-${i + 1}`, label, 'Bastidor pared frontal', 'wallFrame', 3,
      x0, x1, wy0 + S, wy1 - S, fz0, fz1, [0, 0, 0.45], 'Parante estándar de 142.5 cm.');
  });
  pushBox('c-fren-dintel-pta', 'Dintel puerta', 'Bastidor pared frontal', 'wallFrame', 3,
    d0, d1, doorTop, doorTop + S, fz0, fz1, [0, 0, 0.45], 'Altura libre puerta: 135 cm.');
  pushBox('c-fren-antep-vent', 'Antepecho ventana frontal', 'Bastidor pared frontal', 'wallFrame', 3,
    fw0, fw1, winBot - S, winBot, fz0, fz1, [0, 0, 0.45], 'Base de ventana a 80 cm del piso.');
  pushBox('c-fren-dintel-vent', 'Dintel ventana frontal', 'Bastidor pared frontal', 'wallFrame', 3,
    fw0, fw1, winTop, winTop + S, fz0, fz1, [0, 0, 0.45], 'Alineado arriba con la puerta (135 cm).');

  // Travesaños de junta cortos (omitimos el izq. si es demasiado angosto: X: 0.068..0.200 = 13.2 cm igual ayuda!)
  const frontSeams: Array<[number, number, string]> = [
    [frontStuds[0][1], frontStuds[1][0], 'Travesaño junta frontal izq.'],
    [frontStuds[2][1], frontStuds[3][0], 'Travesaño junta frontal centro'],
    [frontStuds[4][1], frontStuds[5][0], 'Travesaño junta frontal der.'],
  ];
  frontSeams.forEach(([x0, x1, label], i) => {
    pushBox(`c-fren-junta-${i + 1}`, label, 'Bastidor pared frontal', 'wallFrame', 3,
      x0, x1, seamMidY0, seamMidY1, fz0, fz1, [0, 0, 0.45], 'Sostiene la junta a 122 cm.');
  });

  // Lateral Izquierda (X: 0.018..0.068, Z: 0.068..1.762)
  const lz0 = T + S;
  const lz1 = D - T - S;
  const lw0 = COMPACT_DIMS.LEFT_WIN_Z0;
  const lw1 = COMPACT_DIMS.LEFT_WIN_Z1;
  pushBox('c-izq-sol-inf', 'Solera inf. lateral izq.', 'Bastidor pared izq.', 'wallFrame', 3,
    T, T + S, wy0, wy0 + S, lz0, lz1, [-0.45, 0, 0], 'Largo 169.4 cm.');
  pushBox('c-izq-sol-sup', 'Solera sup. lateral izq.', 'Bastidor pared izq.', 'wallFrame', 3,
    T, T + S, wy1 - S, wy1, lz0, lz1, [-0.45, 0, 0], 'Largo 169.4 cm.');
  const leftStuds: Array<[number, number, string]> = [
    [lz0, lz0 + S, 'Parante lat. izq. trasero'],
    [lw0 - S, lw0, 'Jamba trasera ventana lateral'],
    [lw1, lw1 + S, 'Jamba delantera ventana lateral'],
    [lz1 - S, lz1, 'Parante lat. izq. delantero'],
  ];
  leftStuds.forEach(([z0, z1, label], i) => {
    pushBox(`c-izq-par-${i + 1}`, label, 'Bastidor pared izq.', 'wallFrame', 3,
      T, T + S, wy0 + S, wy1 - S, z0, z1, [-0.45, 0, 0], 'Parante estándar de 142.5 cm.');
  });
  pushBox('c-izq-antep-vent', 'Antepecho ventana lateral', 'Bastidor pared izq.', 'wallFrame', 3,
    T, T + S, winBot - S, winBot, lw0, lw1, [-0.45, 0, 0], 'Base ventana a 80 cm.');
  pushBox('c-izq-dintel-vent', 'Dintel ventana lateral', 'Bastidor pared izq.', 'wallFrame', 3,
    T, T + S, winTop, winTop + S, lw0, lw1, [-0.45, 0, 0], 'Vano libre 55×55 cm.');
  pushBox('c-izq-junta-1', 'Travesaño junta lat. izq. tras.', 'Bastidor pared izq.', 'wallFrame', 3,
    T, T + S, seamMidY0, seamMidY1, leftStuds[0][1], leftStuds[1][0], [-0.45, 0, 0], 'Junta horizontal a 122 cm.');
  pushBox('c-izq-junta-2', 'Travesaño junta lat. izq. del.', 'Bastidor pared izq.', 'wallFrame', 3,
    T, T + S, seamMidY0, seamMidY1, leftStuds[2][1], leftStuds[3][0], [-0.45, 0, 0], 'Junta horizontal a 122 cm.');

  // Lateral Derecha (X: 1.762..1.812, Z: 0.068..1.762)
  const rx0 = W - T - S;
  const rx1 = W - T;
  pushBox('c-der-sol-inf', 'Solera inf. lateral der.', 'Bastidor pared der.', 'wallFrame', 3,
    rx0, rx1, wy0, wy0 + S, lz0, lz1, [0.45, 0, 0], 'Largo 169.4 cm.');
  pushBox('c-der-sol-sup', 'Solera sup. lateral der.', 'Bastidor pared der.', 'wallFrame', 3,
    rx0, rx1, wy1 - S, wy1, lz0, lz1, [0.45, 0, 0], 'Largo 169.4 cm.');
  const rightZ = [[lz0, lz0 + S], [0.89, 0.94], [lz1 - S, lz1]];
  rightZ.forEach(([z0, z1], i) => {
    pushBox(`c-der-par-${i + 1}`, `Parante lat. der. #${i + 1}`, 'Bastidor pared der.', 'wallFrame', 3,
      rx0, rx1, wy0 + S, wy1 - S, z0, z1, [0.45, 0, 0], 'Parante estándar de 142.5 cm.');
  });
  pushBox('c-der-junta-1', 'Travesaño junta lat. der. tras.', 'Bastidor pared der.', 'wallFrame', 3,
    rx0, rx1, seamMidY0, seamMidY1, rightZ[0][1], rightZ[1][0], [0.45, 0, 0], 'Junta horizontal a 122 cm.');
  pushBox('c-der-junta-2', 'Travesaño junta lat. der. del.', 'Bastidor pared der.', 'wallFrame', 3,
    rx0, rx1, seamMidY0, seamMidY1, rightZ[1][1], rightZ[2][0], [0.45, 0, 0], 'Junta horizontal a 122 cm.');

  // ==================== PASO 5: SOLO 3 CABRIADAS + 6 CLAVADERAS ====================
  const trussZ = [0.043, 0.915, 1.787];
  const rafterHoriz = W / 2 + COMPACT_DIMS.EAVE_X; // 1.115
  const rafterLen = rMm(rafterHoriz / COS_P); // 1.247 m
  const leftTopMidX = (-COMPACT_DIMS.EAVE_X + W / 2) / 2; // 0.3575
  const leftTopMidY = wy1 + 0.5 * leftTopMidX;
  const leftRafterCX = leftTopMidX + SIN_P * hS;
  const leftRafterCY = leftTopMidY - COS_P * hS;
  const rightRafterCX = W - leftRafterCX;
  const rightRafterCY = leftRafterCY;

  const tieY0 = wy1; // 1.593
  const tieY1 = wy1 + S; // 1.643
  const kingTopY = COMPACT_DIMS.RIDGE_Y - S / COS_P - 0.013; // 1.982

  trussZ.forEach((zc, i) => {
    const n = i + 1;
    pushBox(`c-cab-tensor-${n}`, `Tensor cabriada #${n}`, 'Cabriadas de techo', 'roofFrame', 5,
      0.215, W - 0.215, tieY0, tieY1, zc - hS, zc + hS, [0, 0.85, 0],
      'Calza limpio debajo de los cabios inclinados.');
    pushBox(`c-cab-pend-${n}`, `Pendolón cabriada #${n}`, 'Cabriadas de techo', 'roofFrame', 5,
      W / 2 - hS, W / 2 + hS, tieY1, kingTopY, zc - hS, zc + hS, [0, 0.85, 0],
      'Sirve también de respaldo para unir las 2 mitades del mojinete.');
    pieces.push({
      id: `c-cab-izq-${n}`,
      label: `Cabio izq. #${n}`,
      group: 'Cabriadas de techo',
      layer: 'roofFrame',
      stepNumber: 5,
      pos: [leftRafterCX, leftRafterCY, zc],
      size: [rafterLen, S, S],
      rot: [0, 0, COMPACT_DIMS.PITCH_RAD],
      lengthM: rafterLen,
      explodeDir: [-0.3, 0.95, 0],
      notes: 'Pendiente 26.6° (50%) con alero lateral de 20 cm. ¡Entran 2 por listón!',
    });
    pieces.push({
      id: `c-cab-der-${n}`,
      label: `Cabio der. #${n}`,
      group: 'Cabriadas de techo',
      layer: 'roofFrame',
      stepNumber: 5,
      pos: [rightRafterCX, rightRafterCY, zc],
      size: [rafterLen, S, S],
      rot: [0, 0, -COMPACT_DIMS.PITCH_RAD],
      lengthM: rafterLen,
      explodeDir: [0.3, 0.95, 0],
      notes: 'Pendiente 26.6° (50%) con alero lateral de 20 cm. ¡Entran 2 por listón!',
    });
  });

  // 6 Clavaderas de UNA SOLA PIEZA (2.23 m, sin empalmes)
  const purlinS = [0.1, 0.62, 1.14];
  const eaveTopY = wy1 - 0.5 * COMPACT_DIMS.EAVE_X;
  const pZ0 = -COMPACT_DIMS.EAVE_Z; // -0.20
  const pZ1 = D + COMPACT_DIMS.EAVE_Z; // 2.03
  const purlinLen = rMm(pZ1 - pZ0); // 2.230 m

  purlinS.forEach((s, i) => {
    const xt = -COMPACT_DIMS.EAVE_X + s * COS_P;
    const yt = eaveTopY + s * SIN_P;
    const lcx = xt - SIN_P * hS;
    const lcy = yt + COS_P * hS;
    const rcx = W - lcx;
    const rcy = lcy;
    pieces.push({
      id: `c-clav-izq-${i + 1}`,
      label: `Clavadera izq. #${i + 1}`,
      group: 'Clavaderas de techo',
      layer: 'roofFrame',
      stepNumber: 5,
      pos: [lcx, lcy, (pZ0 + pZ1) / 2],
      size: [S, S, purlinLen],
      rot: [0, 0, COMPACT_DIMS.PITCH_RAD],
      lengthM: purlinLen,
      explodeDir: [-0.4, 1.25, 0],
      notes: 'Tramo único de 223 cm sin empalmes (incluye aleros de 20 cm adelante y atrás).',
    });
    pieces.push({
      id: `c-clav-der-${i + 1}`,
      label: `Clavadera der. #${i + 1}`,
      group: 'Clavaderas de techo',
      layer: 'roofFrame',
      stepNumber: 5,
      pos: [rcx, rcy, (pZ0 + pZ1) / 2],
      size: [S, S, purlinLen],
      rot: [0, 0, -COMPACT_DIMS.PITCH_RAD],
      lengthM: purlinLen,
      explodeDir: [0.4, 1.25, 0],
      notes: 'Tramo único de 223 cm sin empalmes (incluye aleros de 20 cm adelante y atrás).',
    });
  });

  return pieces;
}

export function buildCompactPanels(): PanelPiece[] {
  const T = COMPACT_DIMS.PLATE_T;
  const W = COMPACT_DIMS.TOTAL_W;
  const D = COMPACT_DIMS.TOTAL_D;
  const wy0 = COMPACT_DIMS.WALL_Y0; // 0.068
  const seamY = wy0 + 1.22; // 1.288
  const wy1 = COMPACT_DIMS.WALL_Y1; // 1.593
  const d0 = COMPACT_DIMS.DOOR_X0;
  const d1 = COMPACT_DIMS.DOOR_X1;
  const fw0 = COMPACT_DIMS.FRONT_WIN_X0;
  const fw1 = COMPACT_DIMS.FRONT_WIN_X1;
  const lw0 = COMPACT_DIMS.LEFT_WIN_Z0;
  const lw1 = COMPACT_DIMS.LEFT_WIN_Z1;
  const doorTop = wy0 + COMPACT_DIMS.DOOR_H; // 1.418
  const winBot = wy0 + COMPACT_DIMS.WIN_Y0_FROM_FLOOR; // 0.868
  const winTop = wy0 + COMPACT_DIMS.WIN_Y1_FROM_FLOOR; // 1.418

  return [
    // ==================== PISO (100% optimizado Placa 1 + 2B) ====================
    {
      id: 'c-piso-1a',
      plateNumber: 1,
      pieceCode: '1A',
      name: 'Piso fondo (Placa 1)',
      layer: 'floor',
      stepNumber: 2,
      widthCm: 183,
      heightCm: 122,
      kind: 'box',
      pos: [W / 2, COMPACT_DIMS.FLOOR_Y0 + T / 2, 0.61],
      size: [W, T, 1.22],
      slideVector: [0, 0.75, -0.3],
      explodeDir: [0, -0.15, -0.18],
      notes: 'Un solo corte recto en Placa 1. El sobrante 61×122 cm se rota 90° y forma la pieza 1B.',
    },
    {
      id: 'c-piso-1b',
      plateNumber: 1,
      pieceCode: '1B',
      name: 'Piso frente izq. (sobrante Placa 1)',
      layer: 'floor',
      stepNumber: 2,
      widthCm: 122,
      heightCm: 61,
      kind: 'box',
      pos: [0.61, COMPACT_DIMS.FLOOR_Y0 + T / 2, 1.525],
      size: [1.22, T, 0.61],
      slideVector: [0, 0.75, 0.25],
      explodeDir: [-0.15, -0.15, 0.18],
      notes: '¡Aprovechamiento 100% de la Placa 1! Rotar 90° al colocar.',
    },
    {
      id: 'c-piso-2b',
      plateNumber: 2,
      pieceCode: '2B',
      name: 'Piso frente der. (Placa 2)',
      layer: 'floor',
      stepNumber: 2,
      widthCm: 61,
      heightCm: 61,
      kind: 'box',
      pos: [1.525, COMPACT_DIMS.FLOOR_Y0 + T / 2, 1.525],
      size: [0.61, T, 0.61],
      slideVector: [0, 0.75, 0.25],
      explodeDir: [0.15, -0.15, 0.18],
      notes: 'Cuadrado exacto de 61×61 cm sacado del lateral sobrante de la Placa 2.',
    },

    // ==================== PARED TRASERA ====================
    {
      id: 'c-tras-baja',
      plateNumber: 2,
      pieceCode: '2A',
      name: 'Pared trasera baja (Placa 2)',
      layer: 'wallPanels',
      stepNumber: 4,
      widthCm: 183,
      heightCm: 122,
      kind: 'box',
      pos: [W / 2, wy0 + 0.61, T / 2],
      size: [W, 1.22, T],
      slideVector: [0, 0, -0.95],
      explodeDir: [0, 0, -1.0],
      notes: 'Corte recto de 183 × 122 cm en Placa 2.',
    },
    {
      id: 'c-tras-alta',
      plateNumber: 6,
      pieceCode: '6A',
      name: 'Pared trasera alta (tira Placa 6)',
      layer: 'wallPanels',
      stepNumber: 4,
      widthCm: 183,
      heightCm: 30.5,
      kind: 'box',
      pos: [W / 2, seamY + 0.1525, T / 2],
      size: [W, 0.305, T],
      slideVector: [0, 0, -0.95],
      explodeDir: [0, 0.1, -1.0],
      notes: 'Primera de las 4 tiras exactas de 30.5 cm de la Placa 6.',
    },

    // ==================== PARED FRONTAL ====================
    {
      id: 'c-fren-baja-izq',
      plateNumber: 3,
      pieceCode: '3a',
      name: 'Frontal baja izq. puerta',
      layer: 'wallPanels',
      stepNumber: 4,
      widthCm: 25,
      heightCm: 122,
      kind: 'box',
      pos: [d0 / 2, wy0 + 0.61, D - T / 2],
      size: [d0, 1.22, T],
      slideVector: [0, 0, 0.95],
      explodeDir: [-0.08, 0, 1.0],
      notes: 'Tramo angosto a la izquierda de la puerta (Placa 3).',
    },
    {
      id: 'c-fren-baja-der',
      plateNumber: 3,
      pieceCode: '3b',
      name: 'Frontal baja der. (muesca ventana)',
      layer: 'wallPanels',
      stepNumber: 4,
      widthCm: 98,
      heightCm: 122,
      kind: 'extrude',
      origin: [0, 0, D - T],
      extrudeDepth: T,
      points2D: [
        [d1, wy0],
        [W, wy0],
        [W, seamY],
        [fw1, seamY],
        [fw1, winBot],
        [fw0, winBot],
        [fw0, seamY],
        [d1, seamY],
      ],
      slideVector: [0, 0, 0.95],
      explodeDir: [0.08, 0, 1.0],
      notes: 'Placa 3 con muesca superior de 55 × 42 cm para la ventana frontal.',
    },
    {
      id: 'c-fren-alta',
      plateNumber: 6,
      pieceCode: '6B',
      name: 'Frontal alta (muescas puerta y vent.)',
      layer: 'wallPanels',
      stepNumber: 4,
      widthCm: 183,
      heightCm: 30.5,
      kind: 'extrude',
      origin: [0, 0, D - T],
      extrudeDepth: T,
      points2D: [
        [0, seamY],
        [d0, seamY],
        [d0, doorTop],
        [d1, doorTop],
        [d1, seamY],
        [fw0, seamY],
        [fw0, winTop],
        [fw1, winTop],
        [fw1, seamY],
        [W, seamY],
        [W, wy1],
        [0, wy1],
      ],
      slideVector: [0, 0, 0.95],
      explodeDir: [0, 0.1, 1.0],
      notes: 'Segunda tira de 30.5 cm de Placa 6: 2 rebajes de 13 cm (puerta 60×13 y vent. 55×13).',
    },

    // ==================== PUERTA INTERACTIVA ====================
    {
      id: 'c-puerta-hoja',
      plateNumber: 3,
      pieceCode: 'Pta',
      name: 'Hoja de puerta infantil (interactiva)',
      layer: 'wallPanels',
      stepNumber: 4,
      widthCm: 59,
      heightCm: 134,
      kind: 'door',
      pos: [d0 + 0.005, wy0 + 0.005, D - T],
      size: [0.59, 1.34, T],
      slideVector: [0, 0, 0],
      explodeDir: [-0.2, 0, 1.15],
      notes: 'Sale del mismo recorte de puerta de Placa 3 (60×122) + tira superior 60×13 cm de sobrante 3d. Clic para abrir o cerrar.',
    },

    // ==================== LATERAL IZQUIERDA ====================
    {
      id: 'c-izq-baja',
      plateNumber: 4,
      pieceCode: '4A',
      name: 'Lateral izq. baja (muesca ventana)',
      layer: 'wallPanels',
      stepNumber: 4,
      widthCm: 179.4,
      heightCm: 122,
      kind: 'extrude',
      origin: [T, 0, 0],
      rot: [0, -Math.PI / 2, 0],
      extrudeDepth: T,
      points2D: [
        [T, wy0],
        [D - T, wy0],
        [D - T, seamY],
        [lw1, seamY],
        [lw1, winBot],
        [lw0, winBot],
        [lw0, seamY],
        [T, seamY],
      ],
      slideVector: [-0.95, 0, 0],
      explodeDir: [-1.0, 0, 0],
      notes: 'Placa 4 con muesca superior centrada de 55 × 42 cm.',
    },
    {
      id: 'c-izq-alta',
      plateNumber: 6,
      pieceCode: '6C',
      name: 'Lateral izq. alta (muesca vent.)',
      layer: 'wallPanels',
      stepNumber: 4,
      widthCm: 179.4,
      heightCm: 30.5,
      kind: 'extrude',
      origin: [T, 0, 0],
      rot: [0, -Math.PI / 2, 0],
      extrudeDepth: T,
      points2D: [
        [T, seamY],
        [lw0, seamY],
        [lw0, winTop],
        [lw1, winTop],
        [lw1, seamY],
        [D - T, seamY],
        [D - T, wy1],
        [T, wy1],
      ],
      slideVector: [-0.95, 0, 0],
      explodeDir: [-1.0, 0.1, 0],
      notes: 'Tercera tira de 30.5 cm de Placa 6 con rebaje inferior de 55 × 13 cm.',
    },

    // ==================== LATERAL DERECHA ====================
    {
      id: 'c-der-baja',
      plateNumber: 5,
      pieceCode: '5A',
      name: 'Lateral der. baja (Placa 5)',
      layer: 'wallPanels',
      stepNumber: 4,
      widthCm: 179.4,
      heightCm: 122,
      kind: 'box',
      pos: [W - T / 2, wy0 + 0.61, D / 2],
      size: [T, 1.22, D - 2 * T],
      slideVector: [0.95, 0, 0],
      explodeDir: [1.0, 0, 0],
      notes: 'Un corte recto en Placa 5. Del sobrante se corta el mojinete trasero completo.',
    },
    {
      id: 'c-der-alta',
      plateNumber: 6,
      pieceCode: '6D',
      name: 'Lateral der. alta (tira Placa 6)',
      layer: 'wallPanels',
      stepNumber: 4,
      widthCm: 179.4,
      heightCm: 30.5,
      kind: 'box',
      pos: [W - T / 2, seamY + 0.1525, D / 2],
      size: [T, 0.305, D - 2 * T],
      slideVector: [0.95, 0, 0],
      explodeDir: [1.0, 0.1, 0],
      notes: 'Cuarta tira de 30.5 cm de Placa 6 (completa el alto total de 152.5 cm).',
    },

    // ==================== MOJINETES (del sobrante de Placas 4 y 5!) ====================
    {
      id: 'c-moj-fren-izq',
      plateNumber: 4,
      pieceCode: '4M1',
      name: 'Mojinete frontal izq. (sobrante Placa 4)',
      layer: 'wallPanels',
      stepNumber: 4,
      widthCm: 91.5,
      heightCm: 45.8,
      kind: 'extrude',
      origin: [0, 0, D - T],
      extrudeDepth: T,
      points2D: [
        [0, wy1],
        [W / 2, wy1],
        [W / 2, COMPACT_DIMS.RIDGE_Y],
      ],
      slideVector: [-0.2, 0.25, 0.95],
      explodeDir: [-0.1, 0.45, 1.0],
      notes: 'Sale sin desperdicio cortando en diagonal un rectángulo 45.8×91.5 cm del sobrante de Placa 4.',
    },
    {
      id: 'c-moj-fren-der',
      plateNumber: 4,
      pieceCode: '4M2',
      name: 'Mojinete frontal der. (sobrante Placa 4)',
      layer: 'wallPanels',
      stepNumber: 4,
      widthCm: 91.5,
      heightCm: 45.8,
      kind: 'extrude',
      origin: [0, 0, D - T],
      extrudeDepth: T,
      points2D: [
        [W / 2, wy1],
        [W, wy1],
        [W / 2, COMPACT_DIMS.RIDGE_Y],
      ],
      slideVector: [0.2, 0.25, 0.95],
      explodeDir: [0.1, 0.45, 1.0],
      notes: 'Segunda mitad del mojinete frontal. Se une sobre el pendolón de la cabriada #3.',
    },
    {
      id: 'c-moj-tras-izq',
      plateNumber: 5,
      pieceCode: '5M1',
      name: 'Mojinete trasero izq. (sobrante Placa 5)',
      layer: 'wallPanels',
      stepNumber: 4,
      widthCm: 91.5,
      heightCm: 45.8,
      kind: 'extrude',
      origin: [0, 0, 0],
      extrudeDepth: T,
      points2D: [
        [0, wy1],
        [W / 2, wy1],
        [W / 2, COMPACT_DIMS.RIDGE_Y],
      ],
      slideVector: [-0.2, 0.25, -0.95],
      explodeDir: [-0.1, 0.45, -1.0],
      notes: 'Sale del sobrante de Placa 5 (mismo corte diagonal 45.8×91.5 cm).',
    },
    {
      id: 'c-moj-tras-der',
      plateNumber: 5,
      pieceCode: '5M2',
      name: 'Mojinete trasero der. (sobrante Placa 5)',
      layer: 'wallPanels',
      stepNumber: 4,
      widthCm: 91.5,
      heightCm: 45.8,
      kind: 'extrude',
      origin: [0, 0, 0],
      extrudeDepth: T,
      points2D: [
        [W / 2, wy1],
        [W, wy1],
        [W / 2, COMPACT_DIMS.RIDGE_Y],
      ],
      slideVector: [0.2, 0.25, -0.95],
      explodeDir: [0.1, 0.45, -1.0],
      notes: 'Segunda mitad del mojinete trasero. Se une sobre el pendolón de la cabriada #1.',
    },
  ];
}

export function buildCompactRoofSheets(): RoofSheetPiece[] {
  const sheets: RoofSheetPiece[] = [];
  const W = COMPACT_DIMS.TOTAL_W;
  const D = COMPACT_DIMS.TOTAL_D;
  const totalZ = D + 2 * COMPACT_DIMS.EAVE_Z; // 2.230
  const count = 3;
  const coverZ = totalZ / count; // 0.7433
  const sheetLen = 1.32; // compra: 3 chapas de 2.70 m cortadas al medio -> 6 × 1.35 m
  const sheetT = 0.016;
  const offsetNormal = COMPACT_DIMS.STUD + sheetT / 2;

  const midX = (-COMPACT_DIMS.EAVE_X + W / 2) / 2 - 0.025 * COS_P;
  const midY = COMPACT_DIMS.WALL_Y1 + 0.5 * ((-COMPACT_DIMS.EAVE_X + W / 2) / 2) - 0.025 * SIN_P;
  const lcx = midX - SIN_P * offsetNormal;
  const lcy = midY + COS_P * offsetNormal;
  const rcx = W - lcx;
  const rcy = lcy;

  for (let i = 0; i < count; i++) {
    const zc = -COMPACT_DIMS.EAVE_Z + coverZ * (i + 0.5);
    sheets.push({
      id: `c-chapa-izq-${i + 1}`,
      name: `Chapa faldón izq. #${i + 1}`,
      side: 'left',
      stepNumber: 5,
      widthCm: 74.3,
      lengthCm: 135,
      pos: [lcx, lcy, zc],
      size: [sheetLen, sheetT, coverZ + 0.03],
      rot: [0, 0, COMPACT_DIMS.PITCH_RAD],
      slideVector: [-0.7 * SIN_P - 0.3, 0.75 * COS_P, 0],
      explodeDir: [-0.65, 1.45, (i - 1) * 0.14],
      notes: 'Media chapa de 2.70 m cortada al medio (1.35 m c/u). Solo 3 chapas largas para todo el techo.',
    });
    sheets.push({
      id: `c-chapa-der-${i + 1}`,
      name: `Chapa faldón der. #${i + 1}`,
      side: 'right',
      stepNumber: 5,
      widthCm: 74.3,
      lengthCm: 135,
      pos: [rcx, rcy, zc],
      size: [sheetLen, sheetT, coverZ + 0.03],
      rot: [0, 0, -COMPACT_DIMS.PITCH_RAD],
      slideVector: [0.7 * SIN_P + 0.3, 0.75 * COS_P, 0],
      explodeDir: [0.65, 1.45, (i - 1) * 0.14],
      notes: 'Media chapa de 2.70 m cortada al medio (1.35 m c/u). Solo 3 chapas largas para todo el techo.',
    });
  }

  sheets.push({
    id: 'c-chapa-cumbrera',
    name: 'Cumbrera galvanizada',
    side: 'ridge',
    stepNumber: 5,
    widthCm: 28,
    lengthCm: 230,
    pos: [W / 2, COMPACT_DIMS.RIDGE_Y + (COMPACT_DIMS.STUD + 0.024) / COS_P, D / 2],
    size: [0.26, 0.022, totalZ + 0.04],
    rot: [0, 0, 0],
    slideVector: [0, 0.8, 0],
    explodeDir: [0, 1.9, 0],
    notes: 'Cubre el encuentro de ambos faldones a lo largo de los 2.23 m.',
  });

  return sheets;
}
