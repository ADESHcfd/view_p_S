import React, { useMemo } from 'react';
import {
  COLOR_PALETTES,
  evaluateFieldNormalized,
  FIELD_METADATA,
  getLegendTicks,
  MODEL_SPECS,
  scalarFromNormalized,
} from '../cae/physicsData';
import {
  CameraPreset,
  ColorMapId,
  FieldId,
  ModelId,
  ProbeCallout,
  ProbeMode,
} from '../cae/types';
import { OverlayProjectionRefs } from './CaeViewport3D';

interface ViewportHudOverlaysProps {
  modelId: ModelId;
  fieldId: FieldId;
  currentTime: number;
  timeNorm: number;
  deformScale: number;
  colorMap: ColorMapId;
  discreteBands: boolean;
  showCsys: boolean;
  showContour: boolean;
  showNodeIds: boolean;
  probeMode: ProbeMode;
  probeArmed: boolean;
  isPlaying: boolean;
  probes: ProbeCallout[];
  overlayRefs: React.MutableRefObject<OverlayProjectionRefs>;
  onCameraPreset: (preset: CameraPreset) => void;
  onToggleDiscreteBands: () => void;
  onCycleColorMap: () => void;
  onSelectProbeMode: (mode: ProbeMode) => void;
  onToggleProbeArmed: () => void;
  onClearUserProbes: () => void;
  onExportCsv: () => void;
  onTogglePlay: () => void;
  onStepFrame: (delta: number) => void;
}

export const ViewportHudOverlays: React.FC<ViewportHudOverlaysProps> = ({
  modelId,
  fieldId,
  currentTime,
  timeNorm,
  deformScale,
  colorMap,
  discreteBands,
  showCsys,
  showContour,
  showNodeIds,
  probeMode,
  probeArmed,
  isPlaying,
  probes,
  overlayRefs,
  onCameraPreset,
  onToggleDiscreteBands,
  onCycleColorMap,
  onSelectProbeMode,
  onToggleProbeArmed,
  onClearUserProbes,
  onExportCsv,
  onTogglePlay,
  onStepFrame,
}) => {
  const spec = MODEL_SPECS[modelId];
  const fieldMeta = FIELD_METADATA[fieldId];
  const palette = COLOR_PALETTES[colorMap];
  const ticks = useMemo(() => getLegendTicks(fieldMeta), [fieldMeta]);

  // Compute Path Plot curve along axial centerline (r = 0 and outer surface r = R)
  const pathPlotSvg = useMemo(() => {
    if (probeMode !== 'path') return null;
    const w = 230;
    const h = 82;
    const padL = 28;
    const padR = 8;
    const padT = 8;
    const padB = 18;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const corePts: string[] = [];
    const surfPts: string[] = [];
    const nSamples = 24;
    for (let i = 0; i <= nSamples; i++) {
      const u = i / nSamples;
      const zUnit = -1.2 + u * 2.4;
      const coreNorm = evaluateFieldNormalized(
        0.05,
        zUnit,
        0,
        timeNorm,
        fieldId,
        modelId
      );
      const surfNorm = evaluateFieldNormalized(
        0.55,
        zUnit,
        0.4,
        timeNorm,
        fieldId,
        modelId
      );
      const px = padL + u * plotW;
      const pyCore = padT + (1 - coreNorm) * plotH;
      const pySurf = padT + (1 - surfNorm) * plotH;
      corePts.push(`${px.toFixed(1)},${pyCore.toFixed(1)}`);
      surfPts.push(`${px.toFixed(1)},${pySurf.toFixed(1)}`);
    }

    return (
      <div className="absolute bottom-11 right-2 z-10 bg-[#181a1f]/95 border border-[#3b4252] p-2 w-60 font-mono-cae text-[9px] text-[#abb2bf] shadow-lg">
        <div className="flex items-center justify-between border-b border-[#282c34] pb-1 mb-1">
          <span className="font-bold text-[#61afef]">
            PATH PLOT: AXIAL Z (-120..+120 mm)
          </span>
          <span className="text-[#7f848e]">{fieldMeta.unit}</span>
        </div>
        <svg width={w} height={h} className="block">
          <line
            x1={padL}
            y1={padT}
            x2={padL}
            y2={padT + plotH}
            stroke="#3b4252"
            strokeWidth="1"
          />
          <line
            x1={padL}
            y1={padT + plotH}
            x2={padL + plotW}
            y2={padT + plotH}
            stroke="#3b4252"
            strokeWidth="1"
          />
          <polyline
            fill="none"
            stroke="#e06c75"
            strokeWidth="1.5"
            points={corePts.join(' ')}
          />
          <polyline
            fill="none"
            stroke="#56b6c2"
            strokeWidth="1.3"
            strokeDasharray="3 2"
            points={surfPts.join(' ')}
          />
          <text x={2} y={padT + 6} fill="#e06c75" fontSize="8">
            {fieldMeta.max.toFixed(0)}
          </text>
          <text x={2} y={padT + plotH} fill="#61afef" fontSize="8">
            {fieldMeta.min.toFixed(0)}
          </text>
          <text x={padL} y={h - 4} fill="#7f848e" fontSize="7.5">
            -120mm
          </text>
          <text x={padL + plotW * 0.44} y={h - 4} fill="#7f848e" fontSize="7.5">
            R5
          </text>
          <text x={padL + plotW - 28} y={h - 4} fill="#7f848e" fontSize="7.5">
            +120mm
          </text>
        </svg>
        <div className="flex items-center justify-between text-[8px] pt-0.5 text-[#7f848e]">
          <span className="text-[#e06c75]">━ Core Axis</span>
          <span className="text-[#56b6c2]">┈ Outer Skin</span>
          <span>t = {currentTime.toFixed(2)}s</span>
        </div>
      </div>
    );
  }, [probeMode, timeNorm, fieldId, modelId, fieldMeta, currentTime]);

  return (
    <>
      {/* VIEWPORT TOP-LEFT DIAGNOSTIC WATERMARK */}
      <div className="absolute top-2 left-2 z-10 font-mono-cae text-[10px] text-[#828997] leading-tight select-none pointer-events-none bg-[#181a1f]/85 p-2 border border-[#282c34]">
        <div className="text-[#abb2bf] font-bold text-[11px] mb-0.5">
          Salty Viewport
        </div>
        <div>ODB: {spec.fileName}</div>
        <div>Step: Quench_Transient (t = {currentTime.toFixed(3)} s)</div>
        <div>
          Field: {fieldMeta.shortName} - {fieldMeta.label} [{fieldMeta.unit}]
        </div>
        <div>
          Deformed Scale: {deformScale.toFixed(3)}{' '}
          {deformScale <= 1.001 ? '(Undistorted Mesh)' : '(Exaggerated Strain)'}
        </div>
        <div>
          Active Elems: {spec.elementsCount.toLocaleString()} (C3D8R) | Nodes:{' '}
          {spec.nodesCount.toLocaleString()}
        </div>
      </div>

      {/* VIEWPORT TOP-RIGHT CAD NAVIGATION CUBE */}
      <div className="absolute top-2 right-48 z-10 select-none">
        <div className="w-16 h-16 relative bg-[#1e222b]/85 border border-[#3b4252] shadow flex flex-col items-center justify-center font-mono-cae text-[9px] text-[#abb2bf]">
          <button
            type="button"
            onClick={() => onCameraPreset('TOP')}
            title="Top View (+Z)"
            className="absolute top-0 inset-x-3 text-[8px] text-[#61afef] font-bold hover:text-white cursor-pointer"
          >
            +Z (TOP)
          </button>
          <button
            type="button"
            onClick={() => onCameraPreset('BOTTOM')}
            title="Bottom View (-Z)"
            className="absolute bottom-0 inset-x-3 text-[8px] text-[#7f848e] hover:text-white cursor-pointer"
          >
            -Z (BOT)
          </button>
          <button
            type="button"
            onClick={() => onCameraPreset('FRONT')}
            title="Front View"
            className="absolute left-0.5 text-[8px] text-[#98c379] hover:text-white cursor-pointer"
          >
            -X
          </button>
          <button
            type="button"
            onClick={() => onCameraPreset('RIGHT')}
            title="Right View (+X)"
            className="absolute right-0.5 text-[8px] text-[#e06c75] hover:text-white cursor-pointer"
          >
            +X
          </button>
          <button
            type="button"
            onClick={() => onCameraPreset('ISO')}
            title="Isometric View (1,1,1)"
            className="font-bold text-[10px] text-white hover:text-[#61afef] px-1.5 py-0.5 cursor-pointer"
          >
            ISO
          </button>
        </div>
      </div>

      {/* AUTHENTIC CAE FRINGE / COLORBAR LEGEND */}
      {showContour && (
        <div className="absolute top-2 right-2 z-10 select-none bg-[#181a1f]/90 border border-[#3b4252] p-2 w-44 font-mono-cae text-[9.5px] shadow-lg pointer-events-auto">
          <div className="flex items-center justify-between font-bold text-[10.5px] text-[#abb2bf] tracking-wide border-b border-[#282c34] pb-1 mb-1.5">
            <span>
              {fieldMeta.shortName},{' '}
              {fieldMeta.id === 'NT11' ? 'Temp' : fieldMeta.id} [{fieldMeta.unit}]
            </span>
            <button
              type="button"
              onClick={onCycleColorMap}
              title="Cycle Spectrum Palette"
              className="text-[8.5px] text-[#61afef] hover:text-white font-normal"
            >
              PAL
            </button>
          </div>
          <div className="flex gap-2">
            {/* Banded or Continuous Spectrum Bar */}
            <button
              type="button"
              onClick={onToggleDiscreteBands}
              title="Click to toggle 9-Band Discrete vs Smooth Gradient"
              className="w-5 h-64 flex flex-col border border-[#000] shrink-0 overflow-hidden cursor-pointer"
            >
              {discreteBands ? (
                palette.bandsTopToBottom.map((hex, i) => (
                  <div
                    key={hex + i}
                    className="flex-1 w-full border-b border-[#181a1f] last:border-b-0"
                    style={{ backgroundColor: hex }}
                  />
                ))
              ) : (
                <div
                  className="w-full h-full"
                  style={{
                    background: `linear-gradient(to bottom, ${palette.bandsTopToBottom.join(
                      ', '
                    )})`,
                  }}
                />
              )}
            </button>
            {/* Exact Scientific Notation Ticks */}
            <div className="flex flex-col justify-between py-0.5 text-[#d1d5db] font-mono-cae text-[9px] leading-none">
              {ticks.map((tick, idx) => (
                <div key={idx} className="flex items-center gap-1">
                  <span className="text-[#5c6370]">—</span>
                  <span
                    className={
                      idx === 0
                        ? 'text-[#ef4444] font-bold'
                        : idx === 2
                        ? 'text-[#f59e0b]'
                        : idx === 4
                        ? 'text-[#84cc16]'
                        : idx === 6
                        ? 'text-[#06b6d4]'
                        : idx === 8
                        ? 'text-[#3b82f6] font-bold'
                        : ''
                    }
                  >
                    {tick}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2 pt-1.5 border-t border-[#282c34] text-[8.5px] text-[#7f848e] space-y-0.5">
            <div className="flex justify-between">
              <span>{fieldMeta.minLabel}:</span>
              <span className="text-[#61afef]">
                +{fieldMeta.min.toFixed(1)} {fieldMeta.unit}
              </span>
            </div>
            <div className="flex justify-between">
              <span>{fieldMeta.maxLabel}:</span>
              <span className="text-[#e06c75]">
                +{fieldMeta.max.toFixed(1)} {fieldMeta.unit}
              </span>
            </div>
            <div className="text-[#5c6370] text-[8px] pt-0.5">
              Spectrum:{' '}
              {discreteBands
                ? palette.name
                : palette.name.replace('9-band', 'Continuous')}
            </div>
          </div>
        </div>
      )}

      {/* VIEWPORT HIGH-PRECISION LEADER LINE PROBES (Live 3D-Projected SVG) */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        <svg
          ref={(el) => {
            overlayRefs.current.probeContainer = el;
          }}
          className="w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Axis of rotational symmetry label */}
          <g id="cae-axis-callout" opacity={showCsys ? '0.92' : '0'}>
            <line
              stroke="#e06c75"
              strokeDasharray="5 3"
              strokeWidth="1.1"
              x1="500"
              y1="52"
              x2="500"
              y2="140"
            />
            <rect
              fill="#181a1f"
              fillOpacity="0.92"
              height="16"
              stroke="#e06c75"
              strokeWidth="0.8"
              width="132"
              x="434"
              y="40"
            />
            <text
              fill="#e06c75"
              fontFamily="JetBrains Mono, monospace"
              fontSize="8.5"
              fontWeight="bold"
              textAnchor="middle"
              x="500"
              y="51"
            >
              AXIS OF ROT. SYMMETRY
            </text>
          </g>

          {/* Active Probes */}
          {probes.map((probe) => {
            // Dynamically format live scalar value on default Node 104 when time/field changes
            let dynamicSub = probe.sublabel;
            if (probe.id === 'probe-node-104') {
              const liveNorm = evaluateFieldNormalized(
                0.08,
                0.92,
                0.4,
                timeNorm,
                fieldId,
                modelId
              );
              const val = scalarFromNormalized(liveNorm, fieldId);
              dynamicSub = `${fieldMeta.shortName} = ${val.toFixed(1)} ${
                fieldMeta.unit
              } (${timeNorm < 0.1 ? 'SOLVUS' : 'QUENCHING'})`;
            }

            const visible =
              showNodeIds || probe.id.startsWith('probe-user-');

            return (
              <g
                key={probe.id}
                id={probe.id}
                style={{ display: visible ? 'inline' : 'none' }}
              >
                <circle
                  cx="0"
                  cy="0"
                  fill="#ffffff"
                  r="2.6"
                  stroke={probe.color}
                  strokeWidth="1.5"
                />
                <polyline
                  fill="none"
                  points="0,0 10,10 20,10"
                  stroke={probe.color}
                  strokeWidth="1"
                />
                <rect
                  fill="#181a1f"
                  fillOpacity="0.95"
                  height={probe.detail ? 38 : probe.kind === 'bc' ? 20 : 32}
                  stroke={probe.color}
                  strokeWidth="1"
                  width={probe.kind === 'bc' ? 186 : probe.detail ? 268 : 232}
                  x="0"
                  y="0"
                />
                <text
                  fill={probe.kind === 'bc' ? '#98c379' : '#abb2bf'}
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="9"
                  fontWeight="bold"
                  x="0"
                  y="0"
                >
                  {probe.label}
                </text>
                {probe.kind !== 'bc' && (
                  <text
                    fill={probe.color}
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="8.5"
                    x="0"
                    y="0"
                  >
                    {dynamicSub}
                  </text>
                )}
                {probe.detail && (
                  <text
                    fill="#9da5b4"
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="8"
                    x="0"
                    y="0"
                  >
                    {probe.detail}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* VIEWPORT BOTTOM-LEFT NATIVE 3D COORDINATE AXIS TRIAD (Live Rotating CSYS) */}
      {showCsys && (
        <div className="absolute bottom-2 left-2 z-10 select-none bg-[#181a1f]/85 border border-[#3b4252] p-1.5 font-mono-cae text-[9px]">
          <svg
            ref={(el) => {
              overlayRefs.current.csysSvg = el;
            }}
            className="w-16 h-16"
            fill="none"
            viewBox="0 0 70 70"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g id="csys-z">
              <line
                stroke="#61afef"
                strokeWidth="2"
                x1="34"
                y1="36"
                x2="34"
                y2="12"
              />
              <text
                fill="#61afef"
                fontFamily="JetBrains Mono, monospace"
                fontSize="9"
                fontWeight="bold"
                x="34"
                y="8"
                textAnchor="middle"
              >
                Z
              </text>
            </g>
            <g id="csys-x">
              <line
                stroke="#e06c75"
                strokeWidth="2"
                x1="34"
                y1="36"
                x2="56"
                y2="48"
              />
              <text
                fill="#e06c75"
                fontFamily="JetBrains Mono, monospace"
                fontSize="9"
                fontWeight="bold"
                x="60"
                y="51"
                textAnchor="middle"
              >
                X
              </text>
            </g>
            <g id="csys-y">
              <line
                stroke="#98c379"
                strokeWidth="2"
                x1="34"
                y1="36"
                x2="12"
                y2="48"
              />
              <text
                fill="#98c379"
                fontFamily="JetBrains Mono, monospace"
                fontSize="9"
                fontWeight="bold"
                x="8"
                y="51"
                textAnchor="middle"
              >
                Y
              </text>
            </g>
            <circle
              cx="34"
              cy="36"
              fill="#ffffff"
              r="2.4"
              stroke="#3b4252"
              strokeWidth="1"
            />
          </svg>
          <div className="text-center text-[#7f848e] text-[8px] pt-0.5 border-t border-[#282c34]">
            GLOBAL CSYS
          </div>
        </div>
      )}

      {/* Optional Axial Path Plot Mini-Chart */}
      {pathPlotSvg}

      {/* VIEWPORT BOTTOM-RIGHT INTERACTIVE PROBE & STEP CONTROL PALETTE */}
      <div className="absolute bottom-2 right-2 z-10 select-none flex items-center gap-1.5 bg-[#181a1f]/90 border border-[#3b4252] px-2 py-1 text-[10px] font-mono-cae text-[#abb2bf]">
        {/* Transient Step Controls */}
        <button
          type="button"
          onClick={() => onStepFrame(-1)}
          title="Previous Frame"
          className="p-0.5 hover:bg-[#282c34] text-[#abb2bf]"
        >
          <span className="material-symbols-outlined text-[13px]">
            skip_previous
          </span>
        </button>
        <button
          type="button"
          onClick={onTogglePlay}
          title={isPlaying ? 'Pause Transient Quench' : 'Play Transient Quench'}
          className={`p-0.5 hover:bg-[#282c34] ${
            isPlaying ? 'text-[#98c379]' : 'text-[#abb2bf]'
          }`}
        >
          <span className="material-symbols-outlined text-[13px]">
            {isPlaying ? 'pause' : 'play_arrow'}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onStepFrame(1)}
          title="Next Frame"
          className="p-0.5 hover:bg-[#282c34] text-[#abb2bf]"
        >
          <span className="material-symbols-outlined text-[13px]">
            skip_next
          </span>
        </button>

        <div className="h-3 w-[1px] bg-[#3b4252] mx-0.5" />

        <span className="text-[#5c6370]">Probe:</span>
        {(
          [
            { id: 'nodes', label: 'Nodes' },
            { id: 'elements', label: 'Elements' },
            { id: 'path', label: 'Path Plot' },
          ] as { id: ProbeMode; label: string }[]
        ).map((m) => {
          const active = probeMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectProbeMode(m.id)}
              className={`px-1.5 py-0.5 whitespace-nowrap border ${
                active
                  ? 'bg-[#282c34] text-[#61afef] border-[#3b4252]'
                  : 'border-transparent hover:bg-[#282c34] text-[#abb2bf]'
              }`}
            >
              {m.label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={onToggleProbeArmed}
          title="Click to arm single-click 3D probing (or hold Shift+Click)"
          className={`px-1.5 py-0.5 border whitespace-nowrap ${
            probeArmed
              ? 'bg-[#2b579a] border-[#61afef] text-white'
              : 'bg-[#181a1f] border-[#3b4252] text-[#7f848e] hover:text-white'
          }`}
        >
          {probeArmed ? 'Pick: ON' : 'Pick'}
        </button>

        <div className="h-3 w-[1px] bg-[#3b4252] mx-0.5" />

        <button
          className="p-1 hover:bg-[#282c34] text-[#abb2bf]"
          title="Clear User Probes"
          type="button"
          onClick={onClearUserProbes}
        >
          <span className="material-symbols-outlined text-[12px]">
            delete_sweep
          </span>
        </button>
        <button
          className="p-1 hover:bg-[#282c34] text-[#abb2bf]"
          title="Export CSV Query"
          type="button"
          onClick={onExportCsv}
        >
          <span className="material-symbols-outlined text-[12px]">
            download
          </span>
        </button>
      </div>
    </>
  );
};
