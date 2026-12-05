export type ElementType = '金' | '木' | '水' | '火' | '土';
export type ToneType = '商' | '角' | '羽' | '徵' | '宫';
export type TimeMode = 'standard' | 'solar';
export type SoundType = 'wuyin' | 'chime' | 'guzheng';
export type AppView = 'compass' | 'calendar' | 'alarms' | 'guide' | 'settings';
export type CompassSize = 'compact' | 'standard' | 'large';

export interface MeridianPathwayNode {
  code?: string;
  name: string;
  location: string;
  note: string;
}

export interface FiveShuPoints {
  jing: string;
  xing: string;
  shu: string;
  jingRiver: string;
  he: string;
}

export type CompassLayerType =
  | 'xiantian'
  | 'houtian'
  | 'element'
  | 'meridian'
  | 'extraMeridian'
  | 'shichen'
  | 'mountain'
  | 'solarTerm';

export interface InspectTarget {
  layer: CompassLayerType;
  id: string;
}

export interface BranchCharDetail {
  zodiac: string;
  yinYangWuxing: string;
  periodName: string;
  etymology: string;
  meaning: string;
}

export interface ShichenInfo {
  id: string;
  branch: string;
  hoursLabel: string;
  startHour: number;
  endHour: number;
  centerAngleDeg: number; // Clockwise degrees from 12 o'clock (top = 午 12:00)
  meridian: string;
  shortMeridian: string;
  flowOrder: number;
  organYinYang: string;
  element: ElementType;
  elementDisplay: string;
  tone: ToneType;
  stem: string;
  advice: string;
  shortAdvice: string;
  detailNote: string;
  fillColor: string;
  activeFillColor: string;
  accentTextColor: string;
  // 《黄帝内经》《脉经》经脉与穴位典籍信息
  acupointCount: number;
  classicLength: string;
  directionRule: string;
  junctionRule: string;
  startAcupoint: string;
  endAcupoint: string;
  yuanPoint: string;
  fiveShuPoints: FiveShuPoints;
  pathwayNodes: MeridianPathwayNode[];
  allAcupoints: MeridianPathwayNode[];
  branchDetail: BranchCharDetail;
}

export interface MeridianCirculationStatus {
  isCurrent: boolean;
  progressRatio: number; // 0..1 within current 2h window
  elapsedMinutes: number;
  remainingMinutes: number;
  minutesUntilStart: number;
  currentNodeIndex: number;
  currentNode: MeridianPathwayNode;
  nextNode: MeridianPathwayNode | null;
  currentAcupointIndex: number;
  currentAcupoint: MeridianPathwayNode;
  nextAcupoint: MeridianPathwayNode | null;
  totalAcupoints: number;
  wushiYing: {
    cycleNumber: number; // 1..50
    cycleProgressPct: number; // 0..100
    breaths: number; // 0..13500
    zhang: number; // 0..810
  };
}

export interface BaguaInfo {
  id?: string;
  name: string;
  trigram: string;
  direction: string;
  centerAngleDeg: number;
  xiantianNumber?: string;
  luoshuNumber?: string;
  wuxing: string;
  nature: string;
  mountains3?: string;
  meaning: string;
}

export interface MountainInfo {
  id?: string;
  name: string;
  centerAngleDeg: number;
  yinYang: '阳' | '阴';
  category: '地支' | '天干' | '四维';
  bagua: string;
  naJia: string;
  bearingDeg: number;
  meaning: string;
}

export interface SolarTermInfo {
  id?: string;
  name: string;
  centerAngleDeg: number;
  season: '春' | '夏' | '秋' | '冬';
  mountain: string;
  sunLongitude: string;
  phenology: string;
  healthTip: string;
}

export interface ElementDetailInfo {
  title: string;
  organ: string;
  toneDesc: string;
  character: string;
  shengKe: string;
  therapy: string;
}

export interface CustomShichenPatch
  extends Partial<
    Omit<
      ShichenInfo,
      'id' | 'fiveShuPoints' | 'branchDetail' | 'pathwayNodes' | 'allAcupoints'
    >
  > {
  fiveShuPoints?: Partial<FiveShuPoints>;
  branchDetail?: Partial<BranchCharDetail>;
  pathwayNodes?: MeridianPathwayNode[];
  allAcupoints?: MeridianPathwayNode[];
}

export interface ExtraMeridianInfo {
  id: 'du' | 'ren';
  name: string;
  codePrefix: 'GV' | 'CV';
  alias: string;
  acupointCount: number;
  classicLength: string;
  directionRule: string;
  junctionRule: string;
  startAcupoint: string;
  endAcupoint: string;
  keyPoints: string;
  detailNote: string;
  allAcupoints: MeridianPathwayNode[];
}

export interface CustomCompassData {
  shichen?: Record<string, CustomShichenPatch>;
  extraMeridians?: Record<string, Partial<ExtraMeridianInfo>>;
  xiantian?: Record<string, Partial<BaguaInfo>>;
  houtian?: Record<string, Partial<BaguaInfo>>;
  mountains?: Record<string, Partial<MountainInfo>>;
  solarTerms?: Record<string, Partial<SolarTermInfo>>;
  elements?: Record<string, Partial<ElementDetailInfo>>;
}

export interface MeridianAlarm {
  id: string;
  time: string; // "HH:MM"
  shichenId: string;
  label: string;
  enabled: boolean;
  repeatDays: number[]; // 0 = Sun ... 6 = Sat; empty = once
  soundType: SoundType;
}

export interface AppSettings {
  timeMode: TimeMode;
  longitude: number;
  latitude: number;
  cityName: string;
  defaultSound: SoundType;
  volume: number; // 0.1 - 1.0
  enableNotifications: boolean;
  compassSize: CompassSize;
  hourlyShichenChime: boolean;
  quietSleepHours: boolean; // 23:00 - 05:00 免打扰
}

export interface WeatherInfo {
  cityName: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  conditionText: string;
  tempMin?: number;
  tempMax?: number;
  updatedAt: number;
}

export interface CityPreset {
  name: string;
  longitude: number;
  latitude: number;
}

export type UpdateProvider = 'github' | 'generic';

export type UpdateStatusKind =
  | 'idle'
  | 'unconfigured'
  | 'checking'
  | 'available'
  | 'not-available'
  | 'downloading'
  | 'downloaded'
  | 'error';

export interface DesktopPrefs {
  openAtLogin: boolean;
  alwaysOnTop: boolean;
  startCornerDocked: boolean;
  globalShortcut: string;
  autoCheckUpdates: boolean;
  updateProvider: UpdateProvider;
  updateTarget: string;
}

export interface DesktopStatus {
  isDesktop: boolean;
  isPackaged: boolean;
  isPortable: boolean;
  supportsInAppInstall: boolean;
  version: string;
  platform: string;
  prefs: DesktopPrefs;
}

export interface UpdateState {
  status: UpdateStatusKind;
  currentVersion: string;
  latestVersion?: string;
  releaseNotes?: string;
  downloadUrl?: string;
  progressPercent?: number;
  message?: string;
  checkedAt?: number;
}

declare global {
  interface Window {
    meridianDesktop?: {
      updateTrayInfo: (tooltip: string) => void;
      showNativeNotification: (title: string, body: string) => void;
      minimizeToTray: () => void;
      setCornerDockMode?: (enabled: boolean) => void;
      setCornerDockHover?: (expanded: boolean) => void;
      onEnterCornerDock?: (cb: () => void) => () => void;
      onRestoreFromDock?: (cb: () => void) => () => void;
      getDesktopStatus?: () => Promise<DesktopStatus>;
      updateDesktopPrefs?: (
        patch: Partial<DesktopPrefs>,
      ) => Promise<DesktopStatus>;
      checkForUpdates?: (override?: {
        provider: UpdateProvider;
        target: string;
      }) => Promise<UpdateState>;
      downloadUpdate?: () => Promise<UpdateState>;
      quitAndInstallUpdate?: () => void;
      openExternalUrl?: (url: string) => void;
      onUpdateState?: (cb: (state: UpdateState) => void) => () => void;
      onDesktopStatusChange?: (
        cb: (status: DesktopStatus) => void,
      ) => () => void;
      onOpenDesktopUpdates?: (cb: () => void) => () => void;
    };
  }
}
