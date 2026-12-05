import {
  BAGUA_LIST,
  EXTRA_MERIDIANS,
  FIVE_ELEMENTS_DETAIL,
  SHICHEN_LIST,
  TWENTY_FOUR_MOUNTAINS,
  TWENTY_FOUR_SOLAR_TERMS,
  XIANTIAN_BAGUA_LIST,
} from './meridianData';
import {
  AppSettings,
  BaguaInfo,
  CustomCompassData,
  CustomShichenPatch,
  ElementDetailInfo,
  ExtraMeridianInfo,
  InspectTarget,
  MeridianAlarm,
  MountainInfo,
  ShichenInfo,
  SolarTermInfo,
} from '../types/meridian';

export const CUSTOM_COMPASS_DATA_STORAGE_KEY = 'meridian_compass_custom_data_v1';

export interface ResolvedCompassData {
  shichenList: ShichenInfo[];
  extraMeridians: ExtraMeridianInfo[];
  xiantianBaguaList: Array<BaguaInfo & {id: string}>;
  houtianBaguaList: Array<BaguaInfo & {id: string}>;
  mountainsList: Array<MountainInfo & {id: string}>;
  solarTermsList: Array<SolarTermInfo & {id: string}>;
  getElementDetail: (shichen: ShichenInfo) => ElementDetailInfo;
}

export function loadCustomCompassData(): CustomCompassData {
  try {
    const raw = localStorage.getItem(CUSTOM_COMPASS_DATA_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as CustomCompassData;
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

export function saveCustomCompassData(data: CustomCompassData): void {
  try {
    localStorage.setItem(CUSTOM_COMPASS_DATA_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

export function resolveCompassData(
  custom: CustomCompassData,
): ResolvedCompassData {
  const shichenList = SHICHEN_LIST.map((base) => {
    const patch = custom.shichen?.[base.id];
    if (!patch) return base;
    return {
      ...base,
      ...patch,
      fiveShuPoints: {
        ...base.fiveShuPoints,
        ...(patch.fiveShuPoints ?? {}),
      },
      branchDetail: {
        ...base.branchDetail,
        ...(patch.branchDetail ?? {}),
      },
      pathwayNodes: patch.pathwayNodes ?? base.pathwayNodes,
      allAcupoints: patch.allAcupoints ?? base.allAcupoints,
    };
  });

  const xiantianBaguaList = XIANTIAN_BAGUA_LIST.map((base) => {
    const id = base.id ?? base.name;
    const patch = custom.xiantian?.[id];
    return patch ? {...base, ...patch, id} : {...base, id};
  });

  const houtianBaguaList = BAGUA_LIST.map((base) => {
    const id = base.id ?? base.name;
    const patch = custom.houtian?.[id];
    return patch ? {...base, ...patch, id} : {...base, id};
  });

  const mountainsList = TWENTY_FOUR_MOUNTAINS.map((base) => {
    const id = base.id ?? base.name;
    const patch = custom.mountains?.[id];
    return patch ? {...base, ...patch, id} : {...base, id};
  });

  const solarTermsList = TWENTY_FOUR_SOLAR_TERMS.map((base) => {
    const id = base.id ?? base.name;
    const patch = custom.solarTerms?.[id];
    return patch ? {...base, ...patch, id} : {...base, id};
  });

  const getElementDetail = (shichen: ShichenInfo): ElementDetailInfo => {
    const baseDetail =
      FIVE_ELEMENTS_DETAIL[shichen.elementDisplay] ??
      FIVE_ELEMENTS_DETAIL[shichen.element] ??
      FIVE_ELEMENTS_DETAIL['土'];
    const patch = custom.elements?.[shichen.id];
    return patch ? {...baseDetail, ...patch} : baseDetail;
  };

  const extraMeridians = EXTRA_MERIDIANS.map((base) => {
    const patch = custom.extraMeridians?.[base.id];
    if (!patch) return base;
    const allAcupoints = patch.allAcupoints ?? base.allAcupoints;
    return {
      ...base,
      ...patch,
      allAcupoints,
      acupointCount: patch.acupointCount ?? allAcupoints.length,
    };
  });

  return {
    shichenList,
    extraMeridians,
    xiantianBaguaList,
    houtianBaguaList,
    mountainsList,
    solarTermsList,
    getElementDetail,
  };
}

export const DEFAULT_RESOLVED_COMPASS_DATA = resolveCompassData({});

export function updateShichenOverride(
  custom: CustomCompassData,
  id: string,
  patch: CustomShichenPatch,
): CustomCompassData {
  const existing = custom.shichen?.[id] ?? {};
  return {
    ...custom,
    shichen: {
      ...(custom.shichen ?? {}),
      [id]: {
        ...existing,
        ...patch,
        fiveShuPoints:
          patch.fiveShuPoints || existing.fiveShuPoints
            ? {...(existing.fiveShuPoints ?? {}), ...(patch.fiveShuPoints ?? {})}
            : undefined,
        branchDetail:
          patch.branchDetail || existing.branchDetail
            ? {...(existing.branchDetail ?? {}), ...(patch.branchDetail ?? {})}
            : undefined,
      },
    },
  };
}

export function updateElementOverride(
  custom: CustomCompassData,
  shichenId: string,
  shichenPatch: Pick<CustomShichenPatch, 'element' | 'elementDisplay' | 'tone'>,
  detailPatch: Partial<ElementDetailInfo>,
): CustomCompassData {
  const next = updateShichenOverride(custom, shichenId, shichenPatch);
  return {
    ...next,
    elements: {
      ...(next.elements ?? {}),
      [shichenId]: {
        ...(next.elements?.[shichenId] ?? {}),
        ...detailPatch,
      },
    },
  };
}

export function updateBaguaOverride(
  custom: CustomCompassData,
  isXiantian: boolean,
  id: string,
  patch: Partial<BaguaInfo>,
): CustomCompassData {
  if (isXiantian) {
    return {
      ...custom,
      xiantian: {
        ...(custom.xiantian ?? {}),
        [id]: {...(custom.xiantian?.[id] ?? {}), ...patch},
      },
    };
  }
  return {
    ...custom,
    houtian: {
      ...(custom.houtian ?? {}),
      [id]: {...(custom.houtian?.[id] ?? {}), ...patch},
    },
  };
}

export function updateMountainOverride(
  custom: CustomCompassData,
  id: string,
  patch: Partial<MountainInfo>,
): CustomCompassData {
  return {
    ...custom,
    mountains: {
      ...(custom.mountains ?? {}),
      [id]: {...(custom.mountains?.[id] ?? {}), ...patch},
    },
  };
}

export function updateSolarTermOverride(
  custom: CustomCompassData,
  id: string,
  patch: Partial<SolarTermInfo>,
): CustomCompassData {
  return {
    ...custom,
    solarTerms: {
      ...(custom.solarTerms ?? {}),
      [id]: {...(custom.solarTerms?.[id] ?? {}), ...patch},
    },
  };
}

export function updateExtraMeridianOverride(
  custom: CustomCompassData,
  id: string,
  patch: Partial<ExtraMeridianInfo>,
): CustomCompassData {
  return {
    ...custom,
    extraMeridians: {
      ...(custom.extraMeridians ?? {}),
      [id]: {...(custom.extraMeridians?.[id] ?? {}), ...patch},
    },
  };
}

export function resetTargetOverride(
  custom: CustomCompassData,
  target: InspectTarget,
): CustomCompassData {
  const next: CustomCompassData = {...custom};

  switch (target.layer) {
    case 'xiantian': {
      if (!next.xiantian) return next;
      const copy = {...next.xiantian};
      delete copy[target.id];
      return {...next, xiantian: copy};
    }
    case 'houtian': {
      if (!next.houtian) return next;
      const copy = {...next.houtian};
      delete copy[target.id];
      return {...next, houtian: copy};
    }
    case 'mountain': {
      if (!next.mountains) return next;
      const copy = {...next.mountains};
      delete copy[target.id];
      return {...next, mountains: copy};
    }
    case 'solarTerm': {
      if (!next.solarTerms) return next;
      const copy = {...next.solarTerms};
      delete copy[target.id];
      return {...next, solarTerms: copy};
    }
    case 'extraMeridian': {
      if (!next.extraMeridians) return next;
      const copy = {...next.extraMeridians};
      delete copy[target.id];
      return {...next, extraMeridians: copy};
    }
    case 'shichen': {
      const existing = next.shichen?.[target.id];
      if (!existing) return next;
      const cleaned = {...existing};
      delete cleaned.branch;
      delete cleaned.hoursLabel;
      delete cleaned.stem;
      delete cleaned.detailNote;
      delete cleaned.branchDetail;
      return {
        ...next,
        shichen: {...next.shichen, [target.id]: cleaned},
      };
    }
    case 'meridian': {
      const existing = next.shichen?.[target.id];
      if (!existing) return next;
      const cleaned = {...existing};
      delete cleaned.meridian;
      delete cleaned.shortMeridian;
      delete cleaned.flowOrder;
      delete cleaned.organYinYang;
      delete cleaned.acupointCount;
      delete cleaned.classicLength;
      delete cleaned.directionRule;
      delete cleaned.junctionRule;
      delete cleaned.startAcupoint;
      delete cleaned.endAcupoint;
      delete cleaned.yuanPoint;
      delete cleaned.fiveShuPoints;
      delete cleaned.pathwayNodes;
      delete cleaned.allAcupoints;
      delete cleaned.advice;
      delete cleaned.shortAdvice;
      return {
        ...next,
        shichen: {...next.shichen, [target.id]: cleaned},
      };
    }
    case 'element': {
      const existing = next.shichen?.[target.id];
      const shichenCopy = {...(next.shichen ?? {})};
      if (existing) {
        const cleaned = {...existing};
        delete cleaned.element;
        delete cleaned.elementDisplay;
        delete cleaned.tone;
        shichenCopy[target.id] = cleaned;
      }
      const elementsCopy = {...(next.elements ?? {})};
      delete elementsCopy[target.id];
      return {
        ...next,
        shichen: shichenCopy,
        elements: elementsCopy,
      };
    }
  }
}

export function hasTargetOverride(
  custom: CustomCompassData,
  target: InspectTarget,
): boolean {
  switch (target.layer) {
    case 'xiantian':
      return Boolean(custom.xiantian?.[target.id]);
    case 'houtian':
      return Boolean(custom.houtian?.[target.id]);
    case 'mountain':
      return Boolean(custom.mountains?.[target.id]);
    case 'solarTerm':
      return Boolean(custom.solarTerms?.[target.id]);
    case 'extraMeridian':
      return Boolean(custom.extraMeridians?.[target.id]);
    case 'shichen': {
      const s = custom.shichen?.[target.id];
      return Boolean(
        s &&
          (s.branch !== undefined ||
            s.hoursLabel !== undefined ||
            s.stem !== undefined ||
            s.detailNote !== undefined ||
            s.branchDetail !== undefined),
      );
    }
    case 'meridian': {
      const s = custom.shichen?.[target.id];
      return Boolean(
        s &&
          (s.meridian !== undefined ||
            s.shortMeridian !== undefined ||
            s.flowOrder !== undefined ||
            s.organYinYang !== undefined ||
            s.acupointCount !== undefined ||
            s.classicLength !== undefined ||
            s.directionRule !== undefined ||
            s.junctionRule !== undefined ||
            s.startAcupoint !== undefined ||
            s.endAcupoint !== undefined ||
            s.yuanPoint !== undefined ||
            s.fiveShuPoints !== undefined ||
            s.pathwayNodes !== undefined ||
            s.allAcupoints !== undefined ||
            s.advice !== undefined ||
            s.shortAdvice !== undefined),
      );
    }
    case 'element': {
      const s = custom.shichen?.[target.id];
      return Boolean(
        custom.elements?.[target.id] ||
          (s &&
            (s.element !== undefined ||
              s.elementDisplay !== undefined ||
              s.tone !== undefined)),
      );
    }
  }
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function stripUnsafeKeys<T>(input: T): T {
  if (Array.isArray(input)) {
    return input.map((item) => stripUnsafeKeys(item)) as unknown as T;
  }
  if (input && typeof input === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(key)) continue;
      out[key] = stripUnsafeKeys(val);
    }
    return out as T;
  }
  return input;
}

export interface ImportedBackupPayload {
  alarms?: MeridianAlarm[];
  settings?: Partial<AppSettings>;
  customData?: CustomCompassData;
}

export function sanitizeImportedBackup(raw: unknown): ImportedBackupPayload {
  if (!raw || typeof raw !== 'object') {
    throw new Error('备份文件格式无效');
  }
  const obj = raw as Record<string, unknown>;
  const result: ImportedBackupPayload = {};

  if (Array.isArray(obj.alarms)) {
    const validSounds = new Set(['wuyin', 'chime', 'guzheng']);
    result.alarms = obj.alarms
      .filter((a): a is Record<string, unknown> => Boolean(a && typeof a === 'object'))
      .filter(
        (a) =>
          typeof a.time === 'string' &&
          /^\d{2}:\d{2}$/.test(a.time) &&
          typeof a.shichenId === 'string',
      )
      .map((a, idx) => ({
        id:
          typeof a.id === 'string' && a.id.trim()
            ? a.id.slice(0, 64)
            : `alarm-import-${Date.now()}-${idx}`,
        time: String(a.time),
        shichenId: String(a.shichenId).slice(0, 32),
        label:
          typeof a.label === 'string' ? a.label.slice(0, 80) : '经脉闹钟',
        enabled: Boolean(a.enabled),
        repeatDays: Array.isArray(a.repeatDays)
          ? a.repeatDays.filter(
              (d): d is number =>
                typeof d === 'number' && Number.isInteger(d) && d >= 0 && d <= 6,
            )
          : [],
        soundType: validSounds.has(String(a.soundType))
          ? (String(a.soundType) as MeridianAlarm['soundType'])
          : 'wuyin',
      }));
  }

  if (obj.settings && typeof obj.settings === 'object') {
    const s = obj.settings as Record<string, unknown>;
    const cleanSettings: Partial<AppSettings> = {};
    if (s.timeMode === 'standard' || s.timeMode === 'solar') {
      cleanSettings.timeMode = s.timeMode;
    }
    if (
      typeof s.longitude === 'number' &&
      Number.isFinite(s.longitude) &&
      s.longitude >= -180 &&
      s.longitude <= 180
    ) {
      cleanSettings.longitude = s.longitude;
    }
    if (
      typeof s.latitude === 'number' &&
      Number.isFinite(s.latitude) &&
      s.latitude >= -90 &&
      s.latitude <= 90
    ) {
      cleanSettings.latitude = s.latitude;
    }
    if (typeof s.cityName === 'string' && s.cityName.trim()) {
      cleanSettings.cityName = s.cityName.trim().slice(0, 40);
    }
    if (
      s.defaultSound === 'wuyin' ||
      s.defaultSound === 'chime' ||
      s.defaultSound === 'guzheng'
    ) {
      cleanSettings.defaultSound = s.defaultSound;
    }
    if (typeof s.volume === 'number' && Number.isFinite(s.volume)) {
      cleanSettings.volume = Math.min(1, Math.max(0.1, s.volume));
    }
    if (typeof s.enableNotifications === 'boolean') {
      cleanSettings.enableNotifications = s.enableNotifications;
    }
    if (
      s.compassSize === 'compact' ||
      s.compassSize === 'standard' ||
      s.compassSize === 'large'
    ) {
      cleanSettings.compassSize = s.compassSize;
    }
    if (typeof s.hourlyShichenChime === 'boolean') {
      cleanSettings.hourlyShichenChime = s.hourlyShichenChime;
    }
    if (typeof s.quietSleepHours === 'boolean') {
      cleanSettings.quietSleepHours = s.quietSleepHours;
    }
    result.settings = cleanSettings;
  }

  if (obj.customData && typeof obj.customData === 'object') {
    const cleanCustom = stripUnsafeKeys(
      obj.customData as Record<string, unknown>,
    );
    const scoped: CustomCompassData = {};
    const allowedTopKeys: Array<keyof CustomCompassData> = [
      'shichen',
      'extraMeridians',
      'xiantian',
      'houtian',
      'mountains',
      'solarTerms',
      'elements',
    ];
    for (const k of allowedTopKeys) {
      const val = cleanCustom[k];
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        (scoped as Record<string, unknown>)[k] = val;
      }
    }
    result.customData = scoped;
  }

  return result;
}
