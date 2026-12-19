import { useEffect, useRef, useState } from 'react';
import { CountryKey, GLOBE_COUNTRIES } from '../data/insects';
import { Icon } from '../components/Icon';

interface RegionGlobeScreenProps {
  onBack: () => void;
  onSelectSpeciesByName: (name: string) => void;
}

const COUNTRY_KEYS: CountryKey[] = ['china', 'japan', 'brazil', 'australia', 'france', 'kenya'];

function toRad(deg: number) {
  return (deg * Math.PI) / 180;
}

export function RegionGlobeScreen({ onBack, onSelectSpeciesByName }: RegionGlobeScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const yawRef = useRef(105);
  const pitchRef = useRef(24);
  const targetRef = useRef<{ yaw: number; pitch: number } | null>(null);
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });
  const rafRef = useRef<number | null>(null);
  const activeKeyRef = useRef<CountryKey>('china');

  const [activeKey, setActiveKey] = useState<CountryKey>('china');
  const [drawerOpen, setDrawerOpen] = useState(true);

  const activeCountry = GLOBE_COUNTRIES[activeKey];

  const drawGlobe = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const CX = W / 2;
    const CY = H / 2;
    const R = 132;
    const yaw = yawRef.current;
    const pitch = pitchRef.current;
    const currentActive = activeKeyRef.current;

    const project = (lat: number, lon: number) => {
      const phi = toRad(lat);
      const lam = toRad(lon - yaw);
      const tilt = toRad(pitch);

      const x0 = Math.cos(phi) * Math.sin(lam);
      const y0 = Math.sin(phi);
      const z0 = Math.cos(phi) * Math.cos(lam);

      const y1 = y0 * Math.cos(tilt) - z0 * Math.sin(tilt);
      const z1 = y0 * Math.sin(tilt) + z0 * Math.cos(tilt);

      return { x: CX + R * x0, y: CY - R * y1, z: z1 };
    };

    ctx.clearRect(0, 0, W, H);

    // 3D sphere ocean base
    const grad = ctx.createRadialGradient(CX - R * 0.35, CY - R * 0.35, R * 0.1, CX, CY, R);
    grad.addColorStop(0, '#F7FBF3');
    grad.addColorStop(0.65, '#DAE5DA');
    grad.addColorStop(1, '#AEBDB0');

    ctx.save();
    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.clip();

    // Latitude / longitude grid
    ctx.strokeStyle = 'rgba(0, 90, 49, 0.12)';
    ctx.lineWidth = 1;
    for (let lat = -60; lat <= 60; lat += 30) {
      ctx.beginPath();
      let started = false;
      for (let lon = -180; lon <= 180; lon += 6) {
        const p = project(lat, lon);
        if (p.z > 0) {
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }
    for (let lon = -180; lon < 180; lon += 30) {
      ctx.beginPath();
      let started = false;
      for (let lat = -90; lat <= 90; lat += 6) {
        const p = project(lat, lon);
        if (p.z > 0) {
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }

    // Countries with dashed city dividers & labels
    COUNTRY_KEYS.forEach((key) => {
      const c = GLOBE_COUNTRIES[key];
      const centerProj = project(c.center.lat, c.center.lon);
      if (centerProj.z < -0.25) return;

      const pts = c.poly.map(([la, lo]) => project(la, lo));
      if (!pts.some((p) => p.z > -0.1)) return;

      ctx.beginPath();
      pts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();
      ctx.fillStyle = c.color;
      ctx.globalAlpha = key === currentActive ? 0.94 : 0.72;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = key === currentActive ? 2 : 1;
      ctx.stroke();

      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 1.2;
      c.dividers.forEach(([a, b]) => {
        const pa = project(a[0], a[1]);
        const pb = project(b[0], b[1]);
        if (pa.z > 0 || pb.z > 0) {
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
        }
      });
      ctx.restore();

      c.cities.forEach((city) => {
        const cp = project(city.lat, city.lon);
        if (cp.z > 0.1) {
          ctx.beginPath();
          ctx.arc(cp.x, cp.y, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
        }
      });

      if (centerProj.z > 0.15) {
        ctx.font = 'bold 12px "Noto Serif", "Noto Serif SC", serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.fillText(c.name, centerProj.x, centerProj.y - 6);
      }
    });

    ctx.restore();

    // Outer rim stroke
    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.strokeStyle = '#6F7A70';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  };

  const animateToTarget = () => {
    if (!targetRef.current) return;
    let dYaw = targetRef.current.yaw - yawRef.current;
    while (dYaw > 180) dYaw -= 360;
    while (dYaw < -180) dYaw += 360;
    const dPitch = targetRef.current.pitch - pitchRef.current;

    if (Math.abs(dYaw) < 0.5 && Math.abs(dPitch) < 0.5) {
      yawRef.current = targetRef.current.yaw;
      pitchRef.current = targetRef.current.pitch;
      targetRef.current = null;
      drawGlobe();
      rafRef.current = null;
      return;
    }

    yawRef.current += dYaw * 0.16;
    pitchRef.current += dPitch * 0.16;
    drawGlobe();
    rafRef.current = requestAnimationFrame(animateToTarget);
  };

  const selectCountry = (key: CountryKey) => {
    activeKeyRef.current = key;
    setActiveKey(key);
    const c = GLOBE_COUNTRIES[key];
    targetRef.current = { yaw: c.center.lon, pitch: c.center.lat * 0.7 };
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    animateToTarget();
  };

  const nudge = (dir: 'left' | 'right' | 'up' | 'down') => {
    targetRef.current = null;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (dir === 'left') yawRef.current -= 25;
    if (dir === 'right') yawRef.current += 25;
    if (dir === 'up') pitchRef.current = Math.min(70, pitchRef.current + 18);
    if (dir === 'down') pitchRef.current = Math.max(-70, pitchRef.current - 18);
    drawGlobe();
  };

  useEffect(() => {
    drawGlobe();
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className="flex-1 flex flex-col justify-between min-h-screen">
      {/* 顶部上下文导航 */}
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm">
        <button
          type="button"
          onClick={onBack}
          aria-label="返回图鉴收集首页"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container active:scale-[0.96] transition-transform cursor-pointer shrink-0"
        >
          <Icon name="arrow_back" size={20} />
        </button>

        <div className="text-center min-w-0">
          <h1 className="font-headline text-title-md text-light-on-surface truncate">地区图鉴</h1>
          <p className="font-label text-label-sm text-light-on-surface-variant truncate">拖拽 3D 地球探索国家与城市</p>
        </div>

        <button
          type="button"
          onClick={() => selectCountry('china')}
          aria-label="定位回中国区域"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary hover:bg-light-surface-container active:scale-[0.96] transition-transform cursor-pointer shrink-0"
        >
          <Icon name="my_location" size={20} />
        </button>
      </header>

      {/* 上半区：可上下左右移动的 3D 地球舞台 */}
      <main className="flex-1 px-page-margin pt-gutter-md pb-gutter-md flex flex-col gap-gutter-md">
        <section
          aria-label="3D 地球分布图"
          className="relative rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col items-center justify-center gap-gutter-sm"
        >
          {/* 当前选中地区浮标 */}
          <div className="w-full flex items-center justify-between gap-gutter-sm">
            <div className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant min-w-0">
              <Icon name="public" size={16} className="text-light-primary" />
              <span className="font-headline text-label-md text-light-on-surface truncate tabular-nums">
                {activeCountry.name} · 已收集 {activeCountry.countLabel}
              </span>
            </div>
            <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap shrink-0">
              上下左右可拖动
            </span>
          </div>

          {/* 3D 地球 Canvas */}
          <div className="relative w-full flex items-center justify-center py-gutter-xs">
            <canvas
              ref={canvasRef}
              width={320}
              height={320}
              className="w-[300px] h-[300px] cursor-grab active:cursor-grabbing touch-none"
              onPointerDown={(e) => {
                dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
                targetRef.current = null;
                if (rafRef.current) {
                  cancelAnimationFrame(rafRef.current);
                  rafRef.current = null;
                }
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!dragRef.current.active) return;
                const dx = e.clientX - dragRef.current.lastX;
                const dy = e.clientY - dragRef.current.lastY;
                dragRef.current.lastX = e.clientX;
                dragRef.current.lastY = e.clientY;
                yawRef.current -= dx * 0.45;
                pitchRef.current = Math.max(-70, Math.min(70, pitchRef.current + dy * 0.45));
                drawGlobe();
              }}
              onPointerUp={() => {
                dragRef.current.active = false;
              }}
              onPointerCancel={() => {
                dragRef.current.active = false;
              }}
            />
          </div>

          {/* 方向微调按钮 + 城市分割提示 */}
          <div className="w-full flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant flex-wrap">
            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                onClick={() => nudge('left')}
                aria-label="向左旋转地球"
                className="w-8 h-8 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface flex items-center justify-center hover:border-light-primary cursor-pointer"
              >
                <Icon name="chevron_left" size={16} />
              </button>
              <button
                type="button"
                onClick={() => nudge('up')}
                aria-label="向上旋转地球"
                className="w-8 h-8 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface flex items-center justify-center hover:border-light-primary cursor-pointer"
              >
                <Icon name="keyboard_arrow_up" size={16} />
              </button>
              <button
                type="button"
                onClick={() => nudge('down')}
                aria-label="向下旋转地球"
                className="w-8 h-8 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface flex items-center justify-center hover:border-light-primary cursor-pointer"
              >
                <Icon name="keyboard_arrow_down" size={16} />
              </button>
              <button
                type="button"
                onClick={() => nudge('right')}
                aria-label="向右旋转地球"
                className="w-8 h-8 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface flex items-center justify-center hover:border-light-primary cursor-pointer"
              >
                <Icon name="chevron_right" size={16} />
              </button>
            </div>
            <span className="font-label text-label-sm text-light-on-surface-variant truncate">
              {activeCountry.citiesLabel}
            </span>
          </div>

          {/* 选中区域代表物种快捷入口 */}
          {activeCountry.highlightSpecies.length > 0 && activeCountry.collected > 0 && (
            <div className="w-full flex items-center gap-gutter-xs flex-wrap pt-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">区域代表：</span>
              {activeCountry.highlightSpecies.map((name) => {
                const clickable = !name.includes('线索') && !name.includes('待探索');
                return clickable ? (
                  <button
                    key={name}
                    type="button"
                    onClick={() => onSelectSpeciesByName(name)}
                    className="font-label text-label-sm text-light-primary underline underline-offset-2 hover:opacity-80 cursor-pointer"
                  >
                    {name}
                  </button>
                ) : (
                  <span key={name} className="font-label text-label-sm text-light-on-surface-variant">
                    {name}
                  </span>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* 下半区：可拉出 / 隐藏的国家名称菜单 */}
      <section
        aria-label="国家地区菜单"
        className="sticky bottom-0 z-30 w-full bg-light-surface-container-lowest border-t border-light-outline-variant rounded-t-lg px-page-margin pt-gutter-sm pb-safe flex flex-col gap-gutter-sm"
      >
        <div className="flex flex-col items-center gap-gutter-xs">
          <div className="w-10 h-1 rounded-full bg-light-outline-variant" />
          <div className="w-full flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-xs">
              <span className="font-headline text-title-md text-light-on-surface">国家与城市图鉴</span>
              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">(6 个国家)</span>
            </div>
            <button
              type="button"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen((v) => !v)}
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container border border-light-outline-variant text-light-primary hover:border-light-primary cursor-pointer whitespace-nowrap"
            >
              <span className="font-label text-label-sm">{drawerOpen ? '隐藏菜单' : '拉出菜单'}</span>
              <Icon name={drawerOpen ? 'expand_more' : 'expand_less'} size={16} />
            </button>
          </div>
        </div>

        {drawerOpen && (
          <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs pb-gutter-sm">
            {COUNTRY_KEYS.map((key) => {
              const c = GLOBE_COUNTRIES[key];
              const isSelected = activeKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => selectCountry(key)}
                  className={`text-left rounded bg-light-surface-container-low p-gutter-sm flex flex-col gap-gutter-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-2 border-light-primary'
                      : 'border border-light-outline-variant hover:border-light-primary'
                  }`}
                >
                  <div className="flex items-center justify-between gap-gutter-xs">
                    <div className="flex items-center gap-gutter-xs min-w-0">
                      <span className={`w-3 h-3 rounded-full shrink-0 ${c.dotClass}`} />
                      <span className="font-headline text-title-sm text-light-on-surface truncate">{c.name}</span>
                    </div>
                    <span
                      className={`font-label text-label-sm tabular-nums shrink-0 ${
                        isSelected ? 'text-light-primary' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {c.collected}/{c.total}
                    </span>
                  </div>
                  <span className="font-label text-label-sm text-light-on-surface-variant truncate">
                    {c.shortCities}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
