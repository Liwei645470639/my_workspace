import React, {useMemo, useState} from 'react';
import {ChevronLeft, ChevronRight} from 'lucide-react';
import {HolidayUtil, Lunar, LunarYear, Solar, SolarMonth} from 'lunar-typescript';

interface PerpetualCalendarViewProps {
  today: Date;
}

const WEEK_HEADERS = ['日', '一', '二', '三', '四', '五', '六'];

export const PerpetualCalendarView: React.FC<PerpetualCalendarViewProps> = ({
  today,
}) => {
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth() + 1);
  const [selectedYmd, setSelectedYmd] = useState(() => ({
    year: today.getFullYear(),
    month: today.getMonth() + 1,
    day: today.getDate(),
  }));

  // 阴历 -> 阳历 转换器输入状态
  const initialLunar = useMemo(() => Lunar.fromDate(today), [today]);
  const [lookupLunarYear, setLookupLunarYear] = useState(initialLunar.getYear());
  const [lookupLunarMonth, setLookupLunarMonth] = useState(
    initialLunar.getMonth(),
  );
  const [lookupLunarDay, setLookupLunarDay] = useState(initialLunar.getDay());
  const [lookupError, setLookupError] = useState<string | null>(null);

  const monthCells = useMemo(() => {
    const solarMonth = SolarMonth.fromYm(viewYear, viewMonth);
    const days = solarMonth.getDays();
    const firstWeekDay = days[0].getWeek(); // 0 = Sun ... 6 = Sat

    // 补齐月初前的上月空白格，以及月末后的下月日期，构成完整 6x7 或 5x7 网格
    const cells: Array<{solar: Solar; isCurrentMonth: boolean}> = [];
    for (let i = firstWeekDay; i > 0; i--) {
      cells.push({
        solar: days[0].nextDay(-i),
        isCurrentMonth: false,
      });
    }
    for (const d of days) {
      cells.push({solar: d, isCurrentMonth: true});
    }
    const remainder = cells.length % 7;
    if (remainder !== 0) {
      const last = days[days.length - 1];
      for (let i = 1; i <= 7 - remainder; i++) {
        cells.push({
          solar: last.nextDay(i),
          isCurrentMonth: false,
        });
      }
    }
    return cells;
  }, [viewYear, viewMonth]);

  const selectedInfo = useMemo(() => {
    const solar = Solar.fromYmd(
      selectedYmd.year,
      selectedYmd.month,
      selectedYmd.day,
    );
    const lunar = solar.getLunar();
    const holiday = HolidayUtil.getHoliday(
      selectedYmd.year,
      selectedYmd.month,
      selectedYmd.day,
    );
    const nextJieQi = lunar.getNextJieQi(false);
    const currentJieQi = lunar.getCurrentJieQi();

    return {
      solar,
      lunar,
      holiday,
      currentJieQi,
      nextJieQi,
      dayYi: lunar.getDayYi(),
      dayJi: lunar.getDayJi(),
    };
  }, [selectedYmd]);

  const availableLunarMonths = useMemo(() => {
    const ly = LunarYear.fromYear(lookupLunarYear);
    return ly.getMonthsInYear();
  }, [lookupLunarYear]);

  const goToMonth = (delta: number) => {
    const sm = SolarMonth.fromYm(viewYear, viewMonth).next(delta);
    setViewYear(sm.getYear());
    setViewMonth(sm.getMonth());
  };

  const jumpToToday = () => {
    const y = today.getFullYear();
    const m = today.getMonth() + 1;
    const d = today.getDate();
    setViewYear(y);
    setViewMonth(m);
    setSelectedYmd({year: y, month: m, day: d});
  };

  const handleSolarInputChange = (value: string) => {
    if (!value) return;
    const [yStr, mStr, dStr] = value.split('-');
    const y = Number.parseInt(yStr, 10);
    const m = Number.parseInt(mStr, 10);
    const d = Number.parseInt(dStr, 10);
    if (!y || !m || !d) return;
    setViewYear(y);
    setViewMonth(m);
    setSelectedYmd({year: y, month: m, day: d});
  };

  const handleLunarToSolarLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    try {
      const lunar = Lunar.fromYmd(
        lookupLunarYear,
        lookupLunarMonth,
        lookupLunarDay,
      );
      const solar = lunar.getSolar();
      setViewYear(solar.getYear());
      setViewMonth(solar.getMonth());
      setSelectedYmd({
        year: solar.getYear(),
        month: solar.getMonth(),
        day: solar.getDay(),
      });
    } catch {
      setLookupError('该阴历月份不存在所选日期（如小月无三十），请调整后重试');
    }
  };

  const todayYmdStr = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
  const selectedSolarStr = `${selectedYmd.year}-${String(
    selectedYmd.month,
  ).padStart(2, '0')}-${String(selectedYmd.day).padStart(2, '0')}`;

  return (
    <section className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8">
      {/* 顶部标题与年月控制 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-black/10">
        <div>
          <h1 className="text-xl font-semibold text-[#181A1D]">
            阴阳历万年历
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-[#5B616A]">
            上方数字为阳历（公历），下方汉字为阴历（农历）、二十四节气及传统节日。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => goToMonth(-1)}
            aria-label="上一月"
            className="p-2 rounded-md border border-black/12 bg-white hover:bg-[#F3F1EC] text-[#181A1D] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <select
            aria-label="选择年份"
            value={viewYear}
            onChange={(e) => setViewYear(Number.parseInt(e.target.value, 10))}
            className="px-3 py-1.5 text-sm font-mono-tabular font-medium rounded-md border border-black/12 bg-white text-[#181A1D]"
          >
            {Array.from({length: 150}, (_, idx) => 1920 + idx).map((y) => (
              <option key={y} value={y}>
                {`${y}年`}
              </option>
            ))}
          </select>

          <select
            aria-label="选择月份"
            value={viewMonth}
            onChange={(e) => setViewMonth(Number.parseInt(e.target.value, 10))}
            className="px-3 py-1.5 text-sm font-mono-tabular font-medium rounded-md border border-black/12 bg-white text-[#181A1D]"
          >
            {Array.from({length: 12}, (_, idx) => idx + 1).map((m) => (
              <option key={m} value={m}>
                {`${m}月`}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => goToMonth(1)}
            aria-label="下一月"
            className="p-2 rounded-md border border-black/12 bg-white hover:bg-[#F3F1EC] text-[#181A1D] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={jumpToToday}
            className="px-3.5 py-1.5 text-xs font-medium rounded-md border border-black/14 bg-white hover:border-[#B83B2A] hover:text-[#B83B2A] text-[#181A1D] transition-colors cursor-pointer whitespace-nowrap"
          >
            回到今天
          </button>
        </div>
      </div>

      {/* 主区域：左侧月历网格 + 右侧阳历/阴历分明详情 */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* 左侧月历网格 */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-black/10 overflow-hidden">
          <div className="px-4 py-2.5 bg-[#F6F4EF] border-b border-black/8 flex items-center justify-between text-xs text-[#5B616A]">
            <span>阳历（上方数字）与阴历（下方汉字）对照月历</span>
            <div className="flex items-center gap-3">
              <span className="text-[#B83B2A]">节气 / 初一</span>
              <span className="text-[#2E6295]">假日休 / 调休班</span>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-black/8 bg-[#FCFBFA]">
            {WEEK_HEADERS.map((w, idx) => (
              <div
                key={w}
                className={`py-2.5 text-center text-xs font-medium ${
                  idx === 0 || idx === 6 ? 'text-[#B83B2A]' : 'text-[#5B616A]'
                }`}
              >
                {`周${w}`}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-black/6">
            {monthCells.map(({solar, isCurrentMonth}) => {
              const y = solar.getYear();
              const m = solar.getMonth();
              const d = solar.getDay();
              const lunar = solar.getLunar();
              const holiday = HolidayUtil.getHoliday(y, m, d);

              const ymdKey = `${y}-${m}-${d}`;
              const isToday = ymdKey === todayYmdStr;
              const isSelected =
                y === selectedYmd.year &&
                m === selectedYmd.month &&
                d === selectedYmd.day;
              const isWeekend = solar.getWeek() === 0 || solar.getWeek() === 6;

              const jieQi = lunar.getJieQi();
              const lunarFestivals = lunar.getFestivals();
              const solarFestivals = solar.getFestivals();
              const isFirstLunarDay = lunar.getDay() === 1;

              let subLabel = lunar.getDayInChinese();
              let subTone: 'normal' | 'accent' | 'solar' = 'normal';

              if (lunarFestivals.length > 0) {
                subLabel = lunarFestivals[0];
                subTone = 'accent';
              } else if (jieQi) {
                subLabel = jieQi;
                subTone = 'accent';
              } else if (solarFestivals.length > 0) {
                subLabel = solarFestivals[0];
                subTone = 'solar';
              } else if (isFirstLunarDay) {
                subLabel = `${lunar.getMonthInChinese()}月`;
                subTone = 'accent';
              }

              return (
                <button
                  key={ymdKey}
                  type="button"
                  onClick={() => {
                    setSelectedYmd({year: y, month: m, day: d});
                    if (!isCurrentMonth) {
                      setViewYear(y);
                      setViewMonth(m);
                    }
                  }}
                  className={`relative min-h-[68px] sm:min-h-[76px] p-1.5 sm:p-2 flex flex-col items-center justify-center transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#FFF3F1] ring-2 ring-inset ring-[#B83B2A]'
                      : isToday
                        ? 'bg-[#F8EFE0]/70 hover:bg-[#F8EFE0]'
                        : isCurrentMonth
                          ? 'bg-white hover:bg-[#F9F8F6]'
                          : 'bg-[#FAF9F7] opacity-45 hover:opacity-75'
                  }`}
                >
                  {holiday && (
                    <span
                      className={`absolute top-1 right-1.5 text-[10px] font-medium ${
                        holiday.isWork() ? 'text-[#5B616A]' : 'text-[#2E6295]'
                      }`}
                    >
                      {holiday.isWork() ? '班' : '休'}
                    </span>
                  )}

                  {isToday && (
                    <span className="absolute top-1 left-1.5 text-[10px] font-semibold text-[#B83B2A]">
                      今
                    </span>
                  )}

                  {/* 阳历数字 */}
                  <span
                    className={`font-mono-tabular text-base sm:text-lg font-semibold leading-tight ${
                      isSelected || isToday
                        ? 'text-[#B83B2A]'
                        : isWeekend
                          ? 'text-[#9E3122]'
                          : 'text-[#181A1D]'
                    }`}
                  >
                    {d}
                  </span>

                  {/* 阴历 / 节气 / 节日 */}
                  <span
                    className={`mt-1 text-[11px] leading-tight truncate max-w-full ${
                      subTone === 'accent'
                        ? 'text-[#B83B2A] font-medium'
                        : subTone === 'solar'
                          ? 'text-[#2E6295] font-medium'
                          : 'text-[#686E78]'
                    }`}
                  >
                    {subLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 右侧：阳历 vs 阴历分明对照详情 & 互查工具 */}
        <aside className="lg:col-span-4 space-y-6">
          {/* 阳历信息块 */}
          <div className="p-5 rounded-xl bg-white border border-black/10 space-y-4">
            <div className="pb-4 border-b border-black/8">
              <div className="text-xs font-medium text-[#2E6295]">
                阳历（公历）
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="font-mono-tabular text-2xl font-semibold text-[#181A1D]">
                  {`${selectedInfo.solar.getYear()}年${selectedInfo.solar.getMonth()}月${selectedInfo.solar.getDay()}日`}
                </span>
                <span className="text-sm font-medium text-[#181A1D]">
                  {`星期${selectedInfo.solar.getWeekInChinese()}`}
                </span>
              </div>
              <div className="mt-1 text-xs text-[#5B616A] flex flex-wrap gap-2">
                <span>{`${selectedInfo.solar.getXingZuo()}座`}</span>
                {selectedInfo.solar.getFestivals().length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#2E6295]">
                      {selectedInfo.solar.getFestivals().join(' / ')}
                    </span>
                  </>
                )}
                {selectedInfo.holiday && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {`${selectedInfo.holiday.getName()}${
                        selectedInfo.holiday.isWork() ? '（调休上班）' : '（假期）'
                      }`}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* 阴历信息块 */}
            <div className="pb-4 border-b border-black/8">
              <div className="text-xs font-medium text-[#B83B2A]">
                阴历（农历 · 干支节气）
              </div>
              <div className="mt-1 font-serif-sc text-2xl font-bold text-[#B83B2A]">
                {`${selectedInfo.lunar.getMonthInChinese()}月${selectedInfo.lunar.getDayInChinese()}`}
              </div>
              <div className="mt-1.5 text-xs text-[#3A3F47] space-y-1">
                <div>
                  {`${selectedInfo.lunar.getYearInGanZhi()}年（${selectedInfo.lunar.getYearShengXiao()}年） · ${selectedInfo.lunar.getMonthInGanZhi()}月 · ${selectedInfo.lunar.getDayInGanZhi()}日`}
                </div>
                <div className="text-[#5B616A]">
                  {selectedInfo.currentJieQi
                    ? `今日节气：${selectedInfo.currentJieQi.getName()} (${selectedInfo.currentJieQi
                        .getSolar()
                        .toYmdHms()
                        .slice(11, 16)})`
                    : `下一节气：${selectedInfo.nextJieQi.getName()}（阳历 ${selectedInfo.nextJieQi
                        .getSolar()
                        .toYmd()}）`}
                </div>
                {selectedInfo.lunar.getFestivals().length > 0 && (
                  <div className="text-[#B83B2A]">
                    {`阴历节日：${selectedInfo.lunar.getFestivals().join(' / ')}`}
                  </div>
                )}
              </div>
            </div>

            {/* 传统黄历宜忌参考 */}
            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <span className="font-semibold text-[#487534] shrink-0">宜</span>
                <span className="text-[#3A3F47] leading-relaxed">
                  {selectedInfo.dayYi.slice(0, 8).join(' · ') || '诸事不宜'}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-semibold text-[#B83B2A] shrink-0">忌</span>
                <span className="text-[#5B616A] leading-relaxed">
                  {selectedInfo.dayJi.slice(0, 8).join(' · ') || '无特殊禁忌'}
                </span>
              </div>
            </div>
          </div>

          {/* 阳历 ↔ 阴历双向互查器 */}
          <div className="p-5 rounded-xl bg-white border border-black/10 space-y-4">
            <h2 className="text-sm font-semibold text-[#181A1D]">
              阳历 / 阴历双向查询
            </h2>

            <div>
              <label
                htmlFor="solar-date-lookup"
                className="block text-xs text-[#5B616A] mb-1"
              >
                按阳历定位（查对应阴历）
              </label>
              <input
                id="solar-date-lookup"
                type="date"
                value={selectedSolarStr}
                onChange={(e) => handleSolarInputChange(e.target.value)}
                className="w-full px-3 py-1.5 text-xs font-mono-tabular rounded-md border border-black/15 bg-[#F9F8F6] text-[#181A1D]"
              />
            </div>

            <form onSubmit={handleLunarToSolarLookup} className="space-y-2 pt-2 border-t border-black/8">
              <span className="block text-xs text-[#5B616A]">
                按阴历定位（查对应阳历）
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                <select
                  aria-label="阴历年份"
                  value={lookupLunarYear}
                  onChange={(e) => {
                    const y = Number.parseInt(e.target.value, 10);
                    setLookupLunarYear(y);
                    const leapMonth = LunarYear.fromYear(y).getLeapMonth();
                    if (lookupLunarMonth < 0 && leapMonth !== -lookupLunarMonth) {
                      setLookupLunarMonth(Math.abs(lookupLunarMonth));
                    }
                  }}
                  className="px-2 py-1.5 text-xs rounded-md border border-black/15 bg-white text-[#181A1D]"
                >
                  {Array.from({length: 150}, (_, idx) => 1920 + idx).map((y) => (
                    <option key={y} value={y}>
                      {`${y}年`}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="阴历月份"
                  value={lookupLunarMonth}
                  onChange={(e) =>
                    setLookupLunarMonth(Number.parseInt(e.target.value, 10))
                  }
                  className="px-2 py-1.5 text-xs rounded-md border border-black/15 bg-white text-[#181A1D]"
                >
                  {availableLunarMonths.map((lm) => {
                    const mVal = lm.getMonth();
                    const label = `${Lunar.fromYmd(
                      lookupLunarYear,
                      mVal,
                      1,
                    ).getMonthInChinese()}月`;
                    return (
                      <option key={mVal} value={mVal}>
                        {label}
                      </option>
                    );
                  })}
                </select>

                <select
                  aria-label="阴历日期"
                  value={lookupLunarDay}
                  onChange={(e) =>
                    setLookupLunarDay(Number.parseInt(e.target.value, 10))
                  }
                  className="px-2 py-1.5 text-xs rounded-md border border-black/15 bg-white text-[#181A1D]"
                >
                  {Array.from({length: 30}, (_, idx) => idx + 1).map((d) => {
                    const dayStr = Lunar.fromYmd(2025, 1, d).getDayInChinese();
                    return (
                      <option key={d} value={d}>
                        {dayStr}
                      </option>
                    );
                  })}
                </select>
              </div>
              {lookupError && (
                <p className="text-[11px] text-[#B83B2A]">{lookupError}</p>
              )}
              <button
                type="submit"
                className="w-full py-1.5 text-xs font-medium text-white bg-[#181A1D] hover:bg-[#2E3238] rounded-md transition-colors cursor-pointer"
              >
                换算并定位到阳历
              </button>
            </form>
          </div>
        </aside>
      </div>
    </section>
  );
};
