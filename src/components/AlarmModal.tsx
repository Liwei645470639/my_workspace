import React, {useState} from 'react';
import {Volume2, X} from 'lucide-react';
import {WEEKDAY_NAMES, getShichenByTimeStr} from '../data/meridianData';
import {MeridianAlarm, ShichenInfo, SoundType} from '../types/meridian';
import {soundEngine} from '../utils/soundEngine';

interface AlarmModalProps {
  initialAlarm?: MeridianAlarm | null;
  initialShichen?: ShichenInfo | null;
  shichenList?: ShichenInfo[];
  defaultSound: SoundType;
  volume: number;
  onSave: (alarmData: Omit<MeridianAlarm, 'id'>, existingId?: string) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
}

export const AlarmModal: React.FC<AlarmModalProps> = ({
  initialAlarm,
  initialShichen,
  shichenList,
  defaultSound,
  volume,
  onSave,
  onDelete,
  onClose,
}) => {
  const defaultTime = initialAlarm
    ? initialAlarm.time
    : initialShichen
      ? `${String(initialShichen.startHour).padStart(2, '0')}:00`
      : '07:00';

  const [time, setTime] = useState(defaultTime);
  const derivedShichen = getShichenByTimeStr(time, shichenList);

  const [label, setLabel] = useState(
    initialAlarm?.label ??
      (initialShichen
        ? `${initialShichen.shortMeridian} · 养生提醒`
        : `${derivedShichen.shortMeridian} · 养生提醒`),
  );
  const [repeatDays, setRepeatDays] = useState<number[]>(
    initialAlarm?.repeatDays ?? [0, 1, 2, 3, 4, 5, 6],
  );
  const [soundType, setSoundType] = useState<SoundType>(
    initialAlarm?.soundType ?? defaultSound,
  );
  const [enabled, setEnabled] = useState<boolean>(
    initialAlarm ? initialAlarm.enabled : true,
  );
  const [labelEdited, setLabelEdited] = useState(Boolean(initialAlarm));

  const handleTimeChange = (newTime: string) => {
    setTime(newTime);
    if (!labelEdited) {
      const shichen = getShichenByTimeStr(newTime, shichenList);
      setLabel(`${shichen.shortMeridian} · 养生提醒`);
    }
  };

  const toggleDay = (day: number) => {
    setRepeatDays((prev) =>
      prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day].sort((a, b) => a - b),
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!time) return;
    onSave(
      {
        time,
        shichenId: derivedShichen.id,
        label: label.trim() || derivedShichen.shortMeridian,
        enabled,
        repeatDays,
        soundType,
      },
      initialAlarm?.id,
    );
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${
        window.meridianDesktop ? 'bg-transparent' : 'bg-black/35 backdrop-blur-[2px]'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="alarm-modal-title"
    >
      <div className="w-full max-w-md bg-white rounded-xl border border-black/10 shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-black/8 flex items-center justify-between">
          <div>
            <h2
              id="alarm-modal-title"
              className="text-base font-semibold text-[#181A1D]"
            >
              {initialAlarm ? '编辑经脉闹钟' : '新建经脉闹钟'}
            </h2>
            <p className="text-xs text-[#5B616A] mt-0.5">
              {`${derivedShichen.branch}时 (${derivedShichen.hoursLabel}) · ${derivedShichen.meridian} · ${derivedShichen.elementDisplay}音${derivedShichen.tone}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭弹窗"
            className="p-2 text-[#5B616A] hover:text-[#181A1D] rounded-md hover:bg-black/5 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label
              htmlFor="alarm-time-input"
              className="block text-xs font-medium text-[#5B616A] mb-1.5"
            >
              闹钟时间（24小时制）
            </label>
            <input
              id="alarm-time-input"
              type="time"
              value={time}
              onChange={(e) => handleTimeChange(e.target.value)}
              className="w-full px-3.5 py-2.5 text-2xl font-mono-tabular font-semibold rounded-lg border border-black/15 bg-[#F9F8F6] text-[#181A1D] focus:outline-none focus:border-[#B83B2A]"
              required
            />
            <p className="mt-1.5 text-xs text-[#5B616A]">
              {derivedShichen.advice}
            </p>
          </div>

          <div>
            <label
              htmlFor="alarm-label-input"
              className="block text-xs font-medium text-[#5B616A] mb-1.5"
            >
              提醒标签
            </label>
            <input
              id="alarm-label-input"
              type="text"
              value={label}
              onChange={(e) => {
                setLabel(e.target.value);
                setLabelEdited(true);
              }}
              placeholder="例如：胆经 · 准备入睡"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-black/15 bg-white text-[#181A1D] focus:outline-none focus:border-[#B83B2A]"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[#5B616A] mb-2">
              重复周期（不选则为单次闹钟）
            </span>
            <div className="grid grid-cols-7 gap-1.5">
              {WEEKDAY_NAMES.map((name, idx) => {
                const active = repeatDays.includes(idx);
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => toggleDay(idx)}
                    className={`py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#181A1D] text-white border-[#181A1D]'
                        : 'bg-[#F9F8F6] text-[#5B616A] border-black/10 hover:text-[#181A1D]'
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="alarm-sound-select"
                className="text-xs font-medium text-[#5B616A]"
              >
                铃声风格
              </label>
              <button
                type="button"
                onClick={() =>
                  soundEngine.playOnce(soundType, derivedShichen.tone, volume)
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-[#B83B2A] hover:underline cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                试听铃声
              </button>
            </div>
            <select
              id="alarm-sound-select"
              value={soundType}
              onChange={(e) => setSoundType(e.target.value as SoundType)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-black/15 bg-white text-[#181A1D] focus:outline-none focus:border-[#B83B2A]"
            >
              <option value="wuyin">
                五音随经（自动匹配{derivedShichen.tone}音调律）
              </option>
              <option value="chime">古刹清磬（悠扬单磬泛音）</option>
              <option value="guzheng">雅韵拨弦（柔和五声音阶）</option>
            </select>
          </div>

          {initialAlarm && (
            <div className="flex items-center justify-between py-2 border-t border-black/8">
              <span className="text-xs font-medium text-[#5B616A]">
                闹钟状态
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                onClick={() => setEnabled((v) => !v)}
                className="inline-flex items-center gap-2 text-xs font-medium text-[#181A1D] cursor-pointer"
              >
                <span>{enabled ? '已开启' : '已暂停'}</span>
                <span
                  className={`w-10 h-5.5 rounded-full transition-colors relative block ${
                    enabled ? 'bg-[#B83B2A]' : 'bg-black/18'
                  }`}
                >
                  <span
                    className={`block w-4.5 h-4.5 rounded-full bg-white shadow-sm transition-transform absolute top-0.5 ${
                      enabled ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </span>
              </button>
            </div>
          )}

          <div className="pt-2 flex items-center justify-between gap-3 border-t border-black/8">
            {initialAlarm && onDelete ? (
              <button
                type="button"
                onClick={() => onDelete(initialAlarm.id)}
                className="px-4 py-2 text-sm font-medium text-[#B83B2A] hover:bg-[#B83B2A]/8 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                删除
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-[#5B616A] hover:text-[#181A1D] rounded-md border border-black/12 bg-white hover:bg-[#F9F8F6] transition-colors cursor-pointer whitespace-nowrap"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-medium text-white bg-[#B83B2A] hover:bg-[#9E3122] rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                保存
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
