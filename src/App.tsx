import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BLUEPRINT_MATERIAL_PRESETS,
  buildCalculixRunSchedule,
  DEFAULT_BILINEAR_ROWS,
  DEFAULT_MULTILINEAR_ROWS,
  FIELD_METADATA,
  generateCalculixInpText,
  getDefaultProbes,
  MODEL_MATERIAL_PROPS,
  MODEL_SPECS,
  SIMULATION_FRAMES,
  verifyInpAgainstSettings,
} from './cae/physicsData';
import {
  AnalysisSettingsState,
  BilinearTempRow,
  BoundaryConditionState,
  CameraPreset,
  ColorMapId,
  ConstitutiveMode,
  CursorReadout,
  FieldId,
  GarofaloCreepState,
  HardeningLaw,
  JmakParamsState,
  LogEntry,
  MaterialPresetId,
  ModelId,
  MultilinearTempRow,
  NavTool,
  PipelinePathsState,
  ProbeCallout,
  ProbeMode,
  RenderMode,
  RunMonitorState,
  ScalarMaterialState,
  ThemeMode,
  TopModuleTabId,
  TreeSelectionId,
  VerifySettingRow,
  ViewportBgMode,
} from './cae/types';
import {
  CaeViewport3D,
  CaeViewportHandle,
  OverlayProjectionRefs,
} from './components/CaeViewport3D';
import { MessageLogPane } from './components/MessageLogPane';
import {
  InspectorTabId,
  ModuleCardsDock,
} from './components/ModuleCardsDock';
import { PipelineIconDock } from './components/PipelineIconDock';
import { RightInspectorDrawer } from './components/RightInspectorDrawer';
import { TopMenuAndToolbar } from './components/TopMenuAndToolbar';
import { ViewportHudOverlays } from './components/ViewportHudOverlays';

function buildInitialLogs(modelId: ModelId): LogEntry[] {
  const spec = MODEL_SPECS[modelId];
  return [
    {
      id: 'init-1',
      text: `[ODB] Opened database: /var/cad/simulations/billet/${spec.fileName} (read-only)`,
      tone: 'info',
    },
    {
      id: 'init-2',
      text: `[MESH] NALL: ${spec.nodesCount.toLocaleString()} nodes, EALL: ${spec.elementsCount.toLocaleString()} Hex8 (C3D8R) elements.`,
      tone: 'info',
    },
    {
      id: 'init-3',
      text: '[PIPELINE] Active Tab 1: Inputs & Materials (MM_TON_S_C | AA6082 7-Pt Bilinear + Garofalo *VISCO).',
      tone: 'accent',
    },
    {
      id: 'init-4',
      text: `[CHECK] Jacobian check passed (${spec.elementsCount.toLocaleString()} cells, min = ${spec.minJacobian.toFixed(
        3
      )}, limit = 0.200).`,
      tone: 'success',
    },
  ];
}

const DEFAULT_PATHS: PipelinePathsState = {
  tfrd: 'C:/sim/billet/thermal_quench.frd',
  ccx: 'C:/calculix/ccx_dynamic.exe',
  inpDeck: 'struct.inp',
  outDir: './output',
};

const DEFAULT_JMAK: JmakParamsState = {
  useTtt: true,
  k0: 1e6,
  Q: 130000.0,
  n: 1.5,
  dt: 0.1,
  tHigh: 400.0,
  tLow: 20.0,
};

const DEFAULT_SCALAR_MATERIAL: ScalarMaterialState = {
  preset: 'AA6082',
  alpha: BLUEPRINT_MATERIAL_PRESETS.AA6082.alpha,
  beta: BLUEPRINT_MATERIAL_PRESETS.AA6082.beta,
  tref: 20.0,
  E: BLUEPRINT_MATERIAL_PRESETS.AA6082.E,
  poisson: BLUEPRINT_MATERIAL_PRESETS.AA6082.poisson,
  density: BLUEPRINT_MATERIAL_PRESETS.AA6082.density,
  plasticEnabled: true,
  yieldStress: BLUEPRINT_MATERIAL_PRESETS.AA6082.yieldStress,
  cond: BLUEPRINT_MATERIAL_PRESETS.AA6082.cond,
  specHeat: BLUEPRINT_MATERIAL_PRESETS.AA6082.specHeat,
};

const DEFAULT_CREEP: GarofaloCreepState = {
  enabled: true,
  c1: 3.6e15,
  c2: 0.025,
  c3: 5.5,
  c4: 32500.0,
  toffset: 273.0,
  cetol: 5.0e-4,
};

const DEFAULT_ANALYSIS: AnalysisSettingsState = {
  couplingMode: 'ONE_WAY',
  jmakCoupling: true,
  stepType: 'VISCO',
  nlgeom: true,
  initialInc: 0.005,
  totalTime: 1.0,
  minInc: 0.0005,
  maxInc: 0.01,
  nsubstInit: 200,
  nsubstMax: 2000,
  nsubstMin: 100,
  neqit: 50,
  lineSearch: true,
  dampingAlpha: 0.0,
  dampingBeta: 0.0,
  tempSource: 'From thermal FRD',
  tempValueC: 20.0,
  tempProfile: 'RAMPED',
  outputS: true,
  outputU: true,
  outputRF: true,
  outputPE: true,
  outputNT: false,
  pipelineEngine: 'mode-a-python',
  timeHistoryMode: 'every-inc',
  timeHistoryFreqN: 1,
  timeHistoryIntervalS: 1,
  matrixSolver: 'PARDISO',
  elementStorage: 'Default',
  matrixStorage: 'Symmetric',
  threads: 16,
};

const DEFAULT_RUN_MONITOR: RunMonitorState = {
  status: 'READY',
  progressPct: 0,
  currentIteration: null,
  forceResidual: null,
  convergenceTarget: 5.0e-3,
  staticEquilibrium: 'Not Checked',
  estimatedSolveTimeSec: null,
  jobName: 'SALTY_QUENCH_RUN',
  samples: [],
  outputSamples: [],
  consoleLines: [],
};

const DEFAULT_BC_STATE: BoundaryConditionState = {
  thermalMeshLoaded: false,
  selectionMode: 'auto',
  fixtureAxis: 'Z',
  planeToleranceMm: 0.01,
  prepomaxFile: '',
  baseNsetName: 'BC_BOTTOM',
  pinNsetName: 'BC_PIN',
  rollerNsetName: 'BC_ROLLER',
  customItems: [],
  gravityEnabled: false,
  gravityMagnitudeMmS2: 9810.0,
  gravityDirection: '-Z',
  method3Enabled: false,
  method3Protocol: '2-step-springback',
  solutionTempC: 535.0,
  quenchMediaTempC: 20.0,
};

export default function App() {
  const viewportRef = useRef<CaeViewportHandle | null>(null);
  const overlayRefs = useRef<OverlayProjectionRefs>({
    probeContainer: null,
    csysSvg: null,
  });

  // Core CAE Workbench State (Default top tab = Structural FEA Pipeline)
  const [activeTopTab, setActiveTopTab] = useState<TopModuleTabId>('structural');
  const [modelId, setModelId] = useState<ModelId>('billet');
  const [activeField, setActiveField] = useState<FieldId>('NT11');
  const [timeNorm, setTimeNorm] = useState<number>(0);
  const [activeFrameIndex, setActiveFrameIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Structural FEA Pipeline Inputs & Materials + Analysis State (MM_TON_S_C)
  const [paths, setPaths] = useState<PipelinePathsState>(DEFAULT_PATHS);
  const [jmak, setJmak] = useState<JmakParamsState>(DEFAULT_JMAK);
  const [constitutiveMode, setConstitutiveMode] =
    useState<ConstitutiveMode>('bilinear');
  const [hardeningLaw, setHardeningLaw] = useState<HardeningLaw>('ISOTROPIC');
  const [scalarMaterial, setScalarMaterial] = useState<ScalarMaterialState>(
    DEFAULT_SCALAR_MATERIAL
  );
  const [bilinearRows, setBilinearRows] = useState<BilinearTempRow[]>(
    () => DEFAULT_BILINEAR_ROWS.map((r) => ({ ...r }))
  );
  const [multilinearRows, setMultilinearRows] = useState<MultilinearTempRow[]>(
    () => DEFAULT_MULTILINEAR_ROWS.map((r) => ({ ...r }))
  );
  const [creepState, setCreepState] =
    useState<GarofaloCreepState>(DEFAULT_CREEP);
  const [analysisState, setAnalysisState] =
    useState<AnalysisSettingsState>(DEFAULT_ANALYSIS);
  const [bcState, setBcState] =
    useState<BoundaryConditionState>(DEFAULT_BC_STATE);
  const [verifyRows, setVerifyRows] = useState<VerifySettingRow[] | null>(null);
  const [runState, setRunState] = useState<RunMonitorState>(DEFAULT_RUN_MONITOR);
  const runTimerRef = useRef<number | null>(null);

  // Theme & Viewport Display State
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem('salty-theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [renderMode, setRenderMode] = useState<RenderMode>('shaded-edges');
  const [colorMap, setColorMap] = useState<ColorMapId>('rainbow');
  const [viewportBg, setViewportBg] = useState<ViewportBgMode>(() => {
    try {
      return localStorage.getItem('salty-theme') === 'light'
        ? 'gradient-light'
        : 'gradient-steel';
    } catch {
      return 'gradient-steel';
    }
  });
  const [discreteBands, setDiscreteBands] = useState<boolean>(true);
  const [isPerspective, setIsPerspective] = useState<boolean>(true);
  const [deformScale, setDeformScale] = useState<number>(1.0);
  const [cutaway, setCutaway] = useState<boolean>(false);

  // Layer Toggles (Pre-processor: solid machined steel + mesh edges, no post-processing contour map)
  const [showBcs, setShowBcs] = useState<boolean>(true);
  const [showCsys, setShowCsys] = useState<boolean>(true);
  const [showContour, setShowContour] = useState<boolean>(false);
  const [showNodeIds, setShowNodeIds] = useState<boolean>(true);

  // Navigation & Probing
  const [navTool, setNavTool] = useState<NavTool>('orbit');
  const [probeMode, setProbeMode] = useState<ProbeMode>('nodes');
  const [probeArmed, setProbeArmed] = useState<boolean>(false);
  const [probes, setProbes] = useState<ProbeCallout[]>(() =>
    getDefaultProbes('billet')
  );

  // UI Dock State & Telemetry (Swiss CAD Studio: compact dock + slide-over setup + collapsible right/bottom drawers)
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(true);
  const [drawerPinned, setDrawerPinned] = useState<boolean>(false);
  const [rightDrawerOpen, setRightDrawerOpen] = useState<boolean>(true);
  const [rightDrawerWide, setRightDrawerWide] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<InspectorTabId>('inputs');
  const [logOpen, setLogOpen] = useState<boolean>(true);
  const [selectedTreeItem, setSelectedTreeItem] =
    useState<TreeSelectionId>('inputs-root');
  const [cursor, setCursor] = useState<CursorReadout>({
    active: false,
    xMm: 0,
    yMm: 0,
    zMm: 120,
    nodeId: 0,
    elemId: 0,
    scalarValue: 0,
    zoneName: '-',
  });
  const [logs, setLogs] = useState<LogEntry[]>(() => buildInitialLogs('billet'));

  const addLog = useCallback(
    (text: string, tone: LogEntry['tone'] = 'info') => {
      setLogs((prev) => [
        ...prev.slice(-80),
        {
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          text,
          tone,
        },
      ]);
    },
    []
  );

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('salty-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const handleChangeTheme = useCallback(
    (nextTheme: ThemeMode) => {
      setTheme(nextTheme);
      setViewportBg((prev) => {
        if (nextTheme === 'light') {
          return prev.startsWith('solid') ? 'solid-light' : 'gradient-light';
        }
        return prev.startsWith('solid') ? 'solid-dark' : 'gradient-steel';
      });
      addLog(`[THEME] Switched to ${nextTheme} theme.`, 'info');
    },
    [addLog]
  );

  // Transient quench animation playback loop
  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;
      setTimeNorm((prev) => {
        const next = prev + dt * 0.14;
        const wrapped = next > 1.0 ? 0.0 : next;
        const nearest = SIMULATION_FRAMES.reduce((best, f) =>
          Math.abs(f.time / 12.5 - wrapped) <
          Math.abs(best.time / 12.5 - wrapped)
            ? f
            : best
        );
        setActiveFrameIndex(nearest.index);
        return wrapped;
      });
    }, 65);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const currentTime = timeNorm * 12.5;

  // Highlight zone derived from selected tree node
  const highlightZone: 'none' | 'core' | 'surf' | 'bc' =
    selectedTreeItem === 'surf-quench'
      ? 'surf'
      : selectedTreeItem === 'bc-fixity'
      ? 'bc'
      : selectedTreeItem === 'set-core'
      ? 'core'
      : 'none';

  // Handlers
  const handleSelectModel = useCallback(
    (nextModel: ModelId) => {
      setModelId(nextModel);
      setProbes(getDefaultProbes(nextModel));
      setTimeNorm(0);
      setActiveFrameIndex(0);
      setIsPlaying(false);
      const spec = MODEL_SPECS[nextModel];
      addLog(
        `[ODB] Loaded ${spec.fileName} (${spec.elementsCount.toLocaleString()} elements, ${spec.nodesCount.toLocaleString()} nodes).`,
        'success'
      );
    },
    [addLog]
  );

  const handleSelectTopTab = useCallback(
    (tab: TopModuleTabId) => {
      setActiveTopTab(tab);
      if (tab === 'structural') {
        setActiveTab('inputs');
        setInspectorOpen(true);
        if (!selectedTreeItem.startsWith('inputs-')) {
          setSelectedTreeItem('inputs-root');
        }
      } else if (tab === 'post') {
        setActiveTab('fields');
        setInspectorOpen(true);
        setShowContour(false);
        setSelectedTreeItem(`field-${activeField}` as TreeSelectionId);
      }
      addLog(`[TAB] Switched to ${tab}`, 'info');
    },
    [activeField, selectedTreeItem, addLog]
  );

  const handleSelectDockStep = useCallback(
    (tab: InspectorTabId, treeTarget?: TreeSelectionId) => {
      const sameTarget =
        inspectorOpen &&
        activeTab === tab &&
        (tab !== 'inputs' || !treeTarget || selectedTreeItem === treeTarget);
      if (sameTarget) {
        setInspectorOpen(false);
        return;
      }
      setInspectorOpen(true);
      setActiveTab(tab);
      if (treeTarget) {
        setSelectedTreeItem(treeTarget);
      }
      if (tab === 'run') {
        setRightDrawerOpen(true);
      }
    },
    [inspectorOpen, activeTab, selectedTreeItem]
  );

  const handleSelectInspectorTab = useCallback(
    (tab: InspectorTabId) => {
      setActiveTab(tab);
      if (tab === 'inputs') {
        if (!selectedTreeItem.startsWith('inputs-')) {
          setSelectedTreeItem('inputs-root');
        }
      } else if (tab === 'mesh') {
        setRenderMode('shaded-edges');
        setShowBcs(true);
        setSelectedTreeItem('parts');
      } else if (tab === 'step') {
        setShowBcs(true);
        setSelectedTreeItem('step');
      } else if (tab === 'fields') {
        setShowContour(false);
        setSelectedTreeItem(`field-${activeField}` as TreeSelectionId);
      }
    },
    [activeField, selectedTreeItem]
  );

  const handleSelectPreset = useCallback(
    (preset: MaterialPresetId) => {
      if (preset === 'Custom') {
        setScalarMaterial((prev) => ({ ...prev, preset: 'Custom' }));
        addLog('[MATERIAL] Switched alloy profile to Custom.', 'info');
        return;
      }
      const p = BLUEPRINT_MATERIAL_PRESETS[preset];
      setScalarMaterial((prev) => ({
        ...prev,
        preset,
        alpha: p.alpha,
        beta: p.beta,
        E: p.E,
        poisson: p.poisson,
        density: p.density,
        yieldStress: p.yieldStress,
        cond: p.cond,
        specHeat: p.specHeat,
      }));
      addLog(
        `[MATERIAL] Loaded ${preset} preset (MM_TON_S_C | E=${p.E} MPa, Yield=${p.yieldStress} MPa).`,
        'success'
      );
    },
    [addLog]
  );

  const handleSavePresetJson = useCallback(() => {
    const payload = {
      _unit_system: 'MM_TON_S_C',
      _tfrd: paths.tfrd,
      _ccx: paths.ccx,
      _output_deck_input: paths.inpDeck,
      _output_dir: paths.outDir,
      str_use_ttt_check: jmak.useTtt,
      str_k0_val: jmak.k0,
      str_q_val: jmak.Q,
      str_n_val: jmak.n,
      str_dt_val: jmak.dt,
      str_t_high_val: jmak.tHigh,
      str_t_low_val: jmak.tLow,
      _mat_preset: scalarMaterial.preset,
      _mat_behavior_mode: constitutiveMode,
      _nonlinear_mat_state: constitutiveMode !== 'linear',
      _hardening_law: hardeningLaw,
      _scalar_material: scalarMaterial,
      _bilinear_rows: bilinearRows,
      _multilinear_rows: multilinearRows,
      _garofalo_creep: creepState,
      _analysis_settings: analysisState,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${scalarMaterial.preset}_${constitutiveMode}_preset.json`;
    a.click();
    URL.revokeObjectURL(url);
    addLog(
      `[PRESET] Exported ${scalarMaterial.preset}_${constitutiveMode}_preset.json`,
      'success'
    );
  }, [
    paths,
    jmak,
    scalarMaterial,
    constitutiveMode,
    hardeningLaw,
    bilinearRows,
    multilinearRows,
    creepState,
    analysisState,
    addLog,
  ]);

  const handleLoadPresetJson = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result || '{}'));
          if (typeof data._tfrd === 'string' || typeof data._ccx === 'string') {
            setPaths((prev) => ({
              tfrd: typeof data._tfrd === 'string' ? data._tfrd : prev.tfrd,
              ccx: typeof data._ccx === 'string' ? data._ccx : prev.ccx,
              inpDeck:
                typeof data._output_deck_input === 'string'
                  ? data._output_deck_input
                  : prev.inpDeck,
              outDir:
                typeof data._output_dir === 'string'
                  ? data._output_dir
                  : prev.outDir,
            }));
          }
          setJmak((prev) => ({
            useTtt:
              typeof data.str_use_ttt_check === 'boolean'
                ? data.str_use_ttt_check
                : prev.useTtt,
            k0: typeof data.str_k0_val === 'number' ? data.str_k0_val : prev.k0,
            Q: typeof data.str_q_val === 'number' ? data.str_q_val : prev.Q,
            n: typeof data.str_n_val === 'number' ? data.str_n_val : prev.n,
            dt: typeof data.str_dt_val === 'number' ? data.str_dt_val : prev.dt,
            tHigh:
              typeof data.str_t_high_val === 'number'
                ? data.str_t_high_val
                : prev.tHigh,
            tLow:
              typeof data.str_t_low_val === 'number'
                ? data.str_t_low_val
                : prev.tLow,
          }));
          if (
            data._mat_behavior_mode === 'linear' ||
            data._mat_behavior_mode === 'bilinear' ||
            data._mat_behavior_mode === 'multilinear'
          ) {
            setConstitutiveMode(data._mat_behavior_mode);
          } else if (typeof data._nonlinear_mat_state === 'boolean') {
            setConstitutiveMode(data._nonlinear_mat_state ? 'bilinear' : 'linear');
          }
          if (
            data._hardening_law === 'ISOTROPIC' ||
            data._hardening_law === 'KINEMATIC'
          ) {
            setHardeningLaw(data._hardening_law);
          }
          if (data._scalar_material && typeof data._scalar_material === 'object') {
            setScalarMaterial((prev) => ({ ...prev, ...data._scalar_material }));
          }
          if (Array.isArray(data._bilinear_rows) && data._bilinear_rows.length > 0) {
            setBilinearRows(data._bilinear_rows);
          }
          if (
            Array.isArray(data._multilinear_rows) &&
            data._multilinear_rows.length > 0
          ) {
            setMultilinearRows(data._multilinear_rows);
          }
          if (data._garofalo_creep && typeof data._garofalo_creep === 'object') {
            setCreepState((prev) => ({ ...prev, ...data._garofalo_creep }));
          }
          if (
            data._analysis_settings &&
            typeof data._analysis_settings === 'object'
          ) {
            setAnalysisState((prev) => ({ ...prev, ...data._analysis_settings }));
          }
          addLog(`[PRESET] Loaded ${file.name} into Inputs & Materials.`, 'success');
        } catch {
          addLog(`[PRESET] Failed to parse JSON file: ${file.name}`, 'warn');
        }
      };
      reader.readAsText(file);
    },
    [addLog]
  );

  const inpDeckPreview = useMemo(
    () =>
      generateCalculixInpText({
        presetName: scalarMaterial.preset === 'Custom' ? 'CUSTOM' : scalarMaterial.preset,
        constitutiveMode,
        hardeningLaw,
        scalar: scalarMaterial,
        bilinearRows,
        multilinearRows,
        creep: creepState,
        analysis: analysisState,
        bcState,
      }),
    [
      scalarMaterial,
      constitutiveMode,
      hardeningLaw,
      bilinearRows,
      multilinearRows,
      creepState,
      analysisState,
      bcState,
    ]
  );

  const handleUpdateInp = useCallback(() => {
    const inpText = inpDeckPreview;
    const lineCount = inpText.split('\n').length;
    const blob = new Blob([inpText], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const fname = (paths.inpDeck || 'struct.inp').split(/[/\\]/).pop() || 'struct.inp';
    a.download = fname.endsWith('.inp') ? fname : `${fname}.inp`;
    a.click();
    URL.revokeObjectURL(url);
    addLog(
      `[DECK] Generated ${a.download} (${lineCount} lines, ${constitutiveMode.toUpperCase()} + ${
        constitutiveMode !== 'linear' && creepState.enabled
          ? 'Garofalo *VISCO'
          : analysisState.stepType
      }).`,
      'success'
    );
  }, [
    inpDeckPreview,
    constitutiveMode,
    creepState.enabled,
    analysisState.stepType,
    paths.inpDeck,
    addLog,
  ]);

  const handleVerifySettings = useCallback(() => {
    const rows = verifyInpAgainstSettings({
      inpText: inpDeckPreview,
      constitutiveMode,
      tref: scalarMaterial.tref,
      creepEnabled: creepState.enabled,
      analysis: analysisState,
      gravityEnabled: bcState.gravityEnabled,
    });
    setVerifyRows(rows);
    const matched = rows.filter((r) => r.status === 'MATCH').length;
    addLog(
      `[VERIFY] Checked ${rows.length} deck parameters against ${paths.inpDeck || 'struct.inp'}: ${matched}/${rows.length} MATCH.`,
      matched === rows.length ? 'success' : 'warn'
    );
  }, [
    inpDeckPreview,
    constitutiveMode,
    scalarMaterial.tref,
    creepState.enabled,
    analysisState,
    bcState.gravityEnabled,
    paths.inpDeck,
    addLog,
  ]);

  const stopRunTimer = useCallback(() => {
    if (runTimerRef.current !== null) {
      window.clearInterval(runTimerRef.current);
      runTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => stopRunTimer(), [stopRunTimer]);

  const handleTerminateRun = useCallback(() => {
    stopRunTimer();
    setRunState((prev) => ({
      ...prev,
      status: 'TERMINATED',
      consoleLines: [
        ...prev.consoleLines,
        '[SOLVER] Execution terminated by user.',
      ],
    }));
    addLog('[RUN] Solver run terminated by user.', 'warn');
  }, [stopRunTimer, addLog]);

  const handleResetRun = useCallback(() => {
    stopRunTimer();
    const job = (paths.inpDeck || 'struct.inp').replace(/\.inp$/i, '').toUpperCase();
    setRunState({ ...DEFAULT_RUN_MONITOR, jobName: job });
    addLog('[RUN] Reset solver monitor and STA/CVG buffers.', 'info');
  }, [stopRunTimer, paths.inpDeck, addLog]);

  const handleRunPipeline = useCallback(() => {
    stopRunTimer();
    const job = (paths.inpDeck || 'struct.inp').replace(/\.inp$/i, '').toUpperCase();
    const schedule = buildCalculixRunSchedule({
      totalTime: analysisState.totalTime,
      initialInc: analysisState.initialInc,
      solutionTempC: bcState.method3Enabled ? bcState.solutionTempC : 535,
      quenchTempC: bcState.method3Enabled ? bcState.quenchMediaTempC : 20,
    });
    const startTs = performance.now();
    setRunState({
      status: 'RUNNING',
      progressPct: 3,
      currentIteration: 0,
      forceResidual: null,
      convergenceTarget: 5.0e-3,
      staticEquilibrium: 'Checking...',
      estimatedSolveTimeSec: null,
      jobName: job,
      samples: [],
      outputSamples: [],
      consoleLines: [
        `[CCX] Launching CalculiX (${analysisState.matrixSolver}, OMP_NUM_THREADS=${analysisState.threads})`,
        `[DECK] Input: ${paths.inpDeck || 'struct.inp'} | Step: *${
          constitutiveMode !== 'linear' && creepState.enabled ? 'VISCO' : analysisState.stepType
        } | NLGEOM=${analysisState.nlgeom ? 'YES' : 'NO'}`,
        `[SOLVER] Factoring stiffness matrix (${MODEL_SPECS[modelId].nodesCount.toLocaleString()} nodes)...`,
      ],
    });
    setRightDrawerOpen(true);
    addLog(`[RUN] Started CalculiX pipeline for ${job}.`, 'accent');

    let idx = 0;
    runTimerRef.current = window.setInterval(() => {
      idx += 1;
      const sample = schedule.staSamples[idx - 1];
      if (!sample) {
        stopRunTimer();
        const elapsed = Math.max(0.8, (performance.now() - startTs) / 1000);
        setRunState((prev) => ({
          ...prev,
          status: 'CONVERGED',
          progressPct: 100,
          staticEquilibrium: 'PASSED (Sum RF < 1e-6 N)',
          estimatedSolveTimeSec: elapsed,
          consoleLines: [
            ...prev.consoleLines,
            `[DONE] CalculiX job ${job} finished cleanly in ${elapsed.toFixed(2)} s.`,
          ],
        }));
        addLog(`[RUN] CalculiX pipeline converged (${elapsed.toFixed(2)} s).`, 'success');
        return;
      }

      const outUpToNow = schedule.outSamples.filter((o) => o.stepTime <= sample.stepTime + 1e-9);
      const pct = Math.round((idx / schedule.staSamples.length) * 100);
      setRunState((prev) => ({
        ...prev,
        progressPct: pct,
        currentIteration: sample.iteration,
        forceResidual: sample.forceResidual,
        samples: schedule.staSamples.slice(0, idx),
        outputSamples: outUpToNow,
        consoleLines:
          sample.iteration % 3 === 0 || idx === 1
            ? [
                ...prev.consoleLines,
                `Inc ${sample.inc} | Iter ${sample.iteration} | dt=${sample.dt.toExponential(
                  2
                )} | RF=${sample.forceResidual.toExponential(2)} | t=${sample.stepTime.toFixed(3)} s`,
              ]
            : prev.consoleLines,
      }));
    }, 110);
  }, [
    stopRunTimer,
    paths.inpDeck,
    analysisState,
    bcState.method3Enabled,
    bcState.solutionTempC,
    bcState.quenchMediaTempC,
    constitutiveMode,
    creepState.enabled,
    modelId,
    addLog,
  ]);

  const handleExportVtu = useCallback(() => {
    const spec = MODEL_SPECS[modelId];
    const vtuContent = [
      '<?xml version="1.0"?>',
      '<VTKFile type="UnstructuredGrid" version="0.1" byte_order="LittleEndian">',
      `  <!-- Exported from Salty Solver (${spec.partName}, ${spec.elementsCount} C3D8R elements) -->`,
      `  <UnstructuredGrid><Piece NumberOfPoints="${spec.nodesCount}" NumberOfCells="${spec.elementsCount}"/></UnstructuredGrid>`,
      '</VTKFile>',
    ].join('\n');
    const blob = new Blob([vtuContent], { type: 'application/xml;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = spec.fileName;
    a.click();
    URL.revokeObjectURL(url);
    addLog(`[EXPORT] Converted .FRD -> ${spec.fileName} (VTU).`, 'success');
  }, [modelId, addLog]);

  const handleSelectField = useCallback(
    (f: FieldId) => {
      setActiveField(f);
      setShowContour(false);
      setSelectedTreeItem(`field-${f}` as TreeSelectionId);
      const meta = FIELD_METADATA[f];
      addLog(
        `[QUERY] Selected variable ${meta.shortName} - ${meta.label}`,
        'accent'
      );
    },
    [addLog]
  );

  const handleSelectFrame = useCallback(
    (index: number) => {
      const frame = SIMULATION_FRAMES.find((f) => f.index === index);
      if (!frame) return;
      setIsPlaying(false);
      setActiveFrameIndex(frame.index);
      setTimeNorm(frame.time / 12.5);
      addLog(`[STEP] ${frame.label}`, 'info');
    },
    [addLog]
  );

  const handleStepFrame = useCallback(
    (delta: number) => {
      setIsPlaying(false);
      const curIdx = SIMULATION_FRAMES.findIndex(
        (f) => f.index === activeFrameIndex
      );
      const nextPos =
        (curIdx + delta + SIMULATION_FRAMES.length) % SIMULATION_FRAMES.length;
      const frame = SIMULATION_FRAMES[nextPos];
      setActiveFrameIndex(frame.index);
      setTimeNorm(frame.time / 12.5);
      addLog(`[STEP] ${frame.label}`, 'info');
    },
    [activeFrameIndex, addLog]
  );

  const handleCameraPreset = useCallback(
    (preset: CameraPreset) => {
      viewportRef.current?.setCameraPreset(preset);
      addLog(`[VIEW] Camera preset: ${preset}`, 'info');
    },
    [addLog]
  );

  const handleExportPng = useCallback(() => {
    const dataUrl = viewportRef.current?.exportPng();
    if (!dataUrl) {
      addLog('[EXPORT] PNG export failed: renderer unavailable.', 'warn');
      return;
    }
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${MODEL_SPECS[modelId].fileName.replace('.vtu', '')}_${activeField}_t${currentTime.toFixed(2)}s.png`;
    a.click();
    addLog(`[EXPORT] Saved PNG snapshot.`, 'success');
  }, [modelId, activeField, currentTime, addLog]);

  const handleExportCsv = useCallback(() => {
    const fMeta = FIELD_METADATA[activeField];
    const header =
      'Probe_ID,Kind,Label,Node_ID,Elem_ID,X_mm,Y_mm,Z_mm,Field,Value,Unit\n';
    const rows = probes
      .map((p) => {
        const val = (
          fMeta.min +
          p.scalarNorm * (fMeta.max - fMeta.min)
        ).toFixed(4);
        return `"${p.id}","${p.kind}","${p.label}",${p.nodeId},${
          p.elemId
        },${p.engPos[0].toFixed(3)},${p.engPos[1].toFixed(
          3
        )},${p.engPos[2].toFixed(3)},${fMeta.shortName},${val},"${fMeta.unit}"`;
      })
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `calculix_probes_${activeField}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addLog(
      `[EXPORT] Wrote ${probes.length} probe rows to calculix_probes_${activeField}.csv`,
      'success'
    );
  }, [probes, activeField, addLog]);

  const handleExportLogs = useCallback(() => {
    const content = logs.map((l) => l.text).join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'calculix_ccx_diagnostics.log';
    a.click();
    URL.revokeObjectURL(url);
  }, [logs]);

  const handleAddProbe = useCallback(
    (probe: ProbeCallout) => {
      setProbes((prev) => [...prev, probe]);
      setShowNodeIds(true);
      addLog(
        `[PROBE] ${probe.label}: ${probe.sublabel} at (${probe.engPos[0].toFixed(
          1
        )}, ${probe.engPos[1].toFixed(1)}, ${probe.engPos[2].toFixed(1)}) mm`,
        'accent'
      );
    },
    [addLog]
  );

  const handleClearUserProbes = useCallback(() => {
    setProbes((prev) => prev.filter((p) => p.lockedDefault));
    addLog('[PROBE] Cleared user probes.', 'info');
  }, [addLog]);

  const handleResetAll = useCallback(() => {
    setActiveTopTab('structural');
    setModelId('billet');
    setActiveTab('inputs');
    setActiveField('NT11');
    setTimeNorm(0);
    setActiveFrameIndex(0);
    setIsPlaying(false);
    setPaths(DEFAULT_PATHS);
    setJmak(DEFAULT_JMAK);
    setConstitutiveMode('bilinear');
    setHardeningLaw('ISOTROPIC');
    setScalarMaterial(DEFAULT_SCALAR_MATERIAL);
    setBilinearRows(DEFAULT_BILINEAR_ROWS.map((r) => ({ ...r })));
    setMultilinearRows(DEFAULT_MULTILINEAR_ROWS.map((r) => ({ ...r })));
    setCreepState(DEFAULT_CREEP);
    setAnalysisState(DEFAULT_ANALYSIS);
    setBcState(DEFAULT_BC_STATE);
    setRenderMode('shaded-edges');
    setColorMap('rainbow');
    setViewportBg(theme === 'light' ? 'gradient-light' : 'gradient-steel');
    setDiscreteBands(true);
    setIsPerspective(true);
    setDeformScale(1.0);
    setCutaway(false);
    setShowBcs(true);
    setShowCsys(true);
    setShowContour(false);
    setShowNodeIds(true);
    setProbes(getDefaultProbes('billet'));
    setSelectedTreeItem('inputs-root');
    viewportRef.current?.fitAll();
    addLog('[RESET] Restored default Inputs & Materials (AA6082 Billet_Quench_v4).', 'success');
  }, [addLog, theme]);

  const handleCommand = useCallback(
    (raw: string) => {
      const cmd = raw.toLowerCase();
      addLog(`> ${raw}`, 'info');
      if (cmd === 'help') {
        addLog(
          'Commands: theme [dark|light], slice [on|off], frame [0|10|20|30|40], iso, front, right, top, fit, reset',
          'accent'
        );
      } else if (cmd.startsWith('theme ')) {
        const arg = cmd.split(/\s+/)[1];
        if (arg === 'dark' || arg === 'light') {
          handleChangeTheme(arg);
        } else {
          addLog('Valid themes: dark, light', 'warn');
        }
      } else if (cmd.startsWith('plot ')) {
        const f = cmd.split(/\s+/)[1]?.toUpperCase();
        if (f === 'NT11' || f === 'MISES' || f === 'UMAG' || f === 'SDV1') {
          handleSelectField(f);
        } else {
          addLog(`Unknown field "${f}". Valid: NT11, MISES, UMAG, SDV1.`, 'warn');
        }
      } else if (cmd.startsWith('slice')) {
        const arg = cmd.split(/\s+/)[1];
        const next = arg === 'on' ? true : arg === 'off' ? false : !cutaway;
        setCutaway(next);
        addLog(`[SECTION] Core slice: ${next ? 'ON' : 'OFF'}`, 'success');
      } else if (cmd.startsWith('frame ')) {
        const idx = parseInt(cmd.split(/\s+/)[1], 10);
        if (SIMULATION_FRAMES.some((f) => f.index === idx)) {
          handleSelectFrame(idx);
        } else {
          addLog('Valid frames: 0, 10, 20, 30, 40', 'warn');
        }
      } else if (cmd === 'iso') {
        handleCameraPreset('ISO');
      } else if (cmd === 'front') {
        handleCameraPreset('FRONT');
      } else if (cmd === 'right') {
        handleCameraPreset('RIGHT');
      } else if (cmd === 'top') {
        handleCameraPreset('TOP');
      } else if (cmd === 'fit') {
        viewportRef.current?.fitAll();
      } else if (cmd === 'reset') {
        handleResetAll();
      } else {
        addLog(`Unknown command "${raw}". Type "help".`, 'warn');
      }
    },
    [
      addLog,
      cutaway,
      handleCameraPreset,
      handleChangeTheme,
      handleResetAll,
      handleSelectField,
      handleSelectFrame,
    ]
  );

  // Global keyboard shortcuts (F12 export, Home fit all, Space play/pause)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Home') {
        e.preventDefault();
        viewportRef.current?.fitAll();
      } else if (e.key === 'F12') {
        e.preventDefault();
        handleExportPng();
      } else if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleExportPng]);

  const showViewportWorkspace =
    activeTopTab === 'structural' || activeTopTab === 'post';

  return (
    <div className="flex flex-col h-screen w-screen bg-[var(--cae-app-bg)] text-[var(--cae-text-main)] select-none overflow-hidden text-[11px]">
      {/* 1 & 2: Modern Swiss Studio Header */}
      <TopMenuAndToolbar
        modelId={modelId}
        activeTopTab={activeTopTab}
        currentTime={currentTime}
        theme={theme}
        logOpen={logOpen}
        onSelectTopTab={handleSelectTopTab}
        onChangeTheme={handleChangeTheme}
        onToggleLog={() => setLogOpen((v) => !v)}
        onExportPng={handleExportPng}
        onResetAll={handleResetAll}
      />

      {/* Sibling Top-Level Module Panels (when not on Structural FEA Pipeline or Post Processor) */}
      {!showViewportWorkspace && (
        <div className="flex-1 overflow-y-auto cae-scroll bg-[var(--cae-panel-bg)] p-4">
          <div className="max-w-3xl mx-auto bg-[var(--cae-card-bg)] border border-[var(--cae-border-card)]">
            <div className="h-7 bg-[var(--cae-card-hdr)] border-b border-[var(--cae-border-subtle)] px-3 flex items-center justify-between font-semibold text-[11.5px] text-[var(--cae-text-bright)]">
              <span>
                {activeTopTab === 'htc'
                  ? 'Convective HTC Predictor'
                  : activeTopTab === 'prepomax'
                  ? 'PrePoMax Launcher & Geometry Selector'
                  : activeTopTab === 'jmak'
                  ? 'JMAK Kinetics Solver (TTT / Avrami)'
                  : 'Addons & Deck Utilities'}
              </span>
              <button
                type="button"
                onClick={() => handleSelectTopTab('structural')}
                className="px-2.5 py-0.5 bg-[var(--cae-accent-bg)] border border-[var(--cae-accent-border)] text-[10px] text-white font-semibold hover:bg-[var(--cae-accent-hover)]"
              >
                Open in Salty Solver
              </button>
            </div>
            <div className="p-4 text-[11px] text-[var(--cae-text-body)] space-y-3">
              {activeTopTab === 'htc' && (
                <>
                  <div className="grid grid-cols-2 gap-3 tabular-nums">
                    <div className="bg-[var(--cae-input-bg)] border border-[var(--cae-border-subtle)] p-2.5">
                      <div className="text-[var(--cae-text-muted)] text-[10px]">Active Film Surface</div>
                      <div className="text-[var(--cae-text-bright)] font-semibold mt-0.5">SURF_QUENCH_EXT</div>
                    </div>
                    <div className="bg-[var(--cae-input-bg)] border border-[var(--cae-border-subtle)] p-2.5">
                      <div className="text-[var(--cae-text-muted)] text-[10px]">Convective Coefficient</div>
                      <div className="text-[var(--cae-text-bright)] font-semibold mt-0.5">
                        {MODEL_MATERIAL_PROPS[modelId].htcCoeffWm2K.toLocaleString()} W/(m2.K)
                      </div>
                    </div>
                    <div className="bg-[var(--cae-input-bg)] border border-[var(--cae-border-subtle)] p-2.5">
                      <div className="text-[var(--cae-text-muted)] text-[10px]">Quench Sink Temp</div>
                      <div className="text-[var(--cae-text-bright)] font-semibold mt-0.5">+25.0 degC</div>
                    </div>
                    <div className="bg-[var(--cae-input-bg)] border border-[var(--cae-border-subtle)] p-2.5">
                      <div className="text-[var(--cae-text-muted)] text-[10px]">Thermal FRD Input</div>
                      <div className="text-[var(--cae-text-bright)] font-semibold mt-0.5 truncate">
                        {paths.tfrd}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeTopTab === 'prepomax' && (
                <div className="space-y-3">
                  <div className="text-[var(--cae-text-muted)]">
                    Select active C3D8R geometry &amp; mesh database for Salty Solver:
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(['billet', 'flange', 'nozzle'] as ModelId[]).map((mId) => {
                      const s = MODEL_SPECS[mId];
                      const active = modelId === mId;
                      return (
                        <button
                          key={mId}
                          type="button"
                          onClick={() => handleSelectModel(mId)}
                          className={`p-2.5 border text-left ${
                            active
                              ? 'bg-[var(--cae-accent-bg)] border-[var(--cae-accent-border)] text-white'
                              : 'bg-[var(--cae-input-bg)] border-[var(--cae-border-card)] hover:bg-[var(--cae-btn-hover)]'
                          }`}
                        >
                          <div className="font-semibold">{s.partName}</div>
                          <div className="text-[10px] opacity-80 tabular-nums mt-0.5">
                            {s.fileName}
                          </div>
                          <div className="text-[9.5px] opacity-75 tabular-nums mt-1">
                            {s.elementsCount.toLocaleString()} Hex8 | Min J: {s.minJacobian.toFixed(3)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTopTab === 'jmak' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[var(--cae-text-bright)]">
                      Isothermal / Quench JMAK Kinetics (MM_TON_S_C)
                    </span>
                    <label className="flex items-center gap-1.5 text-[10.5px] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={jmak.useTtt}
                        onChange={(e) => setJmak({ ...jmak, useTtt: e.target.checked })}
                        className="accent-[#6380a6] h-3.5 w-3.5 rounded-none"
                      />
                      <span>Use TTT branching model (locks k0, Q, T high/low)</span>
                    </label>
                  </div>
                  <div className="grid grid-cols-3 gap-2 tabular-nums">
                    <div className="bg-[var(--cae-input-bg)] border border-[var(--cae-border-subtle)] p-2">
                      <div className="text-[9.5px] text-[var(--cae-text-muted)]">k0 (s^-n)</div>
                      <div className="text-[var(--cae-text-bright)] mt-0.5">{jmak.k0.toExponential(0)}</div>
                    </div>
                    <div className="bg-[var(--cae-input-bg)] border border-[var(--cae-border-subtle)] p-2">
                      <div className="text-[9.5px] text-[var(--cae-text-muted)]">Q (J/mol)</div>
                      <div className="text-[var(--cae-text-bright)] mt-0.5">{jmak.Q}</div>
                    </div>
                    <div className="bg-[var(--cae-input-bg)] border border-[var(--cae-border-subtle)] p-2">
                      <div className="text-[9.5px] text-[var(--cae-text-muted)]">Avrami n</div>
                      <div className="text-[var(--cae-text-bright)] mt-0.5">{jmak.n}</div>
                    </div>
                  </div>
                </div>
              )}

              {activeTopTab === 'addons' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSavePresetJson}
                    className="px-3 py-1.5 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] hover:bg-[var(--cae-btn-hover)] text-[var(--cae-text-bright)]"
                  >
                    Export Pipeline Preset (.json)
                  </button>
                  <button
                    type="button"
                    onClick={handleUpdateInp}
                    className="px-3 py-1.5 bg-[var(--cae-accent-bg)] border border-[var(--cae-accent-border)] text-white font-semibold hover:bg-[var(--cae-accent-hover)]"
                  >
                    Generate CalculiX Deck (.inp)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3: Structural FEA Pipeline & Post Processor Workspace (kept mounted to preserve WebGL viewport context) */}
      <div
        className={
          showViewportWorkspace
            ? 'flex flex-1 w-full overflow-hidden relative'
            : 'hidden'
        }
      >
        <PipelineIconDock
          activeTab={activeTab}
          selectedTreeItem={selectedTreeItem}
          drawerOpen={inspectorOpen}
          rightDrawerOpen={rightDrawerOpen}
          bottomDrawerOpen={logOpen}
          customBcCount={bcState.customItems.length}
          threads={analysisState.threads}
          runStatus={runState.status}
          onSelectDockStep={handleSelectDockStep}
          onToggleRightDrawer={() => setRightDrawerOpen((v) => !v)}
          onToggleBottomDrawer={() => setLogOpen((v) => !v)}
        />

        {/* Workspace Stage + Drawers */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          <div className="flex flex-1 w-full overflow-hidden relative">
            {/* Slide-Over / Pinnable Setup Drawer */}
            <ModuleCardsDock
              open={inspectorOpen}
              pinned={drawerPinned}
              activeTab={activeTab}
              modelId={modelId}
              activeField={activeField}
              activeFrameIndex={activeFrameIndex}
              currentTime={currentTime}
              timeNorm={timeNorm}
              isPlaying={isPlaying}
              renderMode={renderMode}
              colorMap={colorMap}
              viewportBg={viewportBg}
              discreteBands={discreteBands}
              isPerspective={isPerspective}
              deformScale={deformScale}
              cutaway={cutaway}
              showBcs={showBcs}
              showCsys={showCsys}
              showContour={showContour}
              showNodeIds={showNodeIds}
              probeMode={probeMode}
              probeArmed={probeArmed}
              probes={probes}
              cursor={cursor}
              selectedTreeItem={selectedTreeItem}
              paths={paths}
              jmak={jmak}
              constitutiveMode={constitutiveMode}
              hardeningLaw={hardeningLaw}
              scalarMaterial={scalarMaterial}
              bilinearRows={bilinearRows}
              multilinearRows={multilinearRows}
              creepState={creepState}
              analysisState={analysisState}
              bcState={bcState}
              onChangePaths={setPaths}
              onChangeJmak={setJmak}
              onChangeConstitutiveMode={(mode) => {
                setConstitutiveMode(mode);
                addLog(`[MATERIAL] Constitutive mode: ${mode.toUpperCase()}`, 'accent');
              }}
              onChangeHardeningLaw={setHardeningLaw}
              onSelectPreset={handleSelectPreset}
              onChangeScalarMaterial={setScalarMaterial}
              onChangeBilinearRows={setBilinearRows}
              onChangeMultilinearRows={setMultilinearRows}
              onChangeCreepState={setCreepState}
              onChangeAnalysisState={setAnalysisState}
              onChangeBcState={setBcState}
              onInspectCurves={() => {
                if (constitutiveMode === 'linear') {
                  setConstitutiveMode('bilinear');
                }
                setSelectedTreeItem('inputs-elastic');
                setActiveTab('inputs');
              }}
              onSavePresetJson={handleSavePresetJson}
              onLoadPresetJson={handleLoadPresetJson}
              onUpdateInp={handleUpdateInp}
              verifyRows={verifyRows}
              runState={runState}
              onVerifySettings={handleVerifySettings}
              onRunPipeline={handleRunPipeline}
              onExportVtu={handleExportVtu}
              onResetRun={handleResetRun}
              onTerminateRun={handleTerminateRun}
              onToggleOpen={() => setInspectorOpen((v) => !v)}
              onTogglePinned={() => setDrawerPinned((v) => !v)}
              onSelectTab={handleSelectInspectorTab}
              onSelectModel={handleSelectModel}
              onSelectField={handleSelectField}
              onSelectFrame={handleSelectFrame}
              onStepFrame={handleStepFrame}
              onTogglePlay={() => setIsPlaying((v) => !v)}
              onChangeRenderMode={(m) => {
                setRenderMode(m);
                addLog(`[VIEW] Render mode: ${m}`, 'info');
              }}
              onChangeColorMap={(cm) => {
                setColorMap(cm);
                addLog(`[PALETTE] ${cm}`, 'info');
              }}
              onChangeViewportBg={(bg) => {
                setViewportBg(bg);
                addLog(`[VIEWPORT] Background: ${bg}`, 'info');
              }}
              onToggleDiscreteBands={() => setDiscreteBands((v) => !v)}
              onToggleContour={() => setShowContour((v) => !v)}
              onTogglePerspective={(persp) => {
                setIsPerspective(persp);
                addLog(
                  `[VIEW] Projection: ${persp ? 'Perspective' : 'Orthographic'}`,
                  'info'
                );
              }}
              onChangeDeformScale={(scale) => {
                setDeformScale(scale);
                addLog(`[DEFORM] Scale factor: ${scale.toFixed(3)}`, 'info');
              }}
              onToggleCutaway={() => {
                setCutaway((v) => {
                  const next = !v;
                  addLog(`[SECTION] Core cutaway: ${next ? 'ON' : 'OFF'}`, 'accent');
                  return next;
                });
              }}
              onToggleBcs={() => setShowBcs((v) => !v)}
              onToggleCsys={() => setShowCsys((v) => !v)}
              onSelectTreeItem={setSelectedTreeItem}
              onSelectProbeMode={(mode) => {
                setProbeMode(mode);
                if (mode === 'nodes' || mode === 'elements') {
                  setProbeArmed(true);
                }
                addLog(`[PROBE] Mode: ${mode.toUpperCase()}`, 'info');
              }}
              onToggleProbeArmed={() => setProbeArmed((v) => !v)}
              onToggleNodeIds={() => setShowNodeIds((v) => !v)}
              onClearUserProbes={handleClearUserProbes}
              onExportCsv={handleExportCsv}
              onExportPng={handleExportPng}
              onExportLogs={handleExportLogs}
              onLog={addLog}
            />

            {/* Central 3D CAE Stage (always mounted to preserve WebGL viewport context) */}
            <div className="flex-1 h-full relative overflow-hidden bg-[var(--cae-viewport-bg)]">
              <CaeViewport3D
                ref={viewportRef}
                modelId={modelId}
                fieldId={activeField}
                timeNorm={timeNorm}
                renderMode={renderMode}
                colorMap={colorMap}
                viewportBg={viewportBg}
                discreteBands={discreteBands}
                isPerspective={isPerspective}
                deformScale={deformScale}
                cutaway={cutaway}
                showBcs={showBcs}
                showContour={showContour}
                showNodeIds={showNodeIds}
                highlightZone={highlightZone}
                navTool={navTool}
                probeMode={probeMode}
                probeArmed={probeArmed}
                probes={probes}
                overlayRefs={overlayRefs}
                onCursorReadout={setCursor}
                onAddProbe={handleAddProbe}
                onSetPivot={(engPos) => {
                  setNavTool('orbit');
                  addLog(
                    `[VIEW] Rotation pivot: (${engPos[0].toFixed(
                      1
                    )}, ${engPos[1].toFixed(1)}, ${engPos[2].toFixed(1)}) mm`,
                    'accent'
                  );
                }}
                onFpsUpdate={() => {}}
              />

              <ViewportHudOverlays
                modelId={modelId}
                fieldId={activeField}
                currentTime={currentTime}
                timeNorm={timeNorm}
                deformScale={deformScale}
                colorMap={colorMap}
                viewportBg={viewportBg}
                discreteBands={discreteBands}
                showCsys={showCsys}
                showContour={showContour}
                showNodeIds={showNodeIds}
                probeMode={probeMode}
                probeArmed={probeArmed}
                isPlaying={isPlaying}
                probes={probes}
                overlayRefs={overlayRefs}
                onCameraPreset={handleCameraPreset}
                onToggleDiscreteBands={() => setDiscreteBands((v) => !v)}
                onCycleColorMap={() => {
                  setColorMap((c) =>
                    c === 'rainbow'
                      ? 'viridis'
                      : c === 'viridis'
                      ? 'inferno'
                      : 'rainbow'
                  );
                }}
                onCycleViewportBg={() => {
                  const order: ViewportBgMode[] = [
                    'gradient-steel',
                    'gradient-graphite',
                    'gradient-light',
                    'solid-dark',
                    'solid-slate',
                    'solid-light',
                  ];
                  setViewportBg((prev) => {
                    const next = order[(order.indexOf(prev) + 1) % order.length];
                    addLog(`[VIEWPORT] Background: ${next}`, 'info');
                    return next;
                  });
                }}
                onSelectProbeMode={(mode) => {
                  setProbeMode(mode);
                  if (mode === 'nodes' || mode === 'elements') {
                    setProbeArmed(true);
                  }
                  addLog(`[PROBE] Mode: ${mode.toUpperCase()}`, 'info');
                }}
                onToggleProbeArmed={() => setProbeArmed((v) => !v)}
                onClearUserProbes={handleClearUserProbes}
                onExportCsv={handleExportCsv}
                onTogglePlay={() => setIsPlaying((v) => !v)}
                onStepFrame={handleStepFrame}
              />
            </div>

            {/* Collapsible Right Studio Inspector & Run Monitor Graphs Drawer */}
            <RightInspectorDrawer
              open={rightDrawerOpen}
              wide={rightDrawerWide}
              activeTab={activeTab}
              modelId={modelId}
              constitutiveMode={constitutiveMode}
              scalarMaterial={scalarMaterial}
              creepState={creepState}
              bcState={bcState}
              analysisState={analysisState}
              verifyRows={verifyRows}
              runState={runState}
              onToggleOpen={() => setRightDrawerOpen((v) => !v)}
              onToggleWide={() => setRightDrawerWide((v) => !v)}
              onJumpToTab={(tab, treeTarget) => {
                setInspectorOpen(true);
                setActiveTab(tab);
                if (treeTarget) setSelectedTreeItem(treeTarget);
                if (tab === 'run') setRightDrawerOpen(true);
              }}
              onTerminateRun={handleTerminateRun}
            />
          </div>

          {/* Collapsible Bottom Console Drawer: Message Log | Deck Syntax Preview (*.inp) */}
          <MessageLogPane
            open={logOpen}
            logs={logs}
            inpPreviewText={inpDeckPreview}
            onToggleOpen={() => setLogOpen((v) => !v)}
            onClearLogs={() => setLogs([])}
            onExportLogs={handleExportLogs}
            onDownloadInp={handleUpdateInp}
            onCommand={handleCommand}
          />
        </div>
      </div>
    </div>
  );
}
