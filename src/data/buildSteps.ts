import type { LayerId } from './houseModel';

export interface BuildStep {
  number: number;
  title: string;
  subtitle: string;
  estimatedTime: string;
  visibleLayers: Record<LayerId, boolean>;
  cameraPreset: 'iso' | 'front' | 'left' | 'right' | 'back' | 'top' | 'inside';
  cutList: { item: string; qty: string; measure: string }[];
  instructions: string[];
  tips: string[];
}

export const BUILD_STEPS: BuildStep[] = [
  {
    number: 1,
    title: 'Base y vigas sobre carpeta',
    subtitle: 'Emparrillado de pino 2"×2" de 2.44 × 3.05 m',
    estimatedTime: '1.5 a 2 h',
    visibleLayers: {
      base: true,
      floor: false,
      wallFrame: false,
      porch: false,
      wallPanels: false,
      roofFrame: false,
      roofMetal: false,
    },
    cameraPreset: 'top',
    cutList: [
      { item: 'Largueros laterales', qty: '2 un.', measure: '305.0 cm (enteros)' },
      { item: 'Travesaños transversales', qty: '9 un.', measure: '234.0 cm' },
      { item: 'Bloqueos centrales', qty: '8 un.', measure: '25.5 a 35.0 cm' },
    ],
    instructions: [
      'Colocá tiras de membrana asfáltica o film de polietileno de 200 micrones sobre la carpeta donde apoyarán los listones para frenar la humedad por capilaridad.',
      'Armá el rectángulo exterior uniendo los 2 largueros de 305 cm con los travesaños extremos de 234 cm usando 2 tornillos de 3½" (90 mm) por unión, previa perforación guía.',
      'Controlá escuadra midiendo ambas diagonales: deben dar exactamente 390.6 cm (±2 mm).',
      'Fijá los 7 travesaños interiores en los ejes exactos: 42.5, 82.5, 122.0 (junta piso), 152.5, 183.0 (frente casita / junta piso), 223.0 y 263.0 cm desde el fondo.',
      'Colocá los 8 bloqueos centrales en el eje X = 122 cm alternándolos levemente si preferís atornillar de frente.',
    ],
    tips: [
      'Pintá toda la cara inferior de la base con 2 manos de imprimación asfáltica o protector hidrófugo antes de apoyarla.',
      'Si la carpeta tiene un mínimo desnivel, calzá con listoncitos de plástico/goma (nunca madera sin tratar).',
    ],
  },
  {
    number: 2,
    title: 'Colocación del piso fenólico',
    subtitle: '2,5 placas de 18 mm sin desperdicio',
    estimatedTime: '45 min',
    visibleLayers: {
      base: true,
      floor: true,
      wallFrame: false,
      porch: false,
      wallPanels: false,
      roofFrame: false,
      roofMetal: false,
    },
    cameraPreset: 'iso',
    cutList: [
      { item: 'Placa 1 (fondo)', qty: '1 un.', measure: '244 × 122 cm (entera)' },
      { item: 'Placa 3A (centro)', qty: '1 un.', measure: '244 × 61 cm' },
      { item: 'Placa 2 (galería)', qty: '1 un.', measure: '244 × 122 cm (entera)' },
    ],
    instructions: [
      'Cortá la Placa 3 al medio por el lado largo para obtener la pieza 3A (244 × 61 cm). Guardá la otra mitad (3B) para los mojinetes.',
      'Presentá la Placa 1 en el fondo (Z: 0 a 122 cm), la 3A en el centro (Z: 122 a 183 cm) y la Placa 2 en la galería (Z: 183 a 305 cm). Dejá 2 mm de dilatación entre juntas.',
      'Atornillá cada placa con tornillos autoperforantes/madera de 1½" (40 mm) cada 20 cm en el perímetro y cada 30 cm sobre los travesaños interiores.',
      'Sellá las juntas del piso de la galería con sellador poliuretánico pintable para evitar infiltraciones de agua.',
    ],
    tips: [
      'Avellanar levemente la cabeza de los tornillos para que queden al ras y no lastimen los pies descalzos.',
      'Barnizá o pintá el borde/canto del fenólico antes de atornillar: ahí es donde más absorbe humedad.',
    ],
  },
  {
    number: 3,
    title: 'Bastidores de las 4 paredes',
    subtitle: 'Estructura interior en pino 2"×2" (1.83 m de alto)',
    estimatedTime: '3 a 4 h',
    visibleLayers: {
      base: true,
      floor: true,
      wallFrame: true,
      porch: false,
      wallPanels: false,
      roofFrame: false,
      roofMetal: false,
    },
    cameraPreset: 'iso',
    cutList: [
      { item: 'Soleras sup./inf. trasera y frontal', qty: '3 un.', measure: '240.4 cm' },
      { item: 'Soleras inf. frontal (tramos puerta)', qty: '2 un.', measure: '33.2 cm + 147.2 cm' },
      { item: 'Soleras laterales (izq. y der.)', qty: '4 un.', measure: '169.4 cm' },
      { item: 'Parantes verticales', qty: '19 un.', measure: '173.0 cm' },
      { item: 'Dinteles y antepechos (pta. y 2 vent.)', qty: '5 un.', measure: '60.0 cm' },
      { item: 'Puntales cortos (cripples)', qty: '5 un.', measure: '33.0 cm (×3) / 70.0 cm (×2)' },
      { item: 'Travesaños de junta horizontal (122 cm)', qty: '12 un.', measure: '23.2 a 55.0 cm' },
    ],
    instructions: [
      'Armá cada bastidor acostado sobre el piso plano de la casita (usalo como mesa de trabajo). Dejá marcados 1.8 cm desde el borde exterior del piso para que las placas queden al ras.',
      'Pará primero la pared trasera y atornillala al piso (tornillos de 3½"). Luego pará una lateral, escuadrá a 90° con la trasera y unila en las esquinas.',
      'Pará la otra lateral y por último la pared frontal. Verificá plomo en las 4 esquinas antes de fijar definitivamente.',
      'En el vano de puerta (X: 35 a 95 cm), una vez atornillado el bastidor al piso, recortá el tramo inferior de solera si lo dejaste continuo para escuadrar.',
      'Comprobá que todos los travesaños de junta queden centrados a 122 cm exactos desde el piso terminado.',
    ],
    tips: [
      'Los vanos libres quedan exactos: puerta 60 × 140 cm, ventanas 60 × 60 cm (de 80 a 140 cm del piso).',
      'Si vas a agregar carpintería o postigos más adelante, estos listones sirven directamente de marco.',
    ],
  },
  {
    number: 4,
    title: 'Galería delantera y baranda',
    subtitle: '3 postes, vigas superiores y baranda segura de 75 cm',
    estimatedTime: '2 h',
    visibleLayers: {
      base: true,
      floor: true,
      wallFrame: true,
      porch: true,
      wallPanels: false,
      roofFrame: false,
      roofMetal: false,
    },
    cameraPreset: 'front',
    cutList: [
      { item: 'Postes frontales', qty: '3 un.', measure: '178.0 cm' },
      { item: 'Viga superior frontal', qty: '1 un.', measure: '240.4 cm' },
      { item: 'Vigas superiores laterales', qty: '2 un.', measure: '117.0 cm' },
      { item: 'Pasamanos y trav. inf. laterales', qty: '4 un.', measure: '115.2 cm' },
      { item: 'Pasamanos y trav. inf. frontal der.', qty: '2 un.', measure: '132.2 cm' },
      { item: 'Barrotes verticales', qty: '13 un.', measure: '55.0 cm' },
    ],
    instructions: [
      'Ubicá los 3 postes frontales a Z = 298.2..303.2 cm: uno en cada esquina y el central en X = 100..105 cm (deja paso de 93 cm frente a la puerta).',
      'Fijá la base de cada poste al piso con escuadras metálicas L reforzadas + tornillos hacia los largueros de base.',
      'Colocá la viga superior frontal (240.4 cm) apoyada arriba de los 3 postes y las 2 vigas laterales (117 cm) uniendo los postes de esquina con el bastidor frontal.',
      'Armá los 3 tramos de baranda: travesaño inferior a 10 cm del piso, pasamanos superior a 75 cm del piso y barrotes verticales espaciados cada ~22 cm.',
      'Lijá muy bien todos los cantos de pasamanos y barrotes para evitar astillas.',
    ],
    tips: [
      'La separación libre entre barrotes queda menor a 18 cm: segura y cómoda para apoyar brazos.',
      'Podés redondear el pasamanos superior con cepillo o lija grano 80 y luego 120.',
    ],
  },
  {
    number: 5,
    title: 'Placas fenólico, puerta y mojinetes',
    subtitle: 'Revestimiento exterior de 18 mm (Placas 3B a 9)',
    estimatedTime: '2.5 a 3 h',
    visibleLayers: {
      base: true,
      floor: true,
      wallFrame: true,
      porch: true,
      wallPanels: true,
      roofFrame: false,
      roofMetal: false,
    },
    cameraPreset: 'iso',
    cutList: [
      { item: 'Trasera baja / alta', qty: '2 un.', measure: '4 (244×122) + 6A (244×61)' },
      { item: 'Frontal baja / alta', qty: '3 un.', measure: '5a, 5b y 6B (ver plano)' },
      { item: 'Hoja de puerta infantil', qty: '1 un.', measure: '59 × 139 cm (con refuerzos)' },
      { item: 'Lateral izq. baja / alta', qty: '2 un.', measure: '7 y 9A (179.4 cm)' },
      { item: 'Lateral der. baja / alta', qty: '2 un.', measure: '8 y 9B (179.4 cm)' },
      { item: 'Mojinetes delantero y trasero', qty: '3 un.', measure: '3B-F + 3B-Ti + 3B-Td' },
    ],
    instructions: [
      'Presentá primero las placas bajas en orden: trasera (4), frontal (5a y 5b), lateral izq. (7) y lateral der. (8). Controlá que queden a escuadra al ras del piso.',
      'Atornillá al bastidor con tornillos de 1½" (40 mm) cada 20 cm en todo el perímetro y cada 25 cm en parantes intermedios.',
      'Colocá las placas altas (6A, 6B, 9A y 9B) dejando 2 mm de junta horizontal a 122 cm; rellená después esa junta con sellador acrílico/poliuretánico exterior (o tapajunta de madera).',
      'Montá los mojinetes triangulares (salen con 0% desperdicio de la Placa 3B) una vez colocadas las cabriadas o apoyados contra ellas.',
      'Colgá la hoja de puerta con 2 o 3 bisagras libro de 3" abriendo hacia afuera sobre la galería, y colocá un pestillo simple o manija infantil.',
    ],
    tips: [
      'En el Visor 3D podés hacer clic en cualquier placa para correrla hacia afuera y ver dónde caen exactamente los parantes para atornillar.',
      'Las muescas de puerta y ventanas se cortan muy prolijo con caladora eléctrica (hoja para madera limpia) o sierra circular.',
    ],
  },
  {
    number: 6,
    title: 'Cabriadas, clavaderas y techo de chapa',
    subtitle: 'Techo a 2 aguas con aleros y cumbrera galvanizada',
    estimatedTime: '3 a 4 h',
    visibleLayers: {
      base: true,
      floor: true,
      wallFrame: true,
      porch: true,
      wallPanels: true,
      roofFrame: true,
      roofMetal: true,
    },
    cameraPreset: 'right',
    cutList: [
      { item: 'Cabios inclinados (6 cabriadas)', qty: '12 un.', measure: '164.4 cm' },
      { item: 'Tensores inferiores', qty: '6 un.', measure: '201.0 cm' },
      { item: 'Pendolones centrales', qty: '6 un.', measure: '49.2 cm' },
      { item: 'Clavaderas (4 por faldón, 2 tramos)', qty: '16 un.', measure: '8× 259.7 cm + 8× 85.3 cm' },
      { item: 'Chapas acanaladas cal. 25/27', qty: '8 un.', measure: '175 cm × 110 cm (estándar)' },
      { item: 'Cumbrera galvanizada', qty: '1 un.', measure: '350 cm' },
    ],
    instructions: [
      'Armá la primera cabriada en el piso como plantilla usando chapas nailon/metal perforadas (conectores de madera o escuadras de chapa + tornillos) en los 3 vértices. Repetí las otras 5 iguales.',
      'Izá y fijá las 6 cabriadas a plomo en los ejes Z: 4.3, 62.5, 120.5, 178.7, 239.7 y 300.7 cm desde el fondo.',
      'Atornillá las 8 líneas de clavaderas (4 por faldón) dejando volar 20 cm hacia atrás y 20 cm hacia adelante. Hacé coincidir el empalme siempre sobre la cabriada #5 (Z = 239.7 cm).',
      'Colocá las 4 chapas por faldón empezando desde el lado opuesto al viento/lluvia predominante, solapando 1½ a 2 ondas entre chapas.',
      'Fijá con tornillos autoperforantes punta mecha con arandela de goma EPDM en la cresta de la onda, y rematá arriba con la cumbrera galvanizada.',
    ],
    tips: [
      'Colocá un rollo de membrana aislante bajo las chapas (espuma aluminizada 5–10 mm) antes de atornillar: reduce muchísimo el calor en verano y el ruido de lluvia.',
      'No aprietes de más los tornillos de chapa: la arandela de goma debe apoyar firme sin aplastarse ni deformar la onda.',
    ],
  },
];
