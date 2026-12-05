import React, {useState} from 'react';
import {Maximize2, Settings} from 'lucide-react';
import {Solar} from 'lunar-typescript';
import {formatTimeHHMMSS, getShichenByTimeStr} from '../data/meridianData';
import {MeridianAlarm, ShichenInfo, WeatherInfo} from '../types/meridian';

interface MiniCornerDockProps {
  now: Date;
  currentShichen: ShichenInfo;
  shichenList?: ShichenInfo[];
  weather: WeatherInfo | null;
  weatherCity: string;
  nextAlarm: MeridianAlarm | null;
  hourlyChimeEnabled: boolean;
  onRestore: () => void;
  onOpenSettings?: () => void;
}

export const MiniCornerDock: React.FC<MiniCornerDockProps> = ({
  now,
  currentShichen,
  shichenList,
  weather,
  weatherCity,
  nextAlarm,
  hourlyChimeEnabled,
  onRestore,
  onOpenSettings,
}) => {
  const [hovered, setHovered] = useState(false);
  const isDesktop = Boolean(window.meridianDesktop);
  const nextShichen = nextAlarm
    ? getShichenByTimeStr(nextAlarm.time, shichenList)
    : null;
  const solar = Solar.fromDate(now);
  const lunar = solar.getLunar();

  const handleMouseEnter = () => {
    setHovered(true);
    window.meridianDesktop?.setCornerDockHover?.(true);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    window.meridianDesktop?.setCornerDockHover?.(false);
  };

  return (
    <div
      className={`fixed z-40 flex flex-col items-end ${
        isDesktop ? 'bottom-1.5 right-1.5' : 'bottom-3 right-3'
      }`}
      style={{WebkitAppRegion: 'no-drag'} as React.CSSProperties}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* 悬停悬浮卡片：提示当前时辰、经脉宜忌、阴阳历、天气与下一闹钟 */}
      {hovered && (
        <div className="mb-2 w-76 rounded-xl bg-white border border-black/12 shadow-xl p-4 text-left transition-opacity duration-150">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-serif-sc text-2xl font-bold text-[#B83B2A]">
                {currentShichen.branch}时
              </span>
              <span className="font-mono-tabular text-xs text-[#5B616A]">
                {currentShichen.hoursLabel}
              </span>
            </div>
            <span className="font-mono-tabular text-sm font-semibold text-[#181A1D]">
              {formatTimeHHMMSS(now)}
            </span>
          </div>

          <div className="mt-1.5 text-sm font-semibold text-[#181A1D]">
            {currentShichen.meridian}
          </div>
          <div className="mt-0.5 text-xs text-[#5B616A]">
            {`${currentShichen.elementDisplay} · ${currentShichen.tone}音 · 天干${currentShichen.stem} · 流注第${currentShichen.flowOrder}`}
          </div>

          <div className="mt-2.5 pt-2.5 border-t border-black/8 space-y-1 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#2E6295] font-medium">阳历</span>
              <span className="font-mono-tabular text-[#181A1D]">
                {`${solar.getYear()}年${solar.getMonth()}月${solar.getDay()}日 星期${solar.getWeekInChinese()}`}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#B83B2A] font-medium">阴历</span>
              <span className="text-[#181A1D]">
                {`${lunar.getYearInGanZhi()}(${lunar.getYearShengXiao()})年 ${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`}
              </span>
            </div>
          </div>

          <p className="mt-2.5 pt-2.5 border-t border-black/8 text-xs text-[#3A3F47] leading-relaxed">
            {currentShichen.detailNote}
          </p>

          <div className="mt-2.5 pt-2.5 border-t border-black/8 space-y-1 text-xs">
            <div className="flex items-center justify-between text-[#181A1D]">
              <span className="text-[#5B616A]">当地天气</span>
              {weather ? (
                <span className="font-mono-tabular font-medium">
                  {`${weather.cityName} · ${weather.conditionText} ${weather.temperature}°C`}
                  {typeof weather.tempMin === 'number' &&
                  typeof weather.tempMax === 'number'
                    ? ` (${weather.tempMin}°~${weather.tempMax}°)`
                    : ''}
                </span>
              ) : (
                <span className="text-[#8C9199]">{`${weatherCity} · 获取中`}</span>
              )}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#5B616A]">下一闹钟</span>
              <span className="font-mono-tabular font-medium text-[#B83B2A]">
                {nextAlarm && nextShichen
                  ? `${nextAlarm.time} · ${nextShichen.shortMeridian}`
                  : '暂无启用闹钟'}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#5B616A]">整时辰报时</span>
              <span className="text-[#181A1D]">
                {hourlyChimeEnabled ? '已开启' : '未开启'}
              </span>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-black/8 flex items-center justify-between gap-2 text-[11px]">
            <span className="text-[#8C9199]">点击浮条展开圆形罗盘</span>
            {onOpenSettings && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenSettings();
                }}
                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-black/12 text-[#5B616A] hover:text-[#B83B2A] hover:border-[#B83B2A]/40 cursor-pointer"
              >
                <Settings className="w-3 h-3" />
                设置
              </button>
            )}
          </div>
        </div>
      )}

      {/* 右下角迷你状态条（类似输入法位置） */}
      <button
        type="button"
        onClick={onRestore}
        title="点击还原完整罗盘闹钟"
        className="flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-white/95 backdrop-blur-md border border-black/14 shadow-lg hover:border-[#B83B2A] transition-colors cursor-pointer"
      >
        <span className="font-serif-sc text-base font-bold text-[#B83B2A] leading-none">
          {currentShichen.branch}
        </span>
        <span className="text-xs font-medium text-[#181A1D] whitespace-nowrap">
          {currentShichen.shortMeridian}
        </span>
        <span className="text-black/20" aria-hidden="true">
          |
        </span>
        <span className="font-mono-tabular text-xs font-semibold text-[#181A1D]">
          {formatTimeHHMMSS(now).slice(0, 5)}
        </span>
        {weather && (
          <>
            <span className="text-black/20" aria-hidden="true">
              |
            </span>
            <span className="font-mono-tabular text-xs text-[#5B616A] whitespace-nowrap">
              {`${weather.conditionText} ${weather.temperature}°C`}
            </span>
          </>
        )}
        <Maximize2 className="w-3.5 h-3.5 text-[#5B616A] ml-0.5 shrink-0" />
      </button>
    </div>
  );
};
