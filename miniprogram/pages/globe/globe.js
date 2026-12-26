const app = getApp();
const { GLOBE_COUNTRIES } = require('../../utils/data');
const { goBack, navigate, statusBarHeight } = require('../../utils/nav');

const COUNTRY_KEYS = ['china', 'japan', 'brazil', 'australia', 'france', 'kenya'];
const DOT_CLASS_MAP = {
  'bg-light-primary': 'bg-light-primary',
  'bg-light-secondary': 'bg-light-secondary',
  'bg-light-primary-container': 'bg-light-primary-container',
  'bg-light-tertiary': 'bg-light-tertiary',
  'bg-light-outline': 'bg-light-outline',
  'bg-light-secondary-container': 'bg-light-secondary-container',
};

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

Page({
  data: {
    statusBarHeight: 20,
    activeKey: 'china',
    activeCountry: GLOBE_COUNTRIES.china,
    drawerOpen: true,
    countryList: [],
    showHighlights: true,
  },

  // 非响应式实例状态
  yaw: 105,
  pitch: 24,
  target: null,
  dragging: false,
  lastX: 0,
  lastY: 0,
  canvas: null,
  ctx: null,
  rafId: null,

  onLoad() {
    this.setData({ statusBarHeight: statusBarHeight() });
  },

  onReady() {
    wx.createSelectorQuery()
      .select('#globeCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res || !res[0] || !res[0].node) return;
        const canvas = res[0].node;
        const dpr = (wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : 2) || 2;
        canvas.width = 320 * dpr;
        canvas.height = 320 * dpr;
        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);
        this.canvas = canvas;
        this.ctx = ctx;
        this.buildCountryList();
        this.drawGlobe();
      });
  },

  onUnload() {
    this.cancelAnim();
  },

  buildCountryList() {
    const list = COUNTRY_KEYS.map((key) => {
      const c = GLOBE_COUNTRIES[key];
      const highlightSpecies = c.highlightSpecies.map((name) => ({
        name,
        clickable: !name.includes('线索') && !name.includes('待探索'),
      }));
      return {
        key,
        name: c.name,
        collected: c.collected,
        total: c.total,
        shortCities: c.shortCities,
        dotClass: DOT_CLASS_MAP[c.dotClass] || 'bg-light-outline',
        isSelected: key === this.data.activeKey,
        highlightSpecies,
        countLabel: c.countLabel,
        citiesLabel: c.citiesLabel,
      };
    });
    this.setData({ countryList: list });
    this.applyActiveCountry();
  },

  applyActiveCountry() {
    const item = this.data.countryList.find((c) => c.key === this.data.activeKey);
    if (!item) return;
    this.setData({
      activeCountry: item,
      showHighlights: item.highlightSpecies.length > 0 && item.collected > 0,
    });
  },

  selectCountry(e) {
    const key = e.currentTarget.dataset.key;
    this.setActiveKey(key);
    const c = GLOBE_COUNTRIES[key];
    this.target = { yaw: c.center.lon, pitch: c.center.lat * 0.7 };
    this.cancelAnim();
    this.animateToTarget();
  },

  locateChina() {
    this.selectCountryByKey('china');
  },

  selectCountryByKey(key) {
    this.setActiveKey(key);
    const c = GLOBE_COUNTRIES[key];
    this.target = { yaw: c.center.lon, pitch: c.center.lat * 0.7 };
    this.cancelAnim();
    this.animateToTarget();
  },

  setActiveKey(key) {
    this.setData({
      activeKey: key,
      countryList: this.data.countryList.map((c) => ({ ...c, isSelected: c.key === key })),
    });
    this.applyActiveCountry();
  },

  toggleDrawer() {
    this.setData({ drawerOpen: !this.data.drawerOpen });
  },

  nudge(e) {
    const dir = e.currentTarget.dataset.dir;
    this.target = null;
    this.cancelAnim();
    if (dir === 'left') this.yaw -= 25;
    if (dir === 'right') this.yaw += 25;
    if (dir === 'up') this.pitch = Math.min(70, this.pitch + 18);
    if (dir === 'down') this.pitch = Math.max(-70, this.pitch - 18);
    this.drawGlobe();
  },

  onTouchStart(e) {
    const t = e.touches[0];
    this.dragging = true;
    this.lastX = t.clientX;
    this.lastY = t.clientY;
    this.target = null;
    this.cancelAnim();
  },

  onTouchMove(e) {
    if (!this.dragging) return;
    const t = e.touches[0];
    const dx = t.clientX - this.lastX;
    const dy = t.clientY - this.lastY;
    this.lastX = t.clientX;
    this.lastY = t.clientY;
    this.yaw -= dx * 0.45;
    this.pitch = Math.max(-70, Math.min(70, this.pitch + dy * 0.45));
    this.drawGlobe();
  },

  onTouchEnd() {
    this.dragging = false;
  },

  cancelAnim() {
    if (this.rafId && this.canvas) {
      this.canvas.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  },

  animateToTarget() {
    if (!this.target || !this.canvas) return;
    let dYaw = this.target.yaw - this.yaw;
    while (dYaw > 180) dYaw -= 360;
    while (dYaw < -180) dYaw += 360;
    const dPitch = this.target.pitch - this.pitch;

    if (Math.abs(dYaw) < 0.5 && Math.abs(dPitch) < 0.5) {
      this.yaw = this.target.yaw;
      this.pitch = this.target.pitch;
      this.target = null;
      this.drawGlobe();
      this.rafId = null;
      return;
    }

    this.yaw += dYaw * 0.16;
    this.pitch += dPitch * 0.16;
    this.drawGlobe();
    this.rafId = this.canvas.requestAnimationFrame(() => this.animateToTarget());
  },

  drawGlobe() {
    const ctx = this.ctx;
    if (!ctx) return;
    const W = 320;
    const H = 320;
    const CX = W / 2;
    const CY = H / 2;
    const R = 132;
    const yaw = this.yaw;
    const pitch = this.pitch;
    const currentActive = this.data.activeKey;

    const project = (lat, lon) => {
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

    // 经纬网格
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

    // 国家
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
        ctx.font = 'bold 12px serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.fillText(c.name, centerProj.x, centerProj.y - 6);
      }
    });

    ctx.restore();

    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.strokeStyle = '#6F7A70';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  },

  onSelectSpeciesByName(e) {
    const { getSpeciesList } = require('../../utils/store');
    const name = e.currentTarget.dataset.name;
    const match = getSpeciesList().find((s) => s.name === name);
    if (match) {
      app.globalData.selectedSpeciesId = match.id;
      navigate('detail');
    }
  },

  onBack() {
    goBack('atlas');
  },
});
