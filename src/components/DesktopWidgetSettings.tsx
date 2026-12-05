import React, {useEffect, useRef, useState} from 'react';
import {
  CheckCircle2,
  Download,
  FolderDown,
  FolderUp,
  Monitor,
  RefreshCw,
  RotateCw,
} from 'lucide-react';
import {sanitizeImportedBackup} from '../data/compassCustomization';
import {
  AppSettings,
  CustomCompassData,
  DesktopPrefs,
  DesktopStatus,
  MeridianAlarm,
  UpdateProvider,
  UpdateState,
} from '../types/meridian';

interface DesktopWidgetSettingsProps {
  desktopStatus: DesktopStatus | null;
  updateState: UpdateState | null;
  alarms: MeridianAlarm[];
  settings: AppSettings;
  customData: CustomCompassData;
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
}

const SHORTCUT_OPTIONS = [
  {value: 'Alt+Shift+M', label: 'Alt + Shift + M（默认）'},
  {value: 'CommandOrControl+Shift+M', label: 'Ctrl + Shift + M'},
  {value: 'Alt+Shift+Z', label: 'Alt + Shift + Z'},
  {value: '', label: '关闭全局快捷键'},
];

export const DesktopWidgetSettings: React.FC<DesktopWidgetSettingsProps> = ({
  desktopStatus,
  updateState,
  alarms,
  settings,
  customData,
  onUpdateDesktopPrefs,
  onCheckForUpdates,
  onDownloadUpdate,
  onQuitAndInstall,
  onImportBackup,
}) => {
  const isDesktop = Boolean(desktopStatus?.isDesktop);
  const prefs = desktopStatus?.prefs ?? {
    openAtLogin: false,
    alwaysOnTop: false,
    startCornerDocked: false,
    globalShortcut: 'Alt+Shift+M',
    autoCheckUpdates: true,
    updateProvider: 'github' as UpdateProvider,
    updateTarget: '',
  };

  const [providerDraft, setProviderDraft] = useState<UpdateProvider>(
    prefs.updateProvider,
  );
  const [targetDraft, setTargetDraft] = useState(prefs.updateTarget);
  const [feedSavedMsg, setFeedSavedMsg] = useState<string | null>(null);
  const [backupFeedback, setBackupFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setProviderDraft(prefs.updateProvider);
    setTargetDraft(prefs.updateTarget);
  }, [prefs.updateProvider, prefs.updateTarget]);

  const handleSaveFeedAndCheck = async () => {
    setFeedSavedMsg(null);
    await onUpdateDesktopPrefs({
      updateProvider: providerDraft,
      updateTarget: targetDraft.trim(),
    });
    setFeedSavedMsg('更新源已保存');
    await onCheckForUpdates({
      provider: providerDraft,
      target: targetDraft.trim(),
    });
  };

  const handleExportBackup = () => {
    const payload = {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      alarms,
      settings,
      customData,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `子午流注罗盘备份_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupFeedback('配置与自定义经穴备份文件已导出');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const rawParsed: unknown = JSON.parse(text);
      const sanitized = sanitizeImportedBackup(rawParsed);
      if (
        !sanitized.alarms &&
        !sanitized.settings &&
        !sanitized.customData
      ) {
        throw new Error('未包含有效配置');
      }
      onImportBackup(sanitized);
      setBackupFeedback('配置与自定义圈层数据已恢复');
    } catch {
      setBackupFeedback('导入失败：请选择有效的 JSON 备份文件');
    } finally {
      e.target.value = '';
    }
  };

  const versionText = desktopStatus?.version
    ? `v${desktopStatus.version}`
    : 'v1.0.0';

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* 1. Windows 桌面小组件行为 */}
      <div className="p-5 rounded-xl bg-white border border-black/10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Monitor className="w-4 h-4 text-[#B83B2A]" />
            <h3 className="text-sm font-semibold text-[#181A1D]">
              Windows 桌面小组件模式
            </h3>
          </div>
          <span className="text-xs font-mono-tabular px-2.5 py-0.5 rounded bg-[#F5F3EE] border border-black/10 text-[#5B616A]">
            {isDesktop
              ? desktopStatus?.isPortable
                ? `桌面便携版 · ${versionText}`
                : `桌面安装版 · ${versionText}`
              : `网页预览模式 · ${versionText}`}
          </span>
        </div>

        {!isDesktop && (
          <div className="p-3 rounded-lg bg-[#FAF7F0] border border-[#B83B2A]/20 text-xs text-[#5B616A] leading-relaxed">
            当前正在浏览器中预览。以下开机自启、窗口置顶、全局热键与在线安装包升级功能在打包后的{' '}
            <span className="font-medium text-[#181A1D]">Windows 桌面版 (.exe)</span>{' '}
            中自动生效。
          </div>
        )}

        <div className="divide-y divide-black/8">
          <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <div className="text-sm font-medium text-[#181A1D]">
                开机自动启动
              </div>
              <div className="text-xs text-[#5B616A] mt-0.5">
                登录 Windows 系统后自动运行罗盘小组件（闹钟与整时辰报时自动就绪）
              </div>
            </div>
            <input
              type="checkbox"
              disabled={!isDesktop}
              checked={prefs.openAtLogin}
              onChange={(e) =>
                void onUpdateDesktopPrefs({openAtLogin: e.target.checked})
              }
              className="w-4 h-4 accent-[#B83B2A] disabled:opacity-40 cursor-pointer"
            />
          </label>

          <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <div className="text-sm font-medium text-[#181A1D]">
                圆形主盘始终置顶
              </div>
              <div className="text-xs text-[#5B616A] mt-0.5">
                悬浮在其他软件窗口上方，像桌面时钟小组件一样随时查看当前时辰与指针
              </div>
            </div>
            <input
              type="checkbox"
              disabled={!isDesktop}
              checked={prefs.alwaysOnTop}
              onChange={(e) =>
                void onUpdateDesktopPrefs({alwaysOnTop: e.target.checked})
              }
              className="w-4 h-4 accent-[#B83B2A] disabled:opacity-40 cursor-pointer"
            />
          </label>

          <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <div className="text-sm font-medium text-[#181A1D]">
                启动时默认停靠右下角
              </div>
              <div className="text-xs text-[#5B616A] mt-0.5">
                开机或打开程序后直接缩在屏幕右下角（输入法位置），需要时再点开圆盘
              </div>
            </div>
            <input
              type="checkbox"
              disabled={!isDesktop}
              checked={prefs.startCornerDocked}
              onChange={(e) =>
                void onUpdateDesktopPrefs({startCornerDocked: e.target.checked})
              }
              className="w-4 h-4 accent-[#B83B2A] disabled:opacity-40 cursor-pointer"
            />
          </label>

          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-sm font-medium text-[#181A1D]">
                全局快捷键（一键展开 / 收起至右下角）
              </div>
              <div className="text-xs text-[#5B616A] mt-0.5">
                在任意窗口下按下组合键，快速呼出圆形罗盘或收起到右下角
              </div>
            </div>
            <select
              disabled={!isDesktop}
              value={prefs.globalShortcut}
              onChange={(e) =>
                void onUpdateDesktopPrefs({globalShortcut: e.target.value})
              }
              className="px-3 py-1.5 text-xs bg-white border border-black/15 rounded-lg text-[#181A1D] disabled:opacity-40"
            >
              {SHORTCUT_OPTIONS.map((opt) => (
                <option key={opt.value || 'none'} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 2. 版本更新通道（保留后续更新功能） */}
      <div className="p-5 rounded-xl bg-white border border-black/10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[#181A1D]">
              版本检查与在线更新
            </h3>
            <p className="text-xs text-[#5B616A] mt-0.5">
              支持通过 GitHub Releases 或自建服务器（latest.yml）检测新版本并保留现有闹钟与自定义穴位数据升级。
            </p>
          </div>
          <button
            type="button"
            disabled={!isDesktop || updateState?.status === 'checking'}
            onClick={() => void handleSaveFeedAndCheck()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#B83B2A] text-white hover:bg-[#9E3122] disabled:opacity-45 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${
                updateState?.status === 'checking' ? 'animate-spin' : ''
              }`}
            />
            检查更新
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#5B616A] mb-1">
              更新源类型
            </label>
            <select
              value={providerDraft}
              onChange={(e) =>
                setProviderDraft(e.target.value as UpdateProvider)
              }
              className="w-full px-3 py-2 text-xs bg-white border border-black/15 rounded-lg text-[#181A1D]"
            >
              <option value="github">GitHub Releases（仓库）</option>
              <option value="generic">自定义服务器（latest.yml）</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#5B616A] mb-1">
              {providerDraft === 'github'
                ? 'GitHub 仓库（格式：用户名/仓库名）'
                : '更新文件根地址（含 latest.yml）'}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={targetDraft}
                onChange={(e) => setTargetDraft(e.target.value)}
                placeholder={
                  providerDraft === 'github'
                    ? '例如：myname/meridian-compass-alarm'
                    : '例如：https://example.com/meridian-updates'
                }
                className="flex-1 px-3 py-2 text-xs bg-white border border-black/15 rounded-lg text-[#181A1D]"
              />
              {isDesktop && (
                <button
                  type="button"
                  onClick={() =>
                    void onUpdateDesktopPrefs({
                      updateProvider: providerDraft,
                      updateTarget: targetDraft.trim(),
                    }).then(() => setFeedSavedMsg('更新源已保存'))
                  }
                  className="px-3 py-2 text-xs font-medium rounded-lg border border-black/15 bg-[#F9F8F6] hover:border-[#B83B2A] hover:text-[#B83B2A] cursor-pointer whitespace-nowrap"
                >
                  保存配置
                </button>
              )}
            </div>
          </div>
        </div>

        <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer">
          <span className="text-xs text-[#3A3F47]">
            每次启动桌面程序时自动检查一次新版本
          </span>
          <input
            type="checkbox"
            disabled={!isDesktop}
            checked={prefs.autoCheckUpdates}
            onChange={(e) =>
              void onUpdateDesktopPrefs({autoCheckUpdates: e.target.checked})
            }
            className="w-4 h-4 accent-[#B83B2A] disabled:opacity-40 cursor-pointer"
          />
        </label>

        {(feedSavedMsg || updateState?.message) && (
          <div className="p-3.5 rounded-lg bg-[#F9F8F6] border border-black/10 space-y-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-medium text-[#181A1D]">
                {updateState?.status === 'not-available' && (
                  <CheckCircle2 className="w-4 h-4 text-[#3F6B4E]" />
                )}
                <span>{updateState?.message || feedSavedMsg}</span>
              </div>

              {updateState?.status === 'available' && (
                <button
                  type="button"
                  onClick={() => void onDownloadUpdate()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#B83B2A] text-white font-medium hover:bg-[#9E3122] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  下载新版本
                </button>
              )}

              {updateState?.status === 'downloaded' && (
                <button
                  type="button"
                  onClick={onQuitAndInstall}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#3F6B4E] text-white font-medium hover:opacity-90 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  立即安装升级并重启
                </button>
              )}
            </div>

            {updateState?.status === 'downloading' && (
              <div className="w-full h-2 rounded-full bg-black/10 overflow-hidden">
                <div
                  className="h-full bg-[#B83B2A] transition-all duration-150"
                  style={{width: `${updateState.progressPercent ?? 0}%`}}
                />
              </div>
            )}

            {updateState?.releaseNotes && (
              <p className="text-[11px] text-[#5B616A] whitespace-pre-line leading-relaxed max-h-28 overflow-y-auto">
                {updateState.releaseNotes}
              </p>
            )}
          </div>
        )}
      </div>

      {/* 3. 数据备份与迁移（升级不丢数据） */}
      <div className="p-5 rounded-xl bg-white border border-black/10 space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-[#181A1D]">
            配置与自定义经穴备份（升级防丢失）
          </h3>
          <p className="text-xs text-[#5B616A] mt-0.5">
            安装版覆盖更新会自动保留全部用户数据；若更换电脑或使用免安装便携版升级，可随时导出或恢复全部闹钟、设置与自定义圈层/361穴修改。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-black/15 bg-white hover:border-[#B83B2A] hover:text-[#B83B2A] cursor-pointer"
          >
            <FolderDown className="w-3.5 h-3.5" />
            导出配置备份 (.json)
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-black/15 bg-white hover:border-[#B83B2A] hover:text-[#B83B2A] cursor-pointer"
          >
            <FolderUp className="w-3.5 h-3.5" />
            导入恢复配置
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={(e) => void handleFileChange(e)}
            className="hidden"
          />

          {backupFeedback && (
            <span className="text-xs text-[#B83B2A] font-medium">
              {backupFeedback}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
