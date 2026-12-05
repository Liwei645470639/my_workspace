import React, {useState} from 'react';
import {RotateCcw} from 'lucide-react';
import {
  ResolvedCompassData,
  hasTargetOverride,
} from '../data/compassCustomization';
import {
  CompassLayerType,
  CustomCompassData,
  InspectTarget,
} from '../types/meridian';
import {SectorDataEditor} from './SectorDataEditor';

interface CompassDataManagerProps {
  resolvedData: ResolvedCompassData;
  customData: CustomCompassData;
  onSaveCustomData: (
    updater: (prev: CustomCompassData) => CustomCompassData,
  ) => void;
  onResetTarget: (target: InspectTarget) => void;
  onResetAll: () => void;
}

const LAYER_OPTIONS: {id: CompassLayerType; label: string}[] = [
  {id: 'shichen', label: '十二时辰'},
  {id: 'meridian', label: '十二正经 (309穴)'},
  {id: 'extraMeridian', label: '任督二脉 (52穴)'},
  {id: 'element', label: '五行五音'},
  {id: 'xiantian', label: '先天八卦'},
  {id: 'houtian', label: '后天八卦'},
  {id: 'mountain', label: '二十四山'},
  {id: 'solarTerm', label: '二十四节气'},
];

export const CompassDataManager: React.FC<CompassDataManagerProps> = ({
  resolvedData,
  customData,
  onSaveCustomData,
  onResetTarget,
  onResetAll,
}) => {
  const [layer, setLayer] = useState<CompassLayerType>('shichen');
  const [selectedId, setSelectedId] = useState<string>('wu');

  const getItemsForLayer = (
    targetLayer: CompassLayerType,
  ): Array<{id: string; title: string; subtitle: string}> => {
    switch (targetLayer) {
      case 'shichen':
        return resolvedData.shichenList.map((s) => ({
          id: s.id,
          title: `${s.branch}时 · ${s.branchDetail.periodName}`,
          subtitle: `${s.hoursLabel} · ${s.stem}`,
        }));
      case 'meridian':
        return resolvedData.shichenList.map((s) => ({
          id: s.id,
          title: s.meridian,
          subtitle: `${s.branch}时 · 流注${s.flowOrder} · ${s.allAcupoints.length}穴`,
        }));
      case 'extraMeridian':
        return resolvedData.extraMeridians.map((em) => ({
          id: em.id,
          title: `${em.name} (${em.codePrefix})`,
          subtitle: `${em.alias} · ${em.allAcupoints.length}穴`,
        }));
      case 'element':
        return resolvedData.shichenList.map((s) => ({
          id: s.id,
          title: `${s.elementDisplay} · ${s.tone}音`,
          subtitle: `${s.branch}时 · ${s.meridian}`,
        }));
      case 'xiantian':
        return resolvedData.xiantianBaguaList.map((b) => ({
          id: b.id,
          title: `${b.trigram} ${b.name}卦`,
          subtitle: `${b.direction} · 数${b.xiantianNumber ?? ''}`,
        }));
      case 'houtian':
        return resolvedData.houtianBaguaList.map((b) => ({
          id: b.id,
          title: `${b.name}卦 ${b.trigram}`,
          subtitle: `${b.direction} · ${b.mountains3 ?? ''}`,
        }));
      case 'mountain':
        return resolvedData.mountainsList.map((m) => ({
          id: m.id,
          title: `${m.name}山（净${m.yinYang}）`,
          subtitle: `${m.category} · ${m.bagua}卦 · ${m.bearingDeg}°`,
        }));
      case 'solarTerm':
        return resolvedData.solarTermsList.map((t) => ({
          id: t.id,
          title: t.name,
          subtitle: `${t.season}季 · ${t.mountain}山 · ${t.sunLongitude}`,
        }));
    }
  };

  const items = getItemsForLayer(layer);
  const currentSelectedId = items.some((it) => it.id === selectedId)
    ? selectedId
    : items[0].id;
  const activeTarget: InspectTarget = {layer, id: currentSelectedId};
  const activeCustomized = hasTargetOverride(customData, activeTarget);

  const hasAnyOverride =
    Object.keys(customData.shichen ?? {}).length > 0 ||
    Object.keys(customData.extraMeridians ?? {}).length > 0 ||
    Object.keys(customData.xiantian ?? {}).length > 0 ||
    Object.keys(customData.houtian ?? {}).length > 0 ||
    Object.keys(customData.mountains ?? {}).length > 0 ||
    Object.keys(customData.solarTerms ?? {}).length > 0 ||
    Object.keys(customData.elements ?? {}).length > 0;

  const handleLayerChange = (nextLayer: CompassLayerType) => {
    setLayer(nextLayer);
    const nextItems = getItemsForLayer(nextLayer);
    if (nextItems[0]) {
      setSelectedId(nextItems[0].id);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[#181A1D]">
            罗盘全圈层数据自定义
          </h3>
          <p className="text-xs text-[#5B616A] mt-0.5">
            圆圈中每一层、每一项数据均可自由更改，保存后立即同步显示于主罗盘与详情浮窗（也可在主盘点击扇区后点“更改此项”）。
          </p>
        </div>
        {hasAnyOverride && (
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#B83B2A] bg-white border border-[#B83B2A]/30 rounded-md hover:bg-[#FFF5F4] cursor-pointer whitespace-nowrap self-start"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            全部恢复默认
          </button>
        )}
      </div>

      {/* 圈层切换栏 */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-[#EFECE6]">
        {LAYER_OPTIONS.map((opt) => {
          const active = layer === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleLayerChange(opt.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-white text-[#181A1D] shadow-sm'
                  : 'text-[#5B616A] hover:text-[#181A1D]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* 左侧项目列表 */}
        <div className="md:col-span-5 rounded-xl bg-white border border-black/10 divide-y divide-black/6 max-h-[54vh] overflow-y-auto">
          {items.map((item) => {
            const selected = item.id === currentSelectedId;
            const customized = hasTargetOverride(customData, {
              layer,
              id: item.id,
            });
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`w-full px-3.5 py-2.5 text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  selected ? 'bg-[#FFF5F4]' : 'hover:bg-[#F9F8F6]'
                }`}
              >
                <div className="min-w-0">
                  <div
                    className={`text-xs font-semibold truncate ${
                      selected ? 'text-[#B83B2A]' : 'text-[#181A1D]'
                    }`}
                  >
                    {item.title}
                  </div>
                  <div className="text-[11px] text-[#5B616A] truncate mt-0.5">
                    {item.subtitle}
                  </div>
                </div>
                {customized && (
                  <span className="text-[10.5px] font-medium text-[#B83B2A] shrink-0">
                    已改
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* 右侧编辑表单 */}
        <div className="md:col-span-7 rounded-xl bg-white border border-black/10 p-4 max-h-[54vh] overflow-y-auto">
          <SectorDataEditor
            target={activeTarget}
            resolvedData={resolvedData}
            isCustomized={activeCustomized}
            onSaveCustomData={onSaveCustomData}
            onResetTarget={onResetTarget}
            onDone={() => {}}
          />
        </div>
      </div>
    </div>
  );
};
