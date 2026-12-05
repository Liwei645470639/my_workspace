import React, {useEffect, useState} from 'react';
import {BellPlus, Pencil, RotateCcw} from 'lucide-react';
import {
  MERIDIAN_CIRCULATION_CANON,
  getMeridianCirculationStatus,
} from '../data/meridianData';
import {
  ResolvedCompassData,
  hasTargetOverride,
} from '../data/compassCustomization';
import {
  CustomCompassData,
  InspectTarget,
  ShichenInfo,
} from '../types/meridian';
import {SectorDataEditor} from './SectorDataEditor';

interface CompassInspectCardProps {
  now: Date;
  target: InspectTarget;
  currentShichen: ShichenInfo;
  activeSolarTermName: string;
  resolvedData: ResolvedCompassData;
  customData: CustomCompassData;
  isFocused: boolean;
  onCloseFocus: () => void;
  onAddAlarmForShichen: (shichen: ShichenInfo) => void;
  onSaveCustomData: (
    updater: (prev: CustomCompassData) => CustomCompassData,
  ) => void;
  onResetTarget: (target: InspectTarget) => void;
}

const LAYER_TITLES = {
  xiantian: '先天八卦 · 先天为体',
  houtian: '后天八卦 · 后天为用',
  element: '五行五音 · 脏腑声韵',
  meridian: '十二正经 · 气血流注',
  extraMeridian: '任督二脉 · 十四经361穴',
  shichen: '十二时辰 · 地支字解',
  mountain: '地盘正针 · 二十四山',
  solarTerm: '二十四节气 · 应天时',
};

function getTargetAngleDeg(
  target: InspectTarget,
  resolvedData: ResolvedCompassData,
): number {
  switch (target.layer) {
    case 'xiantian':
      return (
        resolvedData.xiantianBaguaList.find((b) => b.id === target.id)
          ?.centerAngleDeg ?? 0
      );
    case 'houtian':
      return (
        resolvedData.houtianBaguaList.find((b) => b.id === target.id)
          ?.centerAngleDeg ?? 0
      );
    case 'element':
    case 'meridian':
    case 'shichen':
      return (
        resolvedData.shichenList.find((s) => s.id === target.id)
          ?.centerAngleDeg ?? 0
      );
    case 'mountain':
      return (
        resolvedData.mountainsList.find((m) => m.id === target.id)
          ?.centerAngleDeg ?? 0
      );
    case 'solarTerm':
      return (
        resolvedData.solarTermsList.find((t) => t.id === target.id)
          ?.centerAngleDeg ?? 0
      );
    case 'extraMeridian':
      return 0;
  }
}

export const CompassInspectCard: React.FC<CompassInspectCardProps> = ({
  now,
  target,
  currentShichen,
  activeSolarTermName,
  resolvedData,
  customData,
  isFocused,
  onCloseFocus,
  onAddAlarmForShichen,
  onSaveCustomData,
  onResetTarget,
}) => {
  const [editing, setEditing] = useState(false);
  const [selectedAcupointIdx, setSelectedAcupointIdx] = useState<number | null>(
    null,
  );
  const [showAllLocations, setShowAllLocations] = useState(false);
  const [viewingExtraId, setViewingExtraId] = useState<'du' | 'ren' | null>(
    null,
  );

  useEffect(() => {
    setEditing(false);
    setSelectedAcupointIdx(null);
    setShowAllLocations(false);
    setViewingExtraId(null);
  }, [target.layer, target.id, isFocused]);

  const effectiveTarget: InspectTarget = viewingExtraId
    ? {layer: 'extraMeridian', id: viewingExtraId}
    : target;

  const angleDeg = getTargetAngleDeg(target, resolvedData);
  const placeOnLeft = !isFocused && angleDeg > 15 && angleDeg < 165;
  const isCustomized = hasTargetOverride(customData, effectiveTarget);

  const formatCountdown = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m} 分钟后当令`;
    return `${h} 小时 ${m} 分钟后当令`;
  };

  const renderMeridianContent = (shichen: ShichenInfo) => {
    const status = getMeridianCirculationStatus(now, shichen);
    const currentStatus = getMeridianCirculationStatus(now, currentShichen);
    const orderedByFlow = [...resolvedData.shichenList].sort(
      (a, b) => a.flowOrder - b.flowOrder,
    );
    const idx = orderedByFlow.findIndex((s) => s.id === shichen.id);
    const prevMeridian = orderedByFlow[(idx + 11) % 12];
    const nextMeridian = orderedByFlow[(idx + 1) % 12];
    const progressPct = Math.round(status.progressRatio * 100);
    const {fiveShuPoints: shu} = shichen;
    const allPoints =
      shichen.allAcupoints && shichen.allAcupoints.length > 0
        ? shichen.allAcupoints
        : shichen.pathwayNodes;
    const inspectedIdx =
      selectedAcupointIdx !== null && selectedAcupointIdx < allPoints.length
        ? selectedAcupointIdx
        : status.isCurrent
          ? status.currentAcupointIndex
          : 0;
    const inspectedPoint = allPoints[inspectedIdx];

    return (
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-black/8">
          <div>
            <div className="flex items-baseline gap-2">
              <h3 className="font-serif-sc text-base font-bold text-[#181A1D]">
                {shichen.meridian}
              </h3>
              <span className="font-mono-tabular text-[11px] font-medium text-[#5B616A]">
                {`${shichen.branch}时 ${shichen.hoursLabel}`}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#5B616A] font-mono-tabular">
              {`流注第 ${shichen.flowOrder}/12 经 · 共 ${allPoints.length} 穴 · 《脉度》长 ${shichen.classicLength} · ${shichen.elementDisplay}/${shichen.tone}音`}
            </p>
          </div>
          <span
            className={`text-[11px] font-semibold whitespace-nowrap pt-0.5 ${
              status.isCurrent ? 'text-[#B83B2A]' : 'text-[#5B616A]'
            }`}
          >
            {status.isCurrent ? '当前当令' : formatCountdown(status.minutesUntilStart)}
          </span>
        </div>

        <div className="space-y-2 pb-2.5 border-b border-black/8">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-[#181A1D]">
              {status.isCurrent
                ? `气血正行至【${status.currentAcupoint.name}】(第${status.currentAcupointIndex + 1}/${status.totalAcupoints}穴)`
                : '本经气血循行路径'}
            </span>
            {status.isCurrent && (
              <span className="font-mono-tabular text-[11px] font-semibold text-[#B83B2A]">
                {`已行 ${progressPct}% (${status.elapsedMinutes}/120分)`}
              </span>
            )}
          </div>

          {status.isCurrent && (
            <div className="h-1.5 w-full rounded-full bg-black/8 overflow-hidden">
              <div
                className="h-full bg-[#B83B2A] transition-all duration-300"
                style={{width: `${Math.max(4, progressPct)}%`}}
              />
            </div>
          )}

          <div className="grid grid-cols-6 gap-1 pt-0.5">
            {shichen.pathwayNodes.map((node, index) => {
              const isActive = status.isCurrent && index === status.currentNodeIndex;
              const isPassed = status.isCurrent && index < status.currentNodeIndex;
              return (
                <div key={`${node.name}-${index}`} className="text-center">
                  <div className="flex items-center justify-center mb-1">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isActive
                          ? 'bg-[#B83B2A] ring-2 ring-[#B83B2A]/25'
                          : isPassed
                            ? 'bg-[#B83B2A]/45'
                            : 'bg-black/20'
                      }`}
                    />
                  </div>
                  <div
                    className={`text-[11px] leading-tight truncate ${
                      isActive
                        ? 'font-bold text-[#B83B2A]'
                        : isPassed
                          ? 'font-medium text-[#3A3F47]'
                          : 'text-[#6A707A]'
                    }`}
                  >
                    {node.name}
                  </div>
                </div>
              );
            })}
          </div>

          {status.isCurrent ? (
            <div className="rounded-lg bg-[#FFF5F4] border border-[#B83B2A]/20 px-2.5 py-2 space-y-1">
              <div className="text-[11px] font-medium text-[#9C2D1F]">
                {`当前位置：第 ${status.currentAcupointIndex + 1} 穴 ${status.currentAcupoint.name}（${status.currentAcupoint.location}）`}
              </div>
              <p className="text-[11px] text-[#5B616A] leading-relaxed">
                {status.currentAcupoint.note}
              </p>
              <div className="text-[11px] text-[#767C85] font-mono-tabular pt-0.5">
                {status.nextAcupoint
                  ? `下一穴：${status.nextAcupoint.name} · 本时辰余 ${status.remainingMinutes} 分钟`
                  : `将至末端交接：${nextMeridian.meridian}（${nextMeridian.allAcupoints?.[0]?.name ?? nextMeridian.pathwayNodes[0].name}）`}
              </div>
            </div>
          ) : (
            <div className="rounded-lg bg-[#F4F2ED] px-2.5 py-1.5 text-[11px] text-[#5B616A]">
              {`此刻气血正运行于【${currentShichen.meridian} · 第 ${currentStatus.currentAcupointIndex + 1}/${currentStatus.totalAcupoints} 穴 ${currentStatus.currentAcupoint.name}】（本时辰已行 ${Math.round(currentStatus.progressRatio * 100)}%）`}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 text-[10.5px] text-[#5B616A] font-mono-tabular">
            <span>
              {`五十营：寅起第 ${status.wushiYing.cycleNumber}/50 周(${status.wushiYing.cycleProgressPct}%)`}
            </span>
            <span>
              {`约 ${status.wushiYing.breaths.toLocaleString()}/13,500 息 · ${status.wushiYing.zhang}/810 丈`}
            </span>
          </div>
        </div>

        <div className="space-y-1 pb-2.5 border-b border-black/8 text-[11px]">
          <div className="flex gap-2">
            <span className="text-[#767C85] shrink-0">走向交接</span>
            <span className="text-[#181A1D]">
              {`${shichen.directionRule}；${shichen.junctionRule}`}
            </span>
          </div>
          <div className="flex gap-2">
            <span className="text-[#767C85] shrink-0">前后流注</span>
            <span className="text-[#3A3F47]">
              {`${prevMeridian.shortMeridian} → ${shichen.shortMeridian} → ${nextMeridian.shortMeridian}`}
            </span>
          </div>
          <div className="flex gap-2">
            <span className="text-[#767C85] shrink-0">推动动力</span>
            <span className="text-[#5B616A]">
              {MERIDIAN_CIRCULATION_CANON.dynamicsSummary}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px]">
            <span>
              <span className="text-[#767C85]">起止：</span>
              <span className="font-medium text-[#181A1D]">
                {`${shichen.startAcupoint} → ${shichen.endAcupoint}`}
              </span>
            </span>
            <span>
              <span className="text-[#767C85]">原穴：</span>
              <span className="font-semibold text-[#B83B2A]">
                {shichen.yuanPoint}
              </span>
            </span>
          </div>

          <div className="text-[11px] text-[#3A3F47]">
            <span className="text-[#767C85]">五俞穴：</span>
            {`井 ${shu.jing} · 荥 ${shu.xing} · 输 ${shu.shu} · 经 ${shu.jingRiver} · 合 ${shu.he}`}
          </div>

          <div className="pt-1 border-t border-black/8 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#181A1D]">
                {`本经全部穴位（依循行共 ${allPoints.length} 穴）`}
              </span>
              {isFocused && (
                <button
                  type="button"
                  onClick={() => setShowAllLocations((v) => !v)}
                  className="text-[10.5px] text-[#B83B2A] hover:underline cursor-pointer"
                >
                  {showAllLocations ? '收起定位列表' : '展开全部定位'}
                </button>
              )}
            </div>

            {!showAllLocations ? (
              <>
                <div className="grid grid-cols-3 gap-1 text-[10.5px]">
                  {allPoints.map((pt, index) => {
                    const isCurrentPt =
                      status.isCurrent && index === status.currentAcupointIndex;
                    const isSelectedPt = isFocused && index === inspectedIdx;
                    return (
                      <button
                        key={`${pt.name}-${index}`}
                        type="button"
                        disabled={!isFocused}
                        onClick={() => setSelectedAcupointIdx(index)}
                        title={`${index + 1}. ${pt.name}：${pt.location}`}
                        className={`text-left px-1.5 py-0.5 rounded border truncate transition-colors ${
                          isCurrentPt
                            ? 'bg-[#FFF5F4] border-[#B83B2A]/45 text-[#B83B2A] font-semibold'
                            : isSelectedPt
                              ? 'bg-[#F3F0EA] border-[#181A1D]/30 text-[#181A1D] font-medium'
                              : 'bg-white border-black/8 text-[#444952] hover:border-black/20'
                        } ${isFocused ? 'cursor-pointer' : 'cursor-default'}`}
                      >
                        {`${index + 1}.${pt.name}`}
                      </button>
                    );
                  })}
                </div>

                {inspectedPoint && (
                  <div className="rounded-lg bg-[#F4F2ED] px-2.5 py-1.5 text-[11px] space-y-0.5">
                    <div className="font-medium text-[#181A1D]">
                      {`第 ${inspectedIdx + 1} 穴 · ${inspectedPoint.code ? `${inspectedPoint.code} ` : ''}${inspectedPoint.name}`}
                      <span className="font-normal text-[#5B616A]">
                        {`（${inspectedPoint.location}）`}
                      </span>
                    </div>
                    {inspectedPoint.note && (
                      <p className="text-[10.5px] text-[#5B616A]">
                        {inspectedPoint.note}
                      </p>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="max-h-56 overflow-y-auto space-y-1 pr-1 text-[10.5px]">
                {allPoints.map((pt, index) => {
                  const isCurrentPt =
                    status.isCurrent && index === status.currentAcupointIndex;
                  return (
                    <div
                      key={`${pt.name}-${index}`}
                      className={`px-2 py-1 rounded border ${
                        isCurrentPt
                          ? 'bg-[#FFF5F4] border-[#B83B2A]/35 text-[#9C2D1F]'
                          : 'bg-white border-black/8 text-[#3A3F47]'
                      }`}
                    >
                      <div className="font-medium">
                        {`${index + 1}. ${pt.code ? `[${pt.code}] ` : ''}${pt.name}`}
                        <span className="font-normal text-[#5B616A]">
                          {` · ${pt.location}`}
                        </span>
                      </div>
                      {pt.note && (
                        <div className="text-[10px] text-[#767C85] mt-0.5">
                          {pt.note}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-1.5 border-t border-black/8 flex flex-wrap items-center justify-between gap-1.5 text-[10.5px] text-[#5B616A]">
              <span>
                {`GB/T 12346 十四经共 ${resolvedData.shichenList.reduce((sum, s) => sum + s.allAcupoints.length, 0) + resolvedData.extraMeridians.reduce((sum, m) => sum + m.allAcupoints.length, 0)} 穴`}
              </span>
              {isFocused && (
                <div className="flex items-center gap-1.5">
                  {resolvedData.extraMeridians.map((em) => (
                    <button
                      key={em.id}
                      type="button"
                      onClick={() => {
                        setViewingExtraId(em.id);
                        setSelectedAcupointIdx(null);
                        setShowAllLocations(false);
                      }}
                      className="px-2 py-0.5 rounded bg-white border border-black/12 text-[#181A1D] hover:border-[#B83B2A] hover:text-[#B83B2A] cursor-pointer"
                    >
                      {`${em.name}(${em.allAcupoints.length}穴)`}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderExtraMeridianContent = (id: string) => {
    const extra =
      resolvedData.extraMeridians.find((e) => e.id === id) ??
      resolvedData.extraMeridians[0];
    const allPoints = extra.allAcupoints;
    const inspectedIdx =
      selectedAcupointIdx !== null && selectedAcupointIdx < allPoints.length
        ? selectedAcupointIdx
        : 0;
    const inspectedPoint = allPoints[inspectedIdx];

    return (
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-black/8">
          <div>
            <div className="flex items-baseline gap-2">
              <h3 className="font-serif-sc text-base font-bold text-[#181A1D]">
                {extra.name}
              </h3>
              <span className="font-mono-tabular text-[11px] font-medium text-[#5B616A]">
                {`${extra.codePrefix} · ${extra.alias}`}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#5B616A] font-mono-tabular">
              {`奇经二脉 · 共 ${allPoints.length} 个单穴 · 《脉度》长 ${extra.classicLength}`}
            </p>
          </div>
          {viewingExtraId && (
            <button
              type="button"
              onClick={() => {
                setViewingExtraId(null);
                setSelectedAcupointIdx(null);
                setShowAllLocations(false);
              }}
              className="text-[11px] font-medium text-[#B83B2A] hover:underline whitespace-nowrap cursor-pointer"
            >
              返回本经
            </button>
          )}
        </div>

        <div className="space-y-1 pb-2.5 border-b border-black/8 text-[11px]">
          <div>
            <span className="text-[#767C85]">循行走向：</span>
            <span className="text-[#181A1D]">{extra.directionRule}</span>
          </div>
          <div>
            <span className="text-[#767C85]">交会贯通：</span>
            <span className="text-[#3A3F47]">{extra.junctionRule}</span>
          </div>
          <div>
            <span className="text-[#767C85]">起止要穴：</span>
            <span className="font-medium text-[#181A1D]">
              {`${extra.startAcupoint} → ${extra.endAcupoint}`}
            </span>
          </div>
          <div>
            <span className="text-[#767C85]">常用要穴：</span>
            <span className="text-[#B83B2A] font-medium">{extra.keyPoints}</span>
          </div>
          <p className="text-[11px] text-[#5B616A] pt-0.5">{extra.detailNote}</p>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#181A1D]">
              {`本经全部穴位（依循行共 ${allPoints.length} 穴）`}
            </span>
            {isFocused && (
              <button
                type="button"
                onClick={() => setShowAllLocations((v) => !v)}
                className="text-[10.5px] text-[#B83B2A] hover:underline cursor-pointer"
              >
                {showAllLocations ? '收起定位列表' : '展开全部定位'}
              </button>
            )}
          </div>

          {!showAllLocations ? (
            <>
              <div className="grid grid-cols-3 gap-1 text-[10.5px]">
                {allPoints.map((pt, index) => {
                  const isSelectedPt = index === inspectedIdx;
                  return (
                    <button
                      key={`${pt.name}-${index}`}
                      type="button"
                      disabled={!isFocused}
                      onClick={() => setSelectedAcupointIdx(index)}
                      title={`${pt.code ? `${pt.code} ` : ''}${pt.name}：${pt.location}`}
                      className={`text-left px-1.5 py-0.5 rounded border truncate transition-colors ${
                        isSelectedPt
                          ? 'bg-[#F3F0EA] border-[#181A1D]/30 text-[#181A1D] font-medium'
                          : 'bg-white border-black/8 text-[#444952] hover:border-black/20'
                      } ${isFocused ? 'cursor-pointer' : 'cursor-default'}`}
                    >
                      {`${index + 1}.${pt.name}`}
                    </button>
                  );
                })}
              </div>

              {inspectedPoint && (
                <div className="rounded-lg bg-[#F4F2ED] px-2.5 py-1.5 text-[11px] space-y-0.5">
                  <div className="font-medium text-[#181A1D]">
                    {`第 ${inspectedIdx + 1} 穴 · ${inspectedPoint.code ? `${inspectedPoint.code} ` : ''}${inspectedPoint.name}`}
                    <span className="font-normal text-[#5B616A]">
                      {`（${inspectedPoint.location}）`}
                    </span>
                  </div>
                  {inspectedPoint.note && (
                    <p className="text-[10.5px] text-[#5B616A]">
                      {inspectedPoint.note}
                    </p>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="max-h-56 overflow-y-auto space-y-1 pr-1 text-[10.5px]">
              {allPoints.map((pt, index) => (
                <div
                  key={`${pt.name}-${index}`}
                  className="px-2 py-1 rounded border bg-white border-black/8 text-[#3A3F47]"
                >
                  <div className="font-medium">
                    {`${index + 1}. ${pt.code ? `[${pt.code}] ` : ''}${pt.name}`}
                    <span className="font-normal text-[#5B616A]">
                      {` · ${pt.location}`}
                    </span>
                  </div>
                  {pt.note && (
                    <div className="text-[10px] text-[#767C85] mt-0.5">
                      {pt.note}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderShichenBranchContent = (shichen: ShichenInfo) => {
    const status = getMeridianCirculationStatus(now, shichen);
    const {branchDetail} = shichen;
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-black/8">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-lg flex items-center justify-center font-serif-sc text-2xl font-bold border border-black/10 shrink-0"
              style={{
                backgroundColor: shichen.fillColor,
                color: status.isCurrent ? '#B83B2A' : '#181A1D',
              }}
            >
              {shichen.branch}
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <h3 className="font-serif-sc text-base font-bold text-[#181A1D]">
                  {`${shichen.branch}时 · ${branchDetail.periodName}`}
                </h3>
                <span className="font-mono-tabular text-[11px] text-[#5B616A]">
                  {shichen.hoursLabel}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-[#5B616A]">
                {`${branchDetail.yinYangWuxing} · 生肖属${branchDetail.zodiac} · 天干${shichen.stem} · 周天${(shichen.centerAngleDeg + 180) % 360}°`}
              </p>
            </div>
          </div>
          <span
            className={`text-[11px] font-semibold whitespace-nowrap ${
              status.isCurrent ? 'text-[#B83B2A]' : 'text-[#5B616A]'
            }`}
          >
            {status.isCurrent ? '当前当令' : formatCountdown(status.minutesUntilStart)}
          </span>
        </div>

        <div className="space-y-2 pb-2.5 border-b border-black/8 text-[11.5px] leading-relaxed">
          <div>
            <span className="font-semibold text-[#181A1D]">字义溯源：</span>
            <span className="text-[#3A3F47]">{branchDetail.etymology}</span>
          </div>
          <div>
            <span className="font-semibold text-[#181A1D]">时令释义：</span>
            <span className="text-[#5B616A]">{branchDetail.meaning}</span>
          </div>
        </div>

        <div className="space-y-1.5 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[#181A1D]">
              {`对应经脉：${shichen.meridian}（流注第 ${shichen.flowOrder}/12）`}
            </span>
            <span className="text-[#B83B2A] font-medium">
              {`原穴 ${shichen.yuanPoint}`}
            </span>
          </div>
          <p className="text-[#5B616A] leading-relaxed">{shichen.detailNote}</p>
          {status.isCurrent && (
            <div className="rounded-lg bg-[#FFF5F4] border border-[#B83B2A]/20 px-2.5 py-1.5 text-[#9C2D1F]">
              {`此刻气血正行至【${status.currentNode.name}】附近（本时辰已行 ${Math.round(status.progressRatio * 100)}%）`}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderElementContent = (shichen: ShichenInfo) => {
    const info = resolvedData.getElementDetail(shichen);
    return (
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-black/8">
          <div>
            <h3 className="font-serif-sc text-base font-bold text-[#181A1D]">
              {info.title}
            </h3>
            <p className="mt-0.5 text-[11px] text-[#5B616A]">
              {`${shichen.branch}时 (${shichen.hoursLabel}) · ${shichen.meridian} · ${shichen.organYinYang}`}
            </p>
          </div>
          <span
            className="w-8 h-8 rounded-lg flex items-center justify-center font-serif-sc text-sm font-bold border border-black/10 shrink-0"
            style={{
              backgroundColor: shichen.fillColor,
              color: shichen.accentTextColor,
            }}
          >
            {shichen.element}
          </span>
        </div>

        <div className="space-y-2 text-[11.5px] leading-relaxed">
          <div>
            <span className="font-semibold text-[#181A1D]">对应脏腑：</span>
            <span className="text-[#3A3F47]">{info.organ}</span>
          </div>
          <div>
            <span className="font-semibold text-[#181A1D]">五行本性：</span>
            <span className="text-[#5B616A]">{info.character}</span>
          </div>
          <div>
            <span className="font-semibold text-[#181A1D]">生克关系：</span>
            <span className="text-[#5B616A]">{info.shengKe}</span>
          </div>
          <div>
            <span className="font-semibold text-[#181A1D]">五音调神：</span>
            <span className="text-[#3A3F47]">{info.toneDesc}</span>
          </div>
          <div className="rounded-lg bg-[#F4F2ED] px-2.5 py-2 text-[11px] text-[#3A3F47]">
            {`养生要诀：${info.therapy}`}
          </div>
        </div>
      </div>
    );
  };

  const renderBaguaContent = (isXiantian: boolean, id: string) => {
    const list = isXiantian
      ? resolvedData.xiantianBaguaList
      : resolvedData.houtianBaguaList;
    const bagua = list.find((b) => b.id === id) ?? list[0];
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-black/8">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-lg bg-[#F3F1EC] border border-black/10 flex items-center justify-center font-serif-sc text-2xl text-[#181A1D] shrink-0">
              {bagua.trigram}
            </div>
            <div>
              <h3 className="font-serif-sc text-base font-bold text-[#181A1D]">
                {`${bagua.name}卦 · ${isXiantian ? '先天八卦' : '后天八卦'}`}
              </h3>
              <p className="mt-0.5 text-[11px] text-[#5B616A]">
                {isXiantian
                  ? `正${bagua.direction}位 · 先天序数【${bagua.xiantianNumber}】· 五行属${bagua.wuxing}`
                  : `正${bagua.direction}位 · 洛书数【${bagua.luoshuNumber}】· 五行属${bagua.wuxing}`}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2 text-[11.5px] leading-relaxed">
          <div>
            <span className="font-semibold text-[#181A1D]">卦象类属：</span>
            <span className="text-[#3A3F47]">{bagua.nature}</span>
          </div>
          {bagua.mountains3 && (
            <div>
              <span className="font-semibold text-[#181A1D]">一卦管三山：</span>
              <span className="text-[#B83B2A] font-medium">
                {bagua.mountains3}
              </span>
            </div>
          )}
          <div>
            <span className="font-semibold text-[#181A1D]">罗盘释义：</span>
            <span className="text-[#5B616A]">{bagua.meaning}</span>
          </div>
          <div className="rounded-lg bg-[#F4F2ED] px-2.5 py-2 text-[11px] text-[#5B616A]">
            {isXiantian
              ? '罗盘总纲：“先天为体，后天为用”。先天八卦定天地阴阳本源，与外层后天八卦体用合一。'
              : '罗盘总纲：后天八卦统领二十四山方位，每卦辖三山（45°），与十二时辰同轴对应。'}
          </div>
        </div>
      </div>
    );
  };

  const renderMountainContent = (id: string) => {
    const m =
      resolvedData.mountainsList.find((item) => item.id === id) ??
      resolvedData.mountainsList[0];
    const isYang = m.yinYang === '阳';
    const relatedTerm = resolvedData.solarTermsList.find(
      (t) => t.mountain === m.name,
    );

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-black/8">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-lg bg-[#FAF8F4] border border-black/10 flex items-center justify-center font-serif-sc text-2xl font-bold shrink-0"
              style={{color: isYang ? '#B83B2A' : '#1F242B'}}
            >
              {m.name}
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <h3 className="font-serif-sc text-base font-bold text-[#181A1D]">
                  {`地盘正针 · ${m.name}山`}
                </h3>
                <span
                  className={`text-[11px] font-semibold ${
                    isYang ? 'text-[#B83B2A]' : 'text-[#1F242B]'
                  }`}
                >
                  {isYang ? '净阳 · 红字' : '净阴 · 墨字'}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-[#5B616A] font-mono-tabular">
                {`${m.category} · 属${m.bagua}卦 · 周天 ${m.bearingDeg}°（占 ${((m.bearingDeg - 7.5 + 360) % 360).toFixed(1)}°~${((m.bearingDeg + 7.5) % 360).toFixed(1)}°）`}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2 text-[11.5px] leading-relaxed">
          <div>
            <span className="font-semibold text-[#181A1D]">纳甲归属：</span>
            <span className="text-[#3A3F47]">{m.naJia}</span>
          </div>
          {relatedTerm && (
            <div>
              <span className="font-semibold text-[#181A1D]">相应节气：</span>
              <span className="text-[#3A3F47]">
                {`${relatedTerm.name}（${relatedTerm.season}季 · 黄经${relatedTerm.sunLongitude}）`}
              </span>
            </div>
          )}
          <div>
            <span className="font-semibold text-[#181A1D]">山向释义：</span>
            <span className="text-[#5B616A]">{m.meaning}</span>
          </div>
          <div className="rounded-lg bg-[#F4F2ED] px-2.5 py-2 text-[11px] text-[#5B616A]">
            净阴净阳要诀：红字十二山为净阳，墨字十二山为净阴；立向讲究阳龙立阳向、阴龙立阴向，避免阴阳驳杂。
          </div>
        </div>
      </div>
    );
  };

  const renderSolarTermContent = (id: string) => {
    const term =
      resolvedData.solarTermsList.find((t) => t.id === id) ??
      resolvedData.solarTermsList[0];
    const isActive =
      term.id === activeSolarTermName || term.name === activeSolarTermName;

    return (
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-black/8">
          <div>
            <div className="flex items-baseline gap-2">
              <h3 className="font-serif-sc text-base font-bold text-[#181A1D]">
                {term.name}
              </h3>
              <span className="font-mono-tabular text-[11px] text-[#5B616A]">
                {`${term.season}季 · 太阳黄经 ${term.sunLongitude}`}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#5B616A] font-mono-tabular">
              {`对应地盘 ${term.mountain}山 · 周天 ${(term.centerAngleDeg + 180) % 360}°`}
            </p>
          </div>
          {isActive && (
            <span className="text-[11px] font-semibold text-[#B83B2A] whitespace-nowrap pt-0.5">
              当前节气
            </span>
          )}
        </div>

        <div className="space-y-2 text-[11.5px] leading-relaxed">
          <div>
            <span className="font-semibold text-[#181A1D]">传统三候：</span>
            <span className="text-[#3A3F47]">{term.phenology}</span>
          </div>
          <div>
            <span className="font-semibold text-[#181A1D]">顺时养生：</span>
            <span className="text-[#5B616A]">{term.healthTip}</span>
          </div>
          <div className="rounded-lg bg-[#F4F2ED] px-2.5 py-2 text-[11px] text-[#5B616A]">
            罗盘中“二十四节气”应天时，“二十四山”定地利，天干地支交感而定四时真气。
          </div>
        </div>
      </div>
    );
  };

  const relatedShichen =
    !viewingExtraId &&
    (target.layer === 'meridian' ||
      target.layer === 'shichen' ||
      target.layer === 'element')
      ? resolvedData.shichenList.find((s) => s.id === target.id) ?? null
      : null;

  return (
    <aside
      aria-live="polite"
      style={
        isFocused
          ? ({WebkitAppRegion: 'no-drag'} as React.CSSProperties)
          : undefined
      }
      className={`${
        isFocused ? 'pointer-events-auto' : 'pointer-events-none'
      } fixed z-30 w-[calc(100vw-24px)] sm:w-[400px] max-h-[86vh] overflow-y-auto rounded-xl bg-[#FCFBF9]/96 backdrop-blur-md border border-black/14 shadow-xl text-[#181A1D] transition-all duration-150 bottom-3 left-3 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 ${
        placeOnLeft ? 'sm:left-4 sm:right-auto' : 'sm:right-4 sm:left-auto'
      }`}
    >
      {/* 顶部层级标记与（放大锁定时的）编辑/还原按钮 */}
      <div className="px-4 py-2 bg-[#F3F0EA]/90 border-b border-black/8 flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-[#5B616A] truncate">
          {isFocused
            ? `${editing ? '编辑中' : '已放大'} · ${LAYER_TITLES[effectiveTarget.layer]}${isCustomized ? ' · 已自定义' : ''}`
            : `${LAYER_TITLES[effectiveTarget.layer]}${isCustomized ? ' · 已自定义' : ''}`}
        </span>
        {isFocused ? (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium border rounded transition-colors cursor-pointer ${
                editing
                  ? 'bg-[#B83B2A] text-white border-[#B83B2A]'
                  : 'bg-white text-[#181A1D] border-black/14 hover:border-[#B83B2A] hover:text-[#B83B2A]'
              }`}
            >
              <Pencil className="w-3 h-3" />
              {editing ? '查看释义' : '更改此项'}
            </button>
            <button
              type="button"
              onClick={onCloseFocus}
              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-[#181A1D] bg-white border border-black/14 rounded hover:border-[#B83B2A] hover:text-[#B83B2A] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              还原全盘
            </button>
          </div>
        ) : (
          <span className="text-[10.5px] text-[#858A94] shrink-0">
            点击扇区可放大/更改
          </span>
        )}
      </div>

      <div className="p-4 text-xs">
        {editing ? (
          <SectorDataEditor
            target={effectiveTarget}
            resolvedData={resolvedData}
            isCustomized={isCustomized}
            onSaveCustomData={onSaveCustomData}
            onResetTarget={onResetTarget}
            onDone={() => setEditing(false)}
          />
        ) : (
          <>
            {effectiveTarget.layer === 'extraMeridian' &&
              renderExtraMeridianContent(effectiveTarget.id)}
            {effectiveTarget.layer === 'meridian' &&
              renderMeridianContent(
                resolvedData.shichenList.find(
                  (s) => s.id === effectiveTarget.id,
                ) ?? currentShichen,
              )}
            {effectiveTarget.layer === 'shichen' &&
              renderShichenBranchContent(
                resolvedData.shichenList.find(
                  (s) => s.id === effectiveTarget.id,
                ) ?? currentShichen,
              )}
            {effectiveTarget.layer === 'element' &&
              renderElementContent(
                resolvedData.shichenList.find(
                  (s) => s.id === effectiveTarget.id,
                ) ?? currentShichen,
              )}
            {effectiveTarget.layer === 'xiantian' &&
              renderBaguaContent(true, effectiveTarget.id)}
            {effectiveTarget.layer === 'houtian' &&
              renderBaguaContent(false, effectiveTarget.id)}
            {effectiveTarget.layer === 'mountain' &&
              renderMountainContent(effectiveTarget.id)}
            {effectiveTarget.layer === 'solarTerm' &&
              renderSolarTermContent(effectiveTarget.id)}

            {isFocused && relatedShichen && (
              <div className="mt-3 pt-2.5 border-t border-black/8 flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#5B616A]">
                  {`${relatedShichen.branch}时 (${relatedShichen.hoursLabel}) · ${relatedShichen.shortMeridian}`}
                </span>
                <button
                  type="button"
                  onClick={() => onAddAlarmForShichen(relatedShichen)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-white bg-[#B83B2A] hover:bg-[#9E3122] rounded transition-colors cursor-pointer"
                >
                  <BellPlus className="w-3 h-3" />
                  设为闹钟
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
};
