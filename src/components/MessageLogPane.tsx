import React, { useEffect, useRef, useState } from 'react';
import { FIELD_METADATA } from '../cae/physicsData';
import { CursorReadout, FieldId, LogEntry } from '../cae/types';

interface MessageLogPaneProps {
  open: boolean;
  logs: LogEntry[];
  cursor: CursorReadout;
  activeField: FieldId;
  onClearLogs: () => void;
  onExportLogs: () => void;
  onCommand: (cmd: string) => void;
}

export const MessageLogPane: React.FC<MessageLogPaneProps> = ({
  open,
  logs,
  cursor,
  activeField,
  onClearLogs,
  onExportLogs,
  onCommand,
}) => {
  const [cmdInput, setCmdInput] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const fMeta = FIELD_METADATA[activeField];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const submitCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = cmdInput.trim();
    if (!trimmed) return;
    onCommand(trimmed);
    setCmdInput('');
  };

  const formatCoord = (val: number) =>
    `${val >= 0 ? '+' : ''}${val.toFixed(3)} mm`;

  return (
    <>
      {/* 5. CAE TERMINAL / MESSAGE LOG PANE */}
      {open && (
        <div className="h-24 bg-[#16181d] border-t border-[#2d3139] flex flex-col shrink-0 text-[10px] font-mono-cae select-text">
          <div className="h-5 bg-[#21252b] border-b border-[#282c34] flex items-center justify-between px-2 text-[#7f848e] shrink-0 select-none">
            <div className="flex items-center gap-2">
              <span className="font-bold uppercase text-[9.5px] text-[#abb2bf]">
                Message Area / Solver Diagnostics
              </span>
              <span className="text-[#98c379]">
                • CALCULIX CCX SOLVER 2.21 READY
              </span>
            </div>
            <div className="flex items-center gap-2 text-[9px]">
              <button
                className="hover:text-white"
                type="button"
                onClick={onClearLogs}
              >
                Clear
              </button>
              <span>|</span>
              <button
                className="hover:text-white"
                type="button"
                onClick={onExportLogs}
              >
                Export Log
              </button>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto cae-scroll px-2 py-1 space-y-0.5 leading-tight text-[#828997]"
          >
            {logs.map((entry) => (
              <div
                key={entry.id}
                className={
                  entry.tone === 'success'
                    ? 'text-[#98c379]'
                    : entry.tone === 'accent'
                    ? 'text-[#61afef]'
                    : entry.tone === 'warn'
                    ? 'text-[#e5c07b]'
                    : 'text-[#828997]'
                }
              >
                {entry.text}
              </div>
            ))}
          </div>

          {/* Interactive CLI prompt */}
          <form
            onSubmit={submitCommand}
            className="h-5 border-t border-[#21252b] bg-[#13151a] flex items-center px-2 gap-1.5 shrink-0"
          >
            <span className="text-[#61afef] font-bold">&gt;&gt;&gt;</span>
            <input
              type="text"
              value={cmdInput}
              onChange={(e) => setCmdInput(e.target.value)}
              placeholder="ccx command (e.g. plot mises, slice on, frame 20, iso, help)..."
              className="flex-1 bg-transparent text-[#abb2bf] placeholder-[#4b5263] text-[10px] outline-none font-mono-cae"
            />
          </form>
        </div>
      )}

      {/* 6. NATIVE WORKSTATION STATUS BAR */}
      <div className="h-5 bg-[#1c1f26] border-t border-[#282c34] flex items-center justify-between px-2 text-[9.5px] font-mono-cae text-[#7f848e] shrink-0 select-none">
        <div className="flex items-center gap-3 truncate">
          <span className="text-[#98c379] font-semibold">READY</span>
          <span>|</span>
          <span>
            <strong className="text-[#abb2bf]">Rotate:</strong> MB1
          </span>
          <span>
            <strong className="text-[#abb2bf]">Pan:</strong> MB2 / MB3
          </span>
          <span>
            <strong className="text-[#abb2bf]">Zoom:</strong> Wheel
          </span>
          <span>
            <strong className="text-[#abb2bf]">Probe:</strong> Shift+MB1
          </span>
          {cursor.active && (
            <>
              <span>|</span>
              <span className="text-[#61afef]">
                Node #{cursor.nodeId}: {cursor.scalarValue.toFixed(2)}{' '}
                {fMeta.unit}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-[#abb2bf]">
            X: {cursor.active ? formatCoord(cursor.xMm) : '+0.000 mm'}
          </span>
          <span className="text-[#abb2bf]">
            Y: {cursor.active ? formatCoord(cursor.yMm) : '+0.000 mm'}
          </span>
          <span className="text-[#abb2bf]">
            Z: {cursor.active ? formatCoord(cursor.zMm) : '+120.000 mm'}
          </span>
          <span className="hidden md:inline">|</span>
          <span className="hidden md:inline">
            UNITS: SI (mm, N, s, °C, MPa)
          </span>
          <span className="hidden sm:inline">|</span>
          <span className="hidden sm:inline text-[#61afef]">
            CalculiX Core v2.21
          </span>
        </div>
      </div>
    </>
  );
};
