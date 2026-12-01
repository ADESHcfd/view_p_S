import {
  ColorMapId,
  FieldId,
  FieldMetadata,
  ModelId,
  ModelSpec,
  ProbeCallout,
  SimulationFrame,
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

