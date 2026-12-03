import React, { useState } from 'react';
import { Activity, Box, LineChart, Square } from 'lucide-react';
import { RunMonitorState, ViewportStageTabId } from '../cae/types';

interface RunMonitorViewportPaneProps {
  showRunTabs: boolean;
  activeStageTab: ViewportStageTabId;
  runState: RunMonitorState;
  totalTime: number;
  onSelectStageTab: (tab: ViewportStageTabId) => void;
  onTerminateRun: () => void;
  children: React.ReactNode;
}

export const RunMonitorViewportPane: React.FC<RunMonitorViewportPaneProps> = ({
  showRunTabs,
  activeStageTab,
  runState,
  totalTime,
  onSelectStageTab,
  onTerminateRun,
  children,
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [outHoverIdx, setOutHoverIdx] = useState<number | null>(null);

  const effectiveTab: ViewportStageTabId = showRunTabs ? activeStageTab : 'viewport';

  return (
    <div className="flex-1 h-full flex flex-col overflow-hidden bg-[var(--cae-viewport-bg)]">
      {/* Compact tab bar near the 3D Viewport (only shown when in the Run tab) */}
      {showRunTabs && (
        <div className="h-7 bg-[var(--cae-panel-bg)] border-b border-[var(--cae-border-seam)] flex items-end px-2 gap-1 shrink-0 select-none">
          <button
            type="button"
            onClick={() => onSelectStageTab('dual-monitor')}
            className={`px-2.5 h-6 text-[10.5px] border-t border-l border-r flex items-center gap-1.5 whitespace-nowrap ${
              effectiveTab === 'dual-monitor'
                ? 'bg-[var(--cae-card-bg)] border-[var(--cae-border-hud)] text-[var(--cae-text-bright)] font-semibold border-t-2 border-t-[var(--cae-accent-focus)] -mb-[1px]'
                : 'bg-[var(--cae-tab-idle-bg)] border-[var(--cae-border-subtle)] text-[var(--cae-text-muted)] hover:text-[var(--cae-text-bright)]'
            }`}
          >
            <Activity size={11.5} strokeWidth={1.7} />
            <span>CalculiX Dual Monitor (STA / CVG)</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectStageTab('output-monitor')}
            className={`px-2.5 h-6 text-[10.5px] border-t border-l border-r flex items-center gap-1.5 whitespace-nowrap ${
              effectiveTab === 'output-monitor'
                ? 'bg-[var(--cae-card-bg)] border-[var(--cae-border-hud)] text-[var(--cae-text-bright)] font-semibold border-t-2 border-t-[var(--cae-accent-focus)] -mb-[1px]'
                : 'bg-[var(--cae-tab-idle-bg)] border-[var(--cae-border-subtle)] text-[var(--cae-text-muted)] hover:text-[var(--cae-text-bright)]'
            }`}
          >
            <LineChart size={11.5} strokeWidth={1.7} />
            <span>Output Requests Monitor (Max / Min / Avg)</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectStageTab('viewport')}
            className={`px-2.5 h-6 text-[10.5px] border-t border-l border-r flex items-center gap-1.5 whitespace-nowrap ${
              effectiveTab === 'viewport'
                ? 'bg-[var(--cae-card-bg)] border-[var(--cae-border-hud)] text-[var(--cae-text-bright)] font-semibold border-t-2 border-t-[var(--cae-accent-focus)] -mb-[1px]'
                : 'bg-[var(--cae-tab-idle-bg)] border-[var(--cae-border-subtle)] text-[var(--cae-text-muted)] hover:text-[var(--cae-text-bright)]'
            }`}
          >
            <Box size={11.5} strokeWidth={1.7} />
            <span>3D Viewport</span>
          </button>
        </div>
      )}

      {/* Keep 3D Viewport mounted at all times to preserve WebGL context */}
      <div
        className={
          effectiveTab === 'viewport'
            ? 'flex-1 h-full relative overflow-hidden bg-[var(--cae-viewport-bg)]'
            : 'hidden'
        }
      >
        {children}
      </div>

      {/* Tab: CalculiX Dual Monitor (STA / CVG) */}
      {showRunTabs && effectiveTab === 'dual-monitor' && (
        <DualStaCvgMonitor
          runState={runState}
          totalTime={totalTime}
          hoverIdx={hoverIdx}
          setHoverIdx={setHoverIdx}
          onTerminateRun={onTerminateRun}
        />
      )}

      {/* Tab: Output Requests Monitor (Max / Min / Avg) */}
      {showRunTabs && effectiveTab === 'output-monitor' && (
        <OutputRequestsMonitor
          runState={runState}
          totalTime={totalTime}
          hoverIdx={outHoverIdx}
          setHoverIdx={setOutHoverIdx}
        />
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* SUBVIEW 1: CalculiX Dual Monitor (STA / CVG)                       */
/* ------------------------------------------------------------------ */
export const DualStaCvgMonitor: React.FC<{
  runState: RunMonitorState;
  totalTime: number;
  hoverIdx: number | null;
  setHoverIdx: (idx: number | null) => void;
  onTerminateRun: () => void;
}> = ({ runState, totalTime, hoverIdx, setHoverIdx, onTerminateRun }) => {
  const samples = runState.samples;
  const maxIter = Math.max(10, samples.length > 0 ? Math.max(...samples.map((s) => s.iteration), 10) : 1);
  const w = 680;
  const topH = 215;
  const botH = 195;
  const padL = 56;
  const padR = 16;
  const padT = 24;
  const padB = 26;
  const plotW = w - padL - padR;

  const logMin = -7;
  const logMax = 3;
  const yFromLog = (val: number) => {
    const lv = Math.max(logMin, Math.min(logMax, Math.log10(Math.max(1e-8, val))));
    const frac = (lv - logMin) / (logMax - logMin);
    return padT + (1 - frac) * (topH - padT - 18);
  };

  const xFromIter = (iter: number) => {
    if (samples.length === 0) {
      return padL + iter * plotW;
    }
    return padL + ((iter - 0.5) / maxIter) * plotW;
  };

  const maxStepTime = Math.max(1.0, totalTime || 1.0, ...samples.map((s) => s.stepTime));
  const yFromLin = (val: number, maxY: number) => {
    const frac = Math.max(0, Math.min(1, val / Math.max(1e-6, maxY)));
    return 12 + (1 - frac) * (botH - 12 - padB);
  };

  const buildPath = (pts: { x: number; y: number }[]) =>
    pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  const dtPts = samples.map((s) => ({ x: xFromIter(s.iteration), y: yFromLog(s.dt) }));
  const forcePts = samples.map((s) => ({
    x: xFromIter(s.iteration),
    y: yFromLog(s.forceResidual),
  }));
  const dispPts = samples.map((s) => ({
    x: xFromIter(s.iteration),
    y: yFromLog(s.dispResidual),
  }));

  const contPts = samples.map((s) => ({
    x: xFromIter(s.iteration),
    y: yFromLin(s.contactElems / 4, 1.05),
  }));
  const timePts = samples.map((s) => ({
    x: xFromIter(s.iteration),
    y: yFromLin(s.stepTime, maxStepTime * 1.05),
  }));

  const hovered = hoverIdx !== null && samples[hoverIdx] ? samples[hoverIdx] : null;

  return (
    <div className="flex-1 flex flex-col overflow-y-auto cae-scroll bg-[var(--cae-panel-bg)] p-2.5 gap-2">
      {/* Dual Plot Container */}
      <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-border-card)] p-2 relative">
        {/* Hover Tooltip */}
        {hovered && (
          <div className="absolute right-4 top-3 z-10 bg-[var(--cae-hud-bg)] border border-[var(--cae-border-hud)] px-2 py-1 text-[9.5px] tabular-nums text-[var(--cae-text-bright)] pointer-events-none">
            Iter #{hovered.iteration} (Inc {hovered.inc}) | dt={hovered.dt.toExponential(2)} | force=
            {hovered.forceResidual.toExponential(2)} | disp={hovered.dispResidual.toExponential(2)} | t=
            {hovered.stepTime.toFixed(3)} s
          </div>
        )}

        {/* TOP CHART: Log10 STA & CVG */}
        <svg
          viewBox={`0 0 ${w} ${topH}`}
          className="w-full h-auto block select-none"
          onMouseMove={(e) => {
            if (samples.length === 0) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = ((e.clientX - rect.left) / rect.width) * w;
            const frac = (relX - padL) / plotW;
            const idx = Math.max(0, Math.min(samples.length - 1, Math.round(frac * (samples.length - 1))));
            setHoverIdx(idx);
          }}
          onMouseLeave={() => setHoverIdx(null)}
        >
          <rect
            x={padL}
            y={padT}
            width={plotW}
            height={topH - padT - 18}
            fill="var(--cae-svg-box)"
            stroke="var(--cae-svg-axis-stroke)"
            strokeWidth={1}
          />
          <text
            x={padL + plotW / 2}
            y={14}
            textAnchor="middle"
            fontSize={11}
            fontWeight="700"
            fill="var(--cae-accent-text)"
          >
            sta and cvg data of &quot;{runState.jobName}&quot;
          </text>

          {/* Log horizontal gridlines */}
          {[-7, -5, -3, -1, 1, 3].map((exp) => {
            const y = yFromLog(Math.pow(10, exp));
            return (
              <g key={exp}>
                <line
                  x1={padL}
                  y1={y}
                  x2={w - padR}
                  y2={y}
                  stroke="var(--cae-svg-axis-line)"
                  strokeWidth={0.7}
                />
                <text
                  x={padL - 5}
                  y={y + 3}
                  textAnchor="end"
                  fontSize={8.5}
                  fill="var(--cae-text-muted)"
                >
                  1.0E{exp >= 0 ? `+${exp}` : exp}
                </text>
              </g>
            );
          })}

          {/* Vertical gridlines */}
          {[0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map((f) => {
            const x = padL + f * plotW;
            return (
              <g key={f}>
                <line
                  x1={x}
                  y1={padT}
                  x2={x}
                  y2={topH - 18}
                  stroke="var(--cae-svg-axis-line)"
                  strokeWidth={0.6}
                />
                <text
                  x={x}
                  y={topH - 5}
                  textAnchor="middle"
                  fontSize={8.5}
                  fill="var(--cae-text-muted)"
                >
                  {samples.length > 0 ? Math.round(f * maxIter) : f.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Legend */}
          <g transform={`translate(${padL + 10}, ${padT + 10})`}>
            <rect
              x={0}
              y={0}
              width={66}
              height={48}
              fill="var(--cae-card-bg)"
              fillOpacity={0.85}
              stroke="var(--cae-border-subtle)"
              strokeWidth={0.7}
            />
            <line x1={6} y1={12} x2={20} y2={12} stroke="#2563eb" strokeWidth={1.6} />
            <text x={25} y={15} fontSize={9} fill="var(--cae-text-main)">dt</text>
            <line x1={6} y1={26} x2={20} y2={26} stroke="#16a34a" strokeWidth={1.6} />
            <text x={25} y={29} fontSize={9} fill="var(--cae-text-main)">force</text>
            <line x1={6} y1={40} x2={20} y2={40} stroke="#dc2626" strokeWidth={1.6} />
            <text x={25} y={43} fontSize={9} fill="var(--cae-text-main)">disp</text>
          </g>

          {/* Series */}
          {samples.length > 0 && (
            <>
              <path d={buildPath(dtPts)} fill="none" stroke="#2563eb" strokeWidth={1.6} />
              <path d={buildPath(forcePts)} fill="none" stroke="#16a34a" strokeWidth={1.6} />
              <path d={buildPath(dispPts)} fill="none" stroke="#dc2626" strokeWidth={1.6} />
            </>
          )}

          {hovered && (
            <line
              x1={xFromIter(hovered.iteration)}
              y1={padT}
              x2={xFromIter(hovered.iteration)}
              y2={topH - 18}
              stroke="var(--cae-accent-focus)"
              strokeDasharray="3 2"
              strokeWidth={1}
            />
          )}
        </svg>

        {/* BOTTOM CHART: Step Time & Contact Elements */}
        <svg viewBox={`0 0 ${w} ${botH}`} className="w-full h-auto block select-none mt-1">
          <rect
            x={padL}
            y={12}
            width={plotW}
            height={botH - 12 - padB}
            fill="var(--cae-svg-box)"
            stroke="var(--cae-svg-axis-stroke)"
            strokeWidth={1}
          />
          <text
            x={14}
            y={(botH - padB) / 2 + 6}
            transform={`rotate(-90 14 ${(botH - padB) / 2 + 6})`}
            textAnchor="middle"
            fontSize={9.5}
            fill="var(--cae-text-main)"
          >
            step time (s)
          </text>
          <text
            x={padL + plotW / 2}
            y={botH - 4}
            textAnchor="middle"
            fontSize={9.5}
            fill="var(--cae-text-main)"
          >
            iteration
          </text>

          {[0, 0.2, 0.4, 0.6, 0.8, 1.0].map((v) => {
            const y = yFromLin(v, 1.05);
            return (
              <g key={v}>
                <line
                  x1={padL}
                  y1={y}
                  x2={w - padR}
                  y2={y}
                  stroke="var(--cae-svg-axis-line)"
                  strokeWidth={0.7}
                />
                <text
                  x={padL - 5}
                  y={y + 3}
                  textAnchor="end"
                  fontSize={8.5}
                  fill="var(--cae-text-muted)"
                >
                  {(v * maxStepTime).toFixed(v === 0 ? 0 : 1)}
                </text>
              </g>
            );
          })}

          {[0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map((f) => {
            const x = padL + f * plotW;
            return (
              <g key={f}>
                <line
                  x1={x}
                  y1={12}
                  x2={x}
                  y2={botH - padB}
                  stroke="var(--cae-svg-axis-line)"
                  strokeWidth={0.6}
                />
                <text
                  x={x}
                  y={botH - padB + 11}
                  textAnchor="middle"
                  fontSize={8.5}
                  fill="var(--cae-text-muted)"
                >
                  {samples.length > 0 ? Math.round(f * maxIter) : f.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Legend */}
          <g transform={`translate(${padL + 10}, 20)`}>
            <rect
              x={0}
              y={0}
              width={86}
              height={34}
              fill="var(--cae-card-bg)"
              fillOpacity={0.85}
              stroke="var(--cae-border-subtle)"
              strokeWidth={0.7}
            />
            <line x1={6} y1={11} x2={20} y2={11} stroke="#dc2626" strokeWidth={1.6} />
            <text x={25} y={14} fontSize={9} fill="var(--cae-text-main)"># cont. el.</text>
            <line x1={6} y1={24} x2={20} y2={24} stroke="#2563eb" strokeWidth={1.6} />
            <text x={25} y={27} fontSize={9} fill="var(--cae-text-main)">step time</text>
          </g>

          {samples.length > 0 && (
            <>
              <path d={buildPath(contPts)} fill="none" stroke="#dc2626" strokeWidth={1.5} />
              <path d={buildPath(timePts)} fill="none" stroke="#2563eb" strokeWidth={1.8} />
            </>
          )}
        </svg>
      </div>

      {/* Bottom Live Readout Bar */}
      <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-border-card)] p-2 grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-1 text-[10px] tabular-nums">
        <div className="flex justify-between">
          <span className="font-semibold text-[var(--cae-text-dim)]">Current iteration:</span>
          <span className="text-[var(--cae-text-bright)]">
            {runState.currentIteration ?? '—'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="font-semibold text-[var(--cae-text-dim)]">Force residual:</span>
          <span className="text-[var(--cae-text-bright)]">
            {runState.forceResidual !== null ? runState.forceResidual.toExponential(2) : '—'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="font-semibold text-[var(--cae-text-dim)]">Convergence target:</span>
          <span className="text-[var(--cae-text-bright)]">
            {runState.convergenceTarget.toExponential(1)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="font-semibold text-[var(--cae-text-dim)]">Static Equilibrium:</span>
          <span className="text-[var(--cae-text-main)]">{runState.staticEquilibrium}</span>
        </div>
        <div className="flex justify-between">
          <span className="font-semibold text-[var(--cae-text-dim)]">Status:</span>
          <span className="font-semibold text-[var(--cae-accent-text)]">{runState.status}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1 h-3.5 bg-[var(--cae-input-bg)] border border-[var(--cae-border-ctrl)] relative">
            <div
              className="h-full bg-[var(--cae-accent-bg)]"
              style={{ width: `${Math.min(100, Math.max(0, runState.progressPct))}%` }}
            />
          </div>
          {runState.status === 'RUNNING' && (
            <button
              type="button"
              onClick={onTerminateRun}
              className="px-2 py-0.5 bg-[#8f3d3d] text-white text-[9px] flex items-center gap-1"
            >
              <Square size={7} fill="currentColor" />
              <span>Stop</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* SUBVIEW 2: Output Requests Monitor (Max / Min / Avg)               */
/* ------------------------------------------------------------------ */
export const OutputRequestsMonitor: React.FC<{
  runState: RunMonitorState;
  totalTime: number;
  hoverIdx: number | null;
  setHoverIdx: (idx: number | null) => void;
}> = ({ runState, totalTime, hoverIdx, setHoverIdx }) => {
  const out = runState.outputSamples;
  const w = 680;
  const chartH = 200;
  const padL = 54;
  const padR = 16;
  const padT = 22;
  const padB = 24;
  const plotW = w - padL - padR;
  const maxTime = Math.max(1.0, totalTime || 1.0);

  const mapX = (t: number) => padL + (Math.min(maxTime, t) / maxTime) * plotW;
  const mapY = (val: number, minV: number, maxV: number) => {
    const frac = (val - minV) / Math.max(1e-6, maxV - minV);
    return padT + (1 - Math.max(0, Math.min(1, frac))) * (chartH - padT - padB);
  };
  const buildPath = (pts: { x: number; y: number }[]) =>
    pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  const hovered = hoverIdx !== null && out[hoverIdx] ? out[hoverIdx] : null;

  return (
    <div className="flex-1 flex flex-col overflow-y-auto cae-scroll bg-[var(--cae-panel-bg)] p-2.5 gap-2">
      <div className="bg-[var(--cae-card-bg)] border border-[var(--cae-border-card)] p-2 space-y-2 relative">
        {hovered && (
          <div className="absolute right-4 top-3 z-10 bg-[var(--cae-hud-bg)] border border-[var(--cae-border-hud)] px-2 py-1 text-[9.5px] tabular-nums text-[var(--cae-text-bright)] pointer-events-none">
            t={hovered.stepTime.toFixed(2)} s | NT Max/Min={hovered.ntMax}/{hovered.ntMin} degC | Mises Max=
            {hovered.misesMax} MPa | U={hovered.uMax} mm
          </div>
        )}

        {/* Temperature Max / Avg / Min */}
        <svg
          viewBox={`0 0 ${w} ${chartH}`}
          className="w-full h-auto block select-none"
          onMouseMove={(e) => {
            if (out.length === 0) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = ((e.clientX - rect.left) / rect.width) * w;
            const frac = (relX - padL) / plotW;
            const idx = Math.max(0, Math.min(out.length - 1, Math.round(frac * (out.length - 1))));
            setHoverIdx(idx);
          }}
          onMouseLeave={() => setHoverIdx(null)}
        >
          <rect
            x={padL}
            y={padT}
            width={plotW}
            height={chartH - padT - padB}
            fill="var(--cae-svg-box)"
            stroke="var(--cae-svg-axis-stroke)"
            strokeWidth={1}
          />
          <text
            x={padL + plotW / 2}
            y={14}
            textAnchor="middle"
            fontSize={10.5}
            fontWeight="700"
            fill="var(--cae-accent-text)"
          >
            Nodal Temperature NT11 (Max / Avg / Min degC)
          </text>

          {[0, 150, 300, 450, 600].map((v) => {
            const y = mapY(v, 0, 600);
            return (
              <g key={v}>
                <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="var(--cae-svg-axis-line)" strokeWidth={0.7} />
                <text x={padL - 5} y={y + 3} textAnchor="end" fontSize={8.5} fill="var(--cae-text-muted)">
                  {v}
                </text>
              </g>
            );
          })}

          {out.length > 0 && (
            <>
              <path
                d={buildPath(out.map((s) => ({ x: mapX(s.stepTime), y: mapY(s.ntMax, 0, 600) })))}
                fill="none"
                stroke="#dc2626"
                strokeWidth={1.8}
              />
              <path
                d={buildPath(out.map((s) => ({ x: mapX(s.stepTime), y: mapY(s.ntAvg, 0, 600) })))}
                fill="none"
                stroke="#d97706"
                strokeWidth={1.6}
              />
              <path
                d={buildPath(out.map((s) => ({ x: mapX(s.stepTime), y: mapY(s.ntMin, 0, 600) })))}
                fill="none"
                stroke="#2563eb"
                strokeWidth={1.8}
              />
            </>
          )}
        </svg>

        {/* Von Mises Stress Max / Avg */}
        <svg viewBox={`0 0 ${w} ${chartH}`} className="w-full h-auto block select-none">
          <rect
            x={padL}
            y={padT}
            width={plotW}
            height={chartH - padT - padB}
            fill="var(--cae-svg-box)"
            stroke="var(--cae-svg-axis-stroke)"
            strokeWidth={1}
          />
          <text
            x={padL + plotW / 2}
            y={14}
            textAnchor="middle"
            fontSize={10.5}
            fontWeight="700"
            fill="var(--cae-accent-text)"
          >
            Von Mises Stress S (Max / Avg MPa)
          </text>

          {[0, 100, 200, 300, 400].map((v) => {
            const y = mapY(v, 0, 400);
            return (
              <g key={v}>
                <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="var(--cae-svg-axis-line)" strokeWidth={0.7} />
                <text x={padL - 5} y={y + 3} textAnchor="end" fontSize={8.5} fill="var(--cae-text-muted)">
                  {v}
                </text>
              </g>
            );
          })}

          {out.length > 0 && (
            <>
              <path
                d={buildPath(out.map((s) => ({ x: mapX(s.stepTime), y: mapY(s.misesMax, 0, 400) })))}
                fill="none"
                stroke="#16a34a"
                strokeWidth={1.8}
              />
              <path
                d={buildPath(out.map((s) => ({ x: mapX(s.stepTime), y: mapY(s.misesAvg, 0, 400) })))}
                fill="none"
                stroke="#0284c7"
                strokeWidth={1.6}
                strokeDasharray="4 2"
              />
            </>
          )}
        </svg>

        {out.length === 0 && (
          <div className="text-center text-[10px] text-[var(--cae-text-muted)] py-1">
            Run the pipeline to populate live .frd Max / Min / Avg Output Requests curves.
          </div>
        )}
      </div>
    </div>
  );
};
