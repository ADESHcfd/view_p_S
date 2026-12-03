import {
  AnalysisSettingsState,
  ColorMapId,
  FieldId,
  FieldMetadata,
  ModelId,
  ModelSpec,
  OutputRequestSample,
  ProbeCallout,
  RunMonitorSample,
  SimulationFrame,
  VerifySettingRow,
} from './types';

export const MODEL_SPECS: Record<ModelId, ModelSpec> = {
  billet: {
    id: 'billet',
    fileName: 'Billet_Cylinder_3D.vtu',
    jobName: 'Billet_Quench_v4.inp',
    partName: 'Billet_Cylinder',
    materialName: 'Inconel 718',
    elementsCount: 132400,
    nodesCount: 148220,
    minJacobian: 0.812,
    heightMm: 240,
    outerRadiusMm: 65,
    innerRadiusMm: 44,
  },
  flange: {
    id: 'flange',
    fileName: 'Flange_Coupling_3D.vtu',
    jobName: 'Flange_Thermal_v2.inp',
    partName: 'Stepped_Flange_Hub',
    materialName: 'AISI 4340',
    elementsCount: 96840,
    nodesCount: 109410,
    minJacobian: 0.784,
    heightMm: 220,
    outerRadiusMm: 78,
    innerRadiusMm: 36,
  },
  nozzle: {
    id: 'nozzle',
    fileName: 'Pressure_Nozzle_3D.vtu',
    jobName: 'Nozzle_Shock_v3.inp',
    partName: 'Forged_Nozzle_Body',
    materialName: 'Ti-6Al-4V',
    elementsCount: 158200,
    nodesCount: 176540,
    minJacobian: 0.751,
    heightMm: 240,
    outerRadiusMm: 72,
    innerRadiusMm: 38,
  },
};

export const FIELD_METADATA: Record<FieldId, FieldMetadata> = {
  NT11: {
    id: 'NT11',
    shortName: 'NT11',
    label: 'Nodal Temperature',
    unit: 'deg C',
    unitLabel: 'deg C',
    min: 25.0,
    max: 594.0,
    minLabel: 'Min [Bath]',
    maxLabel: 'Max [Solvus]',
    interpolation: 'C3D8R 8-Node Hex',
    integration: '1 Gauss Pt (Reduced)',
  },
  MISES: {
    id: 'MISES',
    shortName: 'MISES',
    label: 'Von Mises Stress',
    unit: 'MPa',
    unitLabel: 'MPa',
    min: 12.0,
    max: 348.5,
    minLabel: 'Min [Free Surf]',
    maxLabel: 'Max [R5 Fillet]',
    interpolation: 'C3D8R 8-Node Hex',
    integration: '1 Gauss Pt (Reduced)',
  },
  UMAG: {
    id: 'UMAG',
    shortName: 'UMAG',
    label: 'Displacement Mag',
    unit: 'mm',
    unitLabel: 'mm',
    min: 0.0,
    max: 1.42,
    minLabel: 'Min [Base UY=0]',
    maxLabel: 'Max [Crown Rim]',
    interpolation: 'C3D8R 8-Node Hex',
    integration: '1 Gauss Pt (Reduced)',
  },
  SDV1: {
    id: 'SDV1',
    shortName: 'SDV1',
    label: 'Recrystallized Frac',
    unit: '-',
    unitLabel: 'Fraction',
    min: 0.0,
    max: 1.0,
    minLabel: 'Min [Quenched]',
    maxLabel: 'Max [Core Solvus]',
    interpolation: 'C3D8R 8-Node Hex',
    integration: '1 Gauss Pt (Reduced)',
  },
};

export const SIMULATION_FRAMES: SimulationFrame[] = [
  { index: 0, time: 0.0, label: 'Frame 0 (0.000 s)' },
  { index: 10, time: 2.5, label: 'Frame 10 (2.500 s)' },
  { index: 20, time: 5.0, label: 'Frame 20 (5.000 s)' },
  { index: 30, time: 8.75, label: 'Frame 30 (8.750 s)' },
  { index: 40, time: 12.5, label: 'Frame 40 (12.50 s)' },
];

// Calibrated muted scientific engineering palettes (non-neon)
export const COLOR_PALETTES: Record<
  ColorMapId,
  { name: string; bandsTopToBottom: string[] }
> = {
  rainbow: {
    name: 'Engineering Rainbow (9-band)',
    bandsTopToBottom: [
      '#ad3838',
      '#c45d31',
      '#c98536',
      '#b5a642',
      '#75a352',
      '#4c9c78',
      '#3f8f9c',
      '#346aa6',
      '#23478a',
    ],
  },
  viridis: {
    name: 'Muted Viridis (9-band)',
    bandsTopToBottom: [
      '#c9bf4b',
      '#9eb349',
      '#74a157',
      '#528f66',
      '#3d7c6d',
      '#386970',
      '#39556e',
      '#3a4166',
      '#382a54',
    ],
  },
  inferno: {
    name: 'Muted Thermal (9-band)',
    bandsTopToBottom: [
      '#d9cf82',
      '#cfb055',
      '#c4873b',
      '#b55f38',
      '#9c4242',
      '#7d324d',
      '#5e274f',
      '#411d47',
      '#241436',
    ],
  },
};

export function formatSci(val: number): string {
  const sign = val >= 0 ? '+' : '-';
  const abs = Math.abs(val);
  if (abs === 0) return '+0.000E+00';
  const exp = Math.floor(Math.log10(abs));
  const mant = abs / Math.pow(10, exp);
  const expSign = exp >= 0 ? '+' : '-';
  const expStr = String(Math.abs(exp)).padStart(2, '0');
  return `${sign}${mant.toFixed(3)}E${expSign}${expStr}`;
}

export function getLegendTicks(field: FieldMetadata): string[] {
  const ticks: string[] = [];
  for (let i = 0; i < 9; i++) {
    const t = 1 - i / 8;
    const v = field.min + t * (field.max - field.min);
    ticks.push(formatSci(v));
  }
  return ticks;
}

export function getBilletProfileRadius(zUnit: number, modelId: ModelId): number {
  if (modelId === 'flange') {
    if (zUnit < -1.12) {
      const t = (zUnit + 1.2) / 0.08;
      return 0.72 + 0.06 * t;
    }
    if (zUnit < -0.55) {
      return 0.78;
    }
    if (zUnit < -0.35) {
      const t = (zUnit + 0.55) / 0.2;
      const s = t * t * (3 - 2 * t);
      return 0.78 - (0.78 - 0.36) * s;
    }
    if (zUnit < 0.85) {
      return 0.36;
    }
    if (zUnit < 1.05) {
      const t = (zUnit - 0.85) / 0.2;
      return 0.36 + 0.1 * Math.sin(t * Math.PI * 0.5);
    }
    const t = (zUnit - 1.05) / 0.15;
    return 0.46 - 0.06 * t;
  }

  if (modelId === 'nozzle') {
    if (zUnit < -0.75) {
      return 0.72;
    }
    if (zUnit < -0.45) {
      const t = (zUnit + 0.75) / 0.3;
      const s = t * t * (3 - 2 * t);
      return 0.72 - 0.22 * s;
    }
    if (zUnit < 0.45) {
      const t = (zUnit + 0.45) / 0.9;
      return 0.5 - 0.12 * t;
    }
    if (zUnit < 0.95) {
      return 0.38;
    }
    const t = (zUnit - 0.95) / 0.25;
    return 0.38 + 0.09 * Math.sin(t * Math.PI * 0.5);
  }

  if (zUnit < -1.14) {
    const t = (zUnit + 1.2) / 0.06;
    return 0.61 + 0.04 * t;
  }
  if (zUnit < -0.18) {
    return 0.65;
  }
  if (zUnit < 0.06) {
    const t = (zUnit + 0.18) / 0.24;
    const smooth = t * t * (3 - 2 * t);
    return 0.65 - (0.65 - 0.44) * smooth;
  }
  if (zUnit < 1.08) {
    return 0.44;
  }
  const t = (zUnit - 1.08) / 0.12;
  return 0.44 - 0.07 * t;
}

export function evaluateFieldNormalized(
  rUnit: number,
  zUnit: number,
  theta: number,
  tNorm: number,
  fieldId: FieldId,
  modelId: ModelId
): number {
  const maxR = getBilletProfileRadius(zUnit, modelId);
  const rRatio = Math.min(1, rUnit / Math.max(0.05, maxR));
  const zNorm = Math.max(0, Math.min(1, (zUnit + 1.2) / 2.4));
  const filletDist = Math.abs(zUnit + 0.06);
  const filletFactor = Math.exp(-filletDist * filletDist * 28);
  const swirl = 0.028 * Math.sin(theta * 2.0 + zUnit * 1.4);

  if (fieldId === 'NT11') {
    const coreRetention = 1 - 0.56 * Math.pow(tNorm, 0.78);
    const axialHeat = 0.28 + 0.72 * Math.pow(zNorm, 0.62);
    const radialCore = 1 - 0.42 * Math.pow(rRatio, 1.85) * (0.65 + 0.55 * tNorm);
    const bottomQuench =
      Math.pow(Math.max(0, 1 - zNorm * 2.1), 1.6) * (0.45 + 0.35 * tNorm);
    let val =
      coreRetention * (0.68 * axialHeat + 0.32 * radialCore) -
      bottomQuench +
      swirl;
    if (zNorm > 0.65 && rRatio < 0.55 && tNorm < 0.2) {
      val = Math.max(val, 0.94 - tNorm * 1.1);
    }
    return Math.max(0.01, Math.min(0.999, val));
  }

  if (fieldId === 'MISES') {
    const transientPeak =
      0.45 + 0.55 * Math.sin(Math.min(1, tNorm * 1.15 + 0.32) * Math.PI * 0.72);
    const surfGrad = Math.pow(rRatio, 1.35) * 0.35;
    const baseConstraint = Math.exp(-Math.pow(zNorm * 5.2, 2)) * 0.34;
    const raw =
      (0.14 + 0.68 * filletFactor + surfGrad + baseConstraint) * transientPeak +
      swirl * 0.6;
    return Math.max(0.02, Math.min(0.995, raw));
  }

  if (fieldId === 'UMAG') {
    const contractionProgress = 0.35 + 0.65 * Math.pow(tNorm, 0.65);
    const raw =
      (0.82 * Math.pow(zNorm, 1.1) + 0.18 * rRatio * zNorm) *
      contractionProgress;
    return Math.max(0.0, Math.min(0.995, raw));
  }

  const quenchDepth = 1 - Math.pow(rRatio, 1.5) * (0.45 + 0.4 * tNorm);
  const raw = Math.max(
    0.02,
    Math.min(
      0.98,
      0.88 * quenchDepth * (0.5 + 0.5 * zNorm) - 0.25 * tNorm + swirl * 0.5
    )
  );
  return raw;
}

export function evaluateDisplacementVector(
  x: number,
  y: number,
  z: number,
  tNorm: number,
  modelId: ModelId
): [number, number, number] {
  const zNorm = Math.max(0, (y + 1.2) / 2.4);
  const r = Math.hypot(x, z);
  const filletDist = Math.abs(y + 0.06);
  const filletBulge = Math.exp(-filletDist * filletDist * 22);
  const scale = 0.015 + 0.028 * tNorm;
  const radialDirX = r > 1e-4 ? x / r : 0;
  const radialDirZ = r > 1e-4 ? z / r : 0;
  const radialDisp = (r * 0.045 - filletBulge * 0.022) * scale * zNorm;
  const axialDisp =
    -0.055 * zNorm * scale * (modelId === 'nozzle' ? 1.15 : 1.0);
  return [radialDirX * radialDisp, axialDisp, radialDirZ * radialDisp];
}

export function scalarFromNormalized(norm: number, fieldId: FieldId): number {
  const meta = FIELD_METADATA[fieldId];
  return meta.min + norm * (meta.max - meta.min);
}

export function getDefaultProbes(modelId: ModelId): ProbeCallout[] {
  const topR = getBilletProfileRadius(0.92, modelId) * 0.45;
  const filletR = getBilletProfileRadius(-0.08, modelId);
  const extR = getBilletProfileRadius(-0.62, modelId);
  const baseR = getBilletProfileRadius(-1.18, modelId) * 0.5;

  return [
    {
      id: 'probe-node-104',
      kind: 'node',
      label: 'NODE 104 [CORE BASELINE]',
      sublabel: 'T_INIT = +5.940E+02 deg C',
      worldPos: [topR * 0.35, 0.92, topR * 0.85],
      engPos: [topR * 35, topR * 85, 92],
      nodeId: 104,
      elemId: 1204,
      color: '#a86464',
      scalarNorm: 0.98,
      lockedDefault: true,
      offsetX: 175,
      offsetY: -55,
    },
    {
      id: 'probe-node-41829',
      kind: 'node',
      label: 'NODE 41829 [R5 SHOULDER FILLET]',
      sublabel: 'Grad T: 482.4 C/mm | Mises: 142.0 MPa',
      detail: 'Hex8 C3D8R Cell #89124',
      worldPos: [-filletR * 0.88, -0.08, filletR * 0.47],
      engPos: [-filletR * 88, filletR * 47, -8],
      nodeId: 41829,
      elemId: 89124,
      color: '#6e8ead',
      scalarNorm: 0.58,
      lockedDefault: true,
      offsetX: -295,
      offsetY: -52,
    },
    {
      id: 'probe-surf-wetting',
      kind: 'surface',
      label: 'SURF_SET: SURF_QUENCH_EXT',
      sublabel: 'Convective HTC: 12,500 W/(m2*K)',
      worldPos: [extR * 0.84, -0.62, extR * 0.54],
      engPos: [extR * 84, extR * 54, -62],
      nodeId: 94210,
      elemId: 112840,
      color: '#6b9499',
      scalarNorm: 0.24,
      lockedDefault: true,
      offsetX: 95,
      offsetY: 32,
    },
    {
      id: 'probe-base-fixity',
      kind: 'bc',
      label: 'BC_BASE_FIXITY: UY = 0.0',
      sublabel: 'Base Plane Z = -120 mm',
      worldPos: [0, -1.2, baseR * 0.7],
      engPos: [0, baseR * 70, -120],
      nodeId: 12,
      elemId: 8,
      color: '#739174',
      scalarNorm: 0.04,
      lockedDefault: true,
      offsetX: -75,
      offsetY: 34,
    },
  ];
}

export interface AlloyProperties {
  alloy: string;
  densityKgM3: number;
  solvusTempC: number;
  modulusGpa: number;
  poisson: number;
  yieldMpa: number;
  expansionPerK: string;
  conductivityWmK: number;
  specificHeatJKgK: number;
  diffusivityMm2s: number;
  emissivity: number;
  jmakK0: string;
  avramiN: number;
  activationEnergyKjMol: number;
  htcCoeffWm2K: number;
  wettedAreaMm2: number;
  quadFaces: number;
  constrainedNodes: number;
}

export const MODEL_MATERIAL_PROPS: Record<ModelId, AlloyProperties> = {
  billet: {
    alloy: 'Inconel 718',
    densityKgM3: 8190,
    solvusTempC: 594.0,
    modulusGpa: 205.0,
    poisson: 0.295,
    yieldMpa: 1035,
    expansionPerK: '13.0E-06',
    conductivityWmK: 14.8,
    specificHeatJKgK: 435,
    diffusivityMm2s: 4.15,
    emissivity: 0.68,
    jmakK0: '2.18E+05 s-1',
    avramiN: 1.42,
    activationEnergyKjMol: 298,
    htcCoeffWm2K: 12500,
    wettedAreaMm2: 54280,
    quadFaces: 18420,
    constrainedNodes: 2840,
  },
  flange: {
    alloy: 'AISI 4340',
    densityKgM3: 7850,
    solvusTempC: 540.0,
    modulusGpa: 207.0,
    poisson: 0.29,
    yieldMpa: 860,
    expansionPerK: '12.3E-06',
    conductivityWmK: 44.5,
    specificHeatJKgK: 475,
    diffusivityMm2s: 11.93,
    emissivity: 0.72,
    jmakK0: '1.64E+05 s-1',
    avramiN: 1.28,
    activationEnergyKjMol: 264,
    htcCoeffWm2K: 9800,
    wettedAreaMm2: 61450,
    quadFaces: 15210,
    constrainedNodes: 3120,
  },
  nozzle: {
    alloy: 'Ti-6Al-4V',
    densityKgM3: 4430,
    solvusTempC: 594.0,
    modulusGpa: 113.8,
    poisson: 0.342,
    yieldMpa: 880,
    expansionPerK: '8.6E-06',
    conductivityWmK: 6.7,
    specificHeatJKgK: 526,
    diffusivityMm2s: 2.88,
    emissivity: 0.61,
    jmakK0: '3.05E+05 s-1',
    avramiN: 1.56,
    activationEnergyKjMol: 312,
    htcCoeffWm2K: 14200,
    wettedAreaMm2: 58910,
    quadFaces: 21640,
    constrainedNodes: 2610,
  },
};

export interface BlueprintMaterialPreset {
  id: 'AA6082' | 'AA6061' | 'AA6063';
  summary: string;
  alpha: number;
  beta: number;
  E: number;
  poisson: number;
  density: number;
  yieldStress: number;
  cond: number;
  specHeat: number;
}

export const BLUEPRINT_MATERIAL_PRESETS: Record<
  'AA6082' | 'AA6061' | 'AA6063',
  BlueprintMaterialPreset
> = {
  AA6082: {
    id: 'AA6082',
    summary: 'Al-Mg-Si structural alloy (solutionized 525 degC, T6 quenchable)',
    alpha: 23.0e-6,
    beta: 0.0023,
    E: 70000.0,
    poisson: 0.33,
    density: 2.7e-9,
    yieldStress: 260.0,
    cond: 180.0,
    specHeat: 9.0e8,
  },
  AA6061: {
    id: 'AA6061',
    summary: 'Al-Mg-Si-Cu precipitation-hardened aerospace/tooling alloy',
    alpha: 23.6e-6,
    beta: 0.0021,
    E: 68900.0,
    poisson: 0.33,
    density: 2.7e-9,
    yieldStress: 276.0,
    cond: 167.0,
    specHeat: 8.96e8,
  },
  AA6063: {
    id: 'AA6063',
    summary: 'Al-Mg-Si high-conductivity extrusion alloy',
    alpha: 23.4e-6,
    beta: 0.0019,
    E: 68900.0,
    poisson: 0.33,
    density: 2.7e-9,
    yieldStress: 214.0,
    cond: 200.0,
    specHeat: 9.0e8,
  },
};

export const DEFAULT_BILINEAR_ROWS = [
  { tempC: 50, E: 70000.0, poisson: 0.33, cte: 2.34e-5, yieldStress: 260.0, tangentMod: 700.0 },
  { tempC: 150, E: 66000.0, poisson: 0.33, cte: 2.45e-5, yieldStress: 210.0, tangentMod: 600.0 },
  { tempC: 250, E: 58000.0, poisson: 0.34, cte: 2.56e-5, yieldStress: 110.0, tangentMod: 400.0 },
  { tempC: 350, E: 46000.0, poisson: 0.35, cte: 2.67e-5, yieldStress: 45.0, tangentMod: 200.0 },
  { tempC: 450, E: 31000.0, poisson: 0.36, cte: 2.78e-5, yieldStress: 18.0, tangentMod: 80.0 },
  { tempC: 525, E: 20000.0, poisson: 0.37, cte: 2.86e-5, yieldStress: 8.0, tangentMod: 40.0 },
  { tempC: 595, E: 10000.0, poisson: 0.38, cte: 2.94e-5, yieldStress: 5.0, tangentMod: 25.0 },
];

export const DEFAULT_MULTILINEAR_ROWS = [
  { tempC: 20, E: 70500, poisson: 0.33, cte: 2.30e-5, yield0: 268.0, stress02: 282.0, stress05: 298.0, stress10: 312.0 },
  { tempC: 50, E: 70000, poisson: 0.33, cte: 2.34e-5, yield0: 260.0, stress02: 274.0, stress05: 289.0, stress10: 302.0 },
  { tempC: 100, E: 68200, poisson: 0.33, cte: 2.39e-5, yield0: 238.0, stress02: 251.0, stress05: 264.0, stress10: 275.0 },
  { tempC: 150, E: 66000, poisson: 0.33, cte: 2.45e-5, yield0: 210.0, stress02: 222.0, stress05: 233.0, stress10: 242.0 },
  { tempC: 200, E: 62400, poisson: 0.34, cte: 2.50e-5, yield0: 162.0, stress02: 171.0, stress05: 179.0, stress10: 186.0 },
  { tempC: 250, E: 58000, poisson: 0.34, cte: 2.56e-5, yield0: 110.0, stress02: 118.0, stress05: 124.0, stress10: 129.0 },
  { tempC: 300, E: 52500, poisson: 0.35, cte: 2.61e-5, yield0: 72.0, stress02: 78.0, stress05: 82.0, stress10: 85.0 },
  { tempC: 350, E: 46000, poisson: 0.35, cte: 2.67e-5, yield0: 45.0, stress02: 49.0, stress05: 52.0, stress10: 54.0 },
  { tempC: 400, E: 38800, poisson: 0.36, cte: 2.72e-5, yield0: 28.0, stress02: 30.5, stress05: 32.5, stress10: 34.0 },
  { tempC: 450, E: 31000, poisson: 0.36, cte: 2.78e-5, yield0: 18.0, stress02: 19.6, stress05: 21.0, stress10: 22.0 },
  { tempC: 480, E: 26400, poisson: 0.37, cte: 2.81e-5, yield0: 13.0, stress02: 14.2, stress05: 15.2, stress10: 16.0 },
  { tempC: 525, E: 20000, poisson: 0.37, cte: 2.86e-5, yield0: 8.0, stress02: 8.8, stress05: 9.5, stress10: 10.0 },
  { tempC: 550, E: 15800, poisson: 0.38, cte: 2.90e-5, yield0: 6.2, stress02: 6.8, stress05: 7.3, stress10: 7.7 },
];

export const TREF_QUICK_PRESETS = [
  { tempC: 20, label: '20 C' },
  { tempC: 175, label: '175 C' },
  { tempC: 480, label: '480 C' },
  { tempC: 525, label: '525 C Solutionizing' },
];

export function computePlasticSlopeH(E: number, tangentMod: number): number {
  if (E <= tangentMod || tangentMod <= 0) return 0;
  return (E * tangentMod) / (E - tangentMod);
}

export const GRAVITY_VECTOR_MAP: Record<string, string> = {
  '-Z': '-Z [0, 0, -1]',
  '+Z': '+Z [0, 0, 1]',
  '-Y': '-Y [0, -1, 0]',
  '+Y': '+Y [0, 1, 0]',
  '-X': '-X [-1, 0, 0]',
  '+X': '+X [1, 0, 0]',
};

const GRAVITY_VECTOR_COORDS: Record<string, string> = {
  '-Z': '0.0, 0.0, -1.0',
  '+Z': '0.0, 0.0, 1.0',
  '-Y': '0.0, -1.0, 0.0',
  '+Y': '0.0, 1.0, 0.0',
  '-X': '-1.0, 0.0, 0.0',
  '+X': '1.0, 0.0, 0.0',
};

export function generateCalculixInpText(params: {
  presetName: string;
  constitutiveMode: 'linear' | 'bilinear' | 'multilinear';
  hardeningLaw: 'ISOTROPIC' | 'KINEMATIC';
  scalar: {
    alpha: number;
    beta: number;
    tref: number;
    E: number;
    poisson: number;
    density: number;
    plasticEnabled: boolean;
    yieldStress: number;
    cond: number;
    specHeat: number;
  };
  bilinearRows: typeof DEFAULT_BILINEAR_ROWS;
  multilinearRows: typeof DEFAULT_MULTILINEAR_ROWS;
  creep: {
    enabled: boolean;
    c1: number;
    c2: number;
    c3: number;
    c4: number;
    toffset: number;
    cetol: number;
  };
  analysis: {
    couplingMode: 'ONE_WAY' | 'TWO_WAY';
    jmakCoupling?: boolean;
    stepType: 'STATIC' | 'DYNAMIC' | 'VISCO';
    nlgeom: boolean;
    initialInc: number;
    totalTime: number;
    minInc: number;
    maxInc: number;
    neqit: number;
    lineSearch: boolean;
    outputS?: boolean;
    outputU?: boolean;
    outputRF?: boolean;
    outputPE?: boolean;
    outputNT?: boolean;
    matrixSolver?: string;
    threads?: number;
    pipelineEngine?: string;
  };
  bcState?: {
    thermalMeshLoaded: boolean;
    selectionMode: 'auto' | 'named-321';
    fixtureAxis: 'X' | 'Y' | 'Z';
    planeToleranceMm: number;
    prepomaxFile: string;
    baseNsetName: string;
    pinNsetName: string;
    rollerNsetName: string;
    customItems: {
      id: string;
      name: string;
      type: '*BOUNDARY' | '*CLOAD' | '*DSLOAD' | '*FILM';
      target: string;
      step: string;
      details: string;
    }[];
    gravityEnabled: boolean;
    gravityMagnitudeMmS2: number;
    gravityDirection: string;
    method3Enabled: boolean;
    method3Protocol: '2-step-springback' | '1-step-quench';
    solutionTempC: number;
    quenchMediaTempC: number;
  };
}): string {
  const {
    presetName,
    constitutiveMode,
    hardeningLaw,
    scalar,
    bilinearRows,
    multilinearRows,
    creep,
    analysis,
    bcState,
  } = params;

  const lines: string[] = [];

  if (bcState) {
    lines.push(`** ====================================================`);
    lines.push(`** CALCULIX BOUNDARY CONDITIONS & LOADS DECK PREVIEW`);
    lines.push(`** ====================================================`);
    if (bcState.selectionMode === 'auto') {
      lines.push(`** Mode: Auto (Geometric Bottom Face Discovery)`);
      lines.push(
        `** Fixture Axis: ${bcState.fixtureAxis}, Tolerance: ${bcState.planeToleranceMm.toFixed(4)} mm`
      );
    } else {
      lines.push(`** Mode: Named Node Sets - 3-2-1 Method (PrePoMax NSETS)`);
      lines.push(
        `** Fixture Axis: ${bcState.fixtureAxis} | Base: ${bcState.baseNsetName}, Pin: ${bcState.pinNsetName}, Roller: ${bcState.rollerNsetName}`
      );
      if (bcState.prepomaxFile) {
        lines.push(`** PrePoMax File: ${bcState.prepomaxFile}`);
      }
    }
    if (analysis.nlgeom) {
      lines.push(`** Global Option: NLGEOM Active (Nonlinear Geometry)`);
    }
    lines.push(`**`);
    lines.push(`** --- CUSTOM BOUNDARY CONDITIONS & LOADS ---`);
    if (bcState.customItems.length === 0) {
      lines.push(`** (No custom BC or Load items defined)`);
    } else {
      bcState.customItems.forEach((item) => {
        lines.push(`** [${item.name}] Step: ${item.step}`);
        lines.push(`${item.type}`);
        lines.push(` ${item.target}, ${item.details}`);
      });
    }
    if (bcState.method3Enabled) {
      lines.push(`**`);
      lines.push(
        `** --- METHOD 3: TEMP-DEPENDENT PLASTICITY QUENCH (${
          bcState.method3Protocol === '2-step-springback'
            ? '2-Step Quench & Springback'
            : '1-Step Direct Quench'
        }) ---`
      );
      lines.push(`*INITIAL CONDITIONS, TYPE=TEMPERATURE`);
      lines.push(` NALL, ${bcState.solutionTempC.toFixed(2)}`);
    }
    lines.push(``);
  }

  lines.push(`** Unit System: MM_TON_S_C (mm, tonne, s, degC, N, MPa)`);
  lines.push(`*MATERIAL, NAME=${presetName}_MAT`);
  lines.push(`*DENSITY`);
  lines.push(` ${scalar.density.toExponential(3)}`);

  if (constitutiveMode === 'linear') {
    lines.push(`*ELASTIC`);
    lines.push(` ${scalar.E.toFixed(1)}, ${scalar.poisson.toFixed(3)}`);
    lines.push(`*EXPANSION, ZERO=${scalar.tref.toFixed(1)}`);
    lines.push(` ${scalar.alpha.toExponential(3)}`);
    if (scalar.plasticEnabled || bcState?.method3Enabled) {
      lines.push(`*PLASTIC, HARDENING=${hardeningLaw}`);
      lines.push(` ${scalar.yieldStress.toFixed(1)}, 0.0`);
    }
  } else if (constitutiveMode === 'bilinear') {
    lines.push(`*ELASTIC`);
    bilinearRows.forEach((r) => {
      lines.push(` ${r.E.toFixed(1)}, ${r.poisson.toFixed(3)}, ${r.tempC.toFixed(1)}`);
    });
    lines.push(`*EXPANSION, ZERO=${scalar.tref.toFixed(1)}`);
    bilinearRows.forEach((r) => {
      lines.push(` ${r.cte.toExponential(3)}, ${r.tempC.toFixed(1)}`);
    });
    lines.push(`*PLASTIC, HARDENING=${hardeningLaw}`);
    bilinearRows.forEach((r) => {
      const H = computePlasticSlopeH(r.E, r.tangentMod);
      const stressAt01 = r.yieldStress + H * 0.01;
      lines.push(` ${r.yieldStress.toFixed(2)}, 0.0, ${r.tempC.toFixed(1)}`);
      lines.push(` ${stressAt01.toFixed(2)}, 0.01, ${r.tempC.toFixed(1)}`);
    });
  } else {
    lines.push(`*ELASTIC`);
    multilinearRows.forEach((r) => {
      lines.push(` ${r.E.toFixed(1)}, ${r.poisson.toFixed(3)}, ${r.tempC.toFixed(1)}`);
    });
    lines.push(`*EXPANSION, ZERO=${scalar.tref.toFixed(1)}`);
    multilinearRows.forEach((r) => {
      lines.push(` ${r.cte.toExponential(3)}, ${r.tempC.toFixed(1)}`);
    });
    lines.push(`*PLASTIC, HARDENING=${hardeningLaw}`);
    multilinearRows.forEach((r) => {
      lines.push(` ${r.yield0.toFixed(1)}, 0.000, ${r.tempC.toFixed(1)}`);
      lines.push(` ${r.stress02.toFixed(1)}, 0.002, ${r.tempC.toFixed(1)}`);
      lines.push(` ${r.stress05.toFixed(1)}, 0.005, ${r.tempC.toFixed(1)}`);
      lines.push(` ${r.stress10.toFixed(1)}, 0.010, ${r.tempC.toFixed(1)}`);
    });
  }

  if (constitutiveMode !== 'linear' && creep.enabled) {
    lines.push(`** Garofalo Implicit Creep (TOFFSET=${creep.toffset.toFixed(1)} K)`);
    lines.push(`*CREEP, LAW=HYPERBOLIC`);
    lines.push(
      ` ${creep.c1.toExponential(3)}, ${creep.c2}, ${creep.c3}, ${creep.c4.toFixed(1)}`
    );
  }

  if (analysis.couplingMode === 'TWO_WAY') {
    lines.push(`*CONDUCTIVITY`);
    lines.push(` ${scalar.cond.toFixed(1)}`);
    lines.push(`*SPECIFIC HEAT`);
    lines.push(` ${scalar.specHeat.toExponential(3)}`);
  }

  lines.push(`** Phase Transformation Strain Beta = ${scalar.beta.toFixed(4)} (1/X)`);
  if (analysis.matrixSolver) {
    lines.push(
      `** Execution: Solver=${analysis.matrixSolver}, OMP_NUM_THREADS=${analysis.threads ?? 8}, Engine=${
        analysis.pipelineEngine === 'mode-b-salty' ? 'SaltyKernel' : 'StockCCX'
      }`
    );
  }
  lines.push(
    `*STEP, NLGEOM=${analysis.nlgeom || bcState?.method3Enabled ? 'YES' : 'NO'}, INC=${analysis.neqit}`
  );
  const solverTag =
    analysis.matrixSolver === 'PARDISO'
      ? ', SOLVER=PARDISO'
      : analysis.matrixSolver === 'SPOOLES'
      ? ', SOLVER=SPOOLES'
      : analysis.matrixSolver === 'PaStiX'
      ? ', SOLVER=PASTIX'
      : '';
  if (constitutiveMode !== 'linear' && creep.enabled) {
    lines.push(`*VISCO, CETOL=${creep.cetol.toExponential(2)}${solverTag}`);
  } else {
    lines.push(`*${analysis.stepType}${solverTag}`);
  }
  lines.push(
    ` ${analysis.initialInc}, ${analysis.totalTime}, ${analysis.minInc.toExponential(
      1
    )}, ${analysis.maxInc}`
  );
  if (analysis.lineSearch) {
    lines.push(`*CONTROLS, PARAMETERS=LINE SEARCH`);
  }
  if (bcState) {
    if (bcState.selectionMode === 'auto') {
      lines.push(`*BOUNDARY`);
      lines.push(` NSET_AUTO_FIX_${bcState.fixtureAxis}, 1, 3, 0.0`);
    } else {
      lines.push(`*BOUNDARY`);
      lines.push(` ${bcState.baseNsetName}, 3, 3, 0.0`);
      lines.push(` ${bcState.pinNsetName}, 1, 2, 0.0`);
      lines.push(` ${bcState.rollerNsetName}, 2, 2, 0.0`);
    }
    if (bcState.gravityEnabled) {
      const vec = GRAVITY_VECTOR_COORDS[bcState.gravityDirection] || '0.0, 0.0, -1.0';
      lines.push(`*DLOAD`);
      lines.push(` EALL, GRAV, ${bcState.gravityMagnitudeMmS2.toFixed(2)}, ${vec}`);
    }
    if (bcState.method3Enabled) {
      lines.push(`*TEMPERATURE`);
      lines.push(` NALL, ${bcState.quenchMediaTempC.toFixed(2)}`);
    }
  }

  const nodeVars: string[] = [];
  if (analysis.outputU ?? true) nodeVars.push('U');
  if (analysis.outputRF ?? true) nodeVars.push('RF');
  if (analysis.outputNT) nodeVars.push('NT');
  if (nodeVars.length > 0) {
    lines.push(`*NODE FILE`);
    lines.push(` ${nodeVars.join(', ')}`);
  }

  const elVars: string[] = [];
  if (analysis.outputS ?? true) elVars.push('S');
  if ((analysis.outputPE ?? true) || bcState?.method3Enabled) elVars.push('PEEQ');
  if (elVars.length > 0) {
    lines.push(`*EL FILE`);
    lines.push(` ${elVars.join(', ')}`);
  }

  lines.push(`*END STEP`);

  return lines.join('\n');
}

export function verifyInpAgainstSettings(params: {
  inpText: string;
  constitutiveMode: 'linear' | 'bilinear' | 'multilinear';
  tref: number;
  creepEnabled: boolean;
  analysis: AnalysisSettingsState;
  gravityEnabled: boolean;
}): VerifySettingRow[] {
  const { inpText, constitutiveMode, tref, creepEnabled, analysis, gravityEnabled } = params;
  const lines = inpText.split('\n');

  const findNextLineAfter = (prefix: string): string | null => {
    const idx = lines.findIndex((l) => l.trim().toUpperCase().startsWith(prefix.toUpperCase()));
    if (idx === -1 || idx + 1 >= lines.length) return null;
    return lines[idx + 1].trim();
  };

  const stepLine = lines.find((l) => l.trim().toUpperCase().startsWith('*STEP')) ?? '';
  const nlgeomMatch = stepLine.match(/NLGEOM=(YES|NO)/i);
  const incMatch = stepLine.match(/INC=(\d+)/i);
  const expectedStep =
    constitutiveMode !== 'linear' && creepEnabled ? '*VISCO' : `*${analysis.stepType}`;
  const stepCardLine =
    lines.find((l) =>
      l.trim().toUpperCase().startsWith(expectedStep)
    ) ?? '';
  const stepTimingLine = stepCardLine
    ? findNextLineAfter(stepCardLine.split(',')[0].trim())
    : null;
  const timingParts = stepTimingLine ? stepTimingLine.split(',').map((s) => s.trim()) : [];

  const expLine = lines.find((l) => l.trim().toUpperCase().startsWith('*EXPANSION')) ?? '';
  const zeroMatch = expLine.match(/ZERO=([0-9.+-eE]+)/i);

  const hasLineSearch = lines.some((l) =>
    l.trim().toUpperCase().includes('PARAMETERS=LINE SEARCH')
  );
  const hasCreep = lines.some((l) => l.trim().toUpperCase().startsWith('*CREEP'));
  const hasDload = lines.some((l) => l.trim().toUpperCase().startsWith('*DLOAD'));
  const hasNodeFile = findNextLineAfter('*NODE FILE');
  const hasElFile = findNextLineAfter('*EL FILE');

  const expectedNodeVars = [
    analysis.outputU ? 'U' : null,
    analysis.outputRF ? 'RF' : null,
    analysis.outputNT ? 'NT' : null,
  ]
    .filter(Boolean)
    .join(', ');
  const expectedElVars = [analysis.outputS ? 'S' : null, analysis.outputPE ? 'PEEQ' : null]
    .filter(Boolean)
    .join(', ');
  const expectedOutputs = [expectedNodeVars, expectedElVars].filter(Boolean).join(' | ') || 'None';
  const actualOutputs = [hasNodeFile, hasElFile].filter(Boolean).join(' | ') || 'Missing';

  const rows: VerifySettingRow[] = [
    {
      setting: 'Step Procedure',
      uiValue: expectedStep,
      inpValue: stepCardLine ? stepCardLine.split(',')[0].trim() : 'Not Found',
      status: stepCardLine ? 'MATCH' : 'MISSING',
    },
    {
      setting: 'NLGEOM (Large Strain)',
      uiValue: analysis.nlgeom ? 'YES' : 'NO',
      inpValue: nlgeomMatch ? nlgeomMatch[1].toUpperCase() : 'Not Found',
      status: !nlgeomMatch
        ? 'MISSING'
        : nlgeomMatch[1].toUpperCase() === (analysis.nlgeom ? 'YES' : 'NO')
        ? 'MATCH'
        : 'MISMATCH',
    },
    {
      setting: 'Initial Time Increment (s)',
      uiValue: String(analysis.initialInc),
      inpValue: timingParts[0] ?? 'Not Found',
      status: !timingParts[0]
        ? 'MISSING'
        : Math.abs(parseFloat(timingParts[0]) - analysis.initialInc) < 1e-9
        ? 'MATCH'
        : 'MISMATCH',
    },
    {
      setting: 'Total Step Time (s)',
      uiValue: String(analysis.totalTime),
      inpValue: timingParts[1] ?? 'Not Found',
      status: !timingParts[1]
        ? 'MISSING'
        : Math.abs(parseFloat(timingParts[1]) - analysis.totalTime) < 1e-9
        ? 'MATCH'
        : 'MISMATCH',
    },
    {
      setting: 'Minimum Increment (s)',
      uiValue: analysis.minInc.toExponential(1),
      inpValue: timingParts[2] ?? 'Not Found',
      status: !timingParts[2]
        ? 'MISSING'
        : Math.abs(parseFloat(timingParts[2]) - analysis.minInc) /
            Math.max(1e-12, analysis.minInc) <
          0.02
        ? 'MATCH'
        : 'MISMATCH',
    },
    {
      setting: 'Maximum Increment (s)',
      uiValue: String(analysis.maxInc),
      inpValue: timingParts[3] ?? 'Not Found',
      status: !timingParts[3]
        ? 'MISSING'
        : Math.abs(parseFloat(timingParts[3]) - analysis.maxInc) < 1e-9
        ? 'MATCH'
        : 'MISMATCH',
    },
    {
      setting: 'Max Iterations (*STEP INC)',
      uiValue: String(analysis.neqit),
      inpValue: incMatch ? incMatch[1] : 'Not Found',
      status: !incMatch
        ? 'MISSING'
        : parseInt(incMatch[1], 10) === analysis.neqit
        ? 'MATCH'
        : 'MISMATCH',
    },
    {
      setting: 'Stress-Free T_ref (ZERO)',
      uiValue: tref.toFixed(1),
      inpValue: zeroMatch ? zeroMatch[1] : 'Not Found',
      status: !zeroMatch
        ? 'MISSING'
        : Math.abs(parseFloat(zeroMatch[1]) - tref) < 0.05
        ? 'MATCH'
        : 'MISMATCH',
    },
    {
      setting: 'Garofalo *CREEP Card',
      uiValue: constitutiveMode !== 'linear' && creepEnabled ? 'ENABLED' : 'OFF',
      inpValue: hasCreep ? 'ENABLED' : 'OFF',
      status:
        (constitutiveMode !== 'linear' && creepEnabled) === hasCreep
          ? 'MATCH'
          : 'MISMATCH',
    },
    {
      setting: 'Line Search (*CONTROLS)',
      uiValue: analysis.lineSearch ? 'ON' : 'OFF',
      inpValue: hasLineSearch ? 'ON' : 'OFF',
      status: analysis.lineSearch === hasLineSearch ? 'MATCH' : 'MISMATCH',
    },
    {
      setting: 'Gravity Load (*DLOAD)',
      uiValue: gravityEnabled ? 'ENABLED' : 'OFF',
      inpValue: hasDload ? 'ENABLED' : 'OFF',
      status: gravityEnabled === hasDload ? 'MATCH' : 'MISMATCH',
    },
    {
      setting: 'FRD Output Requests',
      uiValue: expectedOutputs,
      inpValue: actualOutputs,
      status: actualOutputs === expectedOutputs ? 'MATCH' : 'MISMATCH',
    },
  ];

  return rows;
}

export function buildCalculixRunSchedule(params: {
  totalTime: number;
  initialInc: number;
  solutionTempC: number;
  quenchTempC: number;
}): {
  staSamples: RunMonitorSample[];
  outSamples: OutputRequestSample[];
} {
  const { totalTime, solutionTempC, quenchTempC } = params;
  const tMax = Math.max(0.5, totalTime || 1.0);
  const totalIters = 32;
  const staSamples: RunMonitorSample[] = [];
  const outSamples: OutputRequestSample[] = [];

  for (let i = 1; i <= totalIters; i++) {
    const frac = i / totalIters;
    const inc = Math.min(12, Math.floor((i - 1) / 3) + 1);
    const localIter = ((i - 1) % 3) + 1;
    const dt =
      frac < 0.25
        ? tMax * 0.015
        : frac < 0.65
        ? tMax * 0.032
        : tMax * 0.048;

    // Realistic Newton-Raphson residual convergence per increment
    const forceResidual =
      localIter === 1
        ? 4.2e-1 * Math.pow(0.88, inc)
        : localIter === 2
        ? 1.8e-3 * Math.pow(0.91, inc)
        : 3.1e-6 * Math.pow(0.89, inc);
    const dispResidual =
      localIter === 1
        ? 8.5e-2 * Math.pow(0.9, inc)
        : localIter === 2
        ? 6.4e-4 * Math.pow(0.9, inc)
        : 9.2e-7 * Math.pow(0.87, inc);

    const stepTime = Number((frac * tMax).toFixed(4));
    staSamples.push({
      iteration: i,
      inc,
      dt: Number(dt.toExponential(3)),
      forceResidual,
      dispResidual,
      contactElems: inc >= 4 && inc <= 9 ? 2 : 0,
      stepTime,
    });

    if (localIter === 3 || i === totalIters) {
      const cool = Math.pow(frac, 0.72);
      const ntMax = Number((solutionTempC - (solutionTempC - quenchTempC) * (0.42 * cool)).toFixed(1));
      const ntMin = Number((solutionTempC - (solutionTempC - quenchTempC) * (0.94 * Math.pow(frac, 0.52))).toFixed(1));
      const ntAvg = Number(((ntMax + ntMin) * 0.5).toFixed(1));
      const misesMax = Number((348.5 * Math.sin(Math.min(1, frac * 1.15 + 0.15) * Math.PI * 0.65)).toFixed(1));
      const misesAvg = Number((misesMax * 0.44).toFixed(1));
      const uMax = Number((1.42 * Math.pow(frac, 0.7)).toFixed(3));
      const peMax = Number((0.0184 * Math.pow(frac, 0.85)).toFixed(5));
      outSamples.push({
        stepTime,
        ntMax,
        ntMin,
        ntAvg,
        misesMax,
        misesAvg,
        uMax,
        peMax,
      });
    }
  }

  return { staSamples, outSamples };
}



