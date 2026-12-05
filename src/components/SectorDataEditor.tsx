import React, {useEffect, useState} from 'react';
import {Plus, RotateCcw, Save, Trash2} from 'lucide-react';
import {
  ResolvedCompassData,
  updateBaguaOverride,
  updateElementOverride,
  updateExtraMeridianOverride,
  updateMountainOverride,
  updateShichenOverride,
  updateSolarTermOverride,
} from '../data/compassCustomization';
import {
  CustomCompassData,
  ElementType,
  InspectTarget,
  MeridianPathwayNode,
  ToneType,
} from '../types/meridian';

interface SectorDataEditorProps {
  target: InspectTarget;
  resolvedData: ResolvedCompassData;
  isCustomized: boolean;
  onSaveCustomData: (
    updater: (prev: CustomCompassData) => CustomCompassData,
  ) => void;
  onResetTarget: (target: InspectTarget) => void;
  onDone: () => void;
}

const inputCls =
  'w-full px-2.5 py-1.5 text-xs rounded-md border border-black/15 bg-white text-[#181A1D] focus:outline-none focus:border-[#B83B2A]';
const labelCls = 'block text-[11px] font-medium text-[#5B616A] mb-1';

export const SectorDataEditor: React.FC<SectorDataEditorProps> = ({
  target,
  resolvedData,
  isCustomized,
  onSaveCustomData,
  onResetTarget,
  onDone,
}) => {
  const shichenItem =
    resolvedData.shichenList.find((s) => s.id === target.id) ??
    resolvedData.shichenList[0];
  const xiantianItem =
    resolvedData.xiantianBaguaList.find((b) => b.id === target.id) ??
    resolvedData.xiantianBaguaList[0];
  const houtianItem =
    resolvedData.houtianBaguaList.find((b) => b.id === target.id) ??
    resolvedData.houtianBaguaList[0];
  const mountainItem =
    resolvedData.mountainsList.find((m) => m.id === target.id) ??
    resolvedData.mountainsList[0];
  const solarTermItem =
    resolvedData.solarTermsList.find((t) => t.id === target.id) ??
    resolvedData.solarTermsList[0];
  const extraMeridianItem =
    resolvedData.extraMeridians.find((e) => e.id === target.id) ??
    resolvedData.extraMeridians[0];
  const elementDetail = resolvedData.getElementDetail(shichenItem);

  // 1. 时辰地支草稿
  const [branch, setBranch] = useState(shichenItem.branch);
  const [hoursLabel, setHoursLabel] = useState(shichenItem.hoursLabel);
  const [stem, setStem] = useState(shichenItem.stem);
  const [periodName, setPeriodName] = useState(shichenItem.branchDetail.periodName);
  const [zodiac, setZodiac] = useState(shichenItem.branchDetail.zodiac);
  const [yinYangWuxing, setYinYangWuxing] = useState(
    shichenItem.branchDetail.yinYangWuxing,
  );
  const [etymology, setEtymology] = useState(shichenItem.branchDetail.etymology);
  const [branchMeaning, setBranchMeaning] = useState(
    shichenItem.branchDetail.meaning,
  );
  const [detailNote, setDetailNote] = useState(shichenItem.detailNote);

  // 2. 经脉穴位草稿
  const [meridian, setMeridian] = useState(shichenItem.meridian);
  const [shortMeridian, setShortMeridian] = useState(shichenItem.shortMeridian);
  const [flowOrder, setFlowOrder] = useState(String(shichenItem.flowOrder));
  const [organYinYang, setOrganYinYang] = useState(shichenItem.organYinYang);
  const [acupointCount, setAcupointCount] = useState(
    String(shichenItem.acupointCount),
  );
  const [classicLength, setClassicLength] = useState(shichenItem.classicLength);
  const [advice, setAdvice] = useState(shichenItem.advice);
  const [shortAdvice, setShortAdvice] = useState(shichenItem.shortAdvice);
  const [directionRule, setDirectionRule] = useState(shichenItem.directionRule);
  const [junctionRule, setJunctionRule] = useState(shichenItem.junctionRule);
  const [startAcupoint, setStartAcupoint] = useState(shichenItem.startAcupoint);
  const [endAcupoint, setEndAcupoint] = useState(shichenItem.endAcupoint);
  const [yuanPoint, setYuanPoint] = useState(shichenItem.yuanPoint);
  const [shuJing, setShuJing] = useState(shichenItem.fiveShuPoints.jing);
  const [shuXing, setShuXing] = useState(shichenItem.fiveShuPoints.xing);
  const [shuShu, setShuShu] = useState(shichenItem.fiveShuPoints.shu);
  const [shuRiver, setShuRiver] = useState(shichenItem.fiveShuPoints.jingRiver);
  const [shuHe, setShuHe] = useState(shichenItem.fiveShuPoints.he);
  const [pathwayNodes, setPathwayNodes] = useState<MeridianPathwayNode[]>(
    shichenItem.pathwayNodes,
  );
  const [allAcupoints, setAllAcupoints] = useState<MeridianPathwayNode[]>(
    shichenItem.allAcupoints,
  );

  // 3. 五行五音草稿
  const [element, setElement] = useState<ElementType>(shichenItem.element);
  const [elementDisplay, setElementDisplay] = useState(shichenItem.elementDisplay);
  const [tone, setTone] = useState<ToneType>(shichenItem.tone);
  const [elTitle, setElTitle] = useState(elementDetail.title);
  const [elOrgan, setElOrgan] = useState(elementDetail.organ);
  const [elCharacter, setElCharacter] = useState(elementDetail.character);
  const [elShengKe, setElShengKe] = useState(elementDetail.shengKe);
  const [elToneDesc, setElToneDesc] = useState(elementDetail.toneDesc);
  const [elTherapy, setElTherapy] = useState(elementDetail.therapy);

  // 4. 八卦草稿
  const activeBagua = target.layer === 'xiantian' ? xiantianItem : houtianItem;
  const [baguaName, setBaguaName] = useState(activeBagua.name);
  const [baguaTrigram, setBaguaTrigram] = useState(activeBagua.trigram);
  const [baguaDirection, setBaguaDirection] = useState(activeBagua.direction);
  const [baguaNum, setBaguaNum] = useState(
    target.layer === 'xiantian'
      ? activeBagua.xiantianNumber ?? ''
      : activeBagua.luoshuNumber ?? '',
  );
  const [baguaWuxing, setBaguaWuxing] = useState(activeBagua.wuxing);
  const [baguaNature, setBaguaNature] = useState(activeBagua.nature);
  const [baguaMountains3, setBaguaMountains3] = useState(
    activeBagua.mountains3 ?? '',
  );
  const [baguaMeaning, setBaguaMeaning] = useState(activeBagua.meaning);

  // 5. 二十四山草稿
  const [mountainName, setMountainName] = useState(mountainItem.name);
  const [mountainYinYang, setMountainYinYang] = useState<'阳' | '阴'>(
    mountainItem.yinYang,
  );
  const [mountainCategory, setMountainCategory] = useState<'地支' | '天干' | '四维'>(
    mountainItem.category,
  );
  const [mountainBagua, setMountainBagua] = useState(mountainItem.bagua);
  const [mountainNaJia, setMountainNaJia] = useState(mountainItem.naJia);
  const [mountainBearing, setMountainBearing] = useState(
    String(mountainItem.bearingDeg),
  );
  const [mountainMeaning, setMountainMeaning] = useState(mountainItem.meaning);

  // 6. 二十四节气草稿
  const [termName, setTermName] = useState(solarTermItem.name);
  const [termSeason, setTermSeason] = useState<'春' | '夏' | '秋' | '冬'>(
    solarTermItem.season,
  );
  const [termMountain, setTermMountain] = useState(solarTermItem.mountain);
  const [termLongitude, setTermLongitude] = useState(solarTermItem.sunLongitude);
  const [termPhenology, setTermPhenology] = useState(solarTermItem.phenology);
  const [termHealthTip, setTermHealthTip] = useState(solarTermItem.healthTip);

  // 7. 任督二脉草稿
  const [extraName, setExtraName] = useState(extraMeridianItem.name);
  const [extraAlias, setExtraAlias] = useState(extraMeridianItem.alias);
  const [extraLength, setExtraLength] = useState(
    extraMeridianItem.classicLength,
  );
  const [extraStart, setExtraStart] = useState(extraMeridianItem.startAcupoint);
  const [extraEnd, setExtraEnd] = useState(extraMeridianItem.endAcupoint);
  const [extraDirection, setExtraDirection] = useState(
    extraMeridianItem.directionRule,
  );
  const [extraJunction, setExtraJunction] = useState(
    extraMeridianItem.junctionRule,
  );
  const [extraKeyPoints, setExtraKeyPoints] = useState(
    extraMeridianItem.keyPoints,
  );
  const [extraDetailNote, setExtraDetailNote] = useState(
    extraMeridianItem.detailNote,
  );
  const [extraAcupoints, setExtraAcupoints] = useState<MeridianPathwayNode[]>(
    extraMeridianItem.allAcupoints,
  );

  useEffect(() => {
    setBranch(shichenItem.branch);
    setHoursLabel(shichenItem.hoursLabel);
    setStem(shichenItem.stem);
    setPeriodName(shichenItem.branchDetail.periodName);
    setZodiac(shichenItem.branchDetail.zodiac);
    setYinYangWuxing(shichenItem.branchDetail.yinYangWuxing);
    setEtymology(shichenItem.branchDetail.etymology);
    setBranchMeaning(shichenItem.branchDetail.meaning);
    setDetailNote(shichenItem.detailNote);

    setMeridian(shichenItem.meridian);
    setShortMeridian(shichenItem.shortMeridian);
    setFlowOrder(String(shichenItem.flowOrder));
    setOrganYinYang(shichenItem.organYinYang);
    setAcupointCount(String(shichenItem.acupointCount));
    setClassicLength(shichenItem.classicLength);
    setAdvice(shichenItem.advice);
    setShortAdvice(shichenItem.shortAdvice);
    setDirectionRule(shichenItem.directionRule);
    setJunctionRule(shichenItem.junctionRule);
    setStartAcupoint(shichenItem.startAcupoint);
    setEndAcupoint(shichenItem.endAcupoint);
    setYuanPoint(shichenItem.yuanPoint);
    setShuJing(shichenItem.fiveShuPoints.jing);
    setShuXing(shichenItem.fiveShuPoints.xing);
    setShuShu(shichenItem.fiveShuPoints.shu);
    setShuRiver(shichenItem.fiveShuPoints.jingRiver);
    setShuHe(shichenItem.fiveShuPoints.he);
    setPathwayNodes(shichenItem.pathwayNodes);
    setAllAcupoints(shichenItem.allAcupoints);

    setElement(shichenItem.element);
    setElementDisplay(shichenItem.elementDisplay);
    setTone(shichenItem.tone);
    setElTitle(elementDetail.title);
    setElOrgan(elementDetail.organ);
    setElCharacter(elementDetail.character);
    setElShengKe(elementDetail.shengKe);
    setElToneDesc(elementDetail.toneDesc);
    setElTherapy(elementDetail.therapy);

    setBaguaName(activeBagua.name);
    setBaguaTrigram(activeBagua.trigram);
    setBaguaDirection(activeBagua.direction);
    setBaguaNum(
      target.layer === 'xiantian'
        ? activeBagua.xiantianNumber ?? ''
        : activeBagua.luoshuNumber ?? '',
    );
    setBaguaWuxing(activeBagua.wuxing);
    setBaguaNature(activeBagua.nature);
    setBaguaMountains3(activeBagua.mountains3 ?? '');
    setBaguaMeaning(activeBagua.meaning);

    setMountainName(mountainItem.name);
    setMountainYinYang(mountainItem.yinYang);
    setMountainCategory(mountainItem.category);
    setMountainBagua(mountainItem.bagua);
    setMountainNaJia(mountainItem.naJia);
    setMountainBearing(String(mountainItem.bearingDeg));
    setMountainMeaning(mountainItem.meaning);

    setTermName(solarTermItem.name);
    setTermSeason(solarTermItem.season);
    setTermMountain(solarTermItem.mountain);
    setTermLongitude(solarTermItem.sunLongitude);
    setTermPhenology(solarTermItem.phenology);
    setTermHealthTip(solarTermItem.healthTip);

    setExtraName(extraMeridianItem.name);
    setExtraAlias(extraMeridianItem.alias);
    setExtraLength(extraMeridianItem.classicLength);
    setExtraStart(extraMeridianItem.startAcupoint);
    setExtraEnd(extraMeridianItem.endAcupoint);
    setExtraDirection(extraMeridianItem.directionRule);
    setExtraJunction(extraMeridianItem.junctionRule);
    setExtraKeyPoints(extraMeridianItem.keyPoints);
    setExtraDetailNote(extraMeridianItem.detailNote);
    setExtraAcupoints(extraMeridianItem.allAcupoints);
  }, [
    target.layer,
    target.id,
    shichenItem,
    elementDetail,
    activeBagua,
    mountainItem,
    solarTermItem,
    extraMeridianItem,
  ]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCustomData((prev) => {
      switch (target.layer) {
        case 'shichen':
          return updateShichenOverride(prev, target.id, {
            branch: branch.trim() || shichenItem.branch,
            hoursLabel: hoursLabel.trim() || shichenItem.hoursLabel,
            stem: stem.trim() || shichenItem.stem,
            detailNote: detailNote.trim(),
            branchDetail: {
              periodName: periodName.trim(),
              zodiac: zodiac.trim(),
              yinYangWuxing: yinYangWuxing.trim(),
              etymology: etymology.trim(),
              meaning: branchMeaning.trim(),
            },
          });

        case 'meridian':
          return updateShichenOverride(prev, target.id, {
            meridian: meridian.trim() || shichenItem.meridian,
            shortMeridian: shortMeridian.trim() || shichenItem.shortMeridian,
            flowOrder: Math.max(
              1,
              Math.min(
                12,
                Number.parseInt(flowOrder, 10) || shichenItem.flowOrder,
              ),
            ),
            organYinYang: organYinYang.trim() || shichenItem.organYinYang,
            acupointCount: Math.max(
              1,
              Number.parseInt(acupointCount, 10) || shichenItem.acupointCount,
            ),
            classicLength: classicLength.trim() || shichenItem.classicLength,
            advice: advice.trim() || shichenItem.advice,
            shortAdvice: shortAdvice.trim() || shichenItem.shortAdvice,
            directionRule: directionRule.trim(),
            junctionRule: junctionRule.trim(),
            startAcupoint: startAcupoint.trim(),
            endAcupoint: endAcupoint.trim(),
            yuanPoint: yuanPoint.trim(),
            fiveShuPoints: {
              jing: shuJing.trim(),
              xing: shuXing.trim(),
              shu: shuShu.trim(),
              jingRiver: shuRiver.trim(),
              he: shuHe.trim(),
            },
            pathwayNodes: pathwayNodes.map((n) => ({
              name: n.name.trim() || '未命名穴',
              location: n.location.trim(),
              note: n.note.trim(),
            })),
            allAcupoints: allAcupoints.map((n) => ({
              code: n.code?.trim() || undefined,
              name: n.name.trim() || '未命名穴',
              location: n.location.trim(),
              note: n.note.trim(),
            })),
          });

        case 'element':
          return updateElementOverride(
            prev,
            target.id,
            {
              element,
              elementDisplay: elementDisplay.trim() || element,
              tone,
            },
            {
              title: elTitle.trim() || elementDetail.title,
              organ: elOrgan.trim(),
              character: elCharacter.trim(),
              shengKe: elShengKe.trim(),
              toneDesc: elToneDesc.trim(),
              therapy: elTherapy.trim(),
            },
          );

        case 'xiantian':
          return updateBaguaOverride(prev, true, target.id, {
            name: baguaName.trim() || activeBagua.name,
            trigram: baguaTrigram.trim() || activeBagua.trigram,
            direction: baguaDirection.trim(),
            xiantianNumber: baguaNum.trim(),
            wuxing: baguaWuxing.trim(),
            nature: baguaNature.trim(),
            meaning: baguaMeaning.trim(),
          });

        case 'houtian':
          return updateBaguaOverride(prev, false, target.id, {
            name: baguaName.trim() || activeBagua.name,
            trigram: baguaTrigram.trim() || activeBagua.trigram,
            direction: baguaDirection.trim(),
            luoshuNumber: baguaNum.trim(),
            wuxing: baguaWuxing.trim(),
            nature: baguaNature.trim(),
            mountains3: baguaMountains3.trim(),
            meaning: baguaMeaning.trim(),
          });

        case 'mountain':
          return updateMountainOverride(prev, target.id, {
            name: mountainName.trim() || mountainItem.name,
            yinYang: mountainYinYang,
            category: mountainCategory,
            bagua: mountainBagua.trim(),
            naJia: mountainNaJia.trim(),
            bearingDeg: Number.isNaN(Number.parseFloat(mountainBearing))
              ? mountainItem.bearingDeg
              : ((Number.parseFloat(mountainBearing) % 360) + 360) % 360,
            meaning: mountainMeaning.trim(),
          });

        case 'solarTerm':
          return updateSolarTermOverride(prev, target.id, {
            name: termName.trim() || solarTermItem.name,
            season: termSeason,
            mountain: termMountain.trim(),
            sunLongitude: termLongitude.trim(),
            phenology: termPhenology.trim(),
            healthTip: termHealthTip.trim(),
          });

        case 'extraMeridian':
          return updateExtraMeridianOverride(prev, target.id, {
            name: extraName.trim() || extraMeridianItem.name,
            alias: extraAlias.trim(),
            classicLength: extraLength.trim(),
            startAcupoint: extraStart.trim(),
            endAcupoint: extraEnd.trim(),
            directionRule: extraDirection.trim(),
            junctionRule: extraJunction.trim(),
            keyPoints: extraKeyPoints.trim(),
            detailNote: extraDetailNote.trim(),
            acupointCount: extraAcupoints.length,
            allAcupoints: extraAcupoints.map((n) => ({
              code: n.code?.trim() || undefined,
              name: n.name.trim() || '未命名穴',
              location: n.location.trim(),
              note: n.note.trim(),
            })),
          });
      }
    });
    onDone();
  };

  return (
    <form onSubmit={handleSave} className="space-y-3 text-xs">
      {target.layer === 'shichen' && (
        <>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={labelCls}>地支字（圈层大字）</label>
              <input
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className={labelCls}>时段刻度</label>
              <input
                type="text"
                value={hoursLabel}
                onChange={(e) => setHoursLabel(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>配属天干</label>
              <input
                type="text"
                value={stem}
                onChange={(e) => setStem(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={labelCls}>古称时段</label>
              <input
                type="text"
                value={periodName}
                onChange={(e) => setPeriodName(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>生肖</label>
              <input
                type="text"
                value={zodiac}
                onChange={(e) => setZodiac(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>阴阳五行</label>
              <input
                type="text"
                value={yinYangWuxing}
                onChange={(e) => setYinYangWuxing(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>字义溯源</label>
            <textarea
              rows={2}
              value={etymology}
              onChange={(e) => setEtymology(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>时令释义</label>
            <textarea
              rows={2}
              value={branchMeaning}
              onChange={(e) => setBranchMeaning(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>养生详注</label>
            <textarea
              rows={2}
              value={detailNote}
              onChange={(e) => setDetailNote(e.target.value)}
              className={inputCls}
            />
          </div>
        </>
      )}

      {target.layer === 'meridian' && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={labelCls}>经脉全称（圈层显示）</label>
              <input
                type="text"
                value={meridian}
                onChange={(e) => setMeridian(e.target.value)}
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className={labelCls}>经脉简称（外沿/闹钟）</label>
              <input
                type="text"
                value={shortMeridian}
                onChange={(e) => setShortMeridian(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div>
              <label className={labelCls}>流注次序</label>
              <input
                type="number"
                min={1}
                max={12}
                value={flowOrder}
                onChange={(e) => setFlowOrder(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>脏腑阴阳</label>
              <input
                type="text"
                value={organYinYang}
                onChange={(e) => setOrganYinYang(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>总穴数</label>
              <input
                type="number"
                min={1}
                value={acupointCount}
                onChange={(e) => setAcupointCount(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>《脉度》长</label>
              <input
                type="text"
                value={classicLength}
                onChange={(e) => setClassicLength(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={labelCls}>圈层简宜忌</label>
              <input
                type="text"
                value={shortAdvice}
                onChange={(e) => setShortAdvice(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>中央完整宜忌</label>
              <input
                type="text"
                value={advice}
                onChange={(e) => setAdvice(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={labelCls}>走向规律</label>
              <input
                type="text"
                value={directionRule}
                onChange={(e) => setDirectionRule(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>交接规律</label>
              <input
                type="text"
                value={junctionRule}
                onChange={(e) => setJunctionRule(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={labelCls}>起穴</label>
              <input
                type="text"
                value={startAcupoint}
                onChange={(e) => setStartAcupoint(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>止穴</label>
              <input
                type="text"
                value={endAcupoint}
                onChange={(e) => setEndAcupoint(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>原穴</label>
              <input
                type="text"
                value={yuanPoint}
                onChange={(e) => setYuanPoint(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            <div>
              <label className={labelCls}>井穴</label>
              <input
                type="text"
                value={shuJing}
                onChange={(e) => setShuJing(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>荥穴</label>
              <input
                type="text"
                value={shuXing}
                onChange={(e) => setShuXing(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>输穴</label>
              <input
                type="text"
                value={shuShu}
                onChange={(e) => setShuShu(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>经穴</label>
              <input
                type="text"
                value={shuRiver}
                onChange={(e) => setShuRiver(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>合穴</label>
              <input
                type="text"
                value={shuHe}
                onChange={(e) => setShuHe(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="space-y-1.5 pt-1 border-t border-black/8">
            <div className="text-[11px] font-medium text-[#5B616A]">
              主要循行进度节点（6段定位）
            </div>
            {pathwayNodes.map((node, idx) => (
              <div
                key={idx}
                className="p-2 rounded-md bg-[#F5F3EE] space-y-1.5"
              >
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    value={node.name}
                    placeholder="穴名"
                    onChange={(e) =>
                      setPathwayNodes((prev) =>
                        prev.map((item, i) =>
                          i === idx ? {...item, name: e.target.value} : item,
                        ),
                      )
                    }
                    className={inputCls}
                  />
                  <input
                    type="text"
                    value={node.location}
                    placeholder="解剖定位"
                    onChange={(e) =>
                      setPathwayNodes((prev) =>
                        prev.map((item, i) =>
                          i === idx ? {...item, location: e.target.value} : item,
                        ),
                      )
                    }
                    className={inputCls}
                  />
                </div>
                <input
                  type="text"
                  value={node.note}
                  placeholder="循行说明"
                  onChange={(e) =>
                    setPathwayNodes((prev) =>
                      prev.map((item, i) =>
                        i === idx ? {...item, note: e.target.value} : item,
                      ),
                    )
                  }
                  className={inputCls}
                />
              </div>
            ))}
          </div>

          <div className="space-y-1.5 pt-2 border-t border-black/8">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[#5B616A]">
                {`本经全部穴位（共 ${allAcupoints.length} 穴）`}
              </span>
              <button
                type="button"
                onClick={() => {
                  const nextList = [
                    ...allAcupoints,
                    {name: '新穴位', location: '', note: ''},
                  ];
                  setAllAcupoints(nextList);
                  setAcupointCount(String(nextList.length));
                }}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-[#B83B2A] bg-white border border-[#B83B2A]/30 rounded hover:bg-[#FFF5F4] cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                新增穴位
              </button>
            </div>

            <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
              {allAcupoints.map((pt, idx) => (
                <div
                  key={idx}
                  className="p-2 rounded-md bg-[#F5F3EE] space-y-1"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono-tabular text-[10.5px] text-[#5B616A] w-6 shrink-0">
                      {`${idx + 1}.`}
                    </span>
                    <input
                      type="text"
                      value={pt.code ?? ''}
                      placeholder="代码"
                      onChange={(e) =>
                        setAllAcupoints((prev) =>
                          prev.map((item, i) =>
                            i === idx ? {...item, code: e.target.value} : item,
                          ),
                        )
                      }
                      className="w-16 px-2 py-1.5 text-xs rounded-md border border-black/15 bg-white text-[#181A1D] focus:outline-none focus:border-[#B83B2A] shrink-0"
                    />
                    <input
                      type="text"
                      value={pt.name}
                      placeholder="穴名"
                      onChange={(e) =>
                        setAllAcupoints((prev) =>
                          prev.map((item, i) =>
                            i === idx ? {...item, name: e.target.value} : item,
                          ),
                        )
                      }
                      className={inputCls}
                    />
                    <button
                      type="button"
                      disabled={allAcupoints.length <= 1}
                      onClick={() => {
                        const nextList = allAcupoints.filter(
                          (_, i) => i !== idx,
                        );
                        setAllAcupoints(nextList);
                        setAcupointCount(String(nextList.length));
                      }}
                      title="删除此穴位"
                      className="p-1 text-[#8C9199] hover:text-[#B83B2A] disabled:opacity-30 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={pt.location}
                    placeholder="解剖定位"
                    onChange={(e) =>
                      setAllAcupoints((prev) =>
                        prev.map((item, i) =>
                          i === idx ? {...item, location: e.target.value} : item,
                        ),
                      )
                    }
                    className={inputCls}
                  />
                  <input
                    type="text"
                    value={pt.note}
                    placeholder="穴性主治"
                    onChange={(e) =>
                      setAllAcupoints((prev) =>
                        prev.map((item, i) =>
                          i === idx ? {...item, note: e.target.value} : item,
                        ),
                      )
                    }
                    className={inputCls}
                  />
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {target.layer === 'element' && (
        <>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={labelCls}>所属五行</label>
              <select
                value={element}
                onChange={(e) => setElement(e.target.value as ElementType)}
                className={inputCls}
              >
                {(['金', '木', '水', '火', '土'] as const).map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>圈层显示五行</label>
              <input
                type="text"
                value={elementDisplay}
                onChange={(e) => setElementDisplay(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>五音调式</label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value as ToneType)}
                className={inputCls}
              >
                {(['宫', '商', '角', '徵', '羽'] as const).map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className={labelCls}>标题说明</label>
            <input
              type="text"
              value={elTitle}
              onChange={(e) => setElTitle(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>对应脏腑</label>
            <input
              type="text"
              value={elOrgan}
              onChange={(e) => setElOrgan(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>五行本性</label>
            <input
              type="text"
              value={elCharacter}
              onChange={(e) => setElCharacter(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>生克关系</label>
            <input
              type="text"
              value={elShengKe}
              onChange={(e) => setElShengKe(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>五音调神</label>
            <textarea
              rows={2}
              value={elToneDesc}
              onChange={(e) => setElToneDesc(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>养生要诀</label>
            <textarea
              rows={2}
              value={elTherapy}
              onChange={(e) => setElTherapy(e.target.value)}
              className={inputCls}
            />
          </div>
        </>
      )}

      {(target.layer === 'xiantian' || target.layer === 'houtian') && (
        <>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={labelCls}>卦名</label>
              <input
                type="text"
                value={baguaName}
                onChange={(e) => setBaguaName(e.target.value)}
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className={labelCls}>卦画符号</label>
              <input
                type="text"
                value={baguaTrigram}
                onChange={(e) => setBaguaTrigram(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>方位</label>
              <input
                type="text"
                value={baguaDirection}
                onChange={(e) => setBaguaDirection(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={labelCls}>
                {target.layer === 'xiantian' ? '先天序数' : '洛书数'}
              </label>
              <input
                type="text"
                value={baguaNum}
                onChange={(e) => setBaguaNum(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>五行</label>
              <input
                type="text"
                value={baguaWuxing}
                onChange={(e) => setBaguaWuxing(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>卦象类属</label>
              <input
                type="text"
                value={baguaNature}
                onChange={(e) => setBaguaNature(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          {target.layer === 'houtian' && (
            <div>
              <label className={labelCls}>一卦管三山</label>
              <input
                type="text"
                value={baguaMountains3}
                onChange={(e) => setBaguaMountains3(e.target.value)}
                className={inputCls}
              />
            </div>
          )}

          <div>
            <label className={labelCls}>罗盘释义</label>
            <textarea
              rows={3}
              value={baguaMeaning}
              onChange={(e) => setBaguaMeaning(e.target.value)}
              className={inputCls}
            />
          </div>
        </>
      )}

      {target.layer === 'mountain' && (
        <>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={labelCls}>山向文字（圈层显示）</label>
              <input
                type="text"
                value={mountainName}
                onChange={(e) => setMountainName(e.target.value)}
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className={labelCls}>净阴净阳（红/墨）</label>
              <select
                value={mountainYinYang}
                onChange={(e) =>
                  setMountainYinYang(e.target.value as '阳' | '阴')
                }
                className={inputCls}
              >
                <option value="阳">阳（朱红字）</option>
                <option value="阴">阴（墨黑字）</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>分类</label>
              <select
                value={mountainCategory}
                onChange={(e) =>
                  setMountainCategory(
                    e.target.value as '地支' | '天干' | '四维',
                  )
                }
                className={inputCls}
              >
                <option value="地支">地支</option>
                <option value="天干">天干</option>
                <option value="四维">四维</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={labelCls}>所属八卦</label>
              <input
                type="text"
                value={mountainBagua}
                onChange={(e) => setMountainBagua(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>纳甲归属</label>
              <input
                type="text"
                value={mountainNaJia}
                onChange={(e) => setMountainNaJia(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>周天度数</label>
              <input
                type="number"
                value={mountainBearing}
                onChange={(e) => setMountainBearing(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>山向释义</label>
            <textarea
              rows={3}
              value={mountainMeaning}
              onChange={(e) => setMountainMeaning(e.target.value)}
              className={inputCls}
            />
          </div>
        </>
      )}

      {target.layer === 'solarTerm' && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={labelCls}>节气名称（圈层显示）</label>
              <input
                type="text"
                value={termName}
                onChange={(e) => setTermName(e.target.value)}
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className={labelCls}>所属季节</label>
              <select
                value={termSeason}
                onChange={(e) =>
                  setTermSeason(e.target.value as '春' | '夏' | '秋' | '冬')
                }
                className={inputCls}
              >
                {(['春', '夏', '秋', '冬'] as const).map((s) => (
                  <option key={s} value={s}>
                    {`${s}季`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={labelCls}>对应山向</label>
              <input
                type="text"
                value={termMountain}
                onChange={(e) => setTermMountain(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>太阳黄经</label>
              <input
                type="text"
                value={termLongitude}
                onChange={(e) => setTermLongitude(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>传统三候</label>
            <input
              type="text"
              value={termPhenology}
              onChange={(e) => setTermPhenology(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>顺时养生</label>
            <textarea
              rows={3}
              value={termHealthTip}
              onChange={(e) => setTermHealthTip(e.target.value)}
              className={inputCls}
            />
          </div>
        </>
      )}

      {target.layer === 'extraMeridian' && (
        <>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={labelCls}>经脉名称</label>
              <input
                type="text"
                value={extraName}
                onChange={(e) => setExtraName(e.target.value)}
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className={labelCls}>别名与经位</label>
              <input
                type="text"
                value={extraAlias}
                onChange={(e) => setExtraAlias(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>《脉度》长</label>
              <input
                type="text"
                value={extraLength}
                onChange={(e) => setExtraLength(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className={labelCls}>起穴</label>
              <input
                type="text"
                value={extraStart}
                onChange={(e) => setExtraStart(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>止穴</label>
              <input
                type="text"
                value={extraEnd}
                onChange={(e) => setExtraEnd(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>循行走向</label>
            <input
              type="text"
              value={extraDirection}
              onChange={(e) => setExtraDirection(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>交会贯通</label>
            <input
              type="text"
              value={extraJunction}
              onChange={(e) => setExtraJunction(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>常用要穴</label>
            <input
              type="text"
              value={extraKeyPoints}
              onChange={(e) => setExtraKeyPoints(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>典籍概要</label>
            <textarea
              rows={2}
              value={extraDetailNote}
              onChange={(e) => setExtraDetailNote(e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="space-y-1.5 pt-2 border-t border-black/8">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[#5B616A]">
                {`本经全部单穴（共 ${extraAcupoints.length} 穴）`}
              </span>
              <button
                type="button"
                onClick={() =>
                  setExtraAcupoints((prev) => [
                    ...prev,
                    {code: '', name: '新穴位', location: '', note: ''},
                  ])
                }
                className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-[#B83B2A] bg-white border border-[#B83B2A]/30 rounded hover:bg-[#FFF5F4] cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                新增穴位
              </button>
            </div>

            <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
              {extraAcupoints.map((pt, idx) => (
                <div
                  key={idx}
                  className="p-2 rounded-md bg-[#F5F3EE] space-y-1"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono-tabular text-[10.5px] text-[#5B616A] w-6 shrink-0">
                      {`${idx + 1}.`}
                    </span>
                    <input
                      type="text"
                      value={pt.code ?? ''}
                      placeholder="代码"
                      onChange={(e) =>
                        setExtraAcupoints((prev) =>
                          prev.map((item, i) =>
                            i === idx ? {...item, code: e.target.value} : item,
                          ),
                        )
                      }
                      className="w-16 px-2 py-1.5 text-xs rounded-md border border-black/15 bg-white text-[#181A1D] focus:outline-none focus:border-[#B83B2A] shrink-0"
                    />
                    <input
                      type="text"
                      value={pt.name}
                      placeholder="穴名"
                      onChange={(e) =>
                        setExtraAcupoints((prev) =>
                          prev.map((item, i) =>
                            i === idx ? {...item, name: e.target.value} : item,
                          ),
                        )
                      }
                      className={inputCls}
                    />
                    <button
                      type="button"
                      disabled={extraAcupoints.length <= 1}
                      onClick={() =>
                        setExtraAcupoints((prev) =>
                          prev.filter((_, i) => i !== idx),
                        )
                      }
                      title="删除此穴位"
                      className="p-1 text-[#8C9199] hover:text-[#B83B2A] disabled:opacity-30 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={pt.location}
                    placeholder="解剖定位"
                    onChange={(e) =>
                      setExtraAcupoints((prev) =>
                        prev.map((item, i) =>
                          i === idx ? {...item, location: e.target.value} : item,
                        ),
                      )
                    }
                    className={inputCls}
                  />
                  <input
                    type="text"
                    value={pt.note}
                    placeholder="穴性主治"
                    onChange={(e) =>
                      setExtraAcupoints((prev) =>
                        prev.map((item, i) =>
                          i === idx ? {...item, note: e.target.value} : item,
                        ),
                      )
                    }
                    className={inputCls}
                  />
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      <div className="pt-2.5 border-t border-black/8 flex items-center justify-between gap-2">
        {isCustomized ? (
          <button
            type="button"
            onClick={() => {
              onResetTarget(target);
              onDone();
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-[#5B616A] hover:text-[#B83B2A] rounded border border-black/12 bg-white cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            恢复默认
          </button>
        ) : (
          <span />
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onDone}
            className="px-3 py-1.5 text-[11px] font-medium text-[#5B616A] hover:text-[#181A1D] rounded border border-black/12 bg-white cursor-pointer"
          >
            取消
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-medium text-white bg-[#B83B2A] hover:bg-[#9E3122] rounded cursor-pointer"
          >
            <Save className="w-3 h-3" />
            保存更改
          </button>
        </div>
      </div>
    </form>
  );
};
