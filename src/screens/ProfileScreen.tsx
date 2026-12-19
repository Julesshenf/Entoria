import { useState } from 'react';
import { BadgeItem, FootprintItem } from '../data/insects';
import { Icon } from '../components/Icon';

interface ProfileScreenProps {
  collectedCount: number;
  totalDexCount: number;
  ssrCount: number;
  totalPower: number;
  exp: number;
  nextLevelExp: number;
  level: number;
  badges: BadgeItem[];
  footprints: FootprintItem[];
  onResetDemoData: () => void;
  onShowToast: (msg: string) => void;
}

export function ProfileScreen({
  collectedCount,
  totalDexCount,
  ssrCount,
  totalPower,
  exp,
  nextLevelExp,
  level,
  badges,
  footprints,
  onResetDemoData,
  onShowToast,
}: ProfileScreenProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [autoPlayAnim, setAutoPlayAnim] = useState(true);
  const [highQualityExport, setHighQualityExport] = useState(true);

  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;
  const expPct = Math.min(100, Math.round((exp / nextLevelExp) * 100));

  return (
    <div className="flex-1 flex flex-col pb-24">
      {/* 顶部品牌栏 */}
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <div className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <Icon name="eco" size={20} />
          </div>
          <div className="min-w-0">
            <h1 className="font-headline text-headline-md text-light-on-surface truncate">虫鸣图鉴</h1>
            <p className="font-label text-label-sm text-light-on-surface-variant truncate">我的档案与成就</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          aria-label="设置"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container active:scale-[0.96] transition-transform cursor-pointer shrink-0"
        >
          <Icon name="settings" size={20} />
        </button>
      </header>

      <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-gutter-lg">
        {/* 收藏家身份卡 */}
        <section
          aria-label="收藏家档案"
          className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md min-w-0">
              <div className="w-14 h-14 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <Icon name="hiking" size={28} />
              </div>
              <div className="flex flex-col gap-gutter-xs min-w-0">
                <div className="flex items-center gap-gutter-xs">
                  <h2 className="font-headline text-headline-md text-light-on-surface truncate">林间探索者</h2>
                  <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm tabular-nums whitespace-nowrap shrink-0">
                    LV.{level}
                  </span>
                </div>
                <p className="font-label text-label-sm text-light-on-surface-variant tabular-nums truncate">
                  猎手编号 CM-2048 · 博物猎手
                </p>
              </div>
            </div>
          </div>

          {/* 升级经验条 */}
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                距离 LV.{level + 1} 自然学者
              </span>
              <span className="font-label text-label-sm text-light-primary tabular-nums">
                {exp.toLocaleString()} / {nextLevelExp.toLocaleString()} EXP
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-light-surface-container-highest overflow-hidden">
              <div
                className="h-full rounded-full bg-light-primary transition-all duration-300"
                style={{ width: `${expPct}%` }}
              />
            </div>
          </div>

          {/* 核心数据条 */}
          <div className="grid grid-cols-3 gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant text-center">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-display text-headline-md text-light-primary tabular-nums">
                {collectedCount}/{totalDexCount}
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant">已收集物种</span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-display text-headline-md text-light-secondary tabular-nums">{ssrCount}</span>
              <span className="font-label text-label-sm text-light-on-surface-variant">SSR 稀有卡</span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-display text-headline-md text-light-on-surface tabular-nums">
                {totalPower.toLocaleString()}
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant">图鉴总战力</span>
            </div>
          </div>
        </section>

        {/* 探索勋章成就 */}
        <section aria-label="探索勋章" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-title-md text-light-on-surface">探索勋章</h2>
            <span className="font-label text-label-sm text-light-primary tabular-nums">
              已点亮 {unlockedBadgesCount} / 12
            </span>
          </div>

          <div className="grid grid-cols-2 gap-gutter-md items-stretch">
            {badges.map((badge) => (
              <article
                key={badge.id}
                className={`h-full rounded border border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-sm ${
                  badge.unlocked ? 'bg-light-surface-container-lowest' : 'bg-light-surface-container-low'
                }`}
              >
                <div className="flex items-center justify-between gap-gutter-xs">
                  <span
                    className={`inline-flex items-center justify-center w-9 h-9 rounded-full ${
                      badge.unlocked
                        ? 'bg-light-secondary-container text-light-on-secondary-container'
                        : 'bg-light-surface-variant text-light-on-surface-variant'
                    }`}
                  >
                    <Icon name={badge.icon} size={20} filled={badge.unlocked} />
                  </span>
                  <span
                    className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm tabular-nums whitespace-nowrap ${
                      badge.unlocked
                        ? 'bg-light-primary-container text-light-on-primary-container'
                        : 'bg-light-surface-variant text-light-on-surface-variant'
                    }`}
                  >
                    {badge.unlocked ? '已获得' : badge.progressLabel || '进行中'}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-headline text-title-sm text-light-on-surface">{badge.title}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">{badge.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 探索足迹与常用功能 */}
        <section aria-label="探索足迹" className="flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-title-md text-light-on-surface">近期探索足迹</h2>

          <div className="rounded bg-light-surface-container-lowest border border-light-outline-variant divide-y divide-light-outline-variant">
            {footprints.map((fp) => (
              <div
                key={fp.id}
                className="px-gutter-md py-gutter-md flex items-center justify-between gap-gutter-sm"
              >
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <Icon name="location_on" size={20} className="text-light-primary" />
                  <div className="flex flex-col min-w-0">
                    <span className="font-headline text-title-sm text-light-on-surface truncate">{fp.location}</span>
                    <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums truncate">
                      {fp.detail}
                    </span>
                  </div>
                </div>
                <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums whitespace-nowrap shrink-0">
                  {fp.date}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* 设置弹窗 */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-page-margin"
          role="dialog"
          aria-modal="true"
          aria-label="图鉴设置"
          onClick={() => setSettingsOpen(false)}
        >
          <div
            className="w-full max-w-[390px] rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-title-md text-light-on-surface">偏好设置</h3>
              <button
                type="button"
                aria-label="关闭设置"
                onClick={() => setSettingsOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
              >
                <Icon name="close" size={20} />
              </button>
            </div>

            <div className="divide-y divide-light-outline-variant">
              <div className="py-gutter-sm flex items-center justify-between gap-gutter-md">
                <div>
                  <p className="font-headline text-title-sm text-light-on-surface">铸卡自动播放动画</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">拍摄后自动依次展示 4 步成卡</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoPlayAnim}
                  onClick={() => setAutoPlayAnim((v) => !v)}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                    autoPlayAnim ? 'bg-light-primary' : 'bg-light-outline-variant'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                      autoPlayAnim ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="py-gutter-sm flex items-center justify-between gap-gutter-md">
                <div>
                  <p className="font-headline text-title-sm text-light-on-surface">高清海报导出</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">保存 PNG 卡牌海报时启用 2x 分辨率</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={highQualityExport}
                  onClick={() => setHighQualityExport((v) => !v)}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                    highQualityExport ? 'bg-light-primary' : 'bg-light-outline-variant'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                      highQualityExport ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setSettingsOpen(false);
                  onShowToast('已重置初始图鉴数据');
                }}
                className="flex-1 min-h-[40px] rounded bg-light-surface-container border border-light-outline-variant font-headline text-label-md text-light-on-surface hover:bg-light-surface-container-high cursor-pointer"
              >
                重置示例数据
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="flex-1 min-h-[40px] rounded bg-light-primary font-headline text-label-md text-light-on-primary hover:bg-light-primary-container cursor-pointer"
              >
                完成
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
