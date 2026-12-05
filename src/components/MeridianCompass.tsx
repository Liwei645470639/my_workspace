import React, {useMemo} from 'react';
import {RotateCcw} from 'lucide-react';
import {Solar} from 'lunar-typescript';
import {
  dateToAngleDeg,
  formatTimeHHMMSS,
  getShichenByTimeStr,
  timeStrToAngleDeg,
} from '../data/meridianData';
import {ResolvedCompassData} from '../data/compassCustomization';
import {
  CompassSize,
  InspectTarget,
  MeridianAlarm,
  ShichenInfo,
  WeatherInfo,
} from '../types/meridian';

interface MeridianCompassProps {
  now: Date;
  currentShichen: ShichenInfo;
  resolvedData: ResolvedCompassData;
  hoveredTarget: InspectTarget | null;
  focusedTarget: InspectTarget | null;
  alarms: MeridianAlarm[];
  cityName: string;
  compassSize: CompassSize;
  weather: WeatherInfo | null;
  weatherLoading: boolean;
  onHoverTarget: (target: InspectTarget | null) => void;
  onSelectTarget: (target: InspectTarget) => void;
  onClearFocus: () => void;
  onEditAlarm: (alarm: MeridianAlarm) => void;
  onOpenSettingsTab: (
    tab: 'alarms' | 'timeWeather' | 'calendar' | 'meridian' | 'data',
  ) => void;
}

const CX = 480;
const CY = 480;

function polarToCartesian(r: number, degFromTop: number): {x: number; y: number} {
  const rad = ((degFromTop - 90) * Math.PI) / 180;
  return {
    x: CX + r * Math.cos(rad),
    y: CY + r * Math.sin(rad),
  };
}

function createAnnularSectorPath(
  rInner: number,
  rOuter: number,
  startDeg: number,
  endDeg: number,
): string {
  const p1 = polarToCartesian(rOuter, startDeg);
  const p2 = polarToCartesian(rOuter, endDeg);
  const p3 = polarToCartesian(rInner, endDeg);
  const p4 = polarToCartesian(rInner, startDeg);
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;

  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

function getUprightTextTransform(
  r: number,
  degFromTop: number,
): {x: number; y: number; rotation: number; isFlipped: boolean} {
  const pos = polarToCartesian(r, degFromTop);
  const normalized = ((degFromTop % 360) + 360) % 360;
  const isFlipped = normalized > 90 && normalized < 270;
  const rotation = isFlipped ? normalized - 180 : normalized;
  return {x: pos.x, y: pos.y, rotation, isFlipped};
}

function isSameTarget(
  a: InspectTarget | null,
  b: InspectTarget | null,
): boolean {
  return a !== null && b !== null && a.layer === b.layer && a.id === b.id;
}

interface TargetGeometry {
  rInner: number;
  rOuter: number;
  rMid: number;
  startDeg: number;
  endDeg: number;
  centerAngleDeg: number;
  zoomScale: number;
}

function getTargetGeometry(
  target: InspectTarget,
  resolvedData: ResolvedCompassData,
): TargetGeometry | null {
  switch (target.layer) {
    case 'xiantian': {
      const b = resolvedData.xiantianBaguaList.find(
        (item) => item.id === target.id,
      );
      if (!b) return null;
      return {
        rInner: 120,
        rOuter: 144,
        rMid: 132,
        startDeg: b.centerAngleDeg - 22.5,
        endDeg: b.centerAngleDeg + 22.5,
        centerAngleDeg: b.centerAngleDeg,
        zoomScale: 2.65,
      };
    }
    case 'houtian': {
      const b = resolvedData.houtianBaguaList.find(
        (item) => item.id === target.id,
      );
      if (!b) return null;
      return {
        rInner: 144,
        rOuter: 172,
        rMid: 158,
        startDeg: b.centerAngleDeg - 22.5,
        endDeg: b.centerAngleDeg + 22.5,
        centerAngleDeg: b.centerAngleDeg,
        zoomScale: 2.55,
      };
    }
    case 'element': {
      const s = resolvedData.shichenList.find((item) => item.id === target.id);
      if (!s) return null;
      return {
        rInner: 172,
        rOuter: 198,
        rMid: 185,
        startDeg: s.centerAngleDeg - 15,
        endDeg: s.centerAngleDeg + 15,
        centerAngleDeg: s.centerAngleDeg,
        zoomScale: 2.45,
      };
    }
    case 'meridian': {
      const s = resolvedData.shichenList.find((item) => item.id === target.id);
      if (!s) return null;
      return {
        rInner: 198,
        rOuter: 268,
        rMid: 233,
        startDeg: s.centerAngleDeg - 15,
        endDeg: s.centerAngleDeg + 15,
        centerAngleDeg: s.centerAngleDeg,
        zoomScale: 2.15,
      };
    }
    case 'shichen': {
      const s = resolvedData.shichenList.find((item) => item.id === target.id);
      if (!s) return null;
      return {
        rInner: 268,
        rOuter: 314,
        rMid: 291,
        startDeg: s.centerAngleDeg - 15,
        endDeg: s.centerAngleDeg + 15,
        centerAngleDeg: s.centerAngleDeg,
        zoomScale: 2.35,
      };
    }
    case 'mountain': {
      const m = resolvedData.mountainsList.find(
        (item) => item.id === target.id,
      );
      if (!m) return null;
      return {
        rInner: 314,
        rOuter: 340,
        rMid: 327,
        startDeg: m.centerAngleDeg - 7.5,
        endDeg: m.centerAngleDeg + 7.5,
        centerAngleDeg: m.centerAngleDeg,
        zoomScale: 2.55,
      };
    }
    case 'solarTerm': {
      const st = resolvedData.solarTermsList.find(
        (item) => item.id === target.id,
      );
      if (!st) return null;
      return {
        rInner: 340,
        rOuter: 366,
        rMid: 353,
        startDeg: st.centerAngleDeg - 7.5,
        endDeg: st.centerAngleDeg + 7.5,
        centerAngleDeg: st.centerAngleDeg,
        zoomScale: 2.55,
      };
    }
    case 'extraMeridian':
      return null;
  }
}

export const MeridianCompass: React.FC<MeridianCompassProps> = ({
  now,
  currentShichen,
  resolvedData,
  hoveredTarget,
  focusedTarget,
  alarms,
  cityName,
  compassSize,
  weather,
  weatherLoading,
  onHoverTarget,
  onSelectTarget,
  onClearFocus,
  onEditAlarm,
  onOpenSettingsTab,
}) => {
  const pointerAngle = dateToAngleDeg(now);
  const minuteAngle = (now.getMinutes() + now.getSeconds() / 60) * 6;
  const secondAngle = now.getSeconds() * 6;
  const timeText = formatTimeHHMMSS(now);
  const dayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  const {activeSolarTermName, calendarLabel} = useMemo(() => {
    const solarToday = Solar.fromDate(
      new Date(now.getFullYear(), now.getMonth(), now.getDate()),
    );
    const lunarToday = solarToday.getLunar();
    const jieQiToday = lunarToday.getJieQi();
    const termName =
      jieQiToday || lunarToday.getPrevJieQi(true)?.getName() || '';
    const label = `阳历${solarToday.getMonth()}/${solarToday.getDay()} 周${solarToday.getWeekInChinese()} · 阴历${lunarToday.getMonthInChinese()}月${lunarToday.getDayInChinese()}${jieQiToday ? ` · ${jieQiToday}` : ''}`;
    return {activeSolarTermName: termName, calendarLabel: label};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayKey]);

  const ringGeometries = useMemo(
    () => ({
      solarTerms: resolvedData.solarTermsList.map((st) => ({
        st,
        path: createAnnularSectorPath(
          340,
          366,
          st.centerAngleDeg - 7.5,
          st.centerAngleDeg + 7.5,
        ),
        pos: getUprightTextTransform(353, st.centerAngleDeg),
      })),
      mountains: resolvedData.mountainsList.map((m) => ({
        m,
        path: createAnnularSectorPath(
          314,
          340,
          m.centerAngleDeg - 7.5,
          m.centerAngleDeg + 7.5,
        ),
        pos: getUprightTextTransform(327, m.centerAngleDeg),
      })),
      shichen: resolvedData.shichenList.map((s) => {
        const startDeg = s.centerAngleDeg - 15;
        const endDeg = s.centerAngleDeg + 15;
        return {
          s,
          shichenPath: createAnnularSectorPath(268, 314, startDeg, endDeg),
          meridianPath: createAnnularSectorPath(198, 268, startDeg, endDeg),
          elementPath: createAnnularSectorPath(172, 198, startDeg, endDeg),
          shichenPos: getUprightTextTransform(291, s.centerAngleDeg),
          meridianPos: getUprightTextTransform(233, s.centerAngleDeg),
          elementPos: getUprightTextTransform(185, s.centerAngleDeg),
        };
      }),
      houtian: resolvedData.houtianBaguaList.map((b) => ({
        b,
        path: createAnnularSectorPath(
          144,
          172,
          b.centerAngleDeg - 22.5,
          b.centerAngleDeg + 22.5,
        ),
        pos: getUprightTextTransform(158, b.centerAngleDeg),
      })),
      xiantian: resolvedData.xiantianBaguaList.map((b) => ({
        b,
        path: createAnnularSectorPath(
          120,
          144,
          b.centerAngleDeg - 22.5,
          b.centerAngleDeg + 22.5,
        ),
        pos: getUprightTextTransform(132, b.centerAngleDeg),
      })),
    }),
    [resolvedData],
  );

  const sizeClass =
    compassSize === 'compact'
      ? 'w-[min(86vw,86vh)] h-[min(86vw,86vh)]'
      : compassSize === 'large'
        ? 'w-[min(100vw,100vh)] h-[min(100vw,100vh)]'
        : 'w-[min(98vw,98vh)] h-[min(98vw,98vh)]';

  const activeTarget = focusedTarget ?? hoveredTarget;
  const activeGeom = activeTarget
    ? getTargetGeometry(activeTarget, resolvedData)
    : null;
  const focusedGeom = focusedTarget
    ? getTargetGeometry(focusedTarget, resolvedData)
    : null;

  const zoomTransform = focusedGeom
    ? (() => {
        const pt = polarToCartesian(focusedGeom.rMid, focusedGeom.centerAngleDeg);
        const dxPct = ((CX - pt.x) / 768) * 100;
        const dyPct = ((CY - pt.y) / 768) * 100;
        return `scale(${focusedGeom.zoomScale}) translate(${dxPct.toFixed(3)}%, ${dyPct.toFixed(3)}%)`;
      })()
    : 'scale(1) translate(0%, 0%)';

  const previewShichen =
    activeTarget &&
    (activeTarget.layer === 'shichen' ||
      activeTarget.layer === 'meridian' ||
      activeTarget.layer === 'element')
      ? resolvedData.shichenList.find((s) => s.id === activeTarget.id) ??
        currentShichen
      : currentShichen;
  const isHoveringOther = previewShichen.id !== currentShichen.id;


  const weatherLabel = weather
    ? `${weather.cityName} · ${weather.conditionText} ${weather.temperature}°C · 湿度${weather.humidity}%`
    : weatherLoading
      ? `${cityName} · 正在同步天气`
      : `${cityName} · 天气未获取`;

  return (
    <div
      className={`${sizeClass} relative mx-auto select-none overflow-hidden rounded-full bg-[#FCFBFA] shadow-[0_12px_36px_rgba(24,26,29,0.14)] border border-black/10 transition-all duration-150 ${
        focusedTarget ? 'bg-[#F5F3EE] shadow-inner' : ''
      }`}
    >
      {focusedTarget && (
        <button
          type="button"
          onClick={onClearFocus}
          style={{WebkitAppRegion: 'no-drag'} as React.CSSProperties}
          className="absolute top-5 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 border border-black/15 text-xs font-medium text-[#181A1D] hover:border-[#B83B2A] hover:text-[#B83B2A] shadow-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          还原全盘 (Esc)
        </button>
      )}

      <svg
        viewBox="96 96 768 768"
        className="w-full h-full block transition-transform duration-300 ease-out"
        style={{
          transformOrigin: 'center center',
          transform: zoomTransform,
          WebkitAppRegion: 'no-drag',
        } as React.CSSProperties}
        role="img"
        aria-label="子午流注十二时辰经脉与中国风水罗盘合参表盘"
        onClick={() => {
          if (focusedTarget) onClearFocus();
        }}
      >
        {/* 罗盘外围基座边框 (R = 366) */}
        <circle
          cx={CX}
          cy={CY}
          r={366}
          fill="#FCFBFA"
          stroke="#C8C3B8"
          strokeWidth={1.3}
        />

        {/* 天心十道（四正外延红十字准线） */}
        {[0, 90, 180, 270].map((deg) => {
          const outer1 = polarToCartesian(366, deg);
          const outer2 = polarToCartesian(375, deg);
          return (
            <line
              key={`cross-${deg}`}
              x1={outer1.x}
              y1={outer1.y}
              x2={outer2.x}
              y2={outer2.y}
              stroke="#B83B2A"
              strokeWidth={1.5}
              pointerEvents="none"
            />
          );
        })}

        {/* 2. 二十四节气应天时环 (R = 340 ~ 366, 24等分 15°) */}
        {ringGeometries.solarTerms.map(({st, path, pos}) => {
          const isActive =
            st.id === activeSolarTermName || st.name === activeSolarTermName;
          const target: InspectTarget = {layer: 'solarTerm', id: st.id};
          const isSelected = isSameTarget(activeTarget, target);

          return (
            <g
              key={st.id}
              className="cursor-pointer"
              onMouseEnter={() => onHoverTarget(target)}
              onMouseLeave={() => onHoverTarget(null)}
              onClick={(e) => {
                e.stopPropagation();
                onSelectTarget(target);
              }}
            >
              <path
                d={path}
                fill={
                  isSelected
                    ? '#FFF4EB'
                    : isActive
                      ? '#FFF1EE'
                      : '#F8F6F1'
                }
                stroke={isActive ? '#B83B2A' : '#DDD9CF'}
                strokeWidth={isActive ? 1.2 : 0.75}
              />
              <text
                x={pos.x}
                y={pos.y}
                transform={`rotate(${pos.rotation} ${pos.x.toFixed(2)} ${pos.y.toFixed(2)})`}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={9.6}
                fontWeight={isActive || isSelected ? 700 : 500}
                fill={isActive || isSelected ? '#B83B2A' : '#4A4F58'}
                pointerEvents="none"
              >
                {st.name}
              </text>
            </g>
          );
        })}

        {/* 3. 地盘正针 · 二十四山向环 (R = 314 ~ 340, 24等分 15°，净阴净阳红黑二盘) */}
        {ringGeometries.mountains.map(({m, path, pos}) => {
          const isYang = m.yinYang === '阳';
          const isBranch = m.category === '地支';
          const target: InspectTarget = {layer: 'mountain', id: m.id};
          const isSelected = isSameTarget(activeTarget, target);

          return (
            <g
              key={m.id}
              className="cursor-pointer"
              onMouseEnter={() => onHoverTarget(target)}
              onMouseLeave={() => onHoverTarget(null)}
              onClick={(e) => {
                e.stopPropagation();
                onSelectTarget(target);
              }}
            >
              <path
                d={path}
                fill={
                  isSelected
                    ? '#FFF5EE'
                    : isBranch
                      ? '#FCFBF8'
                      : '#F3F0E9'
                }
                stroke="#D8D4CA"
                strokeWidth={0.8}
              />
              <text
                x={pos.x}
                y={pos.y}
                transform={`rotate(${pos.rotation} ${pos.x.toFixed(2)} ${pos.y.toFixed(2)})`}
                textAnchor="middle"
                dominantBaseline="central"
                className="font-serif-sc"
                fontSize={12}
                fontWeight={700}
                fill={isYang ? '#B83B2A' : '#1F242B'}
                pointerEvents="none"
              >
                {m.name}
              </text>
            </g>
          );
        })}

        {/* 4. 时辰地支环 (268~314) + 十二经脉流注环 (198~268) + 五行五音环 (172~198) —— 各自独立可悬停与点击放大 */}
        {ringGeometries.shichen.map(
          ({
            s,
            shichenPath,
            meridianPath,
            elementPath,
            shichenPos,
            meridianPos,
            elementPos,
          }) => {
            const isCurrent = s.id === currentShichen.id;

            const shichenTarget: InspectTarget = {layer: 'shichen', id: s.id};
            const meridianTarget: InspectTarget = {layer: 'meridian', id: s.id};
            const elementTarget: InspectTarget = {layer: 'element', id: s.id};

            const isShichenActive = isSameTarget(activeTarget, shichenTarget);
            const isMeridianActive = isSameTarget(activeTarget, meridianTarget);
            const isElementActive = isSameTarget(activeTarget, elementTarget);

          return (
            <g key={s.id}>
              {/* 4a. 十二时辰地支层 */}
              <g
                className="cursor-pointer"
                aria-label={`${s.branch}时 (${s.hoursLabel})`}
                onMouseEnter={() => onHoverTarget(shichenTarget)}
                onMouseLeave={() => onHoverTarget(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectTarget(shichenTarget);
                }}
              >
                <path
                  d={shichenPath}
                  fill={
                    isShichenActive
                      ? '#FFFFFF'
                      : isCurrent
                        ? s.activeFillColor
                        : s.fillColor
                  }
                  stroke="#DBD7CE"
                  strokeWidth={0.9}
                />
                <g
                  transform={`translate(${shichenPos.x.toFixed(2)}, ${shichenPos.y.toFixed(2)}) rotate(${shichenPos.rotation})`}
                  pointerEvents="none"
                >
                  <text
                    x={0}
                    y={shichenPos.isFlipped ? 12 : -12}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="font-mono-tabular"
                    fontSize={9}
                    fill={isCurrent || isShichenActive ? '#B83B2A' : '#6A707A'}
                    fontWeight={isCurrent || isShichenActive ? 600 : 400}
                  >
                    {s.hoursLabel}
                  </text>
                  <text
                    x={0}
                    y={shichenPos.isFlipped ? -5 : 5}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="font-serif-sc"
                    fontSize={19}
                    fontWeight={700}
                    fill={isCurrent || isShichenActive ? '#B83B2A' : '#252930'}
                  >
                    {s.branch}
                  </text>
                </g>
              </g>

              {/* 4b. 十二经脉流注与宜忌层 */}
              <g
                className="cursor-pointer"
                aria-label={`${s.meridian} · ${s.advice}`}
                onMouseEnter={() => onHoverTarget(meridianTarget)}
                onMouseLeave={() => onHoverTarget(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectTarget(meridianTarget);
                }}
              >
                <path
                  d={meridianPath}
                  fill={
                    isMeridianActive
                      ? '#FFF8F4'
                      : isCurrent
                        ? '#FFF6F5'
                        : '#FFFFFF'
                  }
                  stroke="#E2DFD7"
                  strokeWidth={0.9}
                />
                <g
                  transform={`translate(${meridianPos.x.toFixed(2)}, ${meridianPos.y.toFixed(2)}) rotate(${meridianPos.rotation})`}
                  pointerEvents="none"
                >
                  <text
                    x={0}
                    y={meridianPos.isFlipped ? 16 : -16}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={11}
                    fontWeight={isCurrent || isMeridianActive ? 600 : 500}
                    fill={isCurrent || isMeridianActive ? '#9C2D1F' : '#1F242B'}
                  >
                    {s.meridian}
                  </text>
                  <text
                    x={0}
                    y={0}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={8.6}
                    fill="#5B616A"
                  >
                    {`流注${s.flowOrder} · ${s.organYinYang} · ${s.stem}`}
                  </text>
                  <text
                    x={0}
                    y={meridianPos.isFlipped ? -15.5 : 15.5}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={8.5}
                    fill={isCurrent ? '#B83B2A' : '#7B8089'}
                  >
                    {s.shortAdvice}
                  </text>
                </g>
              </g>

              {/* 4c. 五行五音层 */}
              <g
                className="cursor-pointer"
                aria-label={`${s.elementDisplay} · ${s.tone}音`}
                onMouseEnter={() => onHoverTarget(elementTarget)}
                onMouseLeave={() => onHoverTarget(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectTarget(elementTarget);
                }}
              >
                <path
                  d={elementPath}
                  fill={isElementActive ? '#FFFFFF' : s.fillColor}
                  stroke="#DFDBD2"
                  strokeWidth={0.9}
                />
                <g
                  transform={`translate(${elementPos.x.toFixed(2)}, ${elementPos.y.toFixed(2)}) rotate(${elementPos.rotation})`}
                  pointerEvents="none"
                >
                  <text
                    x={0}
                    y={0}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={9.6}
                    fontWeight={isElementActive ? 700 : 500}
                    fill={s.accentTextColor}
                  >
                    {`${s.elementDisplay} · ${s.tone}`}
                  </text>
                </g>
              </g>
            </g>
          );
        })}

        {/* 5. 后天八卦方位环 (R = 144 ~ 172, 8等分45°) */}
        {ringGeometries.houtian.map(({b, path: baguaPath, pos: baguaPos}) => {
          const target: InspectTarget = {layer: 'houtian', id: b.id};
          const isSelected = isSameTarget(activeTarget, target);

          return (
            <g
              key={`houtian-${b.id}`}
              className="cursor-pointer"
              onMouseEnter={() => onHoverTarget(target)}
              onMouseLeave={() => onHoverTarget(null)}
              onClick={(e) => {
                e.stopPropagation();
                onSelectTarget(target);
              }}
            >
              <path
                d={baguaPath}
                fill={isSelected ? '#FFF4EE' : '#F3F1EC'}
                stroke="#D8D4CB"
                strokeWidth={0.9}
              />
              <g
                transform={`translate(${baguaPos.x.toFixed(2)}, ${baguaPos.y.toFixed(2)}) rotate(${baguaPos.rotation})`}
                pointerEvents="none"
              >
                <text
                  x={0}
                  y={baguaPos.isFlipped ? 5 : -5}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="font-serif-sc"
                  fontSize={10.8}
                  fontWeight={600}
                  fill={isSelected ? '#B83B2A' : '#3A3F47'}
                >
                  {`${b.name} ${b.trigram}`}
                </text>
                <text
                  x={0}
                  y={baguaPos.isFlipped ? -6 : 6}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={8.2}
                  fill="#747982"
                >
                  {b.direction}
                </text>
              </g>
            </g>
          );
        })}

        {/* 6. 先天八卦环 (R = 120 ~ 144, 8等分45°，先天为体) */}
        {ringGeometries.xiantian.map(({b, path: xtPath, pos: xtPos}) => {
          const target: InspectTarget = {layer: 'xiantian', id: b.id};
          const isSelected = isSameTarget(activeTarget, target);

          return (
            <g
              key={`xiantian-${b.id}`}
              className="cursor-pointer"
              onMouseEnter={() => onHoverTarget(target)}
              onMouseLeave={() => onHoverTarget(null)}
              onClick={(e) => {
                e.stopPropagation();
                onSelectTarget(target);
              }}
            >
              <path
                d={xtPath}
                fill={isSelected ? '#FFF4EE' : '#FAF8F4'}
                stroke="#DCD8CF"
                strokeWidth={0.85}
              />
              <g
                transform={`translate(${xtPos.x.toFixed(2)}, ${xtPos.y.toFixed(2)}) rotate(${xtPos.rotation})`}
                pointerEvents="none"
              >
                <text
                  x={0}
                  y={0}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="font-serif-sc"
                  fontSize={9.6}
                  fontWeight={600}
                  fill={isSelected ? '#B83B2A' : '#5B5243'}
                >
                  {`${b.trigram} ${b.name}${b.xiantianNumber ?? ''}`}
                </text>
              </g>
            </g>
          );
        })}

        {/* 当前当令时辰框与当前悬停/放大扇区描边 */}
        <path
          d={createAnnularSectorPath(
            198,
            314,
            currentShichen.centerAngleDeg - 15,
            currentShichen.centerAngleDeg + 15,
          )}
          fill="none"
          stroke="#B83B2A"
          strokeWidth={1.9}
          opacity={focusedTarget ? 0.5 : 0.9}
          pointerEvents="none"
        />
        {activeGeom && (
          <path
            d={createAnnularSectorPath(
              activeGeom.rInner,
              activeGeom.rOuter,
              activeGeom.startDeg,
              activeGeom.endDeg,
            )}
            fill="none"
            stroke={focusedTarget && isSameTarget(focusedTarget, activeTarget) ? '#B83B2A' : '#181A1D'}
            strokeWidth={focusedTarget && isSameTarget(focusedTarget, activeTarget) ? 2.4 : 1.7}
            pointerEvents="none"
          />
        )}

        {/* 7. 中央天池核心表盘 (R = 0 ~ 120) */}
        <circle
          cx={CX}
          cy={CY}
          r={120}
          fill="#FFFFFF"
          stroke="#CFCBC1"
          strokeWidth={1.25}
        />

        {/* 淡雅太极双鱼底纹 */}
        <g opacity={0.045} pointerEvents="none">
          <circle cx={CX} cy={CY} r={88} fill="none" stroke="#181A1D" strokeWidth={1.5} />
          <path
            d={`M ${CX} ${CY - 88} A 88 88 0 0 1 ${CX} ${CY + 88} A 44 44 0 0 1 ${CX} ${CY} A 44 44 0 0 0 ${CX} ${CY - 88} Z`}
            fill="#181A1D"
          />
          <circle cx={CX} cy={CY - 44} r={10} fill="#181A1D" />
          <circle cx={CX} cy={CY + 44} r={10} fill="#FFFFFF" />
        </g>

        {/* 最内圈天池时、分、秒三针（置于文字底层，不遮挡中央数字与经脉信息） */}
        <g pointerEvents="none">
          {/* 1. 时针 */}
          <g transform={`translate(${CX}, ${CY}) rotate(${pointerAngle})`}>
            <polygon
              points="0,-84 -4.5,0 0,20 4.5,0"
              fill="#B83B2A"
              opacity={0.78}
            />
            <polygon points="0,-86 -3.5,-66 3.5,-66" fill="#B83B2A" />
          </g>

          {/* 2. 分针 */}
          <g transform={`translate(${CX}, ${CY}) rotate(${minuteAngle})`}>
            <polygon
              points="0,-105 -2.6,0 0,22 2.6,0"
              fill="#1F242B"
              opacity={0.72}
            />
          </g>

          {/* 3. 秒针 */}
          <g transform={`translate(${CX}, ${CY}) rotate(${secondAngle})`}>
            <line
              x1={0}
              y1={24}
              x2={0}
              y2={-115}
              stroke="#B87A2A"
              strokeWidth={1.35}
              strokeLinecap="round"
              opacity={0.88}
            />
            <circle
              cx={0}
              cy={17}
              r={2.8}
              fill="#FFFFFF"
              stroke="#B87A2A"
              strokeWidth={1.2}
              opacity={0.9}
            />
          </g>

          <circle
            cx={CX}
            cy={CY}
            r={4.5}
            fill="#FFFFFF"
            stroke="#1F242B"
            strokeWidth={1.5}
          />
          <circle cx={CX} cy={CY} r={1.8} fill="#B83B2A" />
        </g>

        {/* 外缘闹钟标记与沿圈切线标签 */}
        {alarms.map((alarm) => {
          const deg = timeStrToAngleDeg(alarm.time);
          const tagPos = getUprightTextTransform(375, deg);
          const shichen = getShichenByTimeStr(
            alarm.time,
            resolvedData.shichenList,
          );

          return (
            <g
              key={`marker-${alarm.id}`}
              className="cursor-pointer group"
              onClick={(e) => {
                e.stopPropagation();
                onEditAlarm(alarm);
              }}
            >
              <title>{`点击编辑闹钟 ${alarm.time} · ${alarm.label}`}</title>

              <g transform={`translate(${CX}, ${CY}) rotate(${deg})`}>
                <circle
                  cx={0}
                  cy={-366}
                  r={3.2}
                  fill={alarm.enabled ? '#B83B2A' : '#9AA0A8'}
                  stroke="#FFFFFF"
                  strokeWidth={1.1}
                />
              </g>

              <text
                x={tagPos.x}
                y={tagPos.y}
                transform={`rotate(${tagPos.rotation} ${tagPos.x.toFixed(2)} ${tagPos.y.toFixed(2)})`}
                textAnchor="middle"
                dominantBaseline="central"
                className="font-mono-tabular"
                fontSize={8}
                fontWeight={alarm.enabled ? 700 : 400}
                fill={alarm.enabled ? '#B83B2A' : '#8C9199'}
                paintOrder="stroke"
                stroke="#FCFBFA"
                strokeWidth={2.4}
                strokeLinejoin="round"
                textDecoration={alarm.enabled ? 'none' : 'line-through'}
              >
                {`${alarm.time} ${shichen.shortMeridian}`}
              </text>
            </g>
          );
        })}

        {/* 中央核心信息（置于指针上层，带微白描边保护清晰度） */}
        <g textAnchor="middle">
          <g
            className="cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              onOpenSettingsTab('timeWeather');
            }}
          >
            <text
              x={CX}
              y={CY - 84}
              dominantBaseline="central"
              fontSize={8.5}
              fontWeight={500}
              fill="#3E434B"
              paintOrder="stroke"
              stroke="#FFFFFF"
              strokeWidth={2.6}
              strokeLinejoin="round"
            >
              {weatherLabel}
            </text>
          </g>

          <g
            className="cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              onOpenSettingsTab('calendar');
            }}
          >
            <text
              x={CX}
              y={CY - 68}
              dominantBaseline="central"
              fontSize={8.5}
              fontWeight={500}
              fill="#B83B2A"
              paintOrder="stroke"
              stroke="#FFFFFF"
              strokeWidth={2.6}
              strokeLinejoin="round"
            >
              {calendarLabel}
            </text>
          </g>

          <g
            className="cursor-pointer"
            onMouseEnter={() =>
              onHoverTarget({layer: 'meridian', id: currentShichen.id})
            }
            onMouseLeave={() => onHoverTarget(null)}
            onClick={(e) => {
              e.stopPropagation();
              onSelectTarget({layer: 'meridian', id: currentShichen.id});
            }}
          >
            <rect
              x={CX - 76}
              y={CY - 56}
              width={152}
              height={114}
              fill="transparent"
            />
            <text
              x={CX}
              y={CY - 36}
              dominantBaseline="central"
              className="font-serif-sc"
              fontSize={32}
              fontWeight={700}
              fill={isHoveringOther ? '#181A1D' : '#B83B2A'}
              paintOrder="stroke"
              stroke="#FFFFFF"
              strokeWidth={3.6}
              strokeLinejoin="round"
              pointerEvents="none"
            >
              {previewShichen.branch}
            </text>

            {/* 时分秒：让中间“分”（如 06）精准落在圆的正中心 (CX, CY) */}
            <g
              className="font-mono-tabular"
              fontSize={22.5}
              fontWeight={600}
              fill="#181A1D"
              paintOrder="stroke"
              stroke="#FFFFFF"
              strokeWidth={3.4}
              strokeLinejoin="round"
              pointerEvents="none"
            >
              <text
                x={CX - 15.5}
                y={CY}
                textAnchor="end"
                dominantBaseline="central"
              >
                {`${timeText.slice(0, 2)}:`}
              </text>
              <text
                x={CX}
                y={CY}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {timeText.slice(3, 5)}
              </text>
              <text
                x={CX + 15.5}
                y={CY}
                textAnchor="start"
                dominantBaseline="central"
              >
                {`:${timeText.slice(6, 8)}`}
              </text>
            </g>

            <text
              x={CX}
              y={CY + 27}
              dominantBaseline="central"
              fontSize={12.5}
              fontWeight={600}
              fill="#1F242B"
              paintOrder="stroke"
              stroke="#FFFFFF"
              strokeWidth={2.8}
              strokeLinejoin="round"
              pointerEvents="none"
            >
              {previewShichen.meridian}
            </text>

            <text
              x={CX}
              y={CY + 45}
              dominantBaseline="central"
              fontSize={9.2}
              fill="#5B616A"
              paintOrder="stroke"
              stroke="#FFFFFF"
              strokeWidth={2.6}
              strokeLinejoin="round"
              pointerEvents="none"
            >
              {`${previewShichen.elementDisplay} · ${previewShichen.tone}音 · ${previewShichen.stem} · 流注${previewShichen.flowOrder}`}
            </text>
          </g>

          <line
            x1={CX - 54}
            y1={CY + 59}
            x2={CX + 54}
            y2={CY + 59}
            stroke="#E5E2DA"
            strokeWidth={1}
            pointerEvents="none"
          />

          <text
            x={CX}
            y={CY + 74}
            dominantBaseline="central"
            fontSize={9.8}
            fill="#3E434B"
            paintOrder="stroke"
            stroke="#FFFFFF"
            strokeWidth={2.6}
            strokeLinejoin="round"
            pointerEvents="none"
          >
            {previewShichen.advice}
          </text>
        </g>
      </svg>
    </div>
  );
};
