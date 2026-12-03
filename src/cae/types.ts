export type FieldId = 'NT11' | 'MISES' | 'UMAG' | 'SDV1';

export type RenderMode =
  | 'wireframe'
  | 'hidden'
  | 'shaded-edges'
  | 'shaded-smooth';

export type CameraPreset = 'ISO' | 'FRONT' | 'RIGHT' | 'TOP' | 'BOTTOM';

export type NavTool = 'orbit' | 'pan' | 'zoom-window' | 'pivot';

export type ProbeMode = 'nodes' | 'elements' | 'path';

export type ColorMapId = 'rainbow' | 'viridis' | 'inferno';

export type ThemeMode = 'dark' | 'light';

export type ViewportBgMode =
  | 'gradient-steel'
  | 'gradient-graphite'
  | 'gradient-light'
  | 'solid-dark'
  | 'solid-slate'
  | 'solid-light';

export type ModelId = 'billet' | 'flange' | 'nozzle';

export type TopModuleTabId =
  | 'htc'
  | 'prepomax'
  | 'jmak'
  | 'structural'
  | 'post'
  | 'addons';

export type ModuleMode =
  | 'Inputs & Materials'
  | 'Boundary Conditions & Mesh'
  | 'Analysis Settings'
  | 'Visualization / Post-Processing';

export type TreeSelectionId =
  | 'inputs-root'
  | 'inputs-files'
  | 'inputs-jmak'
  | 'inputs-alloy'
  | 'inputs-tref'
  | 'inputs-elastic'
  | 'inputs-plastic'
  | 'inputs-creep'
  | 'inputs-thermal'
  | 'model'
  | 'parts'
  | 'materials'
  | 'step'
  | 'field-NT11'
  | 'field-MISES'
  | 'field-UMAG'
  | 'field-SDV1'
  | 'set-core'
  | 'surf-quench'
  | 'bc-fixity';

export type ConstitutiveMode = 'linear' | 'bilinear' | 'multilinear';
export type HardeningLaw = 'ISOTROPIC' | 'KINEMATIC';
export type MaterialPresetId = 'AA6082' | 'AA6061' | 'AA6063' | 'Custom';
export type CouplingMode = 'ONE_WAY' | 'TWO_WAY';
export type StepTypeId = 'STATIC' | 'DYNAMIC' | 'VISCO';

export interface PipelinePathsState {
  tfrd: string;
  ccx: string;
  inpDeck: string;
  outDir: string;
}

export interface JmakParamsState {
  useTtt: boolean;
  k0: number;
  Q: number;
  n: number;
  dt: number;
  tHigh: number;
  tLow: number;
}

export interface BilinearTempRow {
  tempC: number;
  E: number;
  poisson: number;
  cte: number;
  yieldStress: number;
  tangentMod: number;
}

export interface MultilinearTempRow {
  tempC: number;
  E: number;
  poisson: number;
  cte: number;
  yield0: number;
  stress02: number;
  stress05: number;
  stress10: number;
}

export interface GarofaloCreepState {
  enabled: boolean;
  c1: number;
  c2: number;
  c3: number;
  c4: number;
  toffset: number;
  cetol: number;
}

export interface ScalarMaterialState {
  preset: MaterialPresetId;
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
}

export interface AnalysisSettingsState {
  couplingMode: CouplingMode;
  jmakCoupling: boolean;
  stepType: StepTypeId;
  nlgeom: boolean;
  initialInc: number;
  totalTime: number;
  minInc: number;
  maxInc: number;
  nsubstInit: number;
  nsubstMax: number;
  nsubstMin: number;
  neqit: number;
  lineSearch: boolean;
  dampingAlpha: number;
  dampingBeta: number;
  matrixSolver: 'PARDISO' | 'SPOOLES' | 'PaStiX' | 'Iterative Scaling' | 'Iterative Cholesky';
  threads: number;
}

export interface FieldMetadata {
  id: FieldId;
  shortName: string;
  label: string;
  unit: string;
  unitLabel: string;
  min: number;
  max: number;
  minLabel: string;
  maxLabel: string;
  interpolation: string;
  integration: string;
}

export interface ModelSpec {
  id: ModelId;
  fileName: string;
  jobName: string;
  partName: string;
  materialName: string;
  elementsCount: number;
  nodesCount: number;
  minJacobian: number;
  heightMm: number;
  outerRadiusMm: number;
  innerRadiusMm: number;
}

export interface SimulationFrame {
  index: number;
  time: number;
  label: string;
}

export interface ProbeCallout {
  id: string;
  kind: 'node' | 'element' | 'surface' | 'bc';
  label: string;
  sublabel: string;
  detail?: string;
  worldPos: [number, number, number];
  engPos: [number, number, number];
  nodeId: number;
  elemId: number;
  color: string;
  scalarNorm: number;
  lockedDefault?: boolean;
  offsetX?: number;
  offsetY?: number;
}

export interface CursorReadout {
  active: boolean;
  xMm: number;
  yMm: number;
  zMm: number;
  nodeId: number;
  elemId: number;
  scalarValue: number;
  zoneName: string;
}

export interface LogEntry {
  id: string;
  text: string;
  tone: 'info' | 'accent' | 'success' | 'warn';
}
