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
      {/* 5. CAE MESSAGE LOG PANE */}
      {open && (
        <div className="h-24 bg-[#1c1e21] border-t border-[#141517] flex flex-col shrink-0 text-[10px] font-mono-cae select-text">
          <div className="h-5 bg-[#25272a] border-b border-[#18191b] flex items-center justify-between px-2 text-[#92969f] shrink-0 select-none">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[10px] text-[#d8dbe0]">
                Message Log
              </span>
            </div>
            <div className="flex items-center gap-2 text-[9.5px]">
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
            className="flex-1 overflow-y-auto cae-scroll px-2 py-1 space-y-0.5 leading-tight text-[#b8bcc4]"
          >
            {logs.map((entry) => (
              <div
                key={entry.id}
                className={
                  entry.tone === 'success'
                    ? 'text-[#c8ccd2]'
                    : entry.tone === 'accent'
                    ? 'text-[#93b0cc]'
                    : entry.tone === 'warn'
                    ? 'text-[#c4ab74]'
                    : 'text-[#a4a8b0]'
                }
              >
                {entry.text}
              </div>
            ))}
          </div>

          {/* Command input */}
          <form
            onSubmit={submitCommand}
            className="h-5 border-t border-[#2b2d30] bg-[#191b1e] flex items-center px-2 gap-1.5 shrink-0"
          >
            <span className="text-[#92969f]">Command:</span>
            <input
              type="text"
              value={cmdInput}
              onChange={(e) => setCmdInput(e.target.value)}
              placeholder="plot nt11 | slice on | frame 20 | iso | help"
              className="flex-1 bg-transparent text-[#d8dbe0] placeholder-[#5c6068] text-[10px] outline-none font-mono-cae"
            />
          </form>
        </div>
      )}

      {/* 6. WORKSTATION STATUS BAR */}
      <div className="h-5 bg-[#25272a] border-t border-[#3e4147] flex items-center justify-between px-2 text-[9.5px] font-mono-cae text-[#92969f] shrink-0 select-none">
        <div className="flex items-center gap-2.5 truncate">
          <span className="text-[#c8ccd2] font-semibold">Ready</span>
          <span>|</span>
          <span>
            <strong className="text-[#c8ccd2]">Orbit:</strong> MB1
          </span>
          <span>
            <strong className="text-[#c8ccd2]">Pan:</strong> MB2 / MB3
          </span>
          <span>
            <strong className="text-[#c8ccd2]">Zoom:</strong> Wheel
          </span>
          <span>
            <strong className="text-[#c8ccd2]">Probe:</strong> Shift+MB1
          </span>
          {cursor.active && (
            <>
              <span>|</span>
              <span className="text-[#d8dbe0]">
                Node #{cursor.nodeId}: {cursor.scalarValue.toFixed(2)}{' '}
                {fMeta.unit}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-[#c8ccd2]">
            X: {cursor.active ? formatCoord(cursor.xMm) : '+0.000 mm'}
          </span>
          <span className="text-[#c8ccd2]">
            Y: {cursor.active ? formatCoord(cursor.yMm) : '+0.000 mm'}
          </span>
          <span className="text-[#c8ccd2]">
            Z: {cursor.active ? formatCoord(cursor.zMm) : '+120.000 mm'}
          </span>
          <span className="hidden md:inline">|</span>
          <span className="hidden md:inline">Units: SI (mm, N, s, C, MPa)</span>
          <span className="hidden sm:inline">|</span>
          <span className="hidden sm:inline text-[#92969f]">
            Salty Core 2.21
          </span>
        </div>
      </div>
    </>
  );
};
