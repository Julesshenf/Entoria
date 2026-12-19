import { useEffect, useRef, useState } from 'react';
import { InsectSpecies } from '../data/insects';
import { Icon } from '../components/Icon';
import { InsectImage } from '../components/InsectImage';

interface CardGenerationScreenProps {
  species: InsectSpecies;
  capturedImageUrl?: string | null;
  onBack: () => void;
  onCompleteViewCard: (species: InsectSpecies, finalImageUrl?: string) => void;
}

interface StageConfig {
  step: 1 | 2 | 3 | 4;
  badge: string;
  title: string;
  percent: string;
  progressWidth: string;
  name: string;
  latin: string;
  hp: string;
  status: string;
  order: string;
  rarity: string;
  power: string;
  showScan: boolean;
  cardClass: string;
}

export function CardGenerationScreen({
  species,
  capturedImageUrl,
  onBack,
  onCompleteViewCard,
}: CardGenerationScreenProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const timerRef = useRef<number | null>(null);

  const displayImage = capturedImageUrl || species.imageUrl;

  const stages: Record<1 | 2 | 3 | 4, StageConfig> = {
    1: {
      step: 1,
      badge: 'STEP 01 / 04',
      title: '形态轮廓扫描',
      percent: '25%',
      progressWidth: '25%',
      name: '正在识别物种...',
      latin: '提取触角、鞘翅与足部特征',
      hp: 'HP --',
      status: '特征点锚定中 · 14/18',
      order: '解析中',
      rarity: '--',
      power: '--',
      showScan: true,
      cardClass: 'rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md',
    },
    2: {
      step: 2,
      badge: 'STEP 02 / 04',
      title: '物种定名与科属匹配',
      percent: '55%',
      progressWidth: '55%',
      name: species.name,
      latin: `${species.latinName} · ${species.family}`,
      hp: 'HP --',
      status: `置信度 ${species.confidence} · 匹配${species.location.split('·')[0].trim()}记录`,
      order: species.orderLabel,
      rarity: '鉴定中',
      power: '--',
      showScan: true,
      cardClass: 'rounded-md bg-light-surface-container-lowest border border-light-primary p-gutter-md flex flex-col gap-gutter-md',
    },
    3: {
      step: 3,
      badge: 'STEP 03 / 04',
      title: '趣味战力与招式评定',
      percent: '85%',
      progressWidth: '85%',
      name: species.name,
      latin: `招式：${species.moves[0].name}(${species.moves[0].damage}) / ${species.moves[1].name}(${species.moves[1].damage})`,
      hp: `HP ${species.hp}`,
      status: `已分配攻 ${species.attack} · 防 ${species.defense} · 速 ${species.speed}`,
      order: species.seriesLabel,
      rarity: species.rarity,
      power: String(species.power),
      showScan: true,
      cardClass: 'rounded-md bg-light-surface-container-lowest border-2 border-light-secondary p-gutter-md flex flex-col gap-gutter-md',
    },
    4: {
      step: 4,
      badge: 'STEP 04 / 04',
      title: '暖赭烫金成卡完成',
      percent: '100%',
      progressWidth: '100%',
      name: `${species.name} · 新卡入册`,
      latin: `#${species.number} · ${species.latinName}`,
      hp: `HP ${species.hp}`,
      status: '已收录至「虫鸣图鉴」卡册',
      order: species.seriesLabel,
      rarity: species.rarity,
      power: String(species.power),
      showScan: false,
      cardClass: 'rounded-md bg-light-secondary-container border-2 border-light-secondary p-gutter-md flex flex-col gap-gutter-md animate-card-reveal',
    },
  };

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startAutoSequence = () => {
    stopTimer();
    setStep(1);
    let current = 1;
    timerRef.current = window.setInterval(() => {
      if (current < 4) {
        current += 1;
        setStep(current as 1 | 2 | 3 | 4);
      } else {
        stopTimer();
      }
    }, 1800);
  };

  useEffect(() => {
    startAutoSequence();
    return stopTimer;
  }, [species.id]);

  const data = stages[step];

  return (
    <div className="flex-1 flex flex-col pb-24">
      {/* 顶部上下文导航 */}
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回相机取景页"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container active:scale-[0.96] transition-transform cursor-pointer shrink-0"
        >
          <Icon name="arrow_back" size={20} />
        </button>

        <div className="text-center min-w-0">
          <h1 className="font-headline text-title-md text-light-on-surface truncate">卡牌铸造中</h1>
          <p className="font-label text-label-sm text-light-on-surface-variant truncate">AI 识别与 TCG 封装</p>
        </div>

        <button
          type="button"
          onClick={startAutoSequence}
          aria-label="重播生成动画"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary hover:bg-light-surface-container active:scale-[0.96] transition-transform cursor-pointer shrink-0"
        >
          <Icon name="replay" size={20} />
        </button>
      </header>

      <main className="flex-1 px-page-margin pt-gutter-lg flex flex-col gap-gutter-lg">
        {/* 主预览区：当前过渡阶段动态画布 */}
        <section aria-label="实时卡牌生成预览" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-xs min-w-0">
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-label text-label-sm tabular-nums whitespace-nowrap shrink-0">
                {data.badge}
              </span>
              <h2 className="font-headline text-title-md text-light-on-surface truncate">{data.title}</h2>
            </div>
            <span className="font-label text-label-md text-light-primary tabular-nums shrink-0">
              {data.percent}
            </span>
          </div>

          {/* 总体进度条 */}
          <div className="w-full h-2 rounded-full bg-light-surface-container-highest overflow-hidden">
            <div
              className="h-full rounded-full bg-light-primary transition-all duration-300"
              style={{ width: data.progressWidth }}
            />
          </div>

          {/* 实时过渡主画布 */}
          <div key={step} className={data.cardClass}>
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="min-w-0">
                <p className="font-headline text-headline-md text-light-on-surface truncate">{data.name}</p>
                <p className="font-label text-label-sm text-light-on-surface-variant truncate">{data.latin}</p>
              </div>
              <span
                className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm tabular-nums whitespace-nowrap shrink-0 ${
                  step >= 3
                    ? 'bg-light-surface-container-lowest text-light-secondary border border-light-secondary'
                    : 'bg-light-surface-variant text-light-on-surface-variant'
                }`}
              >
                {data.hp}
              </span>
            </div>

            {/* 标本主视窗 + 扫描线叠层 */}
            <div className="relative w-full h-52 rounded-sm bg-light-surface-container overflow-hidden border border-light-outline-variant">
              <InsectImage
                src={displayImage}
                alt="待生成卡牌的昆虫拍摄照片"
                order={species.order}
                fallbackTitle={species.name}
              />

              {data.showScan && (
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-10 bg-light-primary/40 border-y border-light-on-primary-container/60 animate-scan-beam pointer-events-none"
                />
              )}

              <div className="absolute inset-x-gutter-sm bottom-gutter-sm rounded-sm bg-light-inverse-surface/95 text-light-inverse-on-surface px-gutter-sm py-gutter-xs flex items-center justify-between gap-gutter-xs">
                <span className="font-label text-label-sm truncate">{data.status}</span>
                <Icon name="center_focus_strong" size={16} />
              </div>
            </div>

            {/* 底部动态属性摘要 */}
            <div className="grid grid-cols-3 gap-gutter-sm text-center">
              <div className="rounded-sm bg-light-surface-container-low py-gutter-xs px-gutter-sm flex flex-col">
                <span className="font-label text-label-sm text-light-on-surface-variant">目别判定</span>
                <span className="font-label text-label-md text-light-on-surface truncate">{data.order}</span>
              </div>
              <div className="rounded-sm bg-light-surface-container-low py-gutter-xs px-gutter-sm flex flex-col">
                <span className="font-label text-label-sm text-light-on-surface-variant">稀有度</span>
                <span className="font-label text-label-md text-light-on-surface">{data.rarity}</span>
              </div>
              <div className="rounded-sm bg-light-surface-container-low py-gutter-xs px-gutter-sm flex flex-col">
                <span className="font-label text-label-sm text-light-on-surface-variant">综合战力</span>
                <span className="font-label text-label-md text-light-on-surface tabular-nums">{data.power}</span>
              </div>
            </div>
          </div>
        </section>

        {/* 4 个分解加载小图（分步关键帧） */}
        <section aria-label="生成过程分解小图" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-title-md text-light-on-surface">加载分解小图（点击预览）</h2>
            <span className="font-label text-label-sm text-light-on-surface-variant">4 步成卡</span>
          </div>

          <div className="grid grid-cols-2 gap-gutter-md items-stretch">
            {/* 小图 1：轮廓扫描 */}
            <button
              type="button"
              onClick={() => {
                stopTimer();
                setStep(1);
              }}
              className={`h-full text-left rounded bg-light-surface-container-lowest p-gutter-sm flex flex-col justify-between gap-gutter-sm active:scale-[0.98] transition-all cursor-pointer ${
                step === 1
                  ? 'border-2 border-light-primary'
                  : 'border border-light-outline-variant hover:border-light-primary'
              }`}
            >
              <div className="flex flex-col gap-gutter-xs w-full">
                <div className="flex items-center justify-between gap-gutter-xs">
                  <span className={`font-label text-label-sm tabular-nums ${step === 1 ? 'text-light-primary' : 'text-light-on-surface-variant'}`}>
                    01 · 轮廓扫描
                  </span>
                  <Icon name="qr_code_scanner" size={16} className="text-light-primary" />
                </div>
                <div className="relative w-full h-20 rounded-sm bg-light-surface-container overflow-hidden border border-light-outline-variant">
                  <InsectImage
                    src={displayImage}
                    alt="步骤1轮廓扫描小图"
                    order={species.order}
                    fallbackTitle={species.name}
                    className="w-full h-full object-cover opacity-80"
                  />
                  <div className="absolute inset-x-0 top-1/2 h-1 bg-light-primary" />
                </div>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">锁定虫体边缘与头角特征</p>
            </button>

            {/* 小图 2：物种定名 */}
            <button
              type="button"
              onClick={() => {
                stopTimer();
                setStep(2);
              }}
              className={`h-full text-left rounded bg-light-surface-container-lowest p-gutter-sm flex flex-col justify-between gap-gutter-sm active:scale-[0.98] transition-all cursor-pointer ${
                step === 2
                  ? 'border-2 border-light-primary'
                  : 'border border-light-outline-variant hover:border-light-primary'
              }`}
            >
              <div className="flex flex-col gap-gutter-xs w-full">
                <div className="flex items-center justify-between gap-gutter-xs">
                  <span className={`font-label text-label-sm tabular-nums ${step === 2 ? 'text-light-primary' : 'text-light-on-surface-variant'}`}>
                    02 · 物种定名
                  </span>
                  <Icon name="biotech" size={16} className="text-light-primary" />
                </div>
                <div className="w-full h-20 rounded-sm bg-light-surface-container-low border border-light-outline-variant p-gutter-xs flex flex-col justify-center gap-gutter-xs">
                  <span className="px-gutter-xs py-gutter-xs rounded-sm bg-light-primary-container text-light-on-primary-container font-label text-label-sm self-start">
                    {species.orderLabel}
                  </span>
                  <span className="font-headline text-title-sm text-light-on-surface truncate">
                    {species.name}
                  </span>
                </div>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">匹配拉丁学名与栖息地</p>
            </button>

            {/* 小图 3：战力评定 */}
            <button
              type="button"
              onClick={() => {
                stopTimer();
                setStep(3);
              }}
              className={`h-full text-left rounded bg-light-surface-container-lowest p-gutter-sm flex flex-col justify-between gap-gutter-sm active:scale-[0.98] transition-all cursor-pointer ${
                step === 3
                  ? 'border-2 border-light-primary'
                  : 'border border-light-outline-variant hover:border-light-primary'
              }`}
            >
              <div className="flex flex-col gap-gutter-xs w-full">
                <div className="flex items-center justify-between gap-gutter-xs">
                  <span className={`font-label text-label-sm tabular-nums ${step === 3 ? 'text-light-primary' : 'text-light-on-surface-variant'}`}>
                    03 · 战力评定
                  </span>
                  <Icon name="bolt" size={16} className="text-light-secondary" />
                </div>
                <div className="w-full h-20 rounded-sm bg-light-surface-container-low border border-light-outline-variant p-gutter-xs flex flex-col justify-center gap-gutter-xs">
                  <span className="font-display text-headline-md text-light-secondary tabular-nums">
                    HP {species.hp}
                  </span>
                  <span className="font-label text-label-sm text-light-primary tabular-nums">
                    攻{species.attack} · 防{species.defense}
                  </span>
                </div>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">生成招式与稀有度评级</p>
            </button>

            {/* 小图 4：烫金成卡 */}
            <button
              type="button"
              onClick={() => {
                stopTimer();
                setStep(4);
              }}
              className={`h-full text-left rounded bg-light-surface-container-lowest p-gutter-sm flex flex-col justify-between gap-gutter-sm active:scale-[0.98] transition-all cursor-pointer ${
                step === 4
                  ? 'border-2 border-light-primary'
                  : 'border border-light-outline-variant hover:border-light-primary'
              }`}
            >
              <div className="flex flex-col gap-gutter-xs w-full">
                <div className="flex items-center justify-between gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-secondary tabular-nums">
                    04 · 烫金成卡
                  </span>
                  <Icon name="auto_awesome" size={16} filled className="text-light-secondary" />
                </div>
                <div className="w-full h-20 rounded-sm bg-light-secondary-container border border-light-secondary p-gutter-xs flex items-center gap-gutter-xs overflow-hidden">
                  <div className="w-12 h-14 rounded-sm overflow-hidden border border-light-outline-variant shrink-0">
                    <InsectImage
                      src={displayImage}
                      alt="步骤4成卡小图"
                      order={species.order}
                      fallbackTitle={species.name}
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label text-label-sm text-light-on-secondary-container">
                      {species.rarity}
                    </span>
                    <span className="font-headline text-title-sm text-light-on-secondary-container truncate">
                      {species.name}
                    </span>
                  </div>
                </div>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">封装卡框并存入图鉴</p>
            </button>
          </div>
        </section>
      </main>

      {/* 底部操作栏：查看完整卡牌 / 下一帧 */}
      <footer className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[420px] z-30 bg-light-surface-container-lowest/95 backdrop-blur-sm border-t border-light-outline-variant px-page-margin pt-gutter-md pb-safe flex items-center gap-gutter-md">
        <button
          type="button"
          onClick={() => onCompleteViewCard(species, capturedImageUrl || undefined)}
          className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container active:scale-[0.98] transition-all cursor-pointer"
        >
          <span className="font-headline text-label-lg whitespace-nowrap">查看生成卡牌</span>
        </button>

        <button
          type="button"
          onClick={() => {
            stopTimer();
            setStep((prev) => (prev >= 4 ? 1 : ((prev + 1) as 1 | 2 | 3 | 4)));
          }}
          className="min-h-[44px] inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-secondary text-light-on-secondary hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
        >
          <Icon name="play_arrow" size={18} />
          <span className="font-headline text-label-lg whitespace-nowrap">下一帧</span>
        </button>
      </footer>
    </div>
  );
}
