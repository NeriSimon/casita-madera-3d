import { BUILD_STEPS, type BuildStep } from './buildSteps';
import type { MaterialCategory } from './compactContent';
import {
  COMPACT_BUILD_STEPS,
  COMPACT_SHEET_LAYOUTS,
  buildCompactMaterials,
} from './compactContent';
import {
  COMPACT_DIMS,
  buildCompactPanels,
  buildCompactRoofSheets,
  buildCompactTimbers,
  type VariantDims,
} from './compactVariant';
import {
  DIMS as CLASSIC_DIMS,
  PANEL_PIECES as CLASSIC_PANELS,
  ROOF_SHEETS as CLASSIC_SHEETS,
  TIMBER_PIECES as CLASSIC_TIMBERS,
  type PanelPiece,
  type RoofSheetPiece,
  type TimberPiece,
} from './houseModel';
import {
  SHEET_LAYOUTS as CLASSIC_SHEET_LAYOUTS,
  TIMBER_CUT_PLAN as CLASSIC_CUT_PLAN,
  computeTimberCutPlan,
  type SheetLayout,
  type TimberCutPlan,
} from '../utils/cuttingOptimizer';

export type VariantId = 'classic' | 'compact';

export interface HouseVariantSpec {
  id: VariantId;
  name: string;
  shortName: string;
  badge: string;
  description: string;
  sizeLabel: string;
  areaM2: number;
  hasPorch: boolean;
  plateCount: number;
  roofLinearM: number;
  roofSummary: string;
  dims: VariantDims;
  timbers: TimberPiece[];
  panels: PanelPiece[];
  roofSheets: RoofSheetPiece[];
  timberCutPlan: TimberCutPlan;
  sheetLayouts: SheetLayout[];
  buildSteps: BuildStep[];
  materialCategories: MaterialCategory[];
}

const classicVariantDims: VariantDims = {
  TOTAL_W: CLASSIC_DIMS.TOTAL_W,
  TOTAL_D: CLASSIC_DIMS.TOTAL_D,
  HOUSE_D: CLASSIC_DIMS.HOUSE_D,
  PORCH_D: CLASSIC_DIMS.PORCH_D,
  BASE_Y0: CLASSIC_DIMS.BASE_Y0,
  BASE_Y1: CLASSIC_DIMS.BASE_Y1,
  FLOOR_Y0: CLASSIC_DIMS.FLOOR_Y0,
  FLOOR_Y1: CLASSIC_DIMS.FLOOR_Y1,
  WALL_H: CLASSIC_DIMS.WALL_H,
  WALL_Y0: CLASSIC_DIMS.WALL_Y0,
  WALL_Y1: CLASSIC_DIMS.WALL_Y1,
  GABLE_H: CLASSIC_DIMS.GABLE_H,
  RIDGE_Y: CLASSIC_DIMS.RIDGE_Y,
  PITCH_RAD: CLASSIC_DIMS.PITCH_RAD,
  EAVE_X: CLASSIC_DIMS.EAVE_X,
  EAVE_Z: CLASSIC_DIMS.EAVE_Z,
  DOOR_X0: CLASSIC_DIMS.DOOR_X0,
  DOOR_X1: CLASSIC_DIMS.DOOR_X1,
  DOOR_H: CLASSIC_DIMS.DOOR_H,
  FRONT_WIN_X0: CLASSIC_DIMS.FRONT_WIN_X0,
  FRONT_WIN_X1: CLASSIC_DIMS.FRONT_WIN_X1,
  LEFT_WIN_Z0: CLASSIC_DIMS.LEFT_WIN_Z0,
  LEFT_WIN_Z1: CLASSIC_DIMS.LEFT_WIN_Z1,
  WIN_Y0_FROM_FLOOR: CLASSIC_DIMS.WIN_Y0_FROM_FLOOR,
  WIN_Y1_FROM_FLOOR: CLASSIC_DIMS.WIN_Y1_FROM_FLOOR,
  DOOR_LABEL: 'Puerta 60×140',
  WIN_LABEL: 'Vent. 60×60',
  PLATE_T: CLASSIC_DIMS.PLATE_T,
  STUD: CLASSIC_DIMS.STUD,
  STOCK_LEN: CLASSIC_DIMS.STOCK_LEN,
};

const CLASSIC_MATERIALS: MaterialCategory[] = [
  {
    id: 'placas',
    title: 'Placas de Madera',
    accent: 'text-amber-700 bg-amber-50 border-amber-200',
    items: [
      {
        id: 'fenolico-18',
        name: 'Fenólico industrial 18 mm',
        spec: '1.22 × 2.44 m',
        qty: '9 placas',
        note: '2.5 para piso, 0.5 para los 2 mojinetes, 6 para paredes y hoja de puerta.',
      },
    ],
  },
  {
    id: 'listones',
    title: 'Estructura en Pino Bruto 2"×2"',
    accent: 'text-orange-700 bg-orange-50 border-orange-200',
    items: [
      {
        id: 'pino-2x2',
        name: 'Listones de pino bruto 2"×2" (~5×5 cm)',
        spec: 'Largo comercial 3.05 m',
        qty: `${CLASSIC_CUT_PLAN.totalBarsWithMargin} listones`,
        note: `Cálculo optimizado exacto: ${CLASSIC_CUT_PLAN.totalBars} listones (+10% margen para nudos o errores).`,
      },
    ],
  },
  {
    id: 'techo',
    title: 'Techo de Chapa a 2 Aguas',
    accent: 'text-slate-700 bg-slate-100 border-slate-300',
    items: [
      {
        id: 'chapas',
        name: 'Chapa acanalada galvanizada cal. 25 o 27',
        spec: '1.75 m largo × 1.10 m ancho',
        qty: '8 chapas',
        note: '4 por cada faldón (solape 1½ a 2 ondas).',
      },
      {
        id: 'cumbrera',
        name: 'Cumbrera galvanizada (áng. ~125°)',
        spec: 'Tramo de 3.50 m (o 2 × 1.80 m)',
        qty: '1 juego',
        note: 'Cubre los 3.45 m con aleros de 20 cm adelante y atrás.',
      },
      {
        id: 'aislante',
        name: 'Membrana aislante espuma aluminizada 5–10 mm (opcional muy recomendado)',
        spec: 'Rollo 1.00 × 15 m',
        qty: '1 rollo',
        note: 'Reduce calor y ruido de lluvia.',
      },
    ],
  },
  {
    id: 'fijaciones',
    title: 'Tornillería, Conectores y Herrajes',
    accent: 'text-sky-700 bg-sky-50 border-sky-200',
    items: [
      {
        id: 'torn-estructura',
        name: 'Tornillos tirafondo / madera 3½" (90 mm) p/estructura 2"×2"',
        spec: 'Cabeza frezada / torx o phillips',
        qty: '~200 un.',
        note: 'Para base, bastidores, galería y unión de cabriadas.',
      },
      {
        id: 'torn-placas',
        name: 'Tornillos p/madera 1½" (40 mm) zincados o dorados',
        spec: 'Para fijar fenólico 18 mm',
        qty: '~300 un.',
        note: 'Cada 20 cm en bordes y 25–30 cm en parantes.',
      },
      {
        id: 'torn-chapa',
        name: 'Tornillos autoperforantes punta aguja/madera c/arandela EPDM',
        spec: '2" (50 mm) p/chapa a madera',
        qty: '~100 un.',
        note: 'Fijar siempre en la cresta (parte alta) de la onda.',
      },
      {
        id: 'escuadras-l',
        name: 'Escuadras metálicas en L reforzadas + conectores planos',
        spec: '50×50 mm para postes galería y vértices de cabriadas',
        qty: '24 un.',
        note: 'Da muchísima rigidez a las 6 cabriadas y a los 3 postes.',
      },
      {
        id: 'bisagras-pta',
        name: 'Bisagras libro de 3" + manija / picaporte infantil',
        spec: 'Acero galvanizado o bronceado',
        qty: '3 bisagras + 1 kit',
        note: 'Puerta abre hacia afuera sobre la galería.',
      },
    ],
  },
  {
    id: 'proteccion',
    title: 'Protección, Sellado y Base',
    accent: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    items: [
      {
        id: 'membrana-base',
        name: 'Film polietileno 200 micrones o tiras de membrana asfáltica',
        spec: 'Para aislar la base de la carpeta',
        qty: '1 rollo chico',
        note: 'Evita que la humedad suba a los listones inferiores.',
      },
      {
        id: 'imprimacion',
        name: 'Imprimación / protector impregnante exterior para madera',
        spec: 'Cetol / Lasur exterior (2 manos mín.)',
        qty: '4 litros',
        note: 'Insistir especialmente en cantos de placas fenólicas y piso galería.',
      },
      {
        id: 'sellador',
        name: 'Sellador poliuretánico o acrílico exterior pintable',
        spec: 'Cartucho 300 ml (juntas de placas)',
        qty: '2 cartuchos',
        note: 'Sella junta horizontal a 122 cm y uniones de piso.',
      },
      {
        id: 'lija-cola',
        name: 'Cola vinílica exterior (D3) + lijas grano 80 y 120',
        spec: 'Para uniones y bordes sin astillas',
        qty: '1 L + 6 pliegos',
        note: 'Muy importante lijar barandas, puerta y bordes de ventanas.',
      },
    ],
  },
];

const compactTimbers = buildCompactTimbers();
const compactCutPlan = computeTimberCutPlan(compactTimbers);

export const HOUSE_VARIANTS: Record<VariantId, HouseVariantSpec> = {
  classic: {
    id: 'classic',
    name: 'Clásica con Galería',
    shortName: 'Clásica c/ Galería',
    badge: 'Amplia',
    description: '2.44 × 1.83 m interior + galería techada de 1.22 m con baranda',
    sizeLabel: '2.44 × 3.05 m',
    areaM2: 7.44,
    hasPorch: true,
    plateCount: 9,
    roofLinearM: 14.0,
    roofSummary: '8 chapas × 1.75 m',
    dims: classicVariantDims,
    timbers: CLASSIC_TIMBERS,
    panels: CLASSIC_PANELS,
    roofSheets: CLASSIC_SHEETS,
    timberCutPlan: CLASSIC_CUT_PLAN,
    sheetLayouts: CLASSIC_SHEET_LAYOUTS,
    buildSteps: BUILD_STEPS,
    materialCategories: CLASSIC_MATERIALS,
  },
  compact: {
    id: 'compact',
    name: 'Económica sin Galería',
    shortName: 'Económica',
    badge: 'Ahorro máx.',
    description: '1.83 × 1.83 m compacta, sin galería, mínima madera y chapa',
    sizeLabel: '1.83 × 1.83 m',
    areaM2: 3.35,
    hasPorch: false,
    plateCount: 6,
    roofLinearM: 8.1,
    roofSummary: '3 chapas × 2.70 m (al medio)',
    dims: COMPACT_DIMS,
    timbers: compactTimbers,
    panels: buildCompactPanels(),
    roofSheets: buildCompactRoofSheets(),
    timberCutPlan: compactCutPlan,
    sheetLayouts: COMPACT_SHEET_LAYOUTS,
    buildSteps: COMPACT_BUILD_STEPS,
    materialCategories: buildCompactMaterials(
      compactCutPlan.totalBars,
      compactCutPlan.totalBarsWithMargin
    ),
  },
};

export const TIMBER_SAVING_PERCENT = Math.round(
  (1 - HOUSE_VARIANTS.compact.timberCutPlan.totalBars / HOUSE_VARIANTS.classic.timberCutPlan.totalBars) * 100
);
export const PLATE_SAVING_PERCENT = Math.round(
  (1 - HOUSE_VARIANTS.compact.plateCount / HOUSE_VARIANTS.classic.plateCount) * 100
);
export const ROOF_SAVING_PERCENT = Math.round(
  (1 - HOUSE_VARIANTS.compact.roofLinearM / HOUSE_VARIANTS.classic.roofLinearM) * 100
);
