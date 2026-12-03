import React, { useEffect, useRef } from 'react';
import { Download, Play, RefreshCw, RotateCcw, Square } from 'lucide-react';
import {
  AnalysisSettingsState,
  CouplingMode,
  RunMonitorState,
  StepTypeId,
  VerifySettingRow,
} from '../cae/types';

const inputCls =
  'w-full bg-[var(--cae-input-bg)] border border-[var(--cae-border-ctrl)] focus:border-[var(--cae-accent-focus)] text-[var(--cae-text-bright)] px-1.5 py-0.5 text-[10.5px] tabular-nums outline-none';
const disabledInputCls =
  'w-full bg-[var(--cae-input-dis-bg)] border border-[var(--cae-border-dis)] text-[var(--cae-text-dis)] px-1.5 py-0.5 text-[10.5px] tabular-nums outline-none cursor-not-allowed';

/* ------------------------------------------------------------------ */
/* 1. ANALYSIS SETTINGS PANEL                                         */
/* ------------------------------------------------------------------ */
interface AnalysisSettingsPanelProps {
  analysis: AnalysisSettingsState;
  creepEnabled: boolean;
  onChangeAnalysis: (next: AnalysisSettingsState) => void;
  onUpdateInp: () => void;
}

export const AnalysisSettingsPanel: React.FC<AnalysisSettingsPanelProps> = ({
  analysis,
  creepEnabled,
  onChangeAnalysis,
  onUpdateInp,
}) => {
  return (
    <div className="space-y-2.5 text-[10.5px] text-[var(--cae-text-body)]">
      {/* Solve settings */}
      <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-border-card)]">
        <div className="h-6 bg-[var(--cae-card-hdr)] border-b border-[var(--cae-border-subtle)] px-2 flex items-center justify-between text-[10.5px] font-semibold text-[var(--cae-text-main)]">
          <span>Solve settings</span>
          <span className="text-[9.5px] font-normal text-[var(--cae-text-dim)] tabular-nums">
            *STEP
          </span>
        </div>
        <div className="p-2.5 space-y-2.5">
          <div className="grid grid-cols-[95px_1fr] items-center gap-2">
            <span className="text-[10.5px] text-[var(--cae-text-main)]">Analysis type:</span>
            <select
              aria-label="Analysis type"
              value={analysis.stepType}
              onChange={(e) =>
                onChangeAnalysis({
                  ...analysis,
                  stepType: e.target.value as StepTypeId,
                })
              }
              className={inputCls}
            >
              <option value="VISCO">VISCO</option>
              <option value="STATIC">STATIC</option>
              <option value="DYNAMIC">DYNAMIC</option>
            </select>
          </div>

          {/* Step Increment Control */}
          <div className="bg-[var(--cae-card-alt-bg)] border border-[var(--cae-border-subtle)] p-2 space-y-1.5">
            <div className="font-semibold text-[var(--cae-accent-text)] text-[10.5px]">
              Step Increment Control ({analysis.stepType}
              {creepEnabled ? ' Implicit Creep' : ''}
              {analysis.nlgeom ? ' + NLGEOM' : ''})
            </div>

            <div className="grid grid-cols-[118px_1fr_auto] items-center gap-1.5">
              <span>Initial increment:</span>
              <input
                type="number"
                step="0.001"
                value={analysis.initialInc}
                onChange={(e) =>
                  onChangeAnalysis({
                    ...analysis,
                    initialInc: parseFloat(e.target.value) || 0.005,
                  })
                }
                className={inputCls}
              />
              <span className="text-[9.5px] text-[var(--cae-text-dim)]">seconds</span>
            </div>

            <div className="grid grid-cols-[118px_1fr_auto] items-center gap-1.5">
              <span>Total time:</span>
              <input
                type="number"
                step="0.5"
                value={analysis.totalTime}
                onChange={(e) =>
                  onChangeAnalysis({
                    ...analysis,
                    totalTime: parseFloat(e.target.value) || 1,
                  })
                }
                className={inputCls}
              />
              <span className="text-[9.5px] text-[var(--cae-text-dim)]">seconds</span>
            </div>

            <div className="grid grid-cols-[118px_1fr_auto] items-center gap-1.5">
              <span>Minimum increment:</span>
              <input
                type="number"
                step="0.0001"
                value={analysis.minInc}
                onChange={(e) =>
                  onChangeAnalysis({
                    ...analysis,
                    minInc: parseFloat(e.target.value) || 0.0005,
                  })
                }
                className={inputCls}
              />
              <span className="text-[9.5px] text-[var(--cae-text-dim)]">seconds</span>
            </div>

            <div className="grid grid-cols-[118px_1fr_auto] items-center gap-1.5">
              <span>Maximum increment:</span>
              <input
                type="number"
                step="0.01"
                value={analysis.maxInc}
                onChange={(e) =>
                  onChangeAnalysis({
                    ...analysis,
                    maxInc: parseFloat(e.target.value) || 0.01,
                  })
                }
                className={inputCls}
              />
              <span className="text-[9.5px] text-[var(--cae-text-dim)]">seconds</span>
            </div>
          </div>

          {/* Temperature Loading Options */}
          <div className="bg-[var(--cae-card-alt-bg)] border border-[var(--cae-border-subtle)] p-2 space-y-1.5">
            <div className="font-semibold text-[var(--cae-accent-text)] text-[10.5px]">
              Temperature Loading Options
            </div>

            <div className="grid grid-cols-[118px_1fr] items-center gap-1.5">
              <span>Coupling mode:</span>
              <select
                aria-label="Coupling mode"
                value={analysis.couplingMode}
                onChange={(e) =>
                  onChangeAnalysis({
                    ...analysis,
                    couplingMode: e.target.value as CouplingMode,
                  })
                }
                className={inputCls}
              >
                <option value="ONE_WAY">ONE_WAY</option>
                <option value="TWO_WAY">TWO_WAY</option>
              </select>
            </div>

            <div className="grid grid-cols-[118px_1fr] items-center gap-1.5">
              <span>Source ({analysis.couplingMode}):</span>
              <select
                aria-label="Temperature Source"
                value={analysis.tempSource}
                onChange={(e) =>
                  onChangeAnalysis({
                    ...analysis,
                    tempSource: e.target.value as AnalysisSettingsState['tempSource'],
                  })
                }
                className={inputCls}
              >
                <option value="From thermal FRD">From thermal FRD</option>
                <option value="Constant / Uniform">Constant / Uniform</option>
              </select>
            </div>

            <div className="grid grid-cols-[118px_1fr_auto] items-center gap-1.5">
              <span>Temperature value:</span>
              <input
                type="number"
                step="1"
                value={analysis.tempValueC}
                onChange={(e) =>
                  onChangeAnalysis({
                    ...analysis,
                    tempValueC: parseFloat(e.target.value) || 20,
                  })
                }
                className={inputCls}
              />
              <span className="text-[9.5px] text-[var(--cae-text-dim)]">degC</span>
            </div>

            <div className="grid grid-cols-[118px_1fr] items-center gap-1.5">
              <span>Temperature profile:</span>
              <select
                aria-label="Temperature profile"
                value={analysis.tempProfile}
                onChange={(e) =>
                  onChangeAnalysis({
                    ...analysis,
                    tempProfile: e.target.value as AnalysisSettingsState['tempProfile'],
                  })
                }
                className={inputCls}
              >
                <option value="RAMPED">RAMPED (Smooth Linear)</option>
                <option value="STEP">STEP (Immediate)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Output Requests & Pipeline Execution */}
      <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-border-card)]">
        <div className="h-6 bg-[var(--cae-card-hdr)] border-b border-[var(--cae-border-subtle)] px-2 flex items-center justify-between text-[10.5px] font-semibold text-[var(--cae-text-main)]">
          <span>Output Requests &amp; Execution</span>
          <span className="text-[9.5px] font-normal text-[var(--cae-text-dim)] tabular-nums">
            .frd
          </span>
        </div>
        <div className="p-2.5 space-y-2.5">
          {/* Variables to Write */}
          <div className="bg-[var(--cae-card-alt-bg)] border border-[var(--cae-border-subtle)] p-2 space-y-1">
            <div className="font-semibold text-[var(--cae-accent-text)] text-[10.5px] mb-1">
              Variables to Write (.frd file)
            </div>
            {(
              [
                { key: 'outputS', label: 'Stresses S (equivalent, components)' },
                { key: 'outputU', label: 'Displacements U' },
                { key: 'outputRF', label: 'Reaction forces RF' },
                { key: 'outputPE', label: 'Plastic strains PE' },
                { key: 'outputNT', label: 'Temperatures NT' },
              ] as const
            ).map((item) => (
              <label key={item.key} className="flex items-center gap-2 cursor-pointer text-[10px]">
                <input
                  type="checkbox"
                  checked={analysis[item.key]}
                  onChange={(e) =>
                    onChangeAnalysis({
                      ...analysis,
                      [item.key]: e.target.checked,
                    })
                  }
                  className="accent-[#6380a6] h-3.5 w-3.5 rounded-none"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>

          {/* Dual-Pipeline Execution Target */}
          <div className="bg-[var(--cae-card-alt-bg)] border border-[var(--cae-border-subtle)] p-2 space-y-1">
            <div className="font-semibold text-[var(--cae-accent-text)] text-[10.5px]">
              Dual-Pipeline Execution Target
            </div>
            <div className="grid grid-cols-[120px_1fr] items-center gap-1.5">
              <span>Pipeline Solver Engine:</span>
              <select
                aria-label="Pipeline Solver Engine"
                value={analysis.pipelineEngine}
                onChange={(e) =>
                  onChangeAnalysis({
                    ...analysis,
                    pipelineEngine: e.target.value as AnalysisSettingsState['pipelineEngine'],
                  })
                }
                className={inputCls}
              >
                <option value="mode-a-python">
                  Mode A: Python Pre-Processing (Stock ccx)
                </option>
                <option value="mode-b-salty">
                  Mode B: Salty Direct Solver Kernel
                </option>
              </select>
            </div>
            <div className="text-[9.5px] text-[var(--cae-accent-text)]">
              {analysis.pipelineEngine === 'mode-a-python'
                ? 'Engine: Stock ccx (Python pre-processed fictitious CTE)'
                : 'Engine: Direct coupled Salty ccx execution'}
            </div>
          </div>

          {/* JMAK Coupling */}
          <div className="bg-[var(--cae-card-alt-bg)] border border-[var(--cae-border-subtle)] p-2 space-y-1">
            <div className="font-semibold text-[var(--cae-accent-text)] text-[10.5px]">
              JMAK Coupling
            </div>
            <label className="flex items-center gap-2 cursor-pointer text-[10px]">
              <input
                type="checkbox"
                checked={analysis.jmakCoupling}
                onChange={(e) =>
                  onChangeAnalysis({
                    ...analysis,
                    jmakCoupling: e.target.checked,
                  })
                }
                className="accent-[#6380a6] h-3.5 w-3.5 rounded-none"
              />
              <span>Include JMAK phase transformation in structural solve</span>
            </label>
            <div className="text-[9.5px] text-[var(--cae-log-success)]">
              {analysis.jmakCoupling
                ? 'Mode: Full physics (thermal + phase transformation)'
                : 'Mode: Pure thermo-mechanical (JMAK strain bypassed)'}
            </div>
          </div>

          {/* Time History Output */}
          <div className="bg-[var(--cae-card-alt-bg)] border border-[var(--cae-border-subtle)] p-2 space-y-1.5">
            <div className="font-semibold text-[var(--cae-accent-text)] text-[10.5px]">
              Time History Output
            </div>
            <div className="grid grid-cols-[120px_1fr] items-center gap-1.5">
              <span>Output mode:</span>
              <select
                aria-label="Time History Output Mode"
                value={analysis.timeHistoryMode}
                onChange={(e) =>
                  onChangeAnalysis({
                    ...analysis,
                    timeHistoryMode: e.target.value as AnalysisSettingsState['timeHistoryMode'],
                  })
                }
                className={inputCls}
              >
                <option value="every-inc">Every increment</option>
                <option value="every-n">Every N increments</option>
                <option value="time-interval">Fixed time interval</option>
              </select>
            </div>
            <div className="grid grid-cols-[120px_1fr] items-center gap-1.5">
              <span>Increment frequency N:</span>
              <input
                type="number"
                min={1}
                disabled={analysis.timeHistoryMode !== 'every-n'}
                value={analysis.timeHistoryFreqN}
                onChange={(e) =>
                  onChangeAnalysis({
                    ...analysis,
                    timeHistoryFreqN: Math.max(1, parseInt(e.target.value, 10) || 1),
                  })
                }
                className={
                  analysis.timeHistoryMode === 'every-n' ? inputCls : disabledInputCls
                }
              />
            </div>
            <div className="grid grid-cols-[120px_1fr] items-center gap-1.5">
              <span>Time interval (s):</span>
              <input
                type="number"
                step="0.1"
                disabled={analysis.timeHistoryMode !== 'time-interval'}
                value={analysis.timeHistoryIntervalS}
                onChange={(e) =>
                  onChangeAnalysis({
                    ...analysis,
                    timeHistoryIntervalS: parseFloat(e.target.value) || 1,
                  })
                }
                className={
                  analysis.timeHistoryMode === 'time-interval'
                    ? inputCls
                    : disabledInputCls
                }
              />
            </div>
            <div className="text-[9.5px] text-[var(--cae-accent-text)]">
              {analysis.timeHistoryMode === 'every-inc'
                ? 'Writing results at every increment'
                : analysis.timeHistoryMode === 'every-n'
                ? `Writing results every ${analysis.timeHistoryFreqN} increment(s)`
                : `Writing results every ${analysis.timeHistoryIntervalS} s`}
            </div>
          </div>

          <button
            type="button"
            onClick={onUpdateInp}
            className="w-full py-1.5 px-2 bg-[var(--cae-accent-bg)] border border-[var(--cae-accent-border)] text-white font-semibold text-[10.5px] hover:bg-[var(--cae-accent-hover)] flex items-center justify-center gap-1.5"
          >
            <RefreshCw size={12} strokeWidth={1.7} />
            <span>Update .inp</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 2. PARALLELISATION SETTINGS PANEL                                  */
/* ------------------------------------------------------------------ */
interface ParallelisationPanelProps {
  analysis: AnalysisSettingsState;
  estimatedSolveTimeSec: number | null;
  onChangeAnalysis: (next: AnalysisSettingsState) => void;
}

export const ParallelisationSettingsPanel: React.FC<ParallelisationPanelProps> = ({
  analysis,
  estimatedSolveTimeSec,
  onChangeAnalysis,
}) => {
  return (
    <div className="space-y-2.5 text-[10.5px] text-[var(--cae-text-body)]">
      <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-border-card)]">
        <div className="h-6 bg-[var(--cae-card-hdr)] border-b border-[var(--cae-border-subtle)] px-2 flex items-center justify-between text-[10.5px] font-semibold text-[var(--cae-text-main)]">
          <span>Parallelisation Settings</span>
          <span className="text-[9.5px] font-normal text-[var(--cae-text-dim)] tabular-nums">
            OMP_NUM_THREADS = {analysis.threads}
          </span>
        </div>

        <div className="p-2.5 space-y-2.5">
          {/* CPU Threads */}
          <div className="bg-[var(--cae-card-alt-bg)] border border-[var(--cae-border-subtle)] p-2.5 space-y-2">
            <div className="font-semibold text-[var(--cae-accent-text)]">CPU Threads</div>
            <div className="text-[10px] text-[var(--cae-text-muted)] tabular-nums">
              Available cores: 16 (auto-detected)
            </div>
            <input
              type="range"
              aria-label="CPU Threads"
              min={1}
              max={32}
              value={analysis.threads}
              onChange={(e) =>
                onChangeAnalysis({
                  ...analysis,
                  threads: parseInt(e.target.value, 10) || 1,
                })
              }
              className="w-full accent-[#5c7ea8]"
            />
            <div className="font-semibold text-[var(--cae-accent-text)] tabular-nums">
              Selected: {analysis.threads} threads
            </div>
            <div className="text-[9.5px] text-[var(--cae-text-muted)] tabular-nums">
              OMP_NUM_THREADS -&gt; {analysis.threads}
            </div>
          </div>

          {/* Solver Memory */}
          <div className="bg-[var(--cae-card-alt-bg)] border border-[var(--cae-border-subtle)] p-2.5 space-y-2">
            <div className="font-semibold text-[var(--cae-accent-text)]">Solver Memory</div>

            <div className="grid grid-cols-[110px_1fr] items-center gap-2">
              <span>Solver:</span>
              <select
                aria-label="Matrix Solver"
                value={analysis.matrixSolver}
                onChange={(e) =>
                  onChangeAnalysis({
                    ...analysis,
                    matrixSolver: e.target.value as AnalysisSettingsState['matrixSolver'],
                  })
                }
                className={inputCls}
              >
                <option value="PARDISO">PARDISO</option>
                <option value="SPOOLES">SPOOLES</option>
                <option value="PaStiX">PaStiX</option>
                <option value="Iterative Scaling">Iterative Scaling</option>
                <option value="Iterative Cholesky">Iterative Cholesky</option>
              </select>
            </div>

            <div className="grid grid-cols-[110px_1fr] items-center gap-2">
              <span>Element storage:</span>
              <select
                aria-label="Element storage"
                value={analysis.elementStorage}
                onChange={(e) =>
                  onChangeAnalysis({
                    ...analysis,
                    elementStorage: e.target.value as AnalysisSettingsState['elementStorage'],
                  })
                }
                className={inputCls}
              >
                <option value="Default">Default</option>
                <option value="In-Core">In-Core</option>
                <option value="Out-of-Core">Out-of-Core</option>
              </select>
            </div>

            <div className="grid grid-cols-[110px_1fr] items-center gap-2">
              <span>Matrix storage:</span>
              <select
                aria-label="Matrix storage"
                value={analysis.matrixStorage}
                onChange={(e) =>
                  onChangeAnalysis({
                    ...analysis,
                    matrixStorage: e.target.value as AnalysisSettingsState['matrixStorage'],
                  })
                }
                className={inputCls}
              >
                <option value="Symmetric">Symmetric</option>
                <option value="Unsymmetric">Unsymmetric</option>
              </select>
            </div>
          </div>

          {/* Solve timing line */}
          <div className="text-[10px] font-semibold text-[var(--cae-log-warn)] tabular-nums pt-0.5">
            {estimatedSolveTimeSec !== null
              ? `Estimated solve time: ${estimatedSolveTimeSec.toFixed(2)} s (${analysis.threads} threads, ${analysis.matrixSolver})`
              : 'Estimated solve time: — (run a solve to get timing)'}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 3. VERIFY SETTINGS PANEL                                           */
/* ------------------------------------------------------------------ */
interface VerifySettingsPanelProps {
  rows: VerifySettingRow[] | null;
  deckName: string;
  onUpdateAndVerify: () => void;
  onGenerateOnly: () => void;
}

export const VerifySettingsPanel: React.FC<VerifySettingsPanelProps> = ({
  rows,
  deckName,
  onUpdateAndVerify,
  onGenerateOnly,
}) => {
  return (
    <div className="space-y-2.5 text-[10.5px] text-[var(--cae-text-body)]">
      <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-border-card)]">
        <div className="h-6 bg-[var(--cae-card-hdr)] border-b border-[var(--cae-border-subtle)] px-2 flex items-center justify-between text-[10.5px] font-semibold text-[var(--cae-text-main)]">
          <span>Settings Verification</span>
          <span className="text-[9.5px] font-normal text-[var(--cae-text-dim)]">
            {rows ? `${rows.filter((r) => r.status === 'MATCH').length}/${rows.length} Match` : 'Click Update & Verify'}
          </span>
        </div>

        <div className="p-2.5 space-y-2">
          <div className="text-[9.5px] text-[var(--cae-text-muted)] leading-snug">
            Regenerates <span className="font-semibold text-[var(--cae-text-main)]">{deckName}</span> from current UI settings, then checks every parameter was correctly written to the file. Green = setting in .inp matches UI. Red = mismatch. Orange = could not find the expected keyword in .inp.
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={onUpdateAndVerify}
              className="px-3 py-1 bg-[var(--cae-accent-bg)] border border-[var(--cae-accent-border)] text-white font-semibold text-[10.5px] hover:bg-[var(--cae-accent-hover)] flex items-center gap-1.5"
            >
              <RefreshCw size={11.5} strokeWidth={1.8} />
              <span>Update &amp; Verify</span>
            </button>
            <button
              type="button"
              onClick={onGenerateOnly}
              className="px-3 py-1 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[var(--cae-text-main)] hover:bg-[var(--cae-btn-hover)] text-[10.5px]"
            >
              Generate .inp Only (no verify)
            </button>
          </div>

          {/* Audit Table */}
          <div className="border border-[var(--cae-border-card)] bg-[var(--cae-card-alt-bg)] max-h-[340px] overflow-y-auto cae-scroll">
            <table className="w-full text-[9.5px] tabular-nums border-collapse">
              <thead className="sticky top-0 bg-[var(--cae-card-hdr)] border-b border-[var(--cae-border-subtle)] text-[var(--cae-text-main)]">
                <tr>
                  <th className="py-1 px-1.5 text-left font-semibold border-r border-[var(--cae-border-subtle)]">
                    Setting
                  </th>
                  <th className="py-1 px-1.5 text-left font-semibold border-r border-[var(--cae-border-subtle)]">
                    UI Value
                  </th>
                  <th className="py-1 px-1.5 text-left font-semibold border-r border-[var(--cae-border-subtle)]">
                    Value in .inp
                  </th>
                  <th className="py-1 px-1.5 text-left font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {!rows ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-12 text-center text-[var(--cae-text-muted)]"
                    >
                      Click Update &amp; Verify to check settings against the active .inp deck.
                    </td>
                  </tr>
                ) : (
                  rows.map((r) => {
                    const statusColor =
                      r.status === 'MATCH'
                        ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                        : r.status === 'MISMATCH'
                        ? 'text-rose-600 dark:text-rose-400 font-semibold'
                        : 'text-amber-600 dark:text-amber-400 font-semibold';
                    return (
                      <tr
                        key={r.setting}
                        className="border-b border-[var(--cae-border-row)] hover:bg-[var(--cae-row-hover)]"
                      >
                        <td className="py-1 px-1.5 font-medium text-[var(--cae-text-bright)] border-r border-[var(--cae-border-row)]">
                          {r.setting}
                        </td>
                        <td className="py-1 px-1.5 border-r border-[var(--cae-border-row)]">
                          {r.uiValue}
                        </td>
                        <td className="py-1 px-1.5 border-r border-[var(--cae-border-row)]">
                          {r.inpValue}
                        </td>
                        <td className={`py-1 px-1.5 ${statusColor}`}>{r.status}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 4. RUN MONITOR EXECUTION CONTROL PANEL                             */
/* ------------------------------------------------------------------ */
interface RunExecutionControlPanelProps {
  runState: RunMonitorState;
  onRunPipeline: () => void;
  onUpdateInpOnly: () => void;
  onExportVtu: () => void;
  onResetRun: () => void;
  onTerminateRun: () => void;
}

export const RunExecutionControlPanel: React.FC<RunExecutionControlPanelProps> = ({
  runState,
  onRunPipeline,
  onUpdateInpOnly,
  onExportVtu,
  onResetRun,
  onTerminateRun,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [runState.consoleLines]);

  const isRunning = runState.status === 'RUNNING';

  return (
    <div className="space-y-2 text-[10.5px] text-[var(--cae-text-body)] h-full flex flex-col">
      <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-border-card)] flex-1 flex flex-col min-h-0">
        <div className="h-6 bg-[var(--cae-card-hdr)] border-b border-[var(--cae-border-subtle)] px-2 flex items-center justify-between text-[10.5px] font-semibold text-[var(--cae-text-main)] shrink-0">
          <span>Pipeline Execution Control</span>
          <span className="text-[9.5px] font-normal text-[var(--cae-accent-text)] tabular-nums">
            {runState.status}
          </span>
        </div>

        <div className="p-2 space-y-2 flex-1 flex flex-col min-h-0">
          {/* Action Buttons Row */}
          <div className="grid grid-cols-2 gap-1.5 shrink-0">
            <button
              type="button"
              disabled={isRunning}
              onClick={onRunPipeline}
              className="py-1.5 px-2 bg-[var(--cae-accent-bg)] border border-[var(--cae-accent-border)] text-white font-semibold text-[10px] hover:bg-[var(--cae-accent-hover)] disabled:opacity-45 flex items-center justify-center gap-1"
            >
              <Play size={11} strokeWidth={2} />
              <span>RUN PIPELINE</span>
            </button>
            <button
              type="button"
              disabled={isRunning}
              onClick={onUpdateInpOnly}
              className="py-1.5 px-2 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[var(--cae-text-main)] hover:bg-[var(--cae-btn-hover)] disabled:opacity-45 flex items-center justify-center gap-1 text-[10px]"
            >
              <RefreshCw size={11} strokeWidth={1.8} />
              <span>Update .inp Only</span>
            </button>
            <button
              type="button"
              onClick={onExportVtu}
              className="py-1.5 px-2 bg-[#1e6a50] border border-[#164f3b] text-white font-semibold hover:bg-[#237c5e] flex items-center justify-center gap-1 text-[10px]"
            >
              <Download size={11} strokeWidth={1.8} />
              <span>Export Solved .FRD -&gt; VTU</span>
            </button>
            <button
              type="button"
              disabled={isRunning}
              onClick={onResetRun}
              className="py-1.5 px-2 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[var(--cae-text-main)] hover:bg-[var(--cae-btn-hover)] disabled:opacity-45 flex items-center justify-center gap-1 text-[10px]"
            >
              <RotateCcw size={11} strokeWidth={1.8} />
              <span>Reset</span>
            </button>
          </div>

          {/* Solver Stream Output Area */}
          <div
            ref={scrollRef}
            className="flex-1 min-h-[160px] bg-[var(--cae-input-bg)] border border-[var(--cae-border-subtle)] p-2 overflow-y-auto cae-scroll text-[9.5px] leading-snug tabular-nums space-y-0.5 text-[var(--cae-text-main)]"
          >
            {runState.consoleLines.length === 0 ? (
              <div className="text-[var(--cae-text-dim)]">
                Ready to launch CalculiX solver pipeline. Click RUN PIPELINE above to begin execution and live STA/CVG monitoring.
              </div>
            ) : (
              runState.consoleLines.map((line, idx) => (
                <div key={idx} className="whitespace-pre-wrap break-words">
                  {line}
                </div>
              ))
            )}
          </div>

          {/* Bottom Solver Convergence Readout */}
          <div className="bg-[var(--cae-card-alt-bg)] border border-[var(--cae-border-subtle)] p-2 space-y-1 text-[10px] tabular-nums shrink-0">
            <div className="flex justify-between">
              <span className="text-[var(--cae-text-dim)] font-semibold">Current iteration:</span>
              <span className="text-[var(--cae-text-bright)]">
                {runState.currentIteration ?? '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--cae-text-dim)] font-semibold">Force residual:</span>
              <span className="text-[var(--cae-text-bright)]">
                {runState.forceResidual !== null ? runState.forceResidual.toExponential(2) : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--cae-text-dim)] font-semibold">Convergence target:</span>
              <span className="text-[var(--cae-text-bright)]">
                {runState.convergenceTarget.toExponential(1)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--cae-text-dim)] font-semibold">Static Equilibrium Check:</span>
              <span className="text-[var(--cae-text-main)]">{runState.staticEquilibrium}</span>
            </div>

            <div className="pt-1 flex items-center gap-1.5">
              <div className="flex-1 h-4 bg-[var(--cae-input-bg)] border border-[var(--cae-border-ctrl)] relative overflow-hidden">
                <div
                  className="h-full bg-[var(--cae-accent-bg)] transition-all duration-150"
                  style={{ width: `${Math.min(100, Math.max(0, runState.progressPct))}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center text-[9.5px] font-semibold text-[var(--cae-text-bright)]">
                  {runState.status === 'READY'
                    ? 'Ready'
                    : runState.status === 'RUNNING'
                    ? `Solving ${runState.progressPct.toFixed(0)}%`
                    : runState.status === 'CONVERGED'
                    ? 'Converged (100%)'
                    : 'Terminated'}
                </div>
              </div>
              <button
                type="button"
                disabled={!isRunning}
                onClick={onTerminateRun}
                className="px-2 h-4 bg-[var(--cae-btn-bg)] border border-[var(--cae-border-ctrl)] text-[9.5px] hover:bg-[#8f3d3d] hover:text-white disabled:opacity-45 flex items-center gap-1"
              >
                <Square size={8} fill="currentColor" />
                <span>Terminate</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
