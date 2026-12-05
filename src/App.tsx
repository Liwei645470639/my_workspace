/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Minimize2, Move, Settings, X} from 'lucide-react';
import {Solar} from 'lunar-typescript';
import {AlarmModal} from './components/AlarmModal';
import {CompassInspectCard} from './components/CompassInspectCard';
import {MeridianCompass} from './components/MeridianCompass';
import {MiniCornerDock} from './components/MiniCornerDock';
import {RingingOverlay} from './components/RingingOverlay';
import {
  SettingsCenterModal,
  SettingsTab,
} from './components/SettingsCenterModal';
import {
  loadCustomCompassData,
  resetTargetOverride,
  resolveCompassData,
  saveCustomCompassData,
} from './data/compassCustomization';
import {
  DEFAULT_ALARMS,
  fetchWeatherForLocation,
  formatTimeHHMM,
  getNextAlarm,
  getShichenByHour,
  getShichenByTimeStr,
  getTrueSolarDate,
} from './data/meridianData';
import {
  AppSettings,
  CustomCompassData,
  DesktopPrefs,
  DesktopStatus,
  InspectTarget,
  MeridianAlarm,
  ShichenInfo,
  UpdateProvider,
  UpdateState,
  WeatherInfo,
} from './types/meridian';
import {soundEngine} from './utils/soundEngine';

const ALARMS_STORAGE_KEY = 'meridian_compass_alarms_v1';
const SETTINGS_STORAGE_KEY = 'meridian_compass_settings_v1';

const DEFAULT_SETTINGS: AppSettings = {
  timeMode: 'standard',
  longitude: 116.4,
  latitude: 39.9,
  cityName: '北京',
  defaultSound: 'wuyin',
  volume: 0.7,
  enableNotifications: false,
  compassSize: 'standard',
  hourlyShichenChime: true,
  quietSleepHours: true,
};

export default function App() {
  const [rawNow, setRawNow] = useState<Date>(() => new Date());
  const [minimizedCorner, setMinimizedCorner] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('alarms');

  const [alarms, setAlarms] = useState<MeridianAlarm[]>(() => {
    try {
      const saved = localStorage.getItem(ALARMS_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as MeridianAlarm[];
    } catch {
      // ignore storage errors
    }
    return DEFAULT_ALARMS;
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) {
        return {...DEFAULT_SETTINGS, ...(JSON.parse(saved) as AppSettings)};
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_SETTINGS;
  });

  const [customData, setCustomData] = useState<CustomCompassData>(() =>
    loadCustomCompassData(),
  );

  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const [hoveredTarget, setHoveredTarget] = useState<InspectTarget | null>(null);
  const [focusedTarget, setFocusedTarget] = useState<InspectTarget | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAlarm, setEditingAlarm] = useState<MeridianAlarm | null>(null);
  const [modalShichen, setModalShichen] = useState<ShichenInfo | null>(null);

  const [ringingAlarm, setRingingAlarm] = useState<MeridianAlarm | null>(null);
  const [snoozeTarget, setSnoozeTarget] = useState<{
    alarm: MeridianAlarm;
    triggerHHMM: string;
  } | null>(null);

  const [shichenToast, setShichenToast] = useState<string | null>(null);
  const [desktopStatus, setDesktopStatus] = useState<DesktopStatus | null>(null);
  const [updateState, setUpdateState] = useState<UpdateState | null>(null);

  const lastTriggeredMinuteRef = useRef<string>('');
  const lastShichenBoundaryRef = useRef<string>('');

  useEffect(() => {
    try {
      localStorage.setItem(ALARMS_STORAGE_KEY, JSON.stringify(alarms));
    } catch {
      // ignore
    }
  }, [alarms]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    saveCustomCompassData(customData);
  }, [customData]);

  useEffect(() => {
    const offEnter = window.meridianDesktop?.onEnterCornerDock?.(() => {
      setHoveredTarget(null);
      setMinimizedCorner(true);
    });
    const offRestore = window.meridianDesktop?.onRestoreFromDock?.(() => {
      setMinimizedCorner(false);
    });
    const offDesktopStatus = window.meridianDesktop?.onDesktopStatusChange?.(
      (next) => setDesktopStatus(next),
    );
    const offUpdateState = window.meridianDesktop?.onUpdateState?.((next) =>
      setUpdateState(next),
    );
    const offOpenUpdates = window.meridianDesktop?.onOpenDesktopUpdates?.(() => {
      setMinimizedCorner(false);
      setSettingsTab('desktop');
      setSettingsOpen(true);
    });

    void window.meridianDesktop
      ?.getDesktopStatus?.()
      .then((status) => setDesktopStatus(status));

    return () => {
      offEnter?.();
      offRestore?.();
      offDesktopStatus?.();
      offUpdateState?.();
      offOpenUpdates?.();
    };
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRawNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const loadWeather = useCallback(async () => {
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const info = await fetchWeatherForLocation(
        settings.latitude,
        settings.longitude,
        settings.cityName,
      );
      setWeather(info);
    } catch {
      setWeatherError('天气服务暂时无法连接，请稍后重试');
    } finally {
      setWeatherLoading(false);
    }
  }, [settings.latitude, settings.longitude, settings.cityName]);

  useEffect(() => {
    void loadWeather();
    const timer = window.setInterval(() => {
      void loadWeather();
    }, 30 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [loadWeather]);

  const effectiveNow = useMemo(
    () =>
      settings.timeMode === 'solar'
        ? getTrueSolarDate(rawNow, settings.longitude)
        : rawNow,
    [rawNow, settings.timeMode, settings.longitude],
  );

  const resolvedData = useMemo(
    () => resolveCompassData(customData),
    [customData],
  );

  const currentShichen = useMemo(
    () =>
      getShichenByHour(effectiveNow.getHours(), resolvedData.shichenList),
    [effectiveNow, resolvedData.shichenList],
  );

  const nextAlarmInfo = useMemo(
    () => getNextAlarm(alarms, effectiveNow),
    [alarms, effectiveNow],
  );

  const activeSolarTermName = useMemo(() => {
    const lunar = Solar.fromDate(effectiveNow).getLunar();
    return lunar.getJieQi() || lunar.getPrevJieQi(true)?.getName() || '';
  }, [effectiveNow]);

  useEffect(() => {
    if (!focusedTarget || settingsOpen || modalOpen || ringingAlarm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFocusedTarget(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusedTarget, settingsOpen, modalOpen, ringingAlarm]);

  const handleSelectTarget = useCallback((target: InspectTarget) => {
    setFocusedTarget((prev) =>
      prev && prev.layer === target.layer && prev.id === target.id
        ? null
        : target,
    );
  }, []);

  const notifyUser = useCallback(
    (title: string, body: string) => {
      if (window.meridianDesktop) {
        window.meridianDesktop.showNativeNotification(title, body);
      } else if (
        settings.enableNotifications &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        new Notification(title, {body});
      }
    },
    [settings.enableNotifications],
  );

  useEffect(() => {
    if (!window.meridianDesktop) return;
    const solar = Solar.fromDate(effectiveNow);
    const lunar = solar.getLunar();
    const weatherText = weather
      ? `${weather.conditionText}${weather.temperature}°C`
      : '天气同步中';
    const nextLine = nextAlarmInfo
      ? `下个闹钟 ${nextAlarmInfo.alarm.time}`
      : '暂无闹钟';
    const tooltip = [
      `${currentShichen.branch}时(${currentShichen.hoursLabel})·${currentShichen.meridian}`,
      `阴历${lunar.getMonthInChinese()}月${lunar.getDayInChinese()} · ${weatherText}`,
      currentShichen.shortAdvice,
      nextLine,
    ].join('\n');
    window.meridianDesktop.updateTrayInfo(tooltip);
  }, [effectiveNow, currentShichen, weather, nextAlarmInfo]);

  const triggerShichenChime = useCallback(
    (shichen: ShichenInfo) => {
      soundEngine.playOnce(settings.defaultSound, shichen.tone, settings.volume);
      const msg = `已进入【${shichen.branch}时】· ${shichen.meridian} · ${shichen.advice}`;
      setShichenToast(msg);
      notifyUser(
        `${shichen.branch}时交界提醒 (${shichen.hoursLabel})`,
        `${shichen.meridian} · ${shichen.advice}`,
      );
    },
    [settings.defaultSound, settings.volume, notifyUser],
  );

  useEffect(() => {
    if (!shichenToast) return;
    const t = window.setTimeout(() => setShichenToast(null), 9000);
    return () => window.clearTimeout(t);
  }, [shichenToast]);

  useEffect(() => {
    if (!settings.hourlyShichenChime) return;
    const h = effectiveNow.getHours();
    const m = effectiveNow.getMinutes();

    if (h % 2 === 1 && m === 0) {
      const boundaryKey = `${effectiveNow.toDateString()}-${h}`;
      if (lastShichenBoundaryRef.current === boundaryKey) return;
      lastShichenBoundaryRef.current = boundaryKey;

      if (settings.quietSleepHours && (h === 23 || h === 1 || h === 3)) {
        return;
      }

      triggerShichenChime(currentShichen);
    }
  }, [
    effectiveNow,
    settings.hourlyShichenChime,
    settings.quietSleepHours,
    currentShichen,
    triggerShichenChime,
  ]);

  useEffect(() => {
    const currentHHMM = formatTimeHHMM(effectiveNow);
    if (lastTriggeredMinuteRef.current === currentHHMM) return;

    const todayDay = effectiveNow.getDay();

    if (snoozeTarget && snoozeTarget.triggerHHMM === currentHHMM) {
      lastTriggeredMinuteRef.current = currentHHMM;
      const shichen = getShichenByTimeStr(
        snoozeTarget.alarm.time,
        resolvedData.shichenList,
      );
      if (minimizedCorner) {
        setMinimizedCorner(false);
        window.meridianDesktop?.setCornerDockMode?.(false);
      }
      setRingingAlarm(snoozeTarget.alarm);
      soundEngine.startLoop(
        snoozeTarget.alarm.soundType,
        shichen.tone,
        settings.volume,
      );
      setSnoozeTarget(null);
      return;
    }

    const dueAlarm = alarms.find((a) => {
      if (!a.enabled) return false;
      if (a.time !== currentHHMM) return false;
      if (a.repeatDays.length > 0 && !a.repeatDays.includes(todayDay)) {
        return false;
      }
      return true;
    });

    if (dueAlarm) {
      lastTriggeredMinuteRef.current = currentHHMM;
      const shichen = getShichenByTimeStr(
        dueAlarm.time,
        resolvedData.shichenList,
      );
      if (minimizedCorner) {
        setMinimizedCorner(false);
        window.meridianDesktop?.setCornerDockMode?.(false);
      }
      setRingingAlarm(dueAlarm);
      soundEngine.startLoop(dueAlarm.soundType, shichen.tone, settings.volume);
      notifyUser(
        `子午流注闹钟 · ${dueAlarm.time}`,
        `${dueAlarm.label}（${shichen.meridian} · ${shichen.advice}）`,
      );

      if (dueAlarm.repeatDays.length === 0) {
        setAlarms((prev) =>
          prev.map((a) =>
            a.id === dueAlarm.id ? {...a, enabled: false} : a,
          ),
        );
      }
    }
  }, [
    effectiveNow,
    alarms,
    snoozeTarget,
    minimizedCorner,
    settings.volume,
    notifyUser,
    resolvedData.shichenList,
  ]);

  const openNewAlarmModal = (shichen?: ShichenInfo) => {
    setEditingAlarm(null);
    setModalShichen(shichen ?? currentShichen);
    setModalOpen(true);
  };

  const openEditAlarmModal = (alarm: MeridianAlarm) => {
    setEditingAlarm(alarm);
    setModalShichen(null);
    setModalOpen(true);
  };

  const openSettingsWithTab = (tab: SettingsTab) => {
    setHoveredTarget(null);
    setSettingsTab(tab);
    setSettingsOpen(true);
  };

  const handleSaveAlarm = (
    data: Omit<MeridianAlarm, 'id'>,
    existingId?: string,
  ) => {
    if (existingId) {
      setAlarms((prev) =>
        prev.map((a) => (a.id === existingId ? {...data, id: existingId} : a)),
      );
    } else {
      const id = `alarm-${Date.now()}`;
      setAlarms((prev) => [...prev, {...data, id}]);
    }
    setModalOpen(false);
  };

  const handleDeleteAlarm = (id: string) => {
    setAlarms((prev) => prev.filter((a) => a.id !== id));
    setModalOpen(false);
  };

  const handleToggleAlarm = (id: string) => {
    setAlarms((prev) =>
      prev.map((a) => (a.id === id ? {...a, enabled: !a.enabled} : a)),
    );
  };

  const handleDismissRinging = () => {
    soundEngine.stop();
    setRingingAlarm(null);
  };

  const handleSnoozeRinging = () => {
    if (!ringingAlarm) return;
    soundEngine.stop();
    const snoozeDate = new Date(effectiveNow.getTime() + 5 * 60 * 1000);
    setSnoozeTarget({
      alarm: ringingAlarm,
      triggerHHMM: formatTimeHHMM(snoozeDate),
    });
    setRingingAlarm(null);
  };

  const handleTestRinging = () => {
    const sample: MeridianAlarm = alarms[0] ?? {
      id: 'test-ring',
      time: formatTimeHHMM(effectiveNow),
      shichenId: currentShichen.id,
      label: `${currentShichen.shortMeridian} · 测试提醒`,
      enabled: true,
      repeatDays: [],
      soundType: settings.defaultSound,
    };
    const shichen = getShichenByTimeStr(sample.time, resolvedData.shichenList);
    setRingingAlarm(sample);
    soundEngine.startLoop(sample.soundType, shichen.tone, settings.volume);
  };

  const handleMinimizeToCorner = () => {
    setHoveredTarget(null);
    setMinimizedCorner(true);
    window.meridianDesktop?.setCornerDockMode?.(true);
  };

  const handleRestoreFromCorner = () => {
    setMinimizedCorner(false);
    window.meridianDesktop?.setCornerDockMode?.(false);
  };

  const isDesktopApp = Boolean(window.meridianDesktop);

  return (
    <div
      className={`h-screen w-screen overflow-hidden flex items-center justify-center text-[#181A1D] relative ${
        isDesktopApp || minimizedCorner ? 'bg-transparent' : 'bg-[#F4F2EC]'
      }`}
      style={
        !minimizedCorner && !settingsOpen && !modalOpen && !ringingAlarm
          ? ({WebkitAppRegion: 'drag'} as React.CSSProperties)
          : undefined
      }
    >
      {!minimizedCorner && (
        <>
          {shichenToast && (
            <div
              className="fixed top-3 left-1/2 -translate-x-1/2 z-30 bg-white border border-[#B83B2A]/30 shadow-md rounded-lg px-4 py-2 text-xs sm:text-sm text-[#181A1D] flex items-center gap-3"
              style={{WebkitAppRegion: 'no-drag'} as React.CSSProperties}
            >
              <span>{shichenToast}</span>
              <button
                type="button"
                onClick={() => setShichenToast(null)}
                aria-label="关闭提醒"
                className="p-0.5 text-[#5B616A] hover:text-[#181A1D] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* 纯净圆形主界面：去掉四周多余空白，控制钮贴合圆盘右上肩 */}
          <main className="w-full h-full flex items-center justify-center p-0 m-0">
            <div className="relative flex items-center justify-center">
              <div
                className="absolute top-1 right-1 z-20 flex items-center gap-1"
                style={{WebkitAppRegion: 'no-drag'} as React.CSSProperties}
              >
                {isDesktopApp && (
                  <div
                    title="按住拖动圆形罗盘"
                    aria-label="拖动窗口"
                    style={{WebkitAppRegion: 'drag'} as React.CSSProperties}
                    className="p-2 rounded-full bg-white/85 backdrop-blur-sm border border-black/10 text-[#5B616A] hover:text-[#181A1D] shadow-sm cursor-move"
                  >
                    <Move className="w-3.5 h-3.5" />
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleMinimizeToCorner}
                  title="最小化到右下角（类似输入法位置）"
                  aria-label="最小化到右下角"
                  className="p-2 rounded-full bg-white/90 backdrop-blur-sm border border-black/12 text-[#5B616A] hover:text-[#B83B2A] hover:border-[#B83B2A]/50 shadow-sm transition-colors cursor-pointer"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => openSettingsWithTab('alarms')}
                  title={
                    updateState?.status === 'available' ||
                    updateState?.status === 'downloaded'
                      ? '打开设置（有新版本可用）'
                      : '打开设置'
                  }
                  aria-label="打开设置"
                  className="relative p-2 rounded-full bg-white/90 backdrop-blur-sm border border-black/12 text-[#5B616A] hover:text-[#B83B2A] hover:border-[#B83B2A]/50 shadow-sm transition-colors cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5" />
                  {(updateState?.status === 'available' ||
                    updateState?.status === 'downloaded') && (
                    <span
                      className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#B83B2A]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </div>

              <MeridianCompass
                now={effectiveNow}
                currentShichen={currentShichen}
                resolvedData={resolvedData}
                hoveredTarget={hoveredTarget}
                focusedTarget={focusedTarget}
                alarms={alarms}
                cityName={settings.cityName}
                compassSize={settings.compassSize}
                weather={weather}
                weatherLoading={weatherLoading}
                onHoverTarget={setHoveredTarget}
                onSelectTarget={handleSelectTarget}
                onClearFocus={() => setFocusedTarget(null)}
                onEditAlarm={openEditAlarmModal}
                onOpenSettingsTab={openSettingsWithTab}
              />
            </div>
          </main>

          {(focusedTarget ?? hoveredTarget) &&
            !settingsOpen &&
            !modalOpen &&
            !ringingAlarm && (
              <CompassInspectCard
                now={effectiveNow}
                target={(focusedTarget ?? hoveredTarget)!}
                currentShichen={currentShichen}
                activeSolarTermName={activeSolarTermName}
                resolvedData={resolvedData}
                customData={customData}
                isFocused={focusedTarget !== null}
                onCloseFocus={() => setFocusedTarget(null)}
                onAddAlarmForShichen={(s) => openNewAlarmModal(s)}
                onSaveCustomData={setCustomData}
                onResetTarget={(t) =>
                  setCustomData((prev) => resetTargetOverride(prev, t))
                }
              />
            )}
        </>
      )}

      {/* 右下角迷你悬浮条：缩小后仅保留右下角状态条（类似输入法位置） */}
      {minimizedCorner && (
        <MiniCornerDock
          now={effectiveNow}
          currentShichen={currentShichen}
          shichenList={resolvedData.shichenList}
          weather={weather}
          weatherCity={settings.cityName}
          nextAlarm={nextAlarmInfo?.alarm ?? null}
          hourlyChimeEnabled={settings.hourlyShichenChime}
          onRestore={handleRestoreFromCorner}
          onOpenSettings={() => {
            handleRestoreFromCorner();
            openSettingsWithTab('alarms');
          }}
        />
      )}

      {settingsOpen && (
        <SettingsCenterModal
          initialTab={settingsTab}
          today={effectiveNow}
          currentShichen={currentShichen}
          currentTone={currentShichen.tone}
          resolvedData={resolvedData}
          customData={customData}
          alarms={alarms}
          settings={settings}
          weather={weather}
          weatherLoading={weatherLoading}
          weatherError={weatherError}
          desktopStatus={desktopStatus}
          updateState={updateState}
          onUpdateSettings={(patch) =>
            setSettings((prev) => ({...prev, ...patch}))
          }
          onSaveCustomData={setCustomData}
          onResetTarget={(t) =>
            setCustomData((prev) => resetTargetOverride(prev, t))
          }
          onResetAllCustomData={() => setCustomData({})}
          onRefreshWeather={() => void loadWeather()}
          onNewAlarm={(shichen) => openNewAlarmModal(shichen)}
          onEditAlarm={openEditAlarmModal}
          onToggleAlarm={handleToggleAlarm}
          onDeleteAlarm={handleDeleteAlarm}
          onTestRinging={handleTestRinging}
          onTestShichenChime={() => triggerShichenChime(currentShichen)}
          onUpdateDesktopPrefs={async (patch: Partial<DesktopPrefs>) => {
            if (!window.meridianDesktop?.updateDesktopPrefs) return;
            const next = await window.meridianDesktop.updateDesktopPrefs(patch);
            setDesktopStatus(next);
          }}
          onCheckForUpdates={async (override?: {
            provider: UpdateProvider;
            target: string;
          }) => {
            if (!window.meridianDesktop?.checkForUpdates) return;
            const next = await window.meridianDesktop.checkForUpdates(override);
            setUpdateState(next);
          }}
          onDownloadUpdate={async () => {
            if (!window.meridianDesktop?.downloadUpdate) return;
            const next = await window.meridianDesktop.downloadUpdate();
            setUpdateState(next);
          }}
          onQuitAndInstall={() => {
            window.meridianDesktop?.quitAndInstallUpdate?.();
          }}
          onImportBackup={(payload) => {
            if (payload.alarms) setAlarms(payload.alarms);
            if (payload.settings) {
              setSettings((prev) => ({...prev, ...payload.settings}));
            }
            if (payload.customData) setCustomData(payload.customData);
          }}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {modalOpen && (
        <AlarmModal
          initialAlarm={editingAlarm}
          initialShichen={modalShichen}
          shichenList={resolvedData.shichenList}
          defaultSound={settings.defaultSound}
          volume={settings.volume}
          onSave={handleSaveAlarm}
          onDelete={handleDeleteAlarm}
          onClose={() => setModalOpen(false)}
        />
      )}

      {ringingAlarm && (
        <RingingOverlay
          alarm={ringingAlarm}
          shichenList={resolvedData.shichenList}
          onDismiss={handleDismissRinging}
          onSnooze={handleSnoozeRinging}
        />
      )}
    </div>
  );
}
