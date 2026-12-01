import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Crosshair,
  FilePlus2,
  FolderOpen,
  Grid2x2,
  Hand,
  Maximize2,
  Minus,
  Printer,
  RotateCw,
  Save,
  Scan,
  Square,
  ZoomIn,
} from 'lucide-react';
import { MODEL_SPECS } from '../cae/physicsData';
import {
  CameraPreset,
  ColorMapId,
  FieldId,
  ModelId,
  ModuleMode,
  NavTool,
  RenderMode,
  ViewportBgMode,
} from '../cae/types';

interface TopMenuAndToolbarProps {
  modelId: ModelId;
  moduleMode: ModuleMode;
  currentTime: number;
  renderMode: RenderMode;
  navTool: NavTool;
  isPerspective: boolean;
  deformScale: number;
  showBcs: boolean;
  showCsys: boolean;
  showContour: boolean;
  showNodeIds: boolean;
  cutaway: boolean;
  colorMap: ColorMapId;
  discreteBands: boolean;
  fps: number;
  treeOpen: boolean;
  inspectorOpen: boolean;
  logOpen: boolean;
  onSelectModel: (id: ModelId) => void;
  onSelectModule: (m: ModuleMode) => void;
  onChangeRenderMode: (mode: RenderMode) => void;
  onChangeNavTool: (tool: NavTool) => void;
  onCameraPreset: (preset: CameraPreset) => void;
  onFitAll: () => void;
  onZoomIn: () => void;
  onTogglePerspective: (persp: boolean) => void;
  onChangeDeformScale: (scale: number) => void;
  onToggleBcs: () => void;
  onToggleCsys: () => void;
  onToggleContour: () => void;
  onToggleNodeIds: () => void;
  onToggleCutaway: () => void;
  onSelectField: (field: FieldId) => void;
  onChangeColorMap: (cm: ColorMapId) => void;
  viewportBg: ViewportBgMode;
  onChangeViewportBg: (bg: ViewportBgMode) => void;
  onToggleDiscreteBands: () => void;
  onToggleTree: () => void;
  onToggleInspector: () => void;
  onToggleLog: () => void;
  onExportPng: () => void;
  onExportCsv: () => void;
  onResetAll: () => void;
  onClearProbes: () => void;
  onTogglePlay: () => void;
  onLog: (text: string, tone?: 'info' | 'accent' | 'success' | 'warn') => void;
}

type MenuKey =
  | 'File'
  | 'Edit'
  | 'View'
  | 'Orientation'
  | 'Model'
  | 'Mesh'
  | 'Step / Load'
  | 'Contour Plot'
  | 'Probes & Query'
  | 'Tools'
  | 'Help';

const MENU_KEYS: MenuKey[] = [
  'File',
  'Edit',
  'View',
  'Orientation',
  'Model',
  'Mesh',
  'Step / Load',
  'Contour Plot',
  'Probes & Query',
  'Tools',
  'Help',
];

const DEFORM_OPTIONS = [
  { value: 1.0, label: '1.000 (Rigid)' },
  { value: 2.0, label: '2.000 (2x Strain)' },
  { value: 5.0, label: '5.000 (5x Strain)' },
  { value: 10.0, label: '10.000 (10x)' },
];

export const TopMenuAndToolbar: React.FC<TopMenuAndToolbarProps> = (props) => {
  const spec = MODEL_SPECS[props.modelId];
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const [modelPickerOpen, setModelPickerOpen] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const menuBarRef = useRef<HTMLDivElement | null>(null);
  const modelPickerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuBarRef.current && !menuBarRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
      if (
        modelPickerRef.current &&
        !modelPickerRef.current.contains(e.target as Node)
      ) {
        setModelPickerOpen(false);
      }
    };
    window.addEventListener('mousedown', onDocClick);
    return () => window.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsMaximized(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsMaximized(false);
    }
  };

  const renderMenuItems = (key: MenuKey) => {
    const itemCls =
      'w-full text-left px-3 py-1 text-[11px] text-[#d8dbe0] hover:bg-[#38557a] hover:text-white flex items-center justify-between gap-4 whitespace-nowrap';
    switch (key) {
      case 'File':
        return (
          <>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onResetAll();
                setOpenMenu(null);
              }}
            >
              <span>New / Reset Model Database</span>
              <span className="text-[#92969f] tabular-nums text-[10px]">
                Ctrl+N
              </span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onSelectModel('billet');
                setOpenMenu(null);
              }}
            >
              <span>Open: Billet_Cylinder_3D.vtu</span>
              {props.modelId === 'billet' && <span>*</span>}
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onSelectModel('flange');
                setOpenMenu(null);
              }}
            >
              <span>Open: Flange_Coupling_3D.vtu</span>
              {props.modelId === 'flange' && <span>*</span>}
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onSelectModel('nozzle');
                setOpenMenu(null);
              }}
            >
              <span>Open: Pressure_Nozzle_3D.vtu</span>
              {props.modelId === 'nozzle' && <span>*</span>}
            </button>
            <div className="my-1 border-t border-[#3b3e44]" />
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onExportPng();
                setOpenMenu(null);
              }}
            >
              <span>Export Graphic Viewport (.png)</span>
              <span className="text-[#92969f] tabular-nums text-[10px]">
                F12
              </span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onExportCsv();
                setOpenMenu(null);
              }}
            >
              <span>Export Nodal Probes (.csv)</span>
            </button>
          </>
        );
      case 'Edit':
        return (
          <>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onClearProbes();
                setOpenMenu(null);
              }}
            >
              <span>Clear User Probes</span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onChangeDeformScale(1.0);
                setOpenMenu(null);
              }}
            >
              <span>Reset Deformation Scale (1.000)</span>
            </button>
          </>
        );
      case 'View':
        return (
          <>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onToggleTree();
                setOpenMenu(null);
              }}
            >
              <span>{props.treeOpen ? 'Hide' : 'Show'} Model Database Tree</span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onToggleInspector();
                setOpenMenu(null);
              }}
            >
              <span>
                {props.inspectorOpen ? 'Hide' : 'Show'} Workbench Inspector
              </span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onToggleLog();
                setOpenMenu(null);
              }}
            >
              <span>{props.logOpen ? 'Hide' : 'Show'} Message Log</span>
            </button>
            <div className="my-1 border-t border-[#3b3e44]" />
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onToggleCutaway();
                setOpenMenu(null);
              }}
            >
              <span>
                {props.cutaway ? 'Disable' : 'Enable'} Quarter-Section Slice
              </span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onTogglePerspective(!props.isPerspective);
                setOpenMenu(null);
              }}
            >
              <span>
                Switch to {props.isPerspective ? 'Orthographic' : 'Perspective'}
              </span>
            </button>
            <div className="my-1 border-t border-[#3b3e44]" />
            {(
              [
                { id: 'gradient-steel', label: 'BG: Steel Gradient' },
                { id: 'gradient-graphite', label: 'BG: Graphite Gradient' },
                { id: 'solid-dark', label: 'BG: Solid Dark' },
                { id: 'solid-slate', label: 'BG: Solid Slate' },
                { id: 'solid-light', label: 'BG: Solid Light' },
              ] as { id: ViewportBgMode; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={itemCls}
                onClick={() => {
                  props.onChangeViewportBg(opt.id);
                  setOpenMenu(null);
                }}
              >
                <span>{opt.label}</span>
                {props.viewportBg === opt.id && <span>*</span>}
              </button>
            ))}
          </>
        );
      case 'Orientation':
        return (
          <>
            {(['ISO', 'FRONT', 'RIGHT', 'TOP', 'BOTTOM'] as CameraPreset[]).map(
              (preset) => (
                <button
                  key={preset}
                  type="button"
                  className={itemCls}
                  onClick={() => {
                    props.onCameraPreset(preset);
                    setOpenMenu(null);
                  }}
                >
                  <span>View: {preset}</span>
                </button>
              )
            )}
            <div className="my-1 border-t border-[#3b3e44]" />
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onFitAll();
                setOpenMenu(null);
              }}
            >
              <span>Fit All to Viewport</span>
              <span className="text-[#92969f] tabular-nums text-[10px]">
                Home
              </span>
            </button>
          </>
        );
      case 'Model':
        return (
          <>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onSelectModel('billet');
                setOpenMenu(null);
              }}
            >
              <span>Load Billet_Cylinder_3D.vtu</span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onSelectModel('flange');
                setOpenMenu(null);
              }}
            >
              <span>Load Flange_Coupling_3D.vtu</span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onSelectModel('nozzle');
                setOpenMenu(null);
              }}
            >
              <span>Load Pressure_Nozzle_3D.vtu</span>
            </button>
          </>
        );
      case 'Mesh':
        return (
          <>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onChangeRenderMode('shaded-edges');
                setOpenMenu(null);
              }}
            >
              <span>Shaded + Hex8 Element Edges</span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onChangeRenderMode('wireframe');
                setOpenMenu(null);
              }}
            >
              <span>C3D8R Wireframe Only</span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onLog(
                  `Mesh Check (${spec.fileName}): ${spec.elementsCount.toLocaleString()} C3D8R Hex8 cells, Min Jacobian = ${spec.minJacobian.toFixed(
                    3
                  )} [PASS].`,
                  'success'
                );
                setOpenMenu(null);
              }}
            >
              <span>Verify Mesh Quality (Jacobian)</span>
            </button>
          </>
        );
      case 'Step / Load':
        return (
          <>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onTogglePlay();
                setOpenMenu(null);
              }}
            >
              <span>Play / Pause Transient Step</span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onToggleBcs();
                setOpenMenu(null);
              }}
            >
              <span>Toggle Boundary Condition Symbols</span>
            </button>
          </>
        );
      case 'Contour Plot':
        return (
          <>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onSelectField('NT11');
                setOpenMenu(null);
              }}
            >
              <span>Field: NT11 [Nodal Temperature]</span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onSelectField('MISES');
                setOpenMenu(null);
              }}
            >
              <span>Field: MISES [Von Mises Stress]</span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onSelectField('UMAG');
                setOpenMenu(null);
              }}
            >
              <span>Field: UMAG [Displacement Mag]</span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onSelectField('SDV1');
                setOpenMenu(null);
              }}
            >
              <span>Field: SDV1 [Recrystallized Frac]</span>
            </button>
            <div className="my-1 border-t border-[#3b3e44]" />
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onChangeColorMap('rainbow');
                setOpenMenu(null);
              }}
            >
              <span>Spectrum: Engineering Rainbow</span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onChangeColorMap('viridis');
                setOpenMenu(null);
              }}
            >
              <span>Spectrum: Muted Viridis</span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onChangeColorMap('inferno');
                setOpenMenu(null);
              }}
            >
              <span>Spectrum: Muted Thermal</span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onToggleDiscreteBands();
                setOpenMenu(null);
              }}
            >
              <span>
                Mode: {props.discreteBands ? '9-Band Discrete' : 'Smooth'}
              </span>
            </button>
          </>
        );
      case 'Probes & Query':
        return (
          <>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onToggleNodeIds();
                setOpenMenu(null);
              }}
            >
              <span>{props.showNodeIds ? 'Hide' : 'Show'} Probe Callouts</span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onClearProbes();
                setOpenMenu(null);
              }}
            >
              <span>Clear User Probes</span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onExportCsv();
                setOpenMenu(null);
              }}
            >
              <span>Export Query CSV</span>
            </button>
          </>
        );
      case 'Tools':
        return (
          <>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onToggleCutaway();
                setOpenMenu(null);
              }}
            >
              <span>Section Cutaway (90 deg Core Slice)</span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onExportPng();
                setOpenMenu(null);
              }}
            >
              <span>Capture Viewport PNG</span>
            </button>
          </>
        );
      case 'Help':
        return (
          <div className="px-3 py-2 text-[11px] text-[#c4c8d0] space-y-1 w-64">
            <div className="font-bold text-[#e6e8ec]">Salty Viewport</div>
            <div>- Left Drag: Orbit 3D Viewport</div>
            <div>- Right / Middle Drag: Pan View</div>
            <div>- Scroll Wheel: Zoom In / Out</div>
            <div>- Shift + Click: Drop Nodal/Element Probe</div>
            <div>- Click Legend Bar: Toggle 9-Band / Smooth</div>
          </div>
        );
    }
  };

  return (
    <>
      {/* 1. WORKSTATION WINDOW TITLE BAR */}
      <div className="h-6 bg-[#202225] border-b border-[#141517] flex items-center justify-between px-2 shrink-0 select-none text-[#b4b8c0]">
        <div className="flex items-center gap-1.5 truncate">
          <Grid2x2 size={13} strokeWidth={1.6} className="text-[#8d939e] shrink-0" />
          <span className="font-semibold text-[#e6e8ec] text-[11px] whitespace-nowrap">
            Salty Viewport
          </span>
          <span className="text-[#787c85]">-</span>
          <span className="text-[#a4a8b0] tabular-nums text-[10.5px] truncate">
            {spec.fileName} ({spec.jobName}) | Step: Quench_Transient, t ={' '}
            {props.currentTime.toFixed(4)} s
          </span>
        </div>
        <div className="flex items-center space-x-1 shrink-0 ml-4">
          <button
            className="w-6 h-5 flex items-center justify-center hover:bg-[#35383e] text-[#c4c8d0]"
            type="button"
            title="Toggle Message Log"
            onClick={props.onToggleLog}
          >
            <Minus size={11} strokeWidth={2} />
          </button>
          <button
            className="w-6 h-5 flex items-center justify-center hover:bg-[#35383e] text-[#c4c8d0]"
            type="button"
            title={isMaximized ? 'Exit Fullscreen' : 'Maximize Viewport'}
            onClick={handleToggleFullscreen}
          >
            <Square size={10} strokeWidth={1.8} />
          </button>
          <button
            className="w-6 h-5 flex items-center justify-center hover:bg-[#8f3d3d] hover:text-white text-[#c4c8d0] tabular-nums text-[11px]"
            type="button"
            title="Reset Session"
            onClick={props.onResetAll}
          >
            x
          </button>
        </div>
      </div>

      {/* 2. CLASSIC MENU BAR */}
      <div
        ref={menuBarRef}
        className="h-[22px] bg-[#2b2d30] border-b border-[#18191b] flex items-center px-1.5 text-[11px] text-[#cfd3da] gap-0.5 shrink-0 relative z-40"
      >
        {MENU_KEYS.map((key) => {
          const isActive = openMenu === key;
          return (
            <div key={key} className="relative">
              <button
                className={`px-2 py-0.5 hover:bg-[#383b40] hover:text-white focus:outline-none whitespace-nowrap ${
                  isActive ? 'bg-[#38557a] text-white' : ''
                }`}
                type="button"
                onClick={() => setOpenMenu(openMenu === key ? null : key)}
              >
                {key}
              </button>
              {openMenu === key && (
                <div className="absolute left-0 top-full mt-0 min-w-[220px] bg-[#2b2d30] qt-raised py-1 z-50">
                  {renderMenuItems(key)}
                </div>
              )}
            </div>
          );
        })}

        <div className="ml-auto flex items-center text-[10.5px] text-[#a4a8b0] gap-1.5 shrink-0">
          <span className="text-[#8a8e97]">Module:</span>
          <select
            aria-label="Active CAE Module"
            value={props.moduleMode}
            onChange={(e) => props.onSelectModule(e.target.value as ModuleMode)}
            className="bg-[#1e2022] qt-inset text-[#d8dbe0] px-1.5 py-0 text-[10.5px] h-[18px] outline-none cursor-pointer"
          >
            <option>Visualization / Post-Processing</option>
            <option>Mesh &amp; Boundary Conditions</option>
            <option>Step Definition</option>
            <option>Material Calibration (JMAK)</option>
          </select>
        </div>
      </div>

      {/* 3. WORKSTATION CAD/CAE TOOLSTRIP */}
      <div className="h-8 bg-[#313337] border-b border-[#18191b] flex items-center px-1.5 gap-0.5 text-[#c8ccd2] shrink-0 text-[11px] relative z-30">
        {/* File / Save / Export */}
        <div className="flex items-center relative" ref={modelPickerRef}>
          <button
            className="p-1 hover:bg-[#3e4147] hover:text-white border border-transparent hover:border-[#52565e]"
            title="Reset Model Database (Ctrl+N)"
            type="button"
            onClick={props.onResetAll}
          >
            <FilePlus2 size={14} strokeWidth={1.6} />
          </button>
          <button
            className={`p-1 hover:bg-[#3e4147] hover:text-white border ${
              modelPickerOpen
                ? 'bg-[#202225] qt-inset text-white'
                : 'border-transparent hover:border-[#52565e]'
            }`}
            title="Open ODB / VTU / INP Model"
            type="button"
            onClick={() => setModelPickerOpen((v) => !v)}
          >
            <FolderOpen size={14} strokeWidth={1.6} />
          </button>
          {modelPickerOpen && (
            <div className="absolute left-0 top-full mt-0.5 w-60 bg-[#2b2d30] qt-raised py-1 z-50">
              <div className="px-2.5 py-1 text-[10px] uppercase text-[#8a8e97] border-b border-[#3b3e44]">
                Select Result File
              </div>
              {(['billet', 'flange', 'nozzle'] as ModelId[]).map((mId) => (
                <button
                  key={mId}
                  type="button"
                  onClick={() => {
                    props.onSelectModel(mId);
                    setModelPickerOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-1 text-[10.5px] tabular-nums hover:bg-[#38557a] hover:text-white flex items-center justify-between ${
                    props.modelId === mId
                      ? 'text-white bg-[#232528]'
                      : 'text-[#c8ccd2]'
                  }`}
                >
                  <span>{MODEL_SPECS[mId].fileName}</span>
                  <span className="text-[9.5px] text-[#8a8e97]">
                    {Math.round(MODEL_SPECS[mId].elementsCount / 1000)}k
                  </span>
                </button>
              ))}
            </div>
          )}
          <button
            className="p-1 hover:bg-[#3e4147] hover:text-white border border-transparent hover:border-[#52565e]"
            title="Export Nodal Query CSV"
            type="button"
            onClick={props.onExportCsv}
          >
            <Save size={14} strokeWidth={1.6} />
          </button>
          <button
            className="p-1 hover:bg-[#3e4147] hover:text-white border border-transparent hover:border-[#52565e]"
            title="Export Graphic View PNG (F12)"
            type="button"
            onClick={props.onExportPng}
          >
            <Printer size={14} strokeWidth={1.6} />
          </button>
        </div>

        <div className="h-4 w-[1px] bg-[#45484f] mx-1" />

        {/* Render Mode Selector */}
        <div className="flex items-center gap-0.5">
          {(
            [
              {
                mode: 'wireframe',
                Icon: Grid2x2,
                title: 'Wireframe Display Mode',
              },
              {
                mode: 'hidden',
                Icon: Scan,
                title: 'Hidden Lines Removed',
              },
              {
                mode: 'shaded-edges',
                Icon: Box,
                title: 'Shaded with Element Edges',
              },
              {
                mode: 'shaded-smooth',
                Icon: Maximize2,
                title: 'Smooth Shaded Surface',
              },
            ] as const
          ).map(({ mode, Icon, title }) => {
            const active = props.renderMode === mode;
            return (
              <button
                key={mode}
                type="button"
                title={title}
                onClick={() => props.onChangeRenderMode(mode)}
                className={`p-1 ${
                  active
                    ? 'bg-[#202225] qt-inset text-[#e6e8ec]'
                    : 'border border-transparent text-[#9498a1] hover:bg-[#3e4147] hover:text-white'
                }`}
              >
                <Icon size={14} strokeWidth={1.6} />
              </button>
            );
          })}
        </div>

        <div className="h-4 w-[1px] bg-[#45484f] mx-1" />

        {/* Camera / View Navigation Tools */}
        <div className="flex items-center gap-0.5">
          <button
            className={`p-1 ${
              props.navTool === 'orbit'
                ? 'bg-[#202225] qt-inset text-[#e6e8ec]'
                : 'border border-transparent hover:bg-[#3e4147] hover:text-white'
            }`}
            title="Rotate / Orbit (MB1)"
            type="button"
            onClick={() => props.onChangeNavTool('orbit')}
          >
            <RotateCw size={14} strokeWidth={1.6} />
          </button>
          <button
            className={`p-1 ${
              props.navTool === 'pan'
                ? 'bg-[#202225] qt-inset text-[#e6e8ec]'
                : 'border border-transparent hover:bg-[#3e4147] hover:text-white'
            }`}
            title="Pan View (MB2 / Left Drag in Pan Mode)"
            type="button"
            onClick={() => props.onChangeNavTool('pan')}
          >
            <Hand size={14} strokeWidth={1.6} />
          </button>
          <button
            className="p-1 border border-transparent hover:bg-[#3e4147] hover:text-white"
            title="Zoom In"
            type="button"
            onClick={props.onZoomIn}
          >
            <ZoomIn size={14} strokeWidth={1.6} />
          </button>
          <button
            className="p-1 border border-transparent hover:bg-[#3e4147] hover:text-white"
            title="Fit All (Home)"
            type="button"
            onClick={props.onFitAll}
          >
            <Scan size={14} strokeWidth={1.6} />
          </button>
          <button
            className={`p-1 ${
              props.navTool === 'pivot'
                ? 'bg-[#38557a] qt-inset text-white'
                : 'border border-transparent hover:bg-[#3e4147] hover:text-white'
            }`}
            title="Set Center of Rotation"
            type="button"
            onClick={() =>
              props.onChangeNavTool(props.navTool === 'pivot' ? 'orbit' : 'pivot')
            }
          >
            <Crosshair size={14} strokeWidth={1.6} />
          </button>
        </div>

        <div className="h-4 w-[1px] bg-[#45484f] mx-1" />

        {/* Orientation Presets */}
        <div className="flex items-center tabular-nums text-[10px] gap-0.5">
          {(['ISO', 'FRONT', 'RIGHT', 'TOP'] as CameraPreset[]).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => props.onCameraPreset(preset)}
              title={`Standard ${preset} View`}
              className={`px-1.5 py-0.5 whitespace-nowrap ${
                preset === 'ISO'
                  ? 'bg-[#25272a] qt-raised text-[#e6e8ec] font-semibold hover:bg-[#383b40]'
                  : 'hover:bg-[#3e4147] text-[#c4c8d0]'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="h-4 w-[1px] bg-[#45484f] mx-1" />

        {/* Perspective / Ortho & Deformation Scale */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#1e2022] qt-inset text-[10px] tabular-nums">
            <button
              type="button"
              onClick={() => props.onTogglePerspective(true)}
              className={`px-1.5 py-0.5 whitespace-nowrap ${
                props.isPerspective
                  ? 'bg-[#3c4047] text-white font-semibold'
                  : 'text-[#82868f] hover:text-white'
              }`}
            >
              PERSP
            </button>
            <button
              type="button"
              onClick={() => props.onTogglePerspective(false)}
              className={`px-1.5 py-0.5 whitespace-nowrap ${
                !props.isPerspective
                  ? 'bg-[#3c4047] text-white font-semibold'
                  : 'text-[#82868f] hover:text-white'
              }`}
            >
              ORTHO
            </button>
          </div>
          <div className="flex items-center gap-1 tabular-nums text-[10px] text-[#a4a8b0]">
            <span className="whitespace-nowrap">DEF SCALE:</span>
            <select
              aria-label="Deformation Scale"
              value={props.deformScale}
              onChange={(e) =>
                props.onChangeDeformScale(parseFloat(e.target.value))
              }
              className="w-28 bg-[#1e2022] qt-inset text-[#d8dbe0] px-1 py-0.5 text-[10px] tabular-nums outline-none cursor-pointer"
            >
              {DEFORM_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="h-4 w-[1px] bg-[#45484f] mx-1" />

        {/* Checkboxes & Slice */}
        <div className="flex items-center gap-2 text-[10px] tabular-nums text-[#c8ccd2]">
          <label className="flex items-center gap-1 cursor-pointer whitespace-nowrap">
            <input
              checked={props.showBcs}
              onChange={props.onToggleBcs}
              className="accent-[#6380a6] h-3 w-3 rounded-none"
              type="checkbox"
            />
            <span className={props.showBcs ? 'text-[#d8dbe0]' : 'text-[#787c85]'}>
              BCs
            </span>
          </label>
          <label className="flex items-center gap-1 cursor-pointer whitespace-nowrap">
            <input
              checked={props.showCsys}
              onChange={props.onToggleCsys}
              className="accent-[#6380a6] h-3 w-3 rounded-none"
              type="checkbox"
            />
            <span className={props.showCsys ? 'text-[#d8dbe0]' : 'text-[#787c85]'}>
              CSYS
            </span>
          </label>
          <label className="flex items-center gap-1 cursor-pointer whitespace-nowrap">
            <input
              checked={props.showContour}
              onChange={props.onToggleContour}
              className="accent-[#6380a6] h-3 w-3 rounded-none"
              type="checkbox"
            />
            <span
              className={props.showContour ? 'text-[#d8dbe0]' : 'text-[#787c85]'}
            >
              CONTOUR
            </span>
          </label>
          <label className="flex items-center gap-1 cursor-pointer whitespace-nowrap">
            <input
              checked={props.showNodeIds}
              onChange={props.onToggleNodeIds}
              className="accent-[#6380a6] h-3 w-3 rounded-none"
              type="checkbox"
            />
            <span
              className={props.showNodeIds ? 'text-[#d8dbe0]' : 'text-[#787c85]'}
            >
              PROBES
            </span>
          </label>
          <button
            type="button"
            onClick={props.onToggleCutaway}
            title="Toggle 90 deg Core Section Cutaway"
            className={`px-1.5 py-0.5 text-[9.5px] whitespace-nowrap ${
              props.cutaway
                ? 'bg-[#38557a] qt-inset text-white font-semibold'
                : 'bg-[#2b2d30] qt-raised text-[#b4b8c0] hover:text-white'
            }`}
          >
            SLICE
          </button>
        </div>

        {/* Right telemetry */}
        <div className="ml-auto hidden xl:flex items-center gap-2 tabular-nums text-[10px] text-[#8a8e97] whitespace-nowrap shrink-0">
          <span>
            FPS: <strong className="text-[#c8ccd2]">{props.fps.toFixed(1)}</strong>
          </span>
          <span>|</span>
          <span>
            HEX8:{' '}
            <strong className="text-[#c8ccd2]">
              {spec.elementsCount.toLocaleString()}
            </strong>
          </span>
          <span>|</span>
          <span>
            NODES:{' '}
            <strong className="text-[#c8ccd2]">
              {spec.nodesCount.toLocaleString()}
            </strong>
          </span>
        </div>
      </div>
    </>
  );
};
