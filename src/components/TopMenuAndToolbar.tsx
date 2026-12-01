import React, { useEffect, useRef, useState } from 'react';
import { MODEL_SPECS } from '../cae/physicsData';
import {
  CameraPreset,
  ColorMapId,
  FieldId,
  ModelId,
  ModuleMode,
  NavTool,
  RenderMode,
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
  onToggleDiscreteBands: () => void;
  onToggleTree: () => void;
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
  { value: 10.0, label: '10.000 (10x Exagg)' },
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
      if (
        menuBarRef.current &&
        !menuBarRef.current.contains(e.target as Node)
      ) {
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
      'w-full text-left px-3 py-1.5 text-[11px] text-[#d1d5db] hover:bg-[#2b579a] hover:text-white flex items-center justify-between gap-4 whitespace-nowrap';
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
              <span className="text-[#7f848e] font-mono-cae text-[10px]">Ctrl+N</span>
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
              {props.modelId === 'billet' && <span className="text-[#98c379]">●</span>}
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
              {props.modelId === 'flange' && <span className="text-[#98c379]">●</span>}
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
              {props.modelId === 'nozzle' && <span className="text-[#98c379]">●</span>}
            </button>
            <div className="my-1 border-t border-[#2d3139]" />
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onExportPng();
                setOpenMenu(null);
              }}
            >
              <span>Export Graphic Viewport (.png)</span>
              <span className="text-[#7f848e] font-mono-cae text-[10px]">F12</span>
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
                props.onToggleLog();
                setOpenMenu(null);
              }}
            >
              <span>{props.logOpen ? 'Hide' : 'Show'} Message Diagnostics</span>
            </button>
            <div className="my-1 border-t border-[#2d3139]" />
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onToggleCutaway();
                setOpenMenu(null);
              }}
            >
              <span>{props.cutaway ? 'Disable' : 'Enable'} Quarter-Section Slice</span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onTogglePerspective(!props.isPerspective);
                setOpenMenu(null);
              }}
            >
              <span>Switch to {props.isPerspective ? 'Orthographic' : 'Perspective'}</span>
            </button>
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
            <div className="my-1 border-t border-[#2d3139]" />
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onFitAll();
                setOpenMenu(null);
              }}
            >
              <span>Fit All to Viewport</span>
              <span className="text-[#7f848e] font-mono-cae text-[10px]">Home</span>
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
                  `>>> Mesh Check (${spec.fileName}): ${spec.elementsCount.toLocaleString()} C3D8R Hex8 cells, Min Jacobian = ${spec.minJacobian.toFixed(3)} [PASS].`,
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
              <span>Play / Pause Transient Quench</span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onToggleBcs();
                setOpenMenu(null);
              }}
            >
              <span>Toggle Boundary Condition Glyphs</span>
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
              <span>Field: SDV1 [JMAK Recrystallized]</span>
            </button>
            <div className="my-1 border-t border-[#2d3139]" />
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onChangeColorMap('rainbow');
                setOpenMenu(null);
              }}
            >
              <span>Spectrum: Rainbow</span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onChangeColorMap('viridis');
                setOpenMenu(null);
              }}
            >
              <span>Spectrum: Viridis</span>
            </button>
            <button
              type="button"
              className={itemCls}
              onClick={() => {
                props.onChangeColorMap('inferno');
                setOpenMenu(null);
              }}
            >
              <span>Spectrum: Inferno</span>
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
                Mode: {props.discreteBands ? '9-Band Discrete' : 'Smooth Continuous'}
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
              <span>Section Cutaway (90° Core Slice)</span>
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
          <div className="px-3 py-2 text-[10.5px] text-[#9da5b4] space-y-1 w-64">
            <div className="font-semibold text-white">
              Salty Viewport
            </div>
            <div>• Left Drag: Orbit 3D Viewport</div>
            <div>• Right / Middle Drag: Pan View</div>
            <div>• Scroll Wheel: Zoom In / Out</div>
            <div>• Shift + Click: Drop Nodal/Element Probe</div>
            <div>• Click Legend Bar: Toggle 9-Band / Smooth</div>
          </div>
        );
    }
  };

  return (
    <>
      {/* 1. OS DESKTOP TITLE BAR */}
      <div className="h-6 bg-[#181a20] border-b border-[#323846] flex items-center justify-between px-2 shrink-0 select-none text-[#9da5b4]">
        <div className="flex items-center gap-1.5 truncate">
          <span className="material-symbols-outlined text-[#61afef] text-[13px]">
            grid_view
          </span>
          <span className="font-semibold text-[#abb2bf] text-[11px] tracking-wide whitespace-nowrap">
            Salty Viewport
          </span>
          <span className="text-[#5c6370]">—</span>
          <span className="text-[#7f848e] font-mono-cae text-[10.5px] truncate">
            [{spec.fileName}] - [Job: {spec.jobName}] - Step: Quench_Transient (t ={' '}
            {props.currentTime.toFixed(4)} s)
          </span>
        </div>
        <div className="flex items-center space-x-1 shrink-0 ml-4">
          <div
            className="h-2 w-2 rounded-full bg-[#98c379]"
            title="Solver Backend Connected (calculix_ccx 2.21)"
          />
          <span className="font-mono-cae text-[10px] text-[#5c6370] mr-2 whitespace-nowrap">
            OpenGL 4.6 (WebGL2)
          </span>
          <button
            className="w-6 h-5 flex items-center justify-center hover:bg-[#2c313c] text-[#abb2bf]"
            type="button"
            title="Toggle Diagnostics Log"
            onClick={props.onToggleLog}
          >
            <span className="material-symbols-outlined text-[12px]">
              minimize
            </span>
          </button>
          <button
            className="w-6 h-5 flex items-center justify-center hover:bg-[#2c313c] text-[#abb2bf]"
            type="button"
            title={isMaximized ? 'Exit Fullscreen' : 'Maximize Viewport'}
            onClick={handleToggleFullscreen}
          >
            <span className="material-symbols-outlined text-[11px]">
              crop_square
            </span>
          </button>
          <button
            className="w-6 h-5 flex items-center justify-center hover:bg-[#e06c75] hover:text-white text-[#abb2bf]"
            type="button"
            title="Reset Session"
            onClick={props.onResetAll}
          >
            <span className="material-symbols-outlined text-[13px]">close</span>
          </button>
        </div>
      </div>

      {/* 2. TRADITIONAL MENU BAR */}
      <div
        ref={menuBarRef}
        className="h-[22px] bg-[#21252b] border-b border-[#2d3139] flex items-center px-2 text-[11px] text-[#abb2bf] gap-1 shrink-0 relative z-40"
      >
        {MENU_KEYS.map((key) => {
          const isActive = openMenu === key || (openMenu === null && key === 'View');
          return (
            <div key={key} className="relative">
              <button
                className={`px-1.5 py-0.5 hover:bg-[#323844] hover:text-white focus:outline-none whitespace-nowrap ${
                  isActive ? 'bg-[#2c313a] text-white' : ''
                }`}
                type="button"
                onClick={() => setOpenMenu(openMenu === key ? null : key)}
              >
                {key}
              </button>
              {openMenu === key && (
                <div className="absolute left-0 top-full mt-[1px] min-w-[215px] bg-[#21252b] border border-[#3b4252] shadow-xl py-1 z-50">
                  {renderMenuItems(key)}
                </div>
              )}
            </div>
          );
        })}

        <div className="ml-auto flex items-center text-[10px] font-mono-cae text-[#61afef] gap-2 shrink-0">
          <span className="text-[#5c6370]">Module:</span>
          <select
            aria-label="Active CAE Module"
            value={props.moduleMode}
            onChange={(e) => props.onSelectModule(e.target.value as ModuleMode)}
            className="bg-[#181a1f] border border-[#3b4252] text-[#d1d5db] px-1.5 py-0.5 text-[10.5px] outline-none font-sans cursor-pointer"
          >
            <option>Visualization / Post-Processing</option>
            <option>Mesh &amp; Boundary Conditions</option>
            <option>Step Definition</option>
            <option>Material Calibration (JMAK)</option>
          </select>
        </div>
      </div>

      {/* 3. DENSE CAD/CAE WORKSTATION TOOLBAR */}
      <div className="h-8 bg-[#282c34] border-b border-[#181a1f] flex items-center px-1.5 gap-0.5 text-[#abb2bf] shrink-0 text-[11px] relative z-30">
        {/* File / Save / Export */}
        <div className="flex items-center relative" ref={modelPickerRef}>
          <button
            className="p-1 hover:bg-[#353b45] hover:text-white border border-transparent hover:border-[#4b5263]"
            title="Reset Model Database (Ctrl+N)"
            type="button"
            onClick={props.onResetAll}
          >
            <span className="material-symbols-outlined text-[15px]">
              note_add
            </span>
          </button>
          <button
            className={`p-1 hover:bg-[#353b45] hover:text-white border ${
              modelPickerOpen
                ? 'bg-[#353b45] border-[#4b5263] text-white'
                : 'border-transparent hover:border-[#4b5263]'
            }`}
            title="Open ODB / VTU / INP Model"
            type="button"
            onClick={() => setModelPickerOpen((v) => !v)}
          >
            <span className="material-symbols-outlined text-[15px]">
              folder_open
            </span>
          </button>
          {modelPickerOpen && (
            <div className="absolute left-0 top-full mt-0.5 w-60 bg-[#21252b] border border-[#3b4252] shadow-xl py-1 z-50">
              <div className="px-2.5 py-1 text-[9.5px] uppercase text-[#7f848e] border-b border-[#2d3139]">
                Select CAE Result Database
              </div>
              {(['billet', 'flange', 'nozzle'] as ModelId[]).map((mId) => (
                <button
                  key={mId}
                  type="button"
                  onClick={() => {
                    props.onSelectModel(mId);
                    setModelPickerOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 text-[10.5px] font-mono-cae hover:bg-[#2b579a] hover:text-white flex items-center justify-between ${
                    props.modelId === mId
                      ? 'text-[#61afef] bg-[#282c34]'
                      : 'text-[#abb2bf]'
                  }`}
                >
                  <span>{MODEL_SPECS[mId].fileName}</span>
                  <span className="text-[9px] text-[#7f848e]">
                    {Math.round(MODEL_SPECS[mId].elementsCount / 1000)}k
                  </span>
                </button>
              ))}
            </div>
          )}
          <button
            className="p-1 hover:bg-[#353b45] hover:text-white border border-transparent hover:border-[#4b5263]"
            title="Export Nodal Query CSV"
            type="button"
            onClick={props.onExportCsv}
          >
            <span className="material-symbols-outlined text-[15px]">save</span>
          </button>
          <button
            className="p-1 hover:bg-[#353b45] hover:text-white border border-transparent hover:border-[#4b5263]"
            title="Export Graphic View PNG (F12)"
            type="button"
            onClick={props.onExportPng}
          >
            <span className="material-symbols-outlined text-[15px]">print</span>
          </button>
        </div>

        <div className="h-4 w-[1px] bg-[#3b4252] mx-1" />

        {/* Render Mode Selector */}
        <div className="flex items-center">
          {(
            [
              {
                mode: 'wireframe',
                icon: 'grid_4x4',
                title: 'Wireframe Display Mode',
              },
              {
                mode: 'hidden',
                icon: 'crop_free',
                title: 'Hidden Lines Removed',
              },
              {
                mode: 'shaded-edges',
                icon: 'texture',
                title: 'Shaded with Element Boundary Edges',
              },
              {
                mode: 'shaded-smooth',
                icon: 'gradient',
                title: 'Smooth Continuous Shaded Surface',
              },
            ] as const
          ).map((item) => {
            const active = props.renderMode === item.mode;
            return (
              <button
                key={item.mode}
                type="button"
                title={item.title}
                onClick={() => props.onChangeRenderMode(item.mode)}
                className={`p-1 border ${
                  active
                    ? 'bg-[#353b45] text-[#61afef] border-[#4b5263]'
                    : 'border-transparent text-[#7f848e] hover:bg-[#353b45] hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]">
                  {item.icon}
                </span>
              </button>
            );
          })}
        </div>

        <div className="h-4 w-[1px] bg-[#3b4252] mx-1" />

        {/* Camera / View Navigation Tools */}
        <div className="flex items-center">
          <button
            className={`p-1 border ${
              props.navTool === 'orbit'
                ? 'bg-[#353b45] text-[#61afef] border-[#4b5263]'
                : 'border-transparent hover:bg-[#353b45] hover:text-white'
            }`}
            title="Dynamic Rotate / Orbit (MB1)"
            type="button"
            onClick={() => props.onChangeNavTool('orbit')}
          >
            <span className="material-symbols-outlined text-[15px]">sync</span>
          </button>
          <button
            className={`p-1 border ${
              props.navTool === 'pan'
                ? 'bg-[#353b45] text-[#61afef] border-[#4b5263]'
                : 'border-transparent hover:bg-[#353b45] hover:text-white'
            }`}
            title="Pan View (MB2 / Left Drag in Pan Mode)"
            type="button"
            onClick={() => props.onChangeNavTool('pan')}
          >
            <span className="material-symbols-outlined text-[15px]">
              drag_pan
            </span>
          </button>
          <button
            className="p-1 border border-transparent hover:bg-[#353b45] hover:text-white"
            title="Zoom In Step"
            type="button"
            onClick={props.onZoomIn}
          >
            <span className="material-symbols-outlined text-[15px]">
              zoom_in
            </span>
          </button>
          <button
            className="p-1 border border-transparent hover:bg-[#353b45] hover:text-white"
            title="Fit All to Viewport (Auto-Scale, Home)"
            type="button"
            onClick={props.onFitAll}
          >
            <span className="material-symbols-outlined text-[15px]">
              filter_center_focus
            </span>
          </button>
          <button
            className={`p-1 border ${
              props.navTool === 'pivot'
                ? 'bg-[#353b45] text-[#e5c07b] border-[#4b5263]'
                : 'border-transparent hover:bg-[#353b45] hover:text-white'
            }`}
            title="Set Dynamic Center of Rotation (Click on Model)"
            type="button"
            onClick={() =>
              props.onChangeNavTool(
                props.navTool === 'pivot' ? 'orbit' : 'pivot'
              )
            }
          >
            <span className="material-symbols-outlined text-[15px]">
              adjust
            </span>
          </button>
        </div>

        <div className="h-4 w-[1px] bg-[#3b4252] mx-1" />

        {/* Orientation Presets */}
        <div className="flex items-center font-mono-cae text-[10px]">
          {(['ISO', 'FRONT', 'RIGHT', 'TOP'] as CameraPreset[]).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => props.onCameraPreset(preset)}
              title={`Standard ${preset} View`}
              className={`px-1.5 py-0.5 hover:bg-[#323844] whitespace-nowrap ${
                preset === 'ISO'
                  ? 'bg-[#181a1f] border border-[#4b5263] text-white font-bold'
                  : 'text-[#abb2bf]'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="h-4 w-[1px] bg-[#3b4252] mx-1" />

        {/* Perspective / Ortho & Deformation Scale */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#181a1f] border border-[#3b4252] text-[10px] font-mono-cae">
            <button
              type="button"
              onClick={() => props.onTogglePerspective(true)}
              className={`px-1.5 py-0.5 whitespace-nowrap ${
                props.isPerspective
                  ? 'bg-[#3e4451] text-white font-medium'
                  : 'text-[#5c6370] hover:text-white'
              }`}
            >
              PERSP
            </button>
            <button
              type="button"
              onClick={() => props.onTogglePerspective(false)}
              className={`px-1.5 py-0.5 whitespace-nowrap ${
                !props.isPerspective
                  ? 'bg-[#3e4451] text-white font-medium'
                  : 'text-[#5c6370] hover:text-white'
              }`}
            >
              ORTHO
            </button>
          </div>
          <div className="flex items-center gap-1 font-mono-cae text-[10px] text-[#7f848e]">
            <span className="whitespace-nowrap">DEF SCALE:</span>
            <select
              aria-label="Deformation Scale"
              value={props.deformScale}
              onChange={(e) =>
                props.onChangeDeformScale(parseFloat(e.target.value))
              }
              className="w-28 bg-[#181a1f] border border-[#3b4252] text-[#98c379] px-1 py-0.5 text-[10px] font-mono-cae outline-none cursor-pointer"
            >
              {DEFORM_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="h-4 w-[1px] bg-[#3b4252] mx-1" />

        {/* Toggles (BCs, CSYS, CONTOUR, NODE IDs, SECTION) */}
        <div className="flex items-center gap-2 text-[10px] font-mono-cae text-[#abb2bf]">
          <label className="flex items-center gap-1 cursor-pointer whitespace-nowrap">
            <input
              checked={props.showBcs}
              onChange={props.onToggleBcs}
              className="accent-[#61afef] h-3 w-3 rounded-none"
              type="checkbox"
            />
            <span className={props.showBcs ? 'text-[#abb2bf]' : 'text-[#5c6370]'}>
              BCs
            </span>
          </label>
          <label className="flex items-center gap-1 cursor-pointer whitespace-nowrap">
            <input
              checked={props.showCsys}
              onChange={props.onToggleCsys}
              className="accent-[#61afef] h-3 w-3 rounded-none"
              type="checkbox"
            />
            <span className={props.showCsys ? 'text-[#abb2bf]' : 'text-[#5c6370]'}>
              CSYS
            </span>
          </label>
          <label className="flex items-center gap-1 cursor-pointer whitespace-nowrap">
            <input
              checked={props.showContour}
              onChange={props.onToggleContour}
              className="accent-[#61afef] h-3 w-3 rounded-none"
              type="checkbox"
            />
            <span
              className={props.showContour ? 'text-[#abb2bf]' : 'text-[#5c6370]'}
            >
              CONTOUR
            </span>
          </label>
          <label className="flex items-center gap-1 cursor-pointer whitespace-nowrap">
            <input
              checked={props.showNodeIds}
              onChange={props.onToggleNodeIds}
              className="accent-[#61afef] h-3 w-3 rounded-none"
              type="checkbox"
            />
            <span
              className={props.showNodeIds ? 'text-[#abb2bf]' : 'text-[#5c6370]'}
            >
              NODE IDs
            </span>
          </label>
          <button
            type="button"
            onClick={props.onToggleCutaway}
            title="Toggle 90° Core Section Cutaway"
            className={`px-1.5 py-0.5 border text-[9.5px] whitespace-nowrap ${
              props.cutaway
                ? 'bg-[#2b579a] border-[#61afef] text-white'
                : 'bg-[#181a1f] border-[#3b4252] text-[#7f848e] hover:text-white'
            }`}
          >
            SLICE
          </button>
        </div>

        {/* Right side telemetry */}
        <div className="ml-auto hidden xl:flex items-center gap-2 font-mono-cae text-[10px] text-[#5c6370] whitespace-nowrap shrink-0">
          <span>
            FPS: <strong className="text-[#98c379]">{props.fps.toFixed(1)}</strong>
          </span>
          <span>|</span>
          <span>
            HEX8:{' '}
            <strong className="text-[#abb2bf]">
              {spec.elementsCount.toLocaleString()}
            </strong>
          </span>
          <span>|</span>
          <span>
            NODES:{' '}
            <strong className="text-[#abb2bf]">
              {spec.nodesCount.toLocaleString()}
            </strong>
          </span>
        </div>
      </div>
    </>
  );
};
