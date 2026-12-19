import { useState } from 'react';
import { InsectSpecies, OrderFilter, ScreenId } from '../data/insects';
import { Icon } from '../components/Icon';
import { InsectImage } from '../components/InsectImage';

interface AtlasScreenProps {
  speciesList: InsectSpecies[];
  collectedCount: number;
  totalDexCount: number;
  totalPower: number;
  onNavigate: (screen: ScreenId) => void;
  onSelectSpecies: (id: string) => void;
  onStartUnlockSpecies: (species: InsectSpecies) => void;
}

const FILTERS: Array<{ value: 'all' | OrderFilter; label: string }> = [
  { value: 'all', label: '全部' },
  { value: '甲虫', label: '甲虫' },
  { value: '鳞翅', label: '鳞翅' },
  { value: '蜻蜓', label: '蜻蜓' },
  { value: '螳螂', label: '螳螂' },
];

export function AtlasScreen({
  speciesList,
  collectedCount,
  totalDexCount,
  totalPower,
  onNavigate,
  onSelectSpecies,
  onStartUnlockSpecies,
}: AtlasScreenProps) {
  const [activeTab, setActiveTab] = useState<'collected' | 'uncollected'>('collected');
  const [activeOrder, setActiveOrder] = useState<'all' | OrderFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const progressPct = Math.min(100, Math.round((collectedCount / totalDexCount) * 100));
  const uncollectedTotal = Math.max(0, totalDexCount - collectedCount);

  const collectedSpecies = speciesList.filter((s) => s.unlocked);
  const uncollectedSpecies = speciesList.filter((s) => !s.unlocked);

  const matchesFilter = (s: InsectSpecies) => {
    const matchOrder = activeOrder === 'all' || s.order === activeOrder;
    const haystack = `${s.name} ${s.number} ${s.latinName} ${s.orderLabel} ${s.order}`.toLowerCase();
    const matchSearch = !normalizedQuery || haystack.includes(normalizedQuery);
    return matchOrder && matchSearch;
  };

  const spotlight = collectedSpecies.find((s) => s.isSpotlight) || collectedSpecies[0];
  const showSpotlight = spotlight && matchesFilter(spotlight);
  const gridSpecies = collectedSpecies.filter((s) => s.id !== spotlight?.id && matchesFilter(s));
  const filteredUncollected = uncollectedSpecies.filter(matchesFilter);

  return (
    <div className="flex-1 flex flex-col pb-24">
      {/* 顶部小程序导航与收藏进度条 */}
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-page-margin pt-gutter-lg pb-gutter-md flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <div className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <Icon name="eco" size={20} />
            </div>
            <div className="min-w-0">
              <h1 className="font-headline text-headline-md text-light-on-surface truncate">虫鸣图鉴</h1>
              <p className="font-label text-label-sm text-light-on-surface-variant truncate">FIELD SPECIMEN DEX</p>
            </div>
          </div>
          <div className="flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container border border-light-outline-variant shrink-0">
            <Icon name="stars" size={16} filled className="text-light-secondary" />
            <span className="font-label text-label-sm text-light-on-surface tabular-nums whitespace-nowrap">
              总战力 {totalPower.toLocaleString()}
            </span>
          </div>
        </div>

        {/* 收藏进度条（含地区入口） */}
        <div className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span className="font-headline text-title-sm text-light-on-surface whitespace-nowrap">图鉴收集进度</span>
              <button
                type="button"
                onClick={() => onNavigate('globe')}
                className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary hover:border-light-primary transition-colors cursor-pointer shrink-0"
              >
                <Icon name="public" size={14} />
                <span className="font-label text-label-sm whitespace-nowrap">地区</span>
                <Icon name="chevron_right" size={14} />
              </button>
            </div>
            <span className="font-label text-label-md text-light-primary tabular-nums whitespace-nowrap shrink-0">
              {collectedCount} / {totalDexCount} 种 ({progressPct}%)
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-light-surface-container-highest overflow-hidden">
            <div
              className="h-full rounded-full bg-light-primary transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* 搜索栏 */}
        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant focus-within:border-light-primary"
        >
          <Icon name="search" size={18} className="text-light-on-surface-variant" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="搜索昆虫名称或编号"
            placeholder="搜索昆虫名、学名或 #编号..."
            className="w-full bg-transparent border-0 p-0 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="清空搜索"
              className="inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
            >
              <Icon name="close" size={18} />
            </button>
          )}
        </form>
      </header>

      <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-gutter-lg">
        <section className="w-full flex flex-col gap-gutter-md">
          {/* 分段切换选项卡：已收集 / 未解锁 */}
          <div
            role="tablist"
            aria-label="图鉴收集状态"
            className="grid grid-cols-2 p-gutter-xs rounded bg-light-surface-container border border-light-outline-variant gap-gutter-xs"
          >
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === 'collected'}
              onClick={() => setActiveTab('collected')}
              className={`min-h-[38px] py-gutter-xs px-gutter-md rounded-sm font-headline text-label-lg transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'collected'
                  ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              已收集 ({collectedCount})
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === 'uncollected'}
              onClick={() => setActiveTab('uncollected')}
              className={`min-h-[38px] py-gutter-xs px-gutter-md rounded-sm font-headline text-label-lg transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'uncollected'
                  ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              未解锁 ({uncollectedTotal})
            </button>
          </div>

          {/* 目别属性筛选胶囊 */}
          <div
            className="flex items-center gap-gutter-sm overflow-x-auto pb-gutter-xs no-scrollbar"
            role="group"
            aria-label="按昆虫目别筛选"
          >
            {FILTERS.map((f) => {
              const selected = activeOrder === f.value;
              return (
                <button
                  key={f.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveOrder(f.value)}
                  className={`shrink-0 inline-flex items-center px-gutter-md py-gutter-xs rounded-full font-headline text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {/* 面板 1：已收集昆虫卡册 */}
          {activeTab === 'collected' && (
            <div role="tabpanel" className="flex flex-col gap-gutter-lg">
              {showSpotlight && (
                <section className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="font-headline text-title-md text-light-on-surface">最新稀有捕获</h2>
                    <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                      {spotlight.captureDate}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectSpecies(spotlight.id)}
                    className="w-full text-left rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm hover:border-light-primary transition-colors cursor-pointer"
                  >
                    <header className="flex items-center justify-between gap-gutter-sm w-full">
                      <div className="min-w-0">
                        <h3 className="font-headline text-title-md text-light-on-surface truncate">
                          {spotlight.name}
                        </h3>
                        <p className="font-label text-label-sm text-light-on-surface-variant truncate">
                          #{spotlight.number} · {spotlight.latinName}
                        </p>
                      </div>
                      <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm tabular-nums whitespace-nowrap shrink-0">
                        {spotlight.rarity} · HP {spotlight.hp}
                      </span>
                    </header>

                    <div className="relative w-full h-44 rounded-sm bg-light-surface-container overflow-hidden border border-light-outline-variant">
                      <InsectImage
                        src={spotlight.imageUrl}
                        alt={`${spotlight.name}标本摄影`}
                        order={spotlight.order}
                        fallbackTitle={spotlight.name}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-gutter-sm w-full">
                      <div className="flex items-center gap-gutter-xs min-w-0">
                        <Icon name="location_on" size={16} className="text-light-tertiary" />
                        <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                          {spotlight.location}
                        </p>
                      </div>
                      <span className="font-label text-label-md text-light-primary tabular-nums whitespace-nowrap shrink-0">
                        战力 {spotlight.power}
                      </span>
                    </div>
                  </button>
                </section>
              )}

              {/* 双栏昆虫卡牌网格 */}
              <section className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-title-md text-light-on-surface">我的昆虫卡册</h2>
                  <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                    显示 {gridSpecies.length} 张
                  </span>
                </div>

                {gridSpecies.length > 0 ? (
                  <div className="grid grid-cols-2 gap-gutter-md items-stretch">
                    {gridSpecies.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectSpecies(item.id)}
                        className="h-full text-left rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-sm flex flex-col justify-between gap-gutter-sm hover:border-light-primary active:scale-[0.98] transition-all duration-150 cursor-pointer"
                      >
                        <div className="flex flex-col gap-gutter-sm w-full">
                          <header className="flex items-center justify-between gap-gutter-xs">
                            <h3 className="font-headline text-title-sm text-light-on-surface truncate">
                              {item.name}
                            </h3>
                            <span className="font-label text-label-sm text-light-secondary tabular-nums whitespace-nowrap shrink-0">
                              HP {item.hp}
                            </span>
                          </header>
                          <div className="w-full h-28 rounded-sm bg-light-surface-container overflow-hidden border border-light-outline-variant">
                            <InsectImage
                              src={item.imageUrl}
                              alt={item.name}
                              order={item.order}
                              fallbackTitle={item.name}
                            />
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-gutter-xs w-full">
                          <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums truncate">
                            #{item.number} · {item.order}
                          </span>
                          <span
                            className={`px-gutter-xs py-gutter-xs rounded-sm font-label text-label-sm shrink-0 ${
                              item.rarity === 'SSR'
                                ? 'bg-light-secondary-container text-light-on-secondary-container'
                                : item.rarity === 'SR'
                                  ? 'bg-light-primary-container text-light-on-primary-container'
                                  : 'bg-light-surface-variant text-light-on-surface-variant'
                            }`}
                          >
                            {item.rarity}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
                    <Icon name="search_off" size={32} className="text-light-on-surface-variant" />
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      当前筛选条件下暂无已收集卡牌，去户外拍一张新标本吧。
                    </p>
                  </div>
                )}
              </section>
            </div>
          )}

          {/* 面板 2：未解锁昆虫线索 */}
          {activeTab === 'uncollected' && (
            <div role="tabpanel" className="flex flex-col gap-gutter-md">
              {filteredUncollected.length > 0 ? (
                filteredUncollected.map((item) => (
                  <article
                    key={item.id}
                    className="w-full rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
                  >
                    <header className="flex items-center justify-between gap-gutter-sm">
                      <div>
                        <h3 className="font-headline text-title-md text-light-on-surface">{item.name}</h3>
                        <p className="font-label text-label-sm text-light-on-surface-variant">
                          #{item.number} · {item.orderLabel}
                        </p>
                      </div>
                      <span
                        className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap shrink-0 ${
                          item.clueBadge === '传说线索'
                            ? 'bg-light-secondary-container text-light-on-secondary-container'
                            : 'bg-light-surface-variant text-light-on-surface-variant'
                        }`}
                      >
                        {item.clueBadge || '未解锁'}
                      </span>
                    </header>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {item.clueText || item.summary}
                    </p>
                    <footer className="pt-gutter-xs">
                      <button
                        type="button"
                        onClick={() => onStartUnlockSpecies(item)}
                        className="w-full min-h-[40px] py-gutter-xs px-gutter-md rounded bg-light-primary text-light-on-primary font-headline text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
                      >
                        前往拍摄解锁
                      </button>
                    </footer>
                  </article>
                ))
              ) : (
                <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
                  <Icon name="check_circle" size={32} className="text-light-primary" />
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    当前分类下的图鉴线索已全部解锁！
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
