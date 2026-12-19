import { InsectSpecies, ScreenId } from '../data/insects';
import { Icon } from '../components/Icon';
import { InsectImage } from '../components/InsectImage';

interface HomeScreenProps {
  speciesList: InsectSpecies[];
  collectedCount: number;
  totalDexCount: number;
  ssrCount: number;
  totalPower: number;
  level: number;
  onNavigate: (screen: ScreenId) => void;
  onSelectSpecies: (id: string) => void;
  onOpenAlbumPicker: () => void;
}

export function HomeScreen({
  speciesList,
  collectedCount,
  totalDexCount,
  ssrCount,
  totalPower,
  level,
  onNavigate,
  onSelectSpecies,
  onOpenAlbumPicker,
}: HomeScreenProps) {
  const featured = speciesList.find((s) => s.isFeatured) || speciesList[0];
  const recentCaptures = speciesList
    .filter((s) => s.unlocked && s.id !== featured.id)
    .slice(0, 2);

  return (
    <div className="flex-1 flex flex-col pb-24">
      {/* 顶部小程序品牌栏 */}
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <div className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <Icon name="eco" size={20} />
          </div>
          <div className="min-w-0">
            <h1 className="font-headline text-headline-md text-light-on-surface truncate">虫鸣图鉴</h1>
            <p className="font-label text-label-sm text-light-on-surface-variant truncate">自然博物 · 昆虫卡牌</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shrink-0"
        >
          <Icon name="workspace_premium" size={16} filled />
          <span className="font-label text-label-sm tabular-nums whitespace-nowrap">LV.{level} 博物猎手</span>
        </button>
      </header>

      <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-gutter-lg">
        {/* 主行动入口：拍照生成昆虫卡牌 */}
        <section
          aria-label="拍照识别主入口"
          className="rounded-md bg-light-primary text-light-on-primary p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-primary-container">AI 标本识别引擎</span>
              <h2 className="font-headline text-headline-lg text-light-on-primary text-balance">
                拍下身边的昆虫，铸造专属图鉴卡牌
              </h2>
            </div>
            <div className="w-11 h-11 rounded bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
              <Icon name="photo_camera" size={24} />
            </div>
          </div>

          <p className="font-body text-body-sm text-light-on-primary-container text-pretty">
            自动识别中文俗名与拉丁学名，实时生成包含 HP、招式与战力评级的宝可梦风格收藏卡。
          </p>

          <div className="flex items-center gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={() => onNavigate('camera')}
              className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-secondary text-light-on-secondary hover:opacity-95 active:scale-[0.98] transition-transform duration-150 cursor-pointer"
            >
              <Icon name="add_a_photo" size={18} />
              <span className="font-headline text-label-lg whitespace-nowrap">立即拍摄识别</span>
            </button>

            <button
              type="button"
              onClick={onOpenAlbumPicker}
              className="min-h-[42px] inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-primary-container text-light-on-primary-container hover:opacity-90 active:scale-[0.98] transition-transform duration-150 cursor-pointer"
            >
              <Icon name="photo_library" size={18} />
              <span className="font-headline text-label-lg whitespace-nowrap">相册</span>
            </button>
          </div>
        </section>

        {/* 收藏战力概览 */}
        <section aria-label="图鉴概览数据" className="grid grid-cols-3 gap-gutter-sm">
          <button
            type="button"
            onClick={() => onNavigate('atlas')}
            className="text-left rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs hover:border-light-primary transition-colors cursor-pointer"
          >
            <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">已收集</span>
            <span className="font-display text-headline-md text-light-primary tabular-nums">
              {collectedCount}/{totalDexCount}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('atlas')}
            className="text-left rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs hover:border-light-secondary transition-colors cursor-pointer"
          >
            <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">SSR 稀有</span>
            <span className="font-display text-headline-md text-light-secondary tabular-nums">
              {ssrCount}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="text-left rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs hover:border-light-primary transition-colors cursor-pointer"
          >
            <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">总战力</span>
            <span className="font-display text-headline-md text-light-on-surface tabular-nums">
              {totalPower.toLocaleString()}
            </span>
          </button>
        </section>

        {/* 今日一虫 · 推荐图鉴 */}
        <section aria-label="今日推荐昆虫" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-title-md text-light-on-surface">今日推荐物种</h2>
            <span className="font-label text-label-sm text-light-on-surface-variant">每日图鉴精选</span>
          </div>

          <article className="w-full rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
            <header className="flex items-center justify-between gap-gutter-sm">
              <div className="min-w-0">
                <h3 className="font-headline text-title-md text-light-on-surface truncate">{featured.name}</h3>
                <p className="font-label text-label-sm text-light-on-surface-variant truncate">
                  #{featured.number} · {featured.latinName}
                </p>
              </div>
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm tabular-nums whitespace-nowrap shrink-0">
                {featured.rarity} · HP {featured.hp}
              </span>
            </header>

            <button
              type="button"
              onClick={() => onSelectSpecies(featured.id)}
              className="w-full h-40 rounded-sm bg-light-surface-container overflow-hidden border border-light-outline-variant block cursor-pointer group"
              aria-label={`查看${featured.name}卡牌`}
            >
              <InsectImage
                src={featured.imageUrl}
                alt={`${featured.name}标本摄影`}
                order={featured.order}
                fallbackTitle={featured.name}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
            </button>

            <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
              {featured.summary}
            </p>

            <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant">
              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                {featured.orderLabel} · 战力 {featured.power}
              </span>
              <button
                type="button"
                onClick={() => onSelectSpecies(featured.id)}
                className="inline-flex items-center gap-gutter-xs font-headline text-label-lg text-light-primary hover:opacity-80 cursor-pointer"
              >
                <span>查看卡牌</span>
                <Icon name="arrow_forward" size={16} />
              </button>
            </div>
          </article>
        </section>

        {/* 近期捕获卡册预览 */}
        <section aria-label="近期捕获卡牌" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-title-md text-light-on-surface">近期捕获卡牌</h2>
            <button
              type="button"
              onClick={() => onNavigate('atlas')}
              className="inline-flex items-center gap-gutter-xs font-headline text-label-md text-light-primary hover:opacity-80 cursor-pointer"
            >
              <span>全部图鉴</span>
              <Icon name="chevron_right" size={16} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-gutter-md items-stretch">
            {recentCaptures.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSpecies(item.id)}
                className="h-full text-left rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-sm flex flex-col justify-between gap-gutter-sm hover:border-light-primary active:scale-[0.98] transition-all duration-150 cursor-pointer"
              >
                <div className="flex flex-col gap-gutter-sm w-full">
                  <header className="flex items-center justify-between gap-gutter-xs">
                    <h3 className="font-headline text-title-sm text-light-on-surface truncate">{item.name}</h3>
                    <span className="font-label text-label-sm text-light-secondary tabular-nums whitespace-nowrap shrink-0">
                      HP {item.hp}
                    </span>
                  </header>
                  <div className="w-full h-24 rounded-sm bg-light-surface-container overflow-hidden border border-light-outline-variant">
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
        </section>
      </main>
    </div>
  );
}
