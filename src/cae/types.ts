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

export type ViewportBgMode =
  | 'gradient-steel'
  | 'gradient-graphite'
  | 'solid-dark'
  | 'solid-slate'
  | 'solid-light';

export type ModelId = 'billet' | 'flange' | 'nozzle';

export type ModuleMode =
  | 'Visualization / Post-Processing'
  | 'Mesh & Boundary Conditions'
  | 'Step Definition'
  | 'Material Calibration (JMAK)';

export type TreeSelectionId =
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
