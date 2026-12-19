import { useState } from 'react';
import { InsectSpecies } from '../data/insects';
import { Icon } from '../components/Icon';
import { InsectImage } from '../components/InsectImage';

interface CardDetailScreenProps {
  species: InsectSpecies;
  onBack: () => void;
  onRetake: () => void;
  onShowToast: (msg: string) => void;
}

function downloadCardPoster(species: InsectSpecies, onShowToast: (msg: string) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 1040;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    onShowToast('当前浏览器不支持海报导出');
    return;
  }

  const isSSR = species.rarity === 'SSR';
  const isSR = species.rarity === 'SR';
  const frameBg = isSSR ? '#FDC25F' : isSR ? '#1A7444' : '#DAE5DA';
  const frameBorder = isSSR ? '#7E5700' : isSR ? '#005A31' : '#6F7A70';
  const accentColor = isSSR ? '#7E5700' : isSR ? '#005A31' : '#3F4941';

  // Background
  ctx.fillStyle = frameBg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = frameBorder;
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

  // Inner card surface
  ctx.fillStyle = '#FFFFFF';
  roundRect(ctx, 28, 28, canvas.width - 56, canvas.height - 56, 20);
  ctx.fill();
  ctx.strokeStyle = '#BEC9BE';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Header
  ctx.fillStyle = accentColor;
  ctx.font = 'bold 24px monospace';
  ctx.fillText(`#${species.number} · ${species.rarityLabel} · ${species.seriesLabel}`, 58, 86);

  ctx.fillStyle = '#181D19';
  ctx.font = 'bold 54px serif';
  ctx.fillText(species.name, 58, 152);

  ctx.fillStyle = '#3F4941';
  ctx.font = '24px monospace';
  ctx.fillText(species.latinName, 58, 190);

  // HP
  ctx.fillStyle = '#3F4941';
  ctx.font = '22px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('体力值', canvas.width - 58, 86);
  ctx.fillStyle = accentColor;
  ctx.font = 'bold 56px sans-serif';
  ctx.fillText(`HP ${species.hp}`, canvas.width - 58, 150);
  ctx.textAlign = 'left';

  const drawRest = (img?: HTMLImageElement) => {
    // Photo box
    ctx.save();
    roundRect(ctx, 58, 224, canvas.width - 116, 360, 14);
    ctx.clip();
    if (img) {
      const ratio = Math.max((canvas.width - 116) / img.width, 360 / img.height);
      const nw = img.width * ratio;
      const nh = img.height * ratio;
      ctx.drawImage(img, 58 + (canvas.width - 116 - nw) / 2, 224 + (360 - nh) / 2, nw, nh);
    } else {
      const grad = ctx.createLinearGradient(58, 224, canvas.width - 58, 584);
      grad.addColorStop(0, '#EBEFE8');
      grad.addColorStop(1, '#DAE5DA');
      ctx.fillStyle = grad;
      ctx.fillRect(58, 224, canvas.width - 116, 360);
      ctx.fillStyle = '#3F4941';
      ctx.font = 'bold 42px serif';
      ctx.textAlign = 'center';
      ctx.fillText(species.name, canvas.width / 2, 415);
      ctx.textAlign = 'left';
    }
    ctx.restore();

    ctx.strokeStyle = '#BEC9BE';
    ctx.lineWidth = 2;
    roundRect(ctx, 58, 224, canvas.width - 116, 360, 14);
    ctx.stroke();

    // Caption bar
    ctx.fillStyle = '#F1F5EE';
    roundRect(ctx, 58, 598, canvas.width - 116, 48, 8);
    ctx.fill();
    ctx.fillStyle = '#3F4941';
    ctx.font = '20px monospace';
    ctx.fillText(`体长 ${species.length}   体重 ${species.weight}`, 78, 629);
    ctx.fillStyle = '#005A31';
    ctx.textAlign = 'right';
    ctx.fillText(`战力 ${species.power}`, canvas.width - 78, 629);
    ctx.textAlign = 'left';

    // Moves
    let y = 700;
    species.moves.forEach((move, idx) => {
      if (idx > 0) {
        ctx.strokeStyle = '#BEC9BE';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(58, y - 34);
        ctx.lineTo(canvas.width - 58, y - 34);
        ctx.stroke();
      }
      ctx.fillStyle = move.tone === 'primary' ? '#005A31' : '#7E5700';
      ctx.beginPath();
      ctx.arc(80, y, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#181D19';
      ctx.font = 'bold 28px serif';
      ctx.fillText(move.name, 114, y + 8);

      ctx.fillStyle = move.tone === 'primary' ? '#181D19' : '#7E5700';
      ctx.font = 'bold 40px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(String(move.damage), canvas.width - 58, y + 10);
      ctx.textAlign = 'left';

      ctx.fillStyle = '#3F4941';
      ctx.font = '20px serif';
      const desc = move.description.length > 26 ? `${move.description.slice(0, 26)}…` : move.description;
      ctx.fillText(desc, 114, y + 40);
      y += 108;
    });

    // Bottom stats
    const stats = [
      { label: '攻击力', val: species.attack },
      { label: '甲壳防御', val: species.defense },
      { label: '飞行速度', val: species.speed },
    ];
    const colW = (canvas.width - 116 - 24) / 3;
    stats.forEach((st, i) => {
      const bx = 58 + i * (colW + 12);
      ctx.fillStyle = '#F1F5EE';
      roundRect(ctx, bx, 892, colW, 74, 8);
      ctx.fill();
      ctx.fillStyle = '#3F4941';
      ctx.font = '18px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(st.label, bx + colW / 2, 922);
      ctx.fillStyle = '#181D19';
      ctx.font = 'bold 28px monospace';
      ctx.fillText(String(st.val), bx + colW / 2, 954);
    });
    ctx.textAlign = 'left';

    ctx.fillStyle = '#6F7A70';
    ctx.font = '18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`虫鸣图鉴 · ${species.location} · ${species.captureDate}`, canvas.width / 2, 996);

    try {
      const link = document.createElement('a');
      link.download = `虫鸣图鉴_${species.number}_${species.name}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      onShowToast(`已生成「${species.name}」卡牌海报`);
    } catch {
      onShowToast('海报已就绪，图片跨域暂限制直接下载');
    }
  };

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.referrerPolicy = 'no-referrer';
  img.onload = () => drawRest(img);
  img.onerror = () => drawRest(undefined);
  img.src = species.imageUrl;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function CardDetailScreen({
  species,
  onBack,
  onRetake,
  onShowToast,
}: CardDetailScreenProps) {
  const [activeTab, setActiveTab] = useState<'science' | 'capture'>('science');

  const isSSR = species.rarity === 'SSR';
  const isSR = species.rarity === 'SR';
  const frameClasses = isSSR
    ? 'bg-light-secondary-container border-light-secondary'
    : isSR
      ? 'bg-light-primary-container border-light-primary'
      : 'bg-light-surface-variant border-light-outline';

  const handleShare = async () => {
    const shareText = `我在「虫鸣图鉴」收集到了 ${species.rarity} 卡牌【${species.name}】(${species.latinName})，HP ${species.hp} · 战力 ${species.power}！`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `虫鸣图鉴 — ${species.name}`, text: shareText });
        return;
      } catch {
        // User canceled share or unavailable; fall through to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      onShowToast('卡牌信息已复制，快去分享吧');
    } catch {
      onShowToast('已准备分享内容');
    }
  };

  return (
    <div className="flex-1 flex flex-col pb-24">
      {/* 上下文顶部导航栏 */}
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回图鉴首页"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container active:scale-[0.96] transition-transform cursor-pointer shrink-0"
        >
          <Icon name="arrow_back" size={20} />
        </button>

        <div className="text-center min-w-0">
          <h1 className="font-headline text-title-md text-light-on-surface truncate">{species.name}</h1>
          <p className="font-label text-label-sm text-light-on-surface-variant tabular-nums truncate">
            #{species.number} · {species.orderLabel}
          </p>
        </div>

        <button
          type="button"
          onClick={handleShare}
          aria-label="分享昆虫卡牌"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container active:scale-[0.96] transition-transform cursor-pointer shrink-0"
        >
          <Icon name="share" size={20} />
        </button>
      </header>

      <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-gutter-lg">
        {/* 宝可梦风格昆虫实体卡牌主体 */}
        <section aria-label="昆虫集换式卡牌">
          <article className={`relative rounded-md p-gutter-sm border overflow-hidden animate-card-reveal ${frameClasses}`}>
            {isSSR && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-foil-shimmer z-10"
              />
            )}

            <div className="relative z-0 rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md">
              {/* 卡牌顶栏：阶段/稀有度 + 名称 + HP */}
              <header className="flex items-start justify-between gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <div className="flex items-center gap-gutter-xs flex-wrap">
                    <span
                      className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap ${
                        isSSR
                          ? 'bg-light-secondary-container text-light-on-secondary-container'
                          : isSR
                            ? 'bg-light-primary-container text-light-on-primary-container'
                            : 'bg-light-surface-variant text-light-on-surface-variant'
                      }`}
                    >
                      {species.rarityLabel}
                    </span>
                    <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-surface-variant text-light-on-surface-variant font-label text-label-sm whitespace-nowrap">
                      {species.seriesLabel}
                    </span>
                  </div>
                  <h2 className="font-headline text-headline-lg text-light-on-surface">{species.name}</h2>
                  <p className="font-label text-label-sm text-light-on-surface-variant truncate">
                    {species.latinName}
                  </p>
                </div>

                <div className="flex flex-col items-end shrink-0">
                  <span className="font-label text-label-sm text-light-on-surface-variant">体力值</span>
                  <div className="flex items-baseline gap-gutter-xs">
                    <span className="font-label text-label-md text-light-secondary">HP</span>
                    <span className="font-display text-display-lg-mobile text-light-secondary tabular-nums">
                      {species.hp}
                    </span>
                  </div>
                </div>
              </header>

              {/* 标本摄影框 */}
              <figure className="flex flex-col gap-gutter-xs">
                <div className="w-full h-52 rounded-sm bg-light-surface-container overflow-hidden border border-light-outline-variant">
                  <InsectImage
                    src={species.imageUrl}
                    alt={`${species.name}高清标本照片`}
                    order={species.order}
                    fallbackTitle={species.name}
                  />
                </div>
                <figcaption className="px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-gutter-xs flex-wrap">
                  <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                    体长 {species.length}
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                    体重 {species.weight}
                  </span>
                  <span className="font-label text-label-sm text-light-primary tabular-nums">
                    战力 {species.power}
                  </span>
                </figcaption>
              </figure>

              {/* 宝可梦式趣味招式技能 */}
              <div className="flex flex-col gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant">
                {species.moves.map((move, idx) => (
                  <div
                    key={move.name}
                    className={`flex items-start justify-between gap-gutter-sm ${
                      idx > 0 ? 'pt-gutter-sm border-t border-light-outline-variant' : ''
                    }`}
                  >
                    <div className="flex items-start gap-gutter-sm min-w-0">
                      <span
                        className={`mt-gutter-xs inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0 ${
                          move.tone === 'primary'
                            ? 'bg-light-primary text-light-on-primary'
                            : 'bg-light-secondary text-light-on-secondary'
                        }`}
                      >
                        <Icon name={move.icon} size={14} />
                      </span>
                      <div className="flex flex-col gap-gutter-xs min-w-0">
                        <h3 className="font-headline text-title-sm text-light-on-surface">{move.name}</h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                          {move.description}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-display text-headline-md tabular-nums shrink-0 ${
                        move.tone === 'primary' ? 'text-light-on-surface' : 'text-light-secondary'
                      }`}
                    >
                      {move.damage}
                    </span>
                  </div>
                ))}
              </div>

              {/* 底部属性栏：攻击 / 防御 / 速度 */}
              <footer className="pt-gutter-sm border-t border-light-outline-variant grid grid-cols-3 gap-gutter-sm text-center">
                <div className="rounded-sm bg-light-surface-container-low py-gutter-xs px-gutter-sm flex flex-col">
                  <span className="font-label text-label-sm text-light-on-surface-variant">攻击力</span>
                  <span className="font-label text-label-md text-light-on-surface tabular-nums">
                    {species.attack}
                  </span>
                </div>
                <div className="rounded-sm bg-light-surface-container-low py-gutter-xs px-gutter-sm flex flex-col">
                  <span className="font-label text-label-sm text-light-on-surface-variant">甲壳防御</span>
                  <span className="font-label text-label-md text-light-on-surface tabular-nums">
                    {species.defense}
                  </span>
                </div>
                <div className="rounded-sm bg-light-surface-container-low py-gutter-xs px-gutter-sm flex flex-col">
                  <span className="font-label text-label-sm text-light-on-surface-variant">飞行速度</span>
                  <span className="font-label text-label-md text-light-on-surface tabular-nums">
                    {species.speed}
                  </span>
                </div>
              </footer>
            </div>
          </article>
        </section>

        {/* 科普资料与捕获档案切换 */}
        <section className="w-full flex flex-col gap-gutter-md">
          <div
            role="tablist"
            aria-label="昆虫详细信息"
            className="grid grid-cols-2 p-gutter-xs rounded bg-light-surface-container border border-light-outline-variant gap-gutter-xs"
          >
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === 'science'}
              onClick={() => setActiveTab('science')}
              className={`min-h-[38px] py-gutter-xs px-gutter-md rounded-sm font-headline text-label-lg transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'science'
                  ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              科普资料
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === 'capture'}
              onClick={() => setActiveTab('capture')}
              className={`min-h-[38px] py-gutter-xs px-gutter-md rounded-sm font-headline text-label-lg transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'capture'
                  ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              拍摄档案
            </button>
          </div>

          {activeTab === 'science' ? (
            <div
              role="tabpanel"
              className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-headline text-title-sm text-light-on-surface">形态与生态习性</h3>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  {species.habitatDescription}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface-variant">自然天敌（弱点）</span>
                  <span className="font-body text-body-sm text-light-on-surface">{species.predators}</span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-on-surface-variant">活跃季节</span>
                  <span className="font-body text-body-sm text-light-on-surface">{species.season}</span>
                </div>
              </div>
            </div>
          ) : (
            <div
              role="tabpanel"
              className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-sm text-light-on-surface-variant">发现地点</span>
                <span className="font-body text-body-sm text-light-on-surface">{species.location}</span>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                <span className="font-label text-label-sm text-light-on-surface-variant">拍摄日期</span>
                <span className="font-label text-label-sm text-light-on-surface tabular-nums">
                  {species.captureTime}
                </span>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                <span className="font-label text-label-sm text-light-on-surface-variant">AI 识别置信度</span>
                <span className="font-label text-label-sm text-light-primary tabular-nums">
                  {species.confidence}
                </span>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* 底部固定操作栏 */}
      <footer className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[420px] z-30 bg-light-surface-container-lowest/95 backdrop-blur-sm border-t border-light-outline-variant px-page-margin pt-gutter-md pb-safe flex items-center gap-gutter-md">
        <button
          type="button"
          onClick={() => downloadCardPoster(species, onShowToast)}
          className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container active:scale-[0.98] transition-all cursor-pointer"
        >
          <span className="font-headline text-label-lg whitespace-nowrap">保存卡牌海报</span>
        </button>

        <button
          type="button"
          onClick={onRetake}
          className="min-h-[44px] inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-secondary text-light-on-secondary hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
        >
          <Icon name="photo_camera" size={18} />
          <span className="font-headline text-label-lg whitespace-nowrap">再拍一张</span>
        </button>
      </footer>
    </div>
  );
}
