import { DIMS, TIMBER_PIECES, type TimberPiece } from '../data/houseModel';

export interface BarCut {
  pieceId: string;
  label: string;
  group: string;
  lengthCm: number;
}

export interface StockBarPlan {
  barNumber: number;
  stockCm: number;
  cuts: BarCut[];
  usedCm: number;
  wasteCm: number;
}

export interface LengthSummaryRow {
  lengthCm: number;
  count: number;
  groups: string[];
  sampleLabel: string;
}

export interface TimberCutPlan {
  stockCm: number;
  kerfCm: number;
  bars: StockBarPlan[];
  summaryByLength: LengthSummaryRow[];
  totalPieces: number;
  totalBars: number;
  totalBarsWithMargin: number;
  totalUsedCm: number;
  wastePercent: number;
  pieceToBarMap: Record<string, number>;
}

/**
 * Optimiza el corte de todos los listones de pino 2"x2" usando First-Fit Decreasing (FFD)
 * considerando un espesor de sierra (kerf) de 3 mm por corte.
 */
export function computeTimberCutPlan(
  pieces: TimberPiece[] = TIMBER_PIECES,
  stockM: number = DIMS.STOCK_LEN,
  kerfM: number = 0.003
): TimberCutPlan {
  const stockCm = Math.round(stockM * 1000) / 10;
  const kerfCm = Math.round(kerfM * 1000) / 10;

  const sorted = [...pieces]
    .map((p) => ({
      ...p,
      lengthCm: Math.round(p.lengthM * 1000) / 10,
    }))
    .sort((a, b) => b.lengthCm - a.lengthCm);

  const bars: StockBarPlan[] = [];
  const pieceToBarMap: Record<string, number> = {};

  for (const piece of sorted) {
    let placed = false;
    for (const bar of bars) {
      const kerfNeeded = bar.cuts.length > 0 ? kerfCm : 0;
      if (bar.usedCm + kerfNeeded + piece.lengthCm <= stockCm + 0.01) {
        bar.cuts.push({
          pieceId: piece.id,
          label: piece.label,
          group: piece.group,
          lengthCm: piece.lengthCm,
        });
        bar.usedCm = Math.round((bar.usedCm + kerfNeeded + piece.lengthCm) * 10) / 10;
        bar.wasteCm = Math.round((stockCm - bar.usedCm) * 10) / 10;
        pieceToBarMap[piece.id] = bar.barNumber;
        placed = true;
        break;
      }
    }
    if (!placed) {
      const barNumber = bars.length + 1;
      bars.push({
        barNumber,
        stockCm,
        cuts: [
          {
            pieceId: piece.id,
            label: piece.label,
            group: piece.group,
            lengthCm: piece.lengthCm,
          },
        ],
        usedCm: piece.lengthCm,
        wasteCm: Math.round((stockCm - piece.lengthCm) * 10) / 10,
      });
      pieceToBarMap[piece.id] = barNumber;
    }
  }

  // Resumen agrupado por largo (tolerancia 0.2 cm)
  const bucketMap = new Map<number, { count: number; groups: Set<string>; sampleLabel: string }>();
  for (const piece of sorted) {
    const key = Math.round(piece.lengthCm * 2) / 2;
    const existing = bucketMap.get(key);
    if (existing) {
      existing.count += 1;
      existing.groups.add(piece.group);
    } else {
      bucketMap.set(key, {
        count: 1,
        groups: new Set([piece.group]),
        sampleLabel: piece.label,
      });
    }
  }

  const summaryByLength: LengthSummaryRow[] = [...bucketMap.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([lengthCm, info]) => ({
      lengthCm,
      count: info.count,
      groups: [...info.groups],
      sampleLabel: info.sampleLabel,
    }));

  const totalUsedCm = bars.reduce((acc, b) => acc + b.usedCm, 0);
  const totalStockCm = bars.length * stockCm;
  const wastePercent = totalStockCm > 0 ? Math.round(((totalStockCm - totalUsedCm) / totalStockCm) * 1000) / 10 : 0;

  return {
    stockCm,
    kerfCm,
    bars,
    summaryByLength,
    totalPieces: pieces.length,
    totalBars: bars.length,
    totalBarsWithMargin: Math.ceil(bars.length * 1.1),
    totalUsedCm: Math.round(totalUsedCm * 10) / 10,
    wastePercent,
    pieceToBarMap,
  };
}

export const TIMBER_CUT_PLAN = computeTimberCutPlan();

// ==================== PLANO 2D DE LAS 9 PLACAS FENÓLICO 18 mm (244 × 122 cm) ====================

export interface SheetRegion {
  id: string;
  label: string;
  sublabel: string;
  kind: 'piece' | 'cutout' | 'spare';
  /** Vértices en cm dentro del viewBox 244 × 122 (y=0 arriba) */
  points: [number, number][];
  textX: number;
  textY: number;
  color: string;
}

export interface SheetLayout {
  plateNumber: number;
  title: string;
  usagePercent: number;
  highlightNote?: string;
  cutsDescription: string[];
  regions: SheetRegion[];
}

export const SHEET_LAYOUTS: SheetLayout[] = [
  {
    plateNumber: 1,
    title: 'Placa 1 · Piso Fondo (entera)',
    usagePercent: 100,
    highlightNote: 'Sin cortes',
    cutsDescription: ['Se coloca entera desde Z = 0 hasta Z = 122 cm.'],
    regions: [
      {
        id: 's1-1',
        label: '1 · Piso fondo',
        sublabel: '244 × 122 cm',
        kind: 'piece',
        points: [[0, 0], [244, 0], [244, 122], [0, 122]],
        textX: 122,
        textY: 61,
        color: '#fef3c7',
      },
    ],
  },
  {
    plateNumber: 2,
    title: 'Placa 2 · Piso Galería (entera)',
    usagePercent: 100,
    highlightNote: 'Sin cortes',
    cutsDescription: ['Se coloca entera desde Z = 183 hasta Z = 305 cm.'],
    regions: [
      {
        id: 's2-2',
        label: '2 · Piso galería',
        sublabel: '244 × 122 cm',
        kind: 'piece',
        points: [[0, 0], [244, 0], [244, 122], [0, 122]],
        textX: 122,
        textY: 61,
        color: '#fde68a',
      },
    ],
  },
  {
    plateNumber: 3,
    title: 'Placa 3 · Piso Centro + 2 Mojinetes',
    usagePercent: 100,
    highlightNote: '¡0% desperdicio!',
    cutsDescription: [
      '1 corte recto horizontal en Y = 61 cm → pieza 3A (244 × 61 cm) para el centro del piso.',
      'En la mitad inferior (244 × 61 cm), 2 cortes diagonales desde las esquinas inferiores hasta el punto medio superior (122, 0).',
    ],
    regions: [
      {
        id: 's3-3a',
        label: '3A · Piso centro',
        sublabel: '244 × 61 cm',
        kind: 'piece',
        points: [[0, 0], [244, 0], [244, 61], [0, 61]],
        textX: 122,
        textY: 31,
        color: '#fed7aa',
      },
      {
        id: 's3-ti',
        label: '3B-Ti',
        sublabel: '122 × 61',
        kind: 'piece',
        points: [[0, 61], [122, 61], [0, 122]],
        textX: 36,
        textY: 85,
        color: '#bbf7d0',
      },
      {
        id: 's3-f',
        label: '3B-F · Mojinete frontal',
        sublabel: 'Base 244 × Alt 61 cm',
        kind: 'piece',
        points: [[0, 122], [122, 61], [244, 122]],
        textX: 122,
        textY: 101,
        color: '#86efac',
      },
      {
        id: 's3-td',
        label: '3B-Td',
        sublabel: '122 × 61',
        kind: 'piece',
        points: [[122, 61], [244, 61], [244, 122]],
        textX: 208,
        textY: 85,
        color: '#bbf7d0',
      },
    ],
  },
  {
    plateNumber: 4,
    title: 'Placa 4 · Pared Trasera Baja (entera)',
    usagePercent: 100,
    highlightNote: 'Sin cortes',
    cutsDescription: ['Se coloca entera horizontalmente desde Y = 0 hasta Y = 122 cm sobre el piso.'],
    regions: [
      {
        id: 's4-4',
        label: '4 · Pared trasera baja',
        sublabel: '244 × 122 cm',
        kind: 'piece',
        points: [[0, 0], [244, 0], [244, 122], [0, 122]],
        textX: 122,
        textY: 61,
        color: '#fde68a',
      },
    ],
  },
  {
    plateNumber: 5,
    title: 'Placa 5 · Pared Frontal Baja + Puerta',
    usagePercent: 90,
    highlightNote: 'Incluye hoja de puerta',
    cutsDescription: [
      'Corte vertical en X = 35 cm → pieza 5a (35 × 122 cm).',
      'Corte vertical en X = 95 cm → el tramo de 60 × 122 cm sirve de base para la hoja de puerta (completar 17 cm arriba con recorte de 5b/8).',
      'En pieza 5b (149 × 122 cm), calar muesca superior de 60 × 42 cm (X: 145..205, Y: 0..42).',
    ],
    regions: [
      {
        id: 's5-5a',
        label: '5a',
        sublabel: '35×122',
        kind: 'piece',
        points: [[0, 0], [35, 0], [35, 122], [0, 122]],
        textX: 17.5,
        textY: 61,
        color: '#fed7aa',
      },
      {
        id: 's5-pta',
        label: 'Hoja puerta',
        sublabel: '60 × 122 cm',
        kind: 'piece',
        points: [[35, 0], [95, 0], [95, 122], [35, 122]],
        textX: 65,
        textY: 61,
        color: '#bfdbfe',
      },
      {
        id: 's5-5b',
        label: '5b · Frontal baja der.',
        sublabel: '149 × 122 cm',
        kind: 'piece',
        points: [
          [95, 0], [145, 0], [145, 42], [205, 42], [205, 0], [244, 0], [244, 122], [95, 122],
        ],
        textX: 170,
        textY: 84,
        color: '#fed7aa',
      },
      {
        id: 's5-cut',
        label: 'Calado vent.',
        sublabel: '60 × 42',
        kind: 'cutout',
        points: [[145, 0], [205, 0], [205, 42], [145, 42]],
        textX: 175,
        textY: 22,
        color: '#fecaca',
      },
    ],
  },
  {
    plateNumber: 6,
    title: 'Placa 6 · Pared Trasera Alta + Frontal Alta',
    usagePercent: 91,
    cutsDescription: [
      '1 corte horizontal en Y = 61 cm → pieza 6A (trasera alta, sin calados).',
      'En pieza 6B (frontal alta), 2 rebajes inferiores de 60 × 18 cm para cabeza de puerta (X: 35..95) y ventana (X: 145..205).',
    ],
    regions: [
      {
        id: 's6-6a',
        label: '6A · Pared trasera alta',
        sublabel: '244 × 61 cm',
        kind: 'piece',
        points: [[0, 0], [244, 0], [244, 61], [0, 61]],
        textX: 122,
        textY: 31,
        color: '#fde68a',
      },
      {
        id: 's6-6b',
        label: '6B · Pared frontal alta',
        sublabel: '244 × 61 cm',
        kind: 'piece',
        points: [
          [0, 61], [244, 61], [244, 122], [205, 122], [205, 104], [145, 104], [145, 122],
          [95, 122], [95, 104], [35, 104], [35, 122], [0, 122],
        ],
        textX: 122,
        textY: 84,
        color: '#fed7aa',
      },
      {
        id: 's6-cut1',
        label: 'Pta. 60×18',
        sublabel: '',
        kind: 'cutout',
        points: [[35, 104], [95, 104], [95, 122], [35, 122]],
        textX: 65,
        textY: 114,
        color: '#fecaca',
      },
      {
        id: 's6-cut2',
        label: 'Vent. 60×18',
        sublabel: '',
        kind: 'cutout',
        points: [[145, 104], [205, 104], [205, 122], [145, 122]],
        textX: 175,
        textY: 114,
        color: '#fecaca',
      },
    ],
  },
  {
    plateNumber: 7,
    title: 'Placa 7 · Lateral Izquierda Baja',
    usagePercent: 65,
    highlightNote: 'Sobrante útil 64.6×122 cm',
    cutsDescription: [
      'Corte vertical en X = 179.4 cm → pieza 7 (179.4 × 122 cm).',
      'Calar muesca superior centrada de 60 × 42 cm (X: 59.7..119.7, Y: 0..42).',
      'El sobrante de 64.6 × 122 cm alcanza perfecto para postigos, estante o completar la puerta (17 cm).',
    ],
    regions: [
      {
        id: 's7-7',
        label: '7 · Lateral izq. baja',
        sublabel: '179.4 × 122 cm',
        kind: 'piece',
        points: [
          [0, 0], [59.7, 0], [59.7, 42], [119.7, 42], [119.7, 0], [179.4, 0], [179.4, 122], [0, 122],
        ],
        textX: 90,
        textY: 84,
        color: '#fef3c7',
      },
      {
        id: 's7-cut',
        label: 'Calado vent.',
        sublabel: '60 × 42',
        kind: 'cutout',
        points: [[59.7, 0], [119.7, 0], [119.7, 42], [59.7, 42]],
        textX: 89.7,
        textY: 22,
        color: '#fecaca',
      },
      {
        id: 's7-sp',
        label: 'Sobrante útil',
        sublabel: '64.6 × 122 cm',
        kind: 'spare',
        points: [[179.4, 0], [244, 0], [244, 122], [179.4, 122]],
        textX: 211.7,
        textY: 61,
        color: '#dcfce7',
      },
    ],
  },
  {
    plateNumber: 8,
    title: 'Placa 8 · Lateral Derecha Baja',
    usagePercent: 74,
    highlightNote: 'Sobrante útil 64.6×122 cm',
    cutsDescription: [
      'Un solo corte recto en X = 179.4 cm → pieza 8 (179.4 × 122 cm).',
      'Sobrante de 64.6 × 122 cm ideal para una mesita, banquito o piso de alacena para la casita.',
    ],
    regions: [
      {
        id: 's8-8',
        label: '8 · Lateral der. baja',
        sublabel: '179.4 × 122 cm',
        kind: 'piece',
        points: [[0, 0], [179.4, 0], [179.4, 122], [0, 122]],
        textX: 90,
        textY: 61,
        color: '#fde68a',
      },
      {
        id: 's8-sp',
        label: 'Sobrante útil',
        sublabel: '64.6 × 122 cm',
        kind: 'spare',
        points: [[179.4, 0], [244, 0], [244, 122], [179.4, 122]],
        textX: 211.7,
        textY: 61,
        color: '#dcfce7',
      },
    ],
  },
  {
    plateNumber: 9,
    title: 'Placa 9 · Laterales Altas (Izq. + Der.)',
    usagePercent: 70,
    highlightNote: 'Sobrante útil 64.6×122 cm',
    cutsDescription: [
      'Corte vertical en X = 179.4 cm y corte horizontal en Y = 61 cm.',
      'En 9A (lateral izq. alta), rebaje inferior de 60 × 18 cm (X: 59.7..119.7, Y: 43..61).',
      '9B queda entera (179.4 × 61 cm) para la lateral derecha alta.',
    ],
    regions: [
      {
        id: 's9-9a',
        label: '9A · Lateral izq. alta',
        sublabel: '179.4 × 61 cm',
        kind: 'piece',
        points: [
          [0, 0], [179.4, 0], [179.4, 61], [119.7, 61], [119.7, 43], [59.7, 43], [59.7, 61], [0, 61],
        ],
        textX: 90,
        textY: 23,
        color: '#fef3c7',
      },
      {
        id: 's9-cut',
        label: 'Vent. 60×18',
        sublabel: '',
        kind: 'cutout',
        points: [[59.7, 43], [119.7, 43], [119.7, 61], [59.7, 61]],
        textX: 89.7,
        textY: 53,
        color: '#fecaca',
      },
      {
        id: 's9-9b',
        label: '9B · Lateral der. alta',
        sublabel: '179.4 × 61 cm',
        kind: 'piece',
        points: [[0, 61], [179.4, 61], [179.4, 122], [0, 122]],
        textX: 90,
        textY: 92,
        color: '#fed7aa',
      },
      {
        id: 's9-sp',
        label: 'Sobrante útil',
        sublabel: '64.6 × 122 cm',
        kind: 'spare',
        points: [[179.4, 0], [244, 0], [244, 122], [179.4, 122]],
        textX: 211.7,
        textY: 61,
        color: '#dcfce7',
      },
    ],
  },
];
