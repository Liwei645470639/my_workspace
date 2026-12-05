import React from 'react';
import {BellRing} from 'lucide-react';
import {getShichenByTimeStr} from '../data/meridianData';
import {MeridianAlarm, ShichenInfo} from '../types/meridian';

interface RingingOverlayProps {
  alarm: MeridianAlarm;
  shichenList?: ShichenInfo[];
  onDismiss: () => void;
  onSnooze: () => void;
}

export const RingingOverlay: React.FC<RingingOverlayProps> = ({
  alarm,
  shichenList,
  onDismiss,
  onSnooze,
}) => {
  const shichen = getShichenByTimeStr(alarm.time, shichenList);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${
        window.meridianDesktop ? 'bg-transparent' : 'bg-[#181A1D]/60 backdrop-blur-sm'
      }`}
      role="alertdialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md bg-[#F9F8F6] rounded-2xl border border-black/10 shadow-2xl p-8 text-center">
        <div className="w-12 h-12 mx-auto rounded-full bg-[#B83B2A]/12 text-[#B83B2A] flex items-center justify-center mb-4">
          <BellRing className="w-6 h-6" />
        </div>
        <p className="text-xs font-medium text-[#5B616A]">
          {`${shichen.branch}时 (${shichen.hoursLabel}) · ${shichen.meridian}`}
        </p>
        <div className="mt-2 text-5xl font-mono-tabular font-semibold text-[#181A1D]">
          {alarm.time}
        </div>
        <h2 className="mt-3 text-lg font-semibold text-[#181A1D]">
          {alarm.label}
        </h2>
        <p className="mt-1.5 text-sm text-[#5B616A]">{shichen.advice}</p>

        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onSnooze}
            className="px-5 py-2.5 text-sm font-medium text-[#181A1D] bg-white border border-black/15 rounded-lg hover:bg-black/5 transition-colors cursor-pointer whitespace-nowrap"
          >
            小睡 5 分钟
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="px-6 py-2.5 text-sm font-medium text-white bg-[#B83B2A] hover:bg-[#9E3122] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            关闭闹钟
          </button>
        </div>
      </div>
    </div>
  );
};
