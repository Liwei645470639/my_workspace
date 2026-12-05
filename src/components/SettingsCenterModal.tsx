import React, {useEffect, useState} from 'react';
import {
  BellRing,
  LocateFixed,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import {
  CITY_PRESETS,
  MERIDIAN_CIRCULATION_CANON,
  WEEKDAY_NAMES,
  getShichenByTimeStr,
  searchCityCoordinates,
} from '../data/meridianData';
import {ResolvedCompassData} from '../data/compassCustomization';
import {
  AppSettings,
  CityPreset,
  CompassSize,
  CustomCompassData,
  DesktopPrefs,
  DesktopStatus,
  InspectTarget,
  MeridianAlarm,
  ShichenInfo,
  SoundType,
  ToneType,
  UpdateProvider,
  UpdateState,
  WeatherInfo,
} from '../types/meridian';
import {soundEngine} from '../utils/soundEngine';
import {CompassDataManager} from './CompassDataManager';
import {DesktopWidgetSettings} from './DesktopWidgetSettings';
import {PerpetualCalendarView} from './PerpetualCalendarView';

export type SettingsTab =
  | 'alarms'
  | 'timeWeather'
  | 'calendar'
  | 'meridian'
  | 'data'
  | 'desktop';

interface SettingsCenterModalProps {
  initialTab: SettingsTab;
  today: Date;
  currentShichen: ShichenInfo;
  currentTone: ToneType;
  alarms: MeridianAlarm[];
  settings: AppSettings;
  weather: WeatherInfo | null;
  weatherLoading: boolean;
  weatherError: string | null;
  resolvedData: ResolvedCompassData;
  customData: CustomCompassData;
  desktopStatus: DesktopStatus | null;
  updateState: UpdateState | null;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onSaveCustomData: (
    updater: (prev: CustomCompassData) => CustomCompassData,
  ) => void;
  onResetTarget: (target: InspectTarget) => void;
  onResetAllCustomData: () => void;
  onRefreshWeather: () => void;
  onNewAlarm: (shichen?: ShichenInfo) => void;
  onEditAlarm: (alarm: MeridianAlarm) => void;
  onToggleAlarm: (id: string) => void;
  onDeleteAlarm: (id: string) => void;
  onTestRinging: () => void;
  onTestShichenChime: () => void;
  onUpdateDesktopPrefs: (patch: Partial<DesktopPrefs>) => Promise<void>;
  onCheckForUpdates: (override?: {
    provider: UpdateProvider;
    target: string;
  }) => Promise<void>;
  onDownloadUpdate: () => Promise<void>;
  onQuitAndInstall: () => void;
  onImportBackup: (payload: {
    alarms?: MeridianAlarm[];
    settings?: Partial<AppSettings>;
    customData?: CustomCompassData;
  }) => void;
  onClose: () => void;
}

export const SettingsCenterModal: React.FC<SettingsCenterModalProps> = ({
  initialTab,
  today,
  currentShichen,
  currentTone,
  alarms,
  settings,
  weather,
  weatherLoading,
  weatherError,
  resolvedData,
  customData,
  desktopStatus,
  updateState,
  onUpdateSettings,
  onSaveCustomData,
  onResetTarget,
  onResetAllCustomData,
  onRefreshWeather,
  onNewAlarm,
  onEditAlarm,
  onToggleAlarm,
  onDeleteAlarm,
  onTestRinging,
  onTestShichenChime,
  onUpdateDesktopPrefs,
  onCheckForUpdates,
  onDownloadUpdate,
  onQuitAndInstall,
  onImportBackup,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);
  const [cityQuery, setCityQuery] = useState('');
  const [searchResults, setSearchResults] = useState<CityPreset[]>([]);
  const [searching, setSearching] = useState(false);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const sortedAlarms = [...alarms].sort((a, b) => a.time.localeCompare(b.time));
  const orderedMeridians = [...resolvedData.shichenList].sort(
    (a, b) => a.flowOrder - b.flowOrder,
  );

  const formatRepeat = (days: number[]) => {
    if (days.length === 0) return '仅响一次';
    if (days.length === 7) return '每天';
    if (days.length === 5 && days.every((d, idx) => d === idx + 1)) {
      return '工作日';
    }
    return `每周 ${days.map((d) => WEEKDAY_NAMES[d]).join(' ')}`;
  };

  const handleCitySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityQuery.trim()) return;
    setSearching(true);
    try {
      const list = await searchCityCoordinates(cityQuery);
      setSearchResults(list);
    } finally {
      setSearching(false);
    }
  };

  const handleAutoLocate = () => {
    if (!('geolocation' in navigator)) {
      setGeoStatus('当前环境不支持定位接口');
      return;
    }
    setGeoStatus('正在获取经纬度...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onUpdateSettings({
          latitude: Number(pos.coords.latitude.toFixed(4)),
          longitude: Number(pos.coords.longitude.toFixed(4)),
          cityName: '当前位置',
        });
        setGeoStatus('定位成功，已同步天气与真太阳时经度');
      },
      () => {
        setGeoStatus('未能获取定位权限，请手动选择或搜索城市');
      },
      {timeout: 8000},
    );
  };

  const handleRequestNotification = async () => {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'default') {
      const result = await Notification.requestPermission();
      onUpdateSettings({enableNotifications: result === 'granted'});
    } else {
      onUpdateSettings({
        enableNotifications: !settings.enableNotifications,
      });
    }
  };

  const hasPendingUpdate =
    updateState?.status === 'available' || updateState?.status === 'downloaded';

  const tabs: {id: SettingsTab; label: string; dot?: boolean}[] = [
    {id: 'alarms', label: '闹钟与报时'},
    {id: 'timeWeather', label: '时间与天气'},
    {id: 'calendar', label: '万年历'},
    {id: 'data', label: '圈层数据'},
    {id: 'meridian', label: '经脉与显示'},
    {id: 'desktop', label: '桌面与更新', dot: hasPendingUpdate},
  ];

  return (
    <div
      className={`fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 ${
        window.meridianDesktop ? 'bg-transparent' : 'bg-black/35 backdrop-blur-[2px]'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="应用设置"
    >
      <div className="w-full max-w-5xl max-h-[90vh] bg-[#F9F8F6] rounded-2xl border border-black/10 shadow-2xl flex flex-col overflow-hidden">
        {/* 顶部标题与内部标签栏 */}
        <div className="bg-white border-b border-black/10 px-5 sm:px-6 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-sc text-lg font-bold text-[#181A1D]">
              子午流注 · 设置中心
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭设置"
              className="sm:hidden p-2 text-[#5B616A] hover:text-[#181A1D] rounded-md hover:bg-black/5 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-6 overflow-x-auto">
            <nav className="flex items-center gap-5" aria-label="设置分类">
              {tabs.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative pb-3.5 pt-1 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'border-[#B83B2A] text-[#181A1D]'
                        : 'border-transparent text-[#5B616A] hover:text-[#181A1D]'
                    }`}
                  >
                    {tab.label}
                    {tab.dot && (
                      <span
                        className="ml-1 inline-block w-1.5 h-1.5 rounded-full bg-[#B83B2A] align-middle"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={onClose}
              aria-label="关闭设置"
              className="hidden sm:flex p-2 mb-2 text-[#5B616A] hover:text-[#181A1D] rounded-md hover:bg-black/5 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 设置主体内容区 */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          {activeTab === 'alarms' && (
            <div className="max-w-3xl mx-auto space-y-8">
              {/* 闹钟清单 */}
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-[#181A1D]">
                      {`已设闹钟 (${alarms.length})`}
                    </h3>
                    <p className="text-xs text-[#5B616A] mt-0.5">
                      已启用 {alarms.filter((a) => a.enabled).length} 个 · 也可直接在主罗盘点击任意时辰扇区快速添加。
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNewAlarm()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#181A1D] hover:bg-[#2E3238] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    新建闹钟
                  </button>
                </div>

                {sortedAlarms.length === 0 ? (
                  <div className="p-6 rounded-xl bg-white border border-black/10 text-center text-xs text-[#5B616A]">
                    暂无闹钟，点击上方「新建闹钟」或主界面罗盘扇区即可添加。
                  </div>
                ) : (
                  <div className="rounded-xl bg-white border border-black/10 divide-y divide-black/8">
                    {sortedAlarms.map((alarm) => {
                      const shichen = getShichenByTimeStr(
                        alarm.time,
                        resolvedData.shichenList,
                      );
                      return (
                        <div
                          key={alarm.id}
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div
                            className="cursor-pointer group"
                            onClick={() => onEditAlarm(alarm)}
                          >
                            <div className="flex items-baseline gap-2.5">
                              <span
                                className={`text-2xl font-mono-tabular font-semibold ${
                                  alarm.enabled
                                    ? 'text-[#181A1D]'
                                    : 'text-[#8C9199]'
                                }`}
                              >
                                {alarm.time}
                              </span>
                              <span className="text-sm font-medium text-[#181A1D] group-hover:text-[#B83B2A] transition-colors">
                                {alarm.label}
                              </span>
                            </div>
                            <div className="mt-0.5 text-xs text-[#5B616A]">
                              {`${shichen.branch}时 (${shichen.hoursLabel}) · ${shichen.meridian} · ${formatRepeat(
                                alarm.repeatDays,
                              )}`}
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 self-end sm:self-center">
                            <button
                              type="button"
                              onClick={() =>
                                soundEngine.playOnce(
                                  alarm.soundType,
                                  shichen.tone,
                                  settings.volume,
                                )
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#5B616A] hover:text-[#181A1D] border border-black/12 rounded-md bg-white hover:bg-[#F3F1EC] cursor-pointer"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              试听
                            </button>

                            <button
                              type="button"
                              onClick={() => onEditAlarm(alarm)}
                              className="px-2.5 py-1.5 text-xs font-medium text-[#5B616A] hover:text-[#181A1D] border border-black/12 rounded-md bg-white hover:bg-[#F3F1EC] cursor-pointer"
                            >
                              编辑
                            </button>

                            <button
                              type="button"
                              onClick={() => onDeleteAlarm(alarm.id)}
                              aria-label={`删除 ${alarm.time} 闹钟`}
                              className="p-1.5 text-[#5B616A] hover:text-[#B83B2A] rounded-md hover:bg-[#B83B2A]/8 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              role="switch"
                              aria-checked={alarm.enabled}
                              onClick={() => onToggleAlarm(alarm.id)}
                              className={`w-10 h-5.5 rounded-full transition-colors relative cursor-pointer shrink-0 ${
                                alarm.enabled ? 'bg-[#B83B2A]' : 'bg-black/18'
                              }`}
                            >
                              <span
                                className={`block w-4.5 h-4.5 rounded-full bg-white shadow-sm transition-transform absolute top-0.5 ${
                                  alarm.enabled
                                    ? 'translate-x-5'
                                    : 'translate-x-0.5'
                                }`}
                              />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 每个时辰自动提醒 */}
              <div className="p-5 rounded-xl bg-white border border-black/10 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold text-[#181A1D]">
                      每个时辰自动提醒
                    </h3>
                    <p className="text-xs text-[#5B616A] mt-0.5">
                      每逢单数整点（01:00、03:00 … 23:00）进入新时辰时自动播放柔和提示音并推送提醒。
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.hourlyShichenChime}
                    onClick={() =>
                      onUpdateSettings({
                        hourlyShichenChime: !settings.hourlyShichenChime,
                      })
                    }
                    className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer shrink-0 ${
                      settings.hourlyShichenChime ? 'bg-[#B83B2A]' : 'bg-black/18'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform absolute top-0.5 ${
                        settings.hourlyShichenChime
                          ? 'translate-x-5.5'
                          : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-black/8">
                  <label className="inline-flex items-center gap-2 text-xs text-[#3A3F47] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.quietSleepHours}
                      onChange={(e) =>
                        onUpdateSettings({quietSleepHours: e.target.checked})
                      }
                      className="w-4 h-4 accent-[#B83B2A]"
                    />
                    <span>夜间睡眠免打扰（23:00–05:00 子、丑、寅时不响铃）</span>
                  </label>

                  <button
                    type="button"
                    onClick={onTestShichenChime}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#181A1D] bg-[#F9F8F6] border border-black/12 rounded-md hover:bg-[#EFECE6] cursor-pointer whitespace-nowrap self-start"
                  >
                    <BellRing className="w-3.5 h-3.5" />
                    测试时辰交界提醒
                  </button>
                </div>
              </div>

              {/* 铃声、音量与通知 */}
              <div className="p-5 rounded-xl bg-white border border-black/10 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-[#181A1D]">
                      默认铃声与响铃测试
                    </h3>
                    <p className="text-xs text-[#5B616A] mt-0.5">
                      内置 Web Audio 合成五音泛音与清磬音效。
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        soundEngine.playOnce(
                          settings.defaultSound,
                          currentTone,
                          settings.volume,
                        )
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#181A1D] border border-black/12 rounded-md hover:bg-[#F3F1EC] cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      试听
                    </button>
                    <button
                      type="button"
                      onClick={onTestRinging}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-[#B83B2A] hover:bg-[#9E3122] rounded-md cursor-pointer"
                    >
                      <BellRing className="w-3.5 h-3.5" />
                      模拟响铃
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(
                    [
                      {id: 'wuyin', title: '五音随经', desc: '按经脉匹配宫商角徵羽'},
                      {id: 'chime', title: '古刹清磬', desc: '沉静悠扬单磬泛音'},
                      {id: 'guzheng', title: '雅韵拨弦', desc: '柔和五声音阶拨奏'},
                    ] as const
                  ).map((item) => {
                    const active = settings.defaultSound === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          onUpdateSettings({defaultSound: item.id as SoundType})
                        }
                        className={`p-3 text-left rounded-lg border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#FFF5F4] border-[#B83B2A]'
                            : 'bg-[#F9F8F6] border-black/10 hover:border-black/25'
                        }`}
                      >
                        <div className="text-xs font-semibold text-[#181A1D]">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-[#5B616A] mt-0.5">
                          {item.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-black/8">
                  <div className="w-full sm:max-w-xs">
                    <div className="flex items-center justify-between text-xs text-[#5B616A] mb-1">
                      <label htmlFor="modal-volume-range">铃声音量</label>
                      <span className="font-mono-tabular font-medium text-[#181A1D]">
                        {`${Math.round(settings.volume * 100)}%`}
                      </span>
                    </div>
                    <input
                      id="modal-volume-range"
                      type="range"
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={settings.volume}
                      onChange={(e) =>
                        onUpdateSettings({
                          volume: Number.parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-[#B83B2A]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleRequestNotification}
                    className="px-3.5 py-2 text-xs font-medium rounded-md border border-black/12 bg-white hover:bg-[#F3F1EC] text-[#181A1D] cursor-pointer whitespace-nowrap self-start sm:self-end"
                  >
                    {settings.enableNotifications
                      ? '系统通知：已开启'
                      : '开启系统通知'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'timeWeather' && (
            <div className="max-w-3xl mx-auto space-y-6">
              {/* 计时基准 */}
              <div className="p-5 rounded-xl bg-white border border-black/10 space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#181A1D]">
                    计时基准（北京标准时 / 真太阳时）
                  </h3>
                  <p className="text-xs text-[#5B616A] mt-0.5">
                    传统子午流注以当地太阳视位置（真太阳时）为基准；日常作息闹钟建议保留北京标准时。
                  </p>
                </div>

                <div className="inline-flex p-1 rounded-lg bg-[#EFECE6]">
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({timeMode: 'standard'})}
                    className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      settings.timeMode === 'standard'
                        ? 'bg-white text-[#181A1D] shadow-sm'
                        : 'text-[#5B616A] hover:text-[#181A1D]'
                    }`}
                  >
                    北京标准时
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({timeMode: 'solar'})}
                    className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      settings.timeMode === 'solar'
                        ? 'bg-white text-[#181A1D] shadow-sm'
                        : 'text-[#5B616A] hover:text-[#181A1D]'
                    }`}
                  >
                    真太阳时校准
                  </button>
                </div>

                {settings.timeMode === 'solar' && (
                  <div className="max-w-sm pt-1">
                    <div className="flex items-center justify-between text-xs text-[#5B616A] mb-1">
                      <label htmlFor="modal-longitude-range">
                        真太阳时经度微调
                      </label>
                      <span className="font-mono-tabular font-medium text-[#181A1D]">
                        {`${settings.longitude.toFixed(2)}°E`}
                      </span>
                    </div>
                    <input
                      id="modal-longitude-range"
                      type="range"
                      min={73}
                      max={135}
                      step={0.1}
                      value={settings.longitude}
                      onChange={(e) =>
                        onUpdateSettings({
                          longitude: Number.parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-[#B83B2A]"
                    />
                  </div>
                )}
              </div>

              {/* 实时天气与城市定位 */}
              <div className="p-5 rounded-xl bg-white border border-black/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#181A1D]">
                      当地天气与城市坐标
                    </h3>
                    <p className="text-xs text-[#5B616A] mt-0.5">
                      同步用于罗盘表盘天气、右下角托盘悬停提示与真太阳时经度校准。
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAutoLocate}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#181A1D] bg-[#F9F8F6] border border-black/12 rounded-md hover:bg-[#EFECE6] cursor-pointer whitespace-nowrap"
                    >
                      <LocateFixed className="w-3.5 h-3.5" />
                      自动定位
                    </button>
                    <button
                      type="button"
                      onClick={onRefreshWeather}
                      disabled={weatherLoading}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#181A1D] bg-[#F9F8F6] border border-black/12 rounded-md hover:bg-[#EFECE6] cursor-pointer whitespace-nowrap disabled:opacity-50"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${
                          weatherLoading ? 'animate-spin' : ''
                        }`}
                      />
                      刷新天气
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-[#F9F8F6] border border-black/8 flex flex-wrap items-center justify-between gap-3">
                  {weather ? (
                    <>
                      <div className="flex items-baseline gap-3">
                        <span className="text-sm font-semibold text-[#181A1D]">
                          {weather.cityName}
                        </span>
                        <span className="font-mono-tabular text-xl font-semibold text-[#B83B2A]">
                          {`${weather.temperature}°C`}
                        </span>
                        <span className="text-xs text-[#3A3F47]">
                          {weather.conditionText}
                        </span>
                      </div>
                      <div className="text-xs text-[#5B616A] font-mono-tabular flex flex-wrap items-center gap-2">
                        <span>{`体感 ${weather.apparentTemperature}°C`}</span>
                        <span aria-hidden="true">·</span>
                        <span>{`湿度 ${weather.humidity}%`}</span>
                        <span aria-hidden="true">·</span>
                        <span>{`风速 ${weather.windSpeed} km/h`}</span>
                        {typeof weather.tempMin === 'number' &&
                          typeof weather.tempMax === 'number' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{`今日 ${weather.tempMin}°~${weather.tempMax}°C`}</span>
                            </>
                          )}
                      </div>
                    </>
                  ) : (
                    <span className="text-xs text-[#5B616A]">
                      {weatherLoading
                        ? '正在获取实时天气数据...'
                        : weatherError ?? '暂未获取到天气数据'}
                    </span>
                  )}
                </div>

                {geoStatus && (
                  <p className="text-xs text-[#5B616A]">{geoStatus}</p>
                )}

                <form
                  onSubmit={handleCitySearch}
                  className="flex gap-2 max-w-md"
                >
                  <input
                    type="text"
                    value={cityQuery}
                    onChange={(e) => setCityQuery(e.target.value)}
                    placeholder="输入城市名搜索（如：苏州、南京、深圳）"
                    className="flex-1 px-3 py-1.5 text-xs rounded-md border border-black/15 bg-white text-[#181A1D] focus:outline-none focus:border-[#B83B2A]"
                  />
                  <button
                    type="submit"
                    disabled={searching}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-medium text-white bg-[#181A1D] hover:bg-[#2E3238] rounded-md cursor-pointer whitespace-nowrap disabled:opacity-50"
                  >
                    <Search className="w-3.5 h-3.5" />
                    {searching ? '搜索中' : '搜索城市'}
                  </button>
                </form>

                {searchResults.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {searchResults.map((c) => (
                      <button
                        key={`${c.name}-${c.latitude}-${c.longitude}`}
                        type="button"
                        onClick={() => {
                          onUpdateSettings({
                            cityName: c.name.split(' ')[0],
                            latitude: Number(c.latitude.toFixed(4)),
                            longitude: Number(c.longitude.toFixed(4)),
                          });
                          setSearchResults([]);
                          setCityQuery('');
                        }}
                        className="px-3 py-1.5 text-xs rounded-md bg-white border border-black/15 hover:border-[#B83B2A] text-[#181A1D] cursor-pointer"
                      >
                        {`${c.name} (${c.longitude.toFixed(1)}°E)`}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {CITY_PRESETS.map((city) => {
                    const selected = settings.cityName === city.name;
                    return (
                      <button
                        key={city.name}
                        type="button"
                        onClick={() =>
                          onUpdateSettings({
                            cityName: city.name,
                            longitude: city.longitude,
                            latitude: city.latitude,
                          })
                        }
                        className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#181A1D] text-white border-[#181A1D]'
                            : 'bg-[#F9F8F6] text-[#5B616A] border-black/12 hover:text-[#181A1D]'
                        }`}
                      >
                        {city.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'calendar' && (
            <div className="-m-4 sm:-m-5">
              <PerpetualCalendarView today={today} />
            </div>
          )}

          {activeTab === 'meridian' && (
            <div className="max-w-4xl mx-auto space-y-6">
              {/* 罗盘尺寸控制 */}
              <div className="p-5 rounded-xl bg-white border border-black/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#181A1D]">
                    罗盘显示尺寸
                  </h3>
                  <p className="text-xs text-[#5B616A] mt-0.5">
                    罗盘会随窗口大小自动缩放；桌面 .exe 版也支持鼠标直接拖拽边框调整。
                  </p>
                </div>

                <div className="inline-flex p-1 rounded-lg bg-[#EFECE6] self-start sm:self-center">
                  {(
                    [
                      {id: 'compact', label: '紧凑小盘'},
                      {id: 'standard', label: '标准尺寸'},
                      {id: 'large', label: '舒展大盘'},
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onUpdateSettings({compassSize: opt.id as CompassSize})
                      }
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        settings.compassSize === opt.id
                          ? 'bg-white text-[#181A1D] shadow-sm'
                          : 'text-[#5B616A] hover:text-[#181A1D]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 子午流注 × 中国风水罗盘合参结构 */}
              <div className="p-5 rounded-xl bg-white border border-black/10 space-y-2 text-xs text-[#5B616A]">
                <h3 className="text-sm font-semibold text-[#181A1D]">
                  子午流注 × 传统风水罗盘合参圈层（由内向外）
                </h3>
                <p>
                  <span className="font-medium text-[#181A1D]">保留不变：</span>
                  坐北朝南方位（南午上、北子下、东卯左、西酉右）、中央天池时辰经脉与时分秒指针、后天八卦方位、五行五音与十二经脉流注。
                </p>
                <p>
                  <span className="font-medium text-[#181A1D]">融入新增：</span>
                  天池太极与「天心十道」红十字准线 · 先天八卦（乾南坤北，先天为体） · 地盘正针二十四山向（每山15°，朱红净阳12山 / 墨黑净阴12山） · 二十四节气应天时环。
                </p>
              </div>

              {/* 《黄帝内经·灵枢》十二经脉流注与 GB/T 12346 十四经361穴纲要 */}
              <div className="p-5 rounded-xl bg-white border border-black/10 space-y-2 text-xs text-[#5B616A]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#181A1D]">
                    《黄帝内经》《脉经》流注纲要 · 国标 GB/T 12346（361 穴）
                  </h3>
                  <span className="font-mono-tabular text-xs font-semibold text-[#B83B2A]">
                    {`十二正经 ${orderedMeridians.reduce((sum, s) => sum + s.allAcupoints.length, 0)} 穴 + 任督二脉 ${resolvedData.extraMeridians.reduce((sum, m) => sum + m.allAcupoints.length, 0)} 穴 = ${orderedMeridians.reduce((sum, s) => sum + s.allAcupoints.length, 0) + resolvedData.extraMeridians.reduce((sum, m) => sum + m.allAcupoints.length, 0)} 穴`}
                  </span>
                </div>
                <p>
                  <span className="font-medium text-[#181A1D]">流注次序：</span>
                  {MERIDIAN_CIRCULATION_CANON.flowSummary}
                </p>
                <p>
                  <span className="font-medium text-[#181A1D]">走向交接：</span>
                  {`${MERIDIAN_CIRCULATION_CANON.directionSummary}${MERIDIAN_CIRCULATION_CANON.junctionSummary}`}
                </p>
                <p>
                  <span className="font-medium text-[#181A1D]">动力与五十营：</span>
                  {`${MERIDIAN_CIRCULATION_CANON.dynamicsSummary} ${MERIDIAN_CIRCULATION_CANON.wushiYingNote}`}
                </p>
              </div>

              {/* 十二经脉流注节律表 */}
              <div className="rounded-xl bg-white border border-black/10 divide-y divide-black/8">
                {orderedMeridians.map((s) => {
                  const isCurrent = s.id === currentShichen.id;
                  const {fiveShuPoints: shu} = s;
                  return (
                    <div
                      key={s.id}
                      className={`p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                        isCurrent ? 'bg-[#FFF5F4]' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center font-serif-sc text-lg font-bold shrink-0 border border-black/10"
                          style={{
                            backgroundColor: s.fillColor,
                            color: isCurrent ? '#B83B2A' : '#181A1D',
                          }}
                        >
                          {s.branch}
                        </div>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono-tabular text-xs font-semibold text-[#181A1D]">
                              {s.hoursLabel}
                            </span>
                            <span className="text-sm font-semibold text-[#181A1D]">
                              {s.meridian}
                            </span>
                            <span className="text-xs text-[#5B616A] font-mono-tabular">
                              {`流注${s.flowOrder} · ${s.acupointCount}穴 · ${s.classicLength} · ${s.elementDisplay}/${s.tone}音`}
                            </span>
                            {isCurrent && (
                              <span className="text-xs font-medium text-[#B83B2A]">
                                当前当令
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#3A3F47]">
                            {`${s.directionRule} · ${s.junctionRule} · 起于${s.startAcupoint}→止于${s.endAcupoint} · 原穴${s.yuanPoint}`}
                          </p>
                          <p className="text-[11px] text-[#5B616A]">
                            {`五俞穴（井/荥/输/经/合）：${shu.jing} · ${shu.xing} · ${shu.shu} · ${shu.jingRiver} · ${shu.he}`}
                          </p>
                          <p className="text-[11px] text-[#3A3F47] leading-relaxed">
                            <span className="text-[#767C85] font-medium">
                              {`全经 ${s.allAcupoints.length} 穴：`}
                            </span>
                            {s.allAcupoints
                              .map(
                                (n, i) =>
                                  `${i + 1}.${n.code ? `${n.code} ` : ''}${n.name}`,
                              )
                              .join(' → ')}
                          </p>
                          <p className="text-xs text-[#5B616A]">
                            {s.detailNote}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onNewAlarm(s)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#181A1D] bg-white border border-black/12 rounded-md hover:border-[#B83B2A] hover:text-[#B83B2A] transition-colors cursor-pointer whitespace-nowrap self-start md:self-center shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        设为闹钟
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* 奇经二脉：督脉 28 穴 + 任脉 24 穴（共 52 个单穴，合十四经 361 穴） */}
              <div className="rounded-xl bg-white border border-black/10 divide-y divide-black/8">
                {resolvedData.extraMeridians.map((em) => (
                  <div key={em.id} className="p-4 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#F5F3EE] border border-black/10 font-mono-tabular text-xs font-semibold text-[#B83B2A]">
                        {em.codePrefix}
                      </span>
                      <span className="text-sm font-semibold text-[#181A1D]">
                        {em.name}
                      </span>
                      <span className="text-xs text-[#5B616A] font-mono-tabular">
                        {`${em.alias} · ${em.allAcupoints.length} 个单穴 · 《脉度》长 ${em.classicLength}`}
                      </span>
                    </div>
                    <p className="text-xs text-[#3A3F47]">
                      {`${em.directionRule}；${em.junctionRule}。常用要穴：${em.keyPoints}`}
                    </p>
                    <p className="text-[11px] text-[#3A3F47] leading-relaxed">
                      <span className="text-[#767C85] font-medium">
                        {`全经 ${em.allAcupoints.length} 穴：`}
                      </span>
                      {em.allAcupoints
                        .map(
                          (n, i) =>
                            `${i + 1}.${n.code ? `${n.code} ` : ''}${n.name}`,
                        )
                        .join(' → ')}
                    </p>
                    <p className="text-xs text-[#5B616A]">{em.detailNote}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'data' && (
            <CompassDataManager
              resolvedData={resolvedData}
              customData={customData}
              onSaveCustomData={onSaveCustomData}
              onResetTarget={onResetTarget}
              onResetAll={onResetAllCustomData}
            />
          )}

          {activeTab === 'desktop' && (
            <DesktopWidgetSettings
              desktopStatus={desktopStatus}
              updateState={updateState}
              alarms={alarms}
              settings={settings}
              customData={customData}
              onUpdateDesktopPrefs={onUpdateDesktopPrefs}
              onCheckForUpdates={onCheckForUpdates}
              onDownloadUpdate={onDownloadUpdate}
              onQuitAndInstall={onQuitAndInstall}
              onImportBackup={onImportBackup}
            />
          )}
        </div>
      </div>
    </div>
  );
};
