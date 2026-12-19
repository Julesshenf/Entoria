import { useEffect, useRef, useState } from 'react';
import { InsectSpecies } from '../data/insects';
import { Icon } from '../components/Icon';
import { InsectImage } from '../components/InsectImage';

interface CameraScanScreenProps {
  targetSpecies: InsectSpecies;
  onBack: () => void;
  onCapture: (capturedImageUrl?: string) => void;
  onOpenAlbumPicker: () => void;
}

type ZoomLevel = '1x' | '2x' | '3x';
type CaptureMode = 'single' | 'burst' | 'specimen';

const ZOOM_SCALES: Record<ZoomLevel, string> = {
  '1x': 'scale-100',
  '2x': 'scale-125',
  '3x': 'scale-150',
};

const ZOOM_FOCUS_LABELS: Record<ZoomLevel, string> = {
  '1x': '广角对焦 · 35 cm',
  '2x': '微距对焦 · 18 cm',
  '3x': '超微距 · 8 cm',
};

export function CameraScanScreen({
  targetSpecies,
  onBack,
  onCapture,
  onOpenAlbumPicker,
}: CameraScanScreenProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraLive, setCameraLive] = useState(false);
  const [flashOn, setFlashOn] = useState(false);
  const [gridOn, setGridOn] = useState(true);
  const [zoom, setZoom] = useState<ZoomLevel>('2x');
  const [mode, setMode] = useState<CaptureMode>('single');
  const [tipsOpen, setTipsOpen] = useState(false);
  const [shutterFlash, setShutterFlash] = useState(false);

  useEffect(() => {
    let active = true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then((stream) => {
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraLive(true);
      })
      .catch(() => {
        setCameraLive(false);
      });

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const handleShutter = () => {
    setShutterFlash(true);
    let capturedDataUrl: string | undefined;

    if (cameraLive && videoRef.current && videoRef.current.videoWidth > 0) {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
          capturedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
        }
      } catch {
        capturedDataUrl = undefined;
      }
    }

    window.setTimeout(() => {
      setShutterFlash(false);
      onCapture(capturedDataUrl);
    }, 160);
  };

  return (
    <div className="flex-1 min-h-screen bg-dark-surface text-dark-on-surface flex flex-col justify-between">
      {/* 顶部取景控制栏 */}
      <header className="px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm bg-dark-surface border-b border-dark-outline-variant">
        <button
          type="button"
          onClick={onBack}
          aria-label="关闭相机返回主页"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface hover:bg-dark-surface-container-high active:scale-[0.96] transition-transform cursor-pointer shrink-0"
        >
          <Icon name="arrow_back" size={20} />
        </button>

        <div className="px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container border border-dark-outline-variant flex items-center gap-gutter-xs min-w-0">
          <Icon name="center_focus_strong" size={16} className="text-dark-primary" />
          <span className="font-headline text-label-md text-dark-on-surface whitespace-nowrap truncate">
            AI 昆虫取景识别
          </span>
        </div>

        <button
          type="button"
          aria-pressed={flashOn}
          aria-label="切换补光灯"
          onClick={() => setFlashOn((v) => !v)}
          className={`inline-flex items-center justify-center w-10 h-10 rounded-full border active:scale-[0.96] transition-all cursor-pointer shrink-0 ${
            flashOn
              ? 'bg-dark-secondary-container border-dark-secondary text-dark-on-secondary-container'
              : 'bg-dark-surface-container border-dark-outline-variant text-dark-on-surface hover:bg-dark-surface-container-high'
          }`}
        >
          <Icon name={flashOn ? 'flash_on' : 'flash_off'} size={20} />
        </button>
      </header>

      {/* 中央微距取景视窗 */}
      <main className="flex-1 px-page-margin py-gutter-md flex flex-col justify-center gap-gutter-md">
        <div className="relative w-full h-[420px] rounded-md overflow-hidden border border-dark-outline-variant bg-dark-surface-container">
          {cameraLive ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover transition-transform duration-300 ${ZOOM_SCALES[zoom]}`}
            />
          ) : (
            <InsectImage
              src={targetSpecies.imageUrl}
              alt="相机取景框内的昆虫微距画面"
              order={targetSpecies.order}
              fallbackTitle={targetSpecies.name}
              className={`w-full h-full object-cover transition-transform duration-300 ${ZOOM_SCALES[zoom]}`}
            />
          )}

          {/* 补光灯柔光叠层 */}
          {flashOn && (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-amber-100/18 pointer-events-none"
            />
          )}

          {/* 快门闪白 */}
          {shutterFlash && (
            <div aria-hidden="true" className="absolute inset-0 bg-white/85 pointer-events-none" />
          )}

          {/* 九宫格构图网格 */}
          {gridOn && (
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3">
              <div className="border-r border-b border-white/20" />
              <div className="border-r border-b border-white/20" />
              <div className="border-b border-white/20" />
              <div className="border-r border-b border-white/20" />
              <div className="border-r border-b border-white/20" />
              <div className="border-b border-white/20" />
              <div className="border-r border-white/20" />
              <div className="border-r border-white/20" />
              <div />
            </div>
          )}

          {/* 顶部微距状态条 */}
          <div className="absolute top-gutter-md inset-x-gutter-md flex items-center justify-between gap-gutter-sm">
            <div className="px-gutter-sm py-gutter-xs rounded-full bg-dark-surface-container/90 text-dark-on-surface border border-dark-outline-variant flex items-center gap-gutter-xs">
              <Icon name="macro_off" size={14} className="text-dark-primary" />
              <span className="font-label text-label-sm tabular-nums whitespace-nowrap">
                {ZOOM_FOCUS_LABELS[zoom]}
              </span>
            </div>

            <button
              type="button"
              aria-pressed={gridOn}
              aria-label="切换构图网格"
              onClick={() => setGridOn((v) => !v)}
              className={`px-gutter-sm py-gutter-xs rounded-full border flex items-center gap-gutter-xs cursor-pointer transition-colors ${
                gridOn
                  ? 'bg-dark-surface-container/90 text-dark-on-surface border-dark-primary'
                  : 'bg-dark-surface-container/70 text-dark-on-surface-variant border-dark-outline-variant'
              }`}
            >
              <Icon name="grid_on" size={14} className={gridOn ? 'text-dark-primary' : ''} />
              <span className="font-label text-label-sm whitespace-nowrap">网格</span>
            </button>
          </div>

          {/* 中央对焦框（L 型四角描边） */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="relative w-56 h-56">
              <span className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-dark-secondary rounded-tl-sm" />
              <span className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-dark-secondary rounded-tr-sm" />
              <span className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-dark-secondary rounded-bl-sm" />
              <span className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-dark-secondary rounded-br-sm" />
            </div>
          </div>

          {/* 底部对焦提示与变焦倍率 */}
          <div className="absolute bottom-gutter-md inset-x-gutter-md flex flex-col items-center gap-gutter-sm">
            <div className="inline-flex items-center gap-gutter-xs p-gutter-xs rounded-full bg-dark-surface-container/90 border border-dark-outline-variant">
              {(['1x', '2x', '3x'] as ZoomLevel[]).map((z) => {
                const isSelected = zoom === z;
                return (
                  <button
                    key={z}
                    type="button"
                    onClick={() => setZoom(z)}
                    className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm tabular-nums whitespace-nowrap transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-dark-primary text-dark-on-primary'
                        : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                    }`}
                  >
                    {z === '2x' ? '2x 微距' : z}
                  </button>
                );
              })}
            </div>

            <div className="w-full px-gutter-md py-gutter-xs rounded bg-dark-surface-container/95 border border-dark-outline-variant flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-sm text-dark-on-surface truncate">
                {mode === 'burst'
                  ? '连拍优选就绪，自动挑选清晰度最高帧'
                  : mode === 'specimen'
                    ? `标本对比模式 · 匹配「${targetSpecies.name}」`
                    : '已锁定虫体轮廓，点击快门立即生成卡牌'}
              </span>
              <span className="font-label text-label-sm text-dark-primary shrink-0 whitespace-nowrap">
                清晰度优
              </span>
            </div>
          </div>
        </div>

        {/* 拍摄模式选择 */}
        <div className="flex items-center justify-center gap-gutter-sm" role="group" aria-label="识别模式">
          {(
            [
              { id: 'single', label: '单张识别' },
              { id: 'burst', label: '连拍优选' },
              { id: 'specimen', label: '标本对比' },
            ] as Array<{ id: CaptureMode; label: string }>
          ).map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setMode(item.id)}
                className={`px-gutter-md py-gutter-xs rounded-full font-headline text-label-md whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-dark-primary text-dark-on-primary'
                    : 'bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* 折叠式拍摄技巧提示 */}
        {tipsOpen && (
          <div className="rounded bg-dark-surface-container border border-dark-outline-variant px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm">
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              尽量从斜上方 45° 拍摄昆虫背部与触角，AI 物种定名准确率可达 98% 以上。
            </p>
            <button
              type="button"
              onClick={() => setTipsOpen(false)}
              aria-label="关闭提示"
              className="text-dark-on-surface-variant hover:text-dark-on-surface shrink-0 cursor-pointer"
            >
              <Icon name="close" size={18} />
            </button>
          </div>
        )}
      </main>

      {/* 底部快门与相册操作区 */}
      <footer className="px-gutter-xl pt-gutter-lg pb-safe bg-dark-surface-container-low border-t border-dark-outline-variant flex items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={onOpenAlbumPicker}
          className="flex flex-col items-center gap-gutter-xs text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer"
        >
          <div className="w-11 h-11 rounded bg-dark-surface-container border border-dark-outline-variant flex items-center justify-center">
            <Icon name="photo_library" size={22} />
          </div>
          <span className="font-headline text-label-sm whitespace-nowrap">相册导入</span>
        </button>

        <button
          type="button"
          onClick={handleShutter}
          aria-label="拍摄并生成昆虫卡牌"
          className="w-16 h-16 rounded-full bg-dark-secondary text-dark-on-secondary border-4 border-dark-surface-container-high flex items-center justify-center hover:opacity-95 active:scale-[0.95] transition-transform cursor-pointer"
        >
          <Icon name="photo_camera" size={28} />
        </button>

        <button
          type="button"
          onClick={() => setTipsOpen((v) => !v)}
          className={`flex flex-col items-center gap-gutter-xs cursor-pointer ${
            tipsOpen ? 'text-dark-secondary' : 'text-dark-on-surface-variant hover:text-dark-on-surface'
          }`}
        >
          <div
            className={`w-11 h-11 rounded border flex items-center justify-center ${
              tipsOpen
                ? 'bg-dark-secondary-container border-dark-secondary text-dark-on-secondary-container'
                : 'bg-dark-surface-container border-dark-outline-variant'
            }`}
          >
            <Icon name="lightbulb" size={22} />
          </div>
          <span className="font-headline text-label-sm whitespace-nowrap">拍摄技巧</span>
        </button>
      </footer>
    </div>
  );
}
