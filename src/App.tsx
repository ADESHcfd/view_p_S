import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FIELD_METADATA,
  getDefaultProbes,
  MODEL_SPECS,
  SIMULATION_FRAMES,
} from './cae/physicsData';
import {
  CameraPreset,
  ColorMapId,
  CursorReadout,
  FieldId,
  LogEntry,
  ModelId,
  ModuleMode,
  NavTool,
  ProbeCallout,
  ProbeMode,
  RenderMode,
  TreeSelectionId,
} from './cae/types';
import {
  CaeViewport3D,
  CaeViewportHandle,
  OverlayProjectionRefs,
} from './components/CaeViewport3D';
import { MessageLogPane } from './components/MessageLogPane';
import { ModelTreeSidebar } from './components/ModelTreeSidebar';
import { TopMenuAndToolbar } from './components/TopMenuAndToolbar';
import { ViewportHudOverlays } from './components/ViewportHudOverlays';

function buildInitialLogs(modelId: ModelId): LogEntry[] {
  const spec = MODEL_SPECS[modelId];
  return [
    {
      id: 'init-1',
      text: `>>> Opening model database: /var/cad/simulations/billet/${spec.fileName} (Read-Only)`,
      tone: 'info',
    },
    {
      id: 'init-2',
      text: `>>> Reading node set: NALL (${spec.nodesCount.toLocaleString()} nodes), element set: EALL (${spec.elementsCount.toLocaleString()} Hex8 C3D8R elements)... Done.`,
      tone: 'info',
    },
    {
      id: 'init-3',
      text: '>>> Active Field: NT11 [Nodal Temperature], Units: [Celsius], Interpolation: Linear Nodal Average.',
      tone: 'accent',
    },
    {
      id: 'init-4',
      text: `>>> Pre-check validation: ${spec.elementsCount.toLocaleString()} Hex8 cells checked. Minimum Jacobian: ${spec.minJacobian.toFixed(
        3
      )} (Threshold: 0.200) - 100% PASS.`,
      tone: 'success',
    },
    {
      id: 'init-5',
      text: '>>> Ready. Awaiting user probe, section slice, or solver step command.',
      tone: 'info',
    },
  ];
}

export default function App() {
  const viewportRef = useRef<CaeViewportHandle | null>(null);
  const overlayRefs = useRef<OverlayProjectionRefs>({
    probeContainer: null,
    csysSvg: null,
  });

  // Core CAE Workbench State
  const [modelId, setModelId] = useState<ModelId>('billet');
  const [moduleMode, setModuleMode] = useState<ModuleMode>(
    'Visualization / Post-Processing'
  );
  const [activeField, setActiveField] = useState<FieldId>('NT11');
  const [timeNorm, setTimeNorm] = useState<number>(0);
  const [activeFrameIndex, setActiveFrameIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Viewport Display State
  const [renderMode, setRenderMode] = useState<RenderMode>('shaded-edges');
  const [colorMap, setColorMap] = useState<ColorMapId>('rainbow');
  const [discreteBands, setDiscreteBands] = useState<boolean>(true);
  const [isPerspective, setIsPerspective] = useState<boolean>(true);
  const [deformScale, setDeformScale] = useState<number>(1.0);
  const [cutaway, setCutaway] = useState<boolean>(false);

  // Layer Toggles
  const [showBcs, setShowBcs] = useState<boolean>(true);
  const [showCsys, setShowCsys] = useState<boolean>(true);
  const [showContour, setShowContour] = useState<boolean>(true);
  const [showNodeIds, setShowNodeIds] = useState<boolean>(true);

  // Navigation & Probing
  const [navTool, setNavTool] = useState<NavTool>('orbit');
  const [probeMode, setProbeMode] = useState<ProbeMode>('nodes');
  const [probeArmed, setProbeArmed] = useState<boolean>(false);
  const [probes, setProbes] = useState<ProbeCallout[]>(() =>
    getDefaultProbes('billet')
  );

  // UI Dock State & Telemetry
  const [treeOpen, setTreeOpen] = useState<boolean>(true);
  const [logOpen, setLogOpen] = useState<boolean>(true);
  const [selectedTreeItem, setSelectedTreeItem] =
    useState<TreeSelectionId>('field-NT11');
  const [fps, setFps] = useState<number>(60.0);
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
        `>>> Loaded ODB: ${spec.fileName} (${spec.elementsCount.toLocaleString()} Hex8 elements, ${spec.nodesCount.toLocaleString()} nodes).`,
        'success'
      );
    },
    [addLog]
  );

  const handleSelectModule = useCallback(
    (m: ModuleMode) => {
      setModuleMode(m);
      if (m === 'Mesh & Boundary Conditions') {
        setRenderMode('shaded-edges');
        setShowBcs(true);
        setShowContour(false);
      } else if (m === 'Visualization / Post-Processing') {
        setShowContour(true);
      } else if (m === 'Step Definition') {
        setShowBcs(true);
        setIsPlaying(true);
      } else if (m === 'Material Calibration (JMAK)') {
        setActiveField('SDV1');
        setShowContour(true);
        setSelectedTreeItem('field-SDV1');
      }
      addLog(`>>> Switched active module to: ${m}`, 'accent');
    },
    [addLog]
  );

  const handleSelectField = useCallback(
    (f: FieldId) => {
      setActiveField(f);
      setShowContour(true);
      setSelectedTreeItem(`field-${f}` as TreeSelectionId);
      const meta = FIELD_METADATA[f];
      addLog(
        `>>> Active Field: ${meta.shortName} [${meta.label}], Units: ${meta.unitLabel}`,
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
      addLog(`>>> Step Quench_Transient: ${frame.label}`, 'info');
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
      addLog(`>>> Stepper -> ${frame.label}`, 'info');
    },
    [activeFrameIndex, addLog]
  );

  const handleCameraPreset = useCallback(
    (preset: CameraPreset) => {
      viewportRef.current?.setCameraPreset(preset);
      addLog(`>>> Camera orientation set to: ${preset}`, 'info');
    },
    [addLog]
  );

  const handleExportPng = useCallback(() => {
    const dataUrl = viewportRef.current?.exportPng();
    if (!dataUrl) {
      addLog('>>> Export PNG failed: renderer not ready.', 'warn');
      return;
    }
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${MODEL_SPECS[modelId].fileName.replace('.vtu', '')}_${activeField}_t${currentTime.toFixed(2)}s.png`;
    a.click();
    addLog(`>>> Exported viewport graphic snapshot (.png).`, 'success');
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
      `>>> Exported ${probes.length} probe records to calculix_probes_${activeField}.csv`,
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
        `>>> Probed ${probe.label}: ${probe.sublabel} at (${probe.engPos[0].toFixed(
          1
        )}, ${probe.engPos[1].toFixed(1)}, ${probe.engPos[2].toFixed(1)}) mm`,
        'accent'
      );
    },
    [addLog]
  );

  const handleClearUserProbes = useCallback(() => {
    setProbes((prev) => prev.filter((p) => p.lockedDefault));
    addLog('>>> Cleared user-placed probes (baseline callouts retained).', 'info');
  }, [addLog]);

  const handleResetAll = useCallback(() => {
    setModelId('billet');
    setActiveField('NT11');
    setTimeNorm(0);
    setActiveFrameIndex(0);
    setIsPlaying(false);
    setRenderMode('shaded-edges');
    setColorMap('rainbow');
    setDiscreteBands(true);
    setIsPerspective(true);
    setDeformScale(1.0);
    setCutaway(false);
    setShowBcs(true);
    setShowCsys(true);
    setShowContour(true);
    setShowNodeIds(true);
    setProbes(getDefaultProbes('billet'));
    setSelectedTreeItem('field-NT11');
    viewportRef.current?.fitAll();
    addLog('>>> Reset workspace to default Billet_Quench_v4 baseline.', 'success');
  }, [addLog]);

  const handleCommand = useCallback(
    (raw: string) => {
      const cmd = raw.toLowerCase();
      addLog(`>>> ${raw}`, 'info');
      if (cmd === 'help') {
        addLog(
          '>>> Commands: plot [nt11|mises|umag|sdv1], slice [on|off], frame [0|10|20|30|40], iso, front, right, top, fit, reset',
          'accent'
        );
      } else if (cmd.startsWith('plot ')) {
        const f = cmd.split(/\s+/)[1]?.toUpperCase();
        if (f === 'NT11' || f === 'MISES' || f === 'UMAG' || f === 'SDV1') {
          handleSelectField(f);
        } else {
          addLog(`>>> Unknown field "${f}". Try NT11, MISES, UMAG, SDV1.`, 'warn');
        }
      } else if (cmd.startsWith('slice')) {
        const arg = cmd.split(/\s+/)[1];
        const next = arg === 'on' ? true : arg === 'off' ? false : !cutaway;
        setCutaway(next);
        addLog(`>>> Quarter-section core slice: ${next ? 'ON' : 'OFF'}`, 'success');
      } else if (cmd.startsWith('frame ')) {
        const idx = parseInt(cmd.split(/\s+/)[1], 10);
        if (SIMULATION_FRAMES.some((f) => f.index === idx)) {
          handleSelectFrame(idx);
        } else {
          addLog('>>> Valid frames: 0, 10, 20, 30, 40', 'warn');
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
        addLog(`>>> Unrecognized ccx command "${raw}". Type "help".`, 'warn');
      }
    },
    [
      addLog,
      cutaway,
      handleCameraPreset,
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

  return (
    <div className="flex flex-col h-screen w-screen bg-[#1e222b] text-[#d1d5db] select-none overflow-hidden text-[11px]">
      {/* 1, 2, 3: Title Bar, Menu Bar, CAD/CAE Toolbar */}
      <TopMenuAndToolbar
        modelId={modelId}
        moduleMode={moduleMode}
        currentTime={currentTime}
        renderMode={renderMode}
        navTool={navTool}
        isPerspective={isPerspective}
        deformScale={deformScale}
        showBcs={showBcs}
        showCsys={showCsys}
        showContour={showContour}
        showNodeIds={showNodeIds}
        cutaway={cutaway}
        colorMap={colorMap}
        discreteBands={discreteBands}
        fps={fps}
        treeOpen={treeOpen}
        logOpen={logOpen}
        onSelectModel={handleSelectModel}
        onSelectModule={handleSelectModule}
        onChangeRenderMode={(m) => {
          setRenderMode(m);
          addLog(`>>> Viewport render mode: ${m}`, 'info');
        }}
        onChangeNavTool={(t) => {
          setNavTool(t);
          if (t === 'pivot') {
            addLog(
              '>>> Pivot mode active: click any point on model to set rotation center.',
              'accent'
            );
          }
        }}
        onCameraPreset={handleCameraPreset}
        onFitAll={() => {
          viewportRef.current?.fitAll();
          addLog('>>> Fit All to Viewport.', 'info');
        }}
        onZoomIn={() => viewportRef.current?.zoomStep(0.82)}
        onTogglePerspective={(persp) => {
          setIsPerspective(persp);
          addLog(
            `>>> Projection switched to: ${
              persp ? 'Perspective' : 'Orthographic'
            }`,
            'info'
          );
        }}
        onChangeDeformScale={(scale) => {
          setDeformScale(scale);
          addLog(
            `>>> Deformation scale factor set to ${scale.toFixed(3)}`,
            'info'
          );
        }}
        onToggleBcs={() => setShowBcs((v) => !v)}
        onToggleCsys={() => setShowCsys((v) => !v)}
        onToggleContour={() => setShowContour((v) => !v)}
        onToggleNodeIds={() => setShowNodeIds((v) => !v)}
        onToggleCutaway={() => {
          setCutaway((v) => {
            const next = !v;
            addLog(
              `>>> 90° Core Section Cutaway: ${next ? 'ENABLED' : 'DISABLED'}`,
              'accent'
            );
            return next;
          });
        }}
        onSelectField={handleSelectField}
        onChangeColorMap={(cm) => {
          setColorMap(cm);
          addLog(`>>> Color spectrum palette: ${cm}`, 'info');
        }}
        onToggleDiscreteBands={() => setDiscreteBands((v) => !v)}
        onToggleTree={() => setTreeOpen((v) => !v)}
        onToggleLog={() => setLogOpen((v) => !v)}
        onExportPng={handleExportPng}
        onExportCsv={handleExportCsv}
        onResetAll={handleResetAll}
        onClearProbes={handleClearUserProbes}
        onTogglePlay={() => setIsPlaying((v) => !v)}
        onLog={addLog}
      />

      {/* 4: Main Central Workspace (Model Tree + 3D CAE Viewport) */}
      <div className="flex flex-1 w-full overflow-hidden relative">
        <ModelTreeSidebar
          open={treeOpen}
          modelId={modelId}
          activeField={activeField}
          activeFrameIndex={activeFrameIndex}
          isPlaying={isPlaying}
          cutaway={cutaway}
          selectedTreeItem={selectedTreeItem}
          onToggleOpen={() => setTreeOpen((v) => !v)}
          onSelectTreeItem={(id) => {
            setSelectedTreeItem(id);
            if (id === 'surf-quench') {
              addLog(
                '>>> Highlighted surface set: SURF_QUENCH_EXT (HTC = 12,500 W/m²·K)',
                'accent'
              );
            } else if (id === 'bc-fixity') {
              addLog(
                '>>> Highlighted boundary condition: BC_BASE_FIXITY (UY = 0.0)',
                'success'
              );
            }
          }}
          onSelectField={handleSelectField}
          onSelectFrame={handleSelectFrame}
          onTogglePlay={() => setIsPlaying((v) => !v)}
          onToggleCutaway={() => {
            setCutaway((v) => {
              const next = !v;
              addLog(
                `>>> Element Set SET_HEX8_CORE cutaway: ${
                  next ? 'ENABLED' : 'DISABLED'
                }`,
                'accent'
              );
              return next;
            });
          }}
        />

        {/* Right Main 3D CAE Viewport */}
        <div className="flex-1 h-full relative overflow-hidden bg-[#0d1017]">
          <CaeViewport3D
            ref={viewportRef}
            modelId={modelId}
            fieldId={activeField}
            timeNorm={timeNorm}
            renderMode={renderMode}
            colorMap={colorMap}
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
                `>>> Dynamic rotation pivot set to (${engPos[0].toFixed(
                  1
                )}, ${engPos[1].toFixed(1)}, ${engPos[2].toFixed(1)}) mm`,
                'accent'
              );
            }}
            onFpsUpdate={setFps}
          />

          <ViewportHudOverlays
            modelId={modelId}
            fieldId={activeField}
            currentTime={currentTime}
            timeNorm={timeNorm}
            deformScale={deformScale}
            colorMap={colorMap}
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
            onSelectProbeMode={(mode) => {
              setProbeMode(mode);
              if (mode === 'nodes' || mode === 'elements') {
                setProbeArmed(true);
              }
              addLog(`>>> Probe query mode: ${mode.toUpperCase()}`, 'info');
            }}
            onToggleProbeArmed={() => setProbeArmed((v) => !v)}
            onClearUserProbes={handleClearUserProbes}
            onExportCsv={handleExportCsv}
            onTogglePlay={() => setIsPlaying((v) => !v)}
            onStepFrame={handleStepFrame}
          />
        </div>
      </div>

      {/* 5 & 6: Message Log Pane & Status Bar */}
      <MessageLogPane
        open={logOpen}
        logs={logs}
        cursor={cursor}
        activeField={activeField}
        onClearLogs={() => setLogs([])}
        onExportLogs={handleExportLogs}
        onCommand={handleCommand}
      />
    </div>
  );
}
