const app = getApp();
const { getSpeciesById } = require('../../utils/store');
const { goBack, navigate, showToast, statusBarHeight } = require('../../utils/nav');

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

Page({
  data: {
    statusBarHeight: 20,
    toastMsg: '',
    species: {},
    isSSR: false,
    isSR: false,
    frameClasses: '',
    rarityChipClass: '',
    activeTab: 'science',
  },

  onLoad() {
    this.setData({ statusBarHeight: statusBarHeight() });
    this.refreshSpecies();
  },

  onShow() {
    this.refreshSpecies();
  },

  refreshSpecies() {
    const species = getSpeciesById(app.globalData.selectedSpeciesId || 'kabutomushi');
    const isSSR = species.rarity === 'SSR';
    const isSR = species.rarity === 'SR';
    const frameClasses = isSSR
      ? 'bg-light-secondary-container border-light-secondary'
      : isSR
        ? 'bg-light-primary-container border-light-primary'
        : 'bg-light-surface-variant border-light-outline';
    const rarityChipClass = isSSR
      ? 'bg-light-secondary-container text-light-on-secondary-container'
      : isSR
        ? 'bg-light-primary-container text-light-on-primary-container'
        : 'bg-light-surface-variant text-light-on-surface-variant';
    this.setData({ species: { ...species }, isSSR, isSR, frameClasses, rarityChipClass });
  },

  switchTab(e) {
    this.setData({ activeTab: e.currentTarget.dataset.tab });
  },

  onBack() {
    goBack('atlas');
  },

  onRetake() {
    app.globalData.scanTargetId = this.data.species.id;
    app.globalData.capturedImageUrl = '';
    navigate('camera');
  },

  onShareAppMessage() {
    const s = this.data.species;
    return {
      title: `我在「虫鸣图鉴」收集到了 ${s.rarity} 卡牌【${s.name}】`,
      path: '/pages/atlas/atlas',
    };
  },

  getCanvasNode() {
    return new Promise((resolve, reject) => {
      wx.createSelectorQuery()
        .select('#posterCanvas')
        .fields({ node: true, size: true })
        .exec((res) => {
          if (res && res[0] && res[0].node) resolve(res[0]);
          else reject(new Error('canvas not ready'));
        });
    });
  },

  loadCanvasImage(canvas, src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = canvas.createImage();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  },

  async savePoster() {
    const species = this.data.species;
    try {
      const { node: canvas } = await this.getCanvasNode();
      const dpr = (wx.getWindowInfo ? wx.getWindowInfo().pixelRatio : 2) || 2;
      canvas.width = 720;
      canvas.height = 1040;
      const ctx = canvas.getContext('2d');

      const isSSR = species.rarity === 'SSR';
      const isSR = species.rarity === 'SR';
      const frameBg = isSSR ? '#FDC25F' : isSR ? '#1A7444' : '#DAE5DA';
      const frameBorder = isSSR ? '#7E5700' : isSR ? '#005A31' : '#6F7A70';
      const accentColor = isSSR ? '#7E5700' : isSR ? '#005A31' : '#3F4941';

      ctx.fillStyle = frameBg;
      ctx.fillRect(0, 0, 720, 1040);
      ctx.strokeStyle = frameBorder;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, 712, 1032);

      ctx.fillStyle = '#FFFFFF';
      roundRectPath(ctx, 28, 28, 664, 984, 20);
      ctx.fill();
      ctx.strokeStyle = '#BEC9BE';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = accentColor;
      ctx.font = 'bold 24px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`#${species.number} · ${species.rarityLabel} · ${species.seriesLabel}`, 58, 86);

      ctx.fillStyle = '#181D19';
      ctx.font = 'bold 54px serif';
      ctx.fillText(species.name, 58, 152);

      ctx.fillStyle = '#3F4941';
      ctx.font = '24px monospace';
      ctx.fillText(species.latinName, 58, 190);

      ctx.fillStyle = '#3F4941';
      ctx.font = '22px monospace';
      ctx.textAlign = 'right';
      ctx.fillText('体力值', 662, 86);
      ctx.fillStyle = accentColor;
      ctx.font = 'bold 56px sans-serif';
      ctx.fillText(`HP ${species.hp}`, 662, 150);
      ctx.textAlign = 'left';

      const img = await this.loadCanvasImage(canvas, species.imageUrl);

      // 照片框
      ctx.save();
      roundRectPath(ctx, 58, 224, 604, 360, 14);
      ctx.clip();
      if (img) {
        const ratio = Math.max(604 / img.width, 360 / img.height);
        const nw = img.width * ratio;
        const nh = img.height * ratio;
        ctx.drawImage(img, 58 + (604 - nw) / 2, 224 + (360 - nh) / 2, nw, nh);
      } else {
        const grad = ctx.createLinearGradient(58, 224, 662, 584);
        grad.addColorStop(0, '#EBEFE8');
        grad.addColorStop(1, '#DAE5DA');
        ctx.fillStyle = grad;
        ctx.fillRect(58, 224, 604, 360);
        ctx.fillStyle = '#3F4941';
        ctx.font = 'bold 42px serif';
        ctx.textAlign = 'center';
        ctx.fillText(species.name, 360, 415);
        ctx.textAlign = 'left';
      }
      ctx.restore();

      ctx.strokeStyle = '#BEC9BE';
      ctx.lineWidth = 2;
      roundRectPath(ctx, 58, 224, 604, 360, 14);
      ctx.stroke();

      // 说明条
      ctx.fillStyle = '#F1F5EE';
      roundRectPath(ctx, 58, 598, 604, 48, 8);
      ctx.fill();
      ctx.fillStyle = '#3F4941';
      ctx.font = '20px monospace';
      ctx.fillText(`体长 ${species.length}   体重 ${species.weight}`, 78, 629);
      ctx.fillStyle = '#005A31';
      ctx.textAlign = 'right';
      ctx.fillText(`战力 ${species.power}`, 642, 629);
      ctx.textAlign = 'left';

      // 招式
      let y = 700;
      species.moves.forEach((move, idx) => {
        if (idx > 0) {
          ctx.strokeStyle = '#BEC9BE';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(58, y - 34);
          ctx.lineTo(662, y - 34);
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
        ctx.fillText(String(move.damage), 662, y + 10);
        ctx.textAlign = 'left';

        ctx.fillStyle = '#3F4941';
        ctx.font = '20px serif';
        const desc = move.description.length > 26 ? `${move.description.slice(0, 26)}…` : move.description;
        ctx.fillText(desc, 114, y + 40);
        y += 108;
      });

      // 底部属性
      const stats = [
        { label: '攻击力', val: species.attack },
        { label: '甲壳防御', val: species.defense },
        { label: '飞行速度', val: species.speed },
      ];
      const colW = (604 - 24) / 3;
      stats.forEach((st, i) => {
        const bx = 58 + i * (colW + 12);
        ctx.fillStyle = '#F1F5EE';
        roundRectPath(ctx, bx, 892, colW, 74, 8);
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
      ctx.fillText(`虫鸣图鉴 · ${species.location} · ${species.captureDate}`, 360, 996);

      wx.canvasToTempFilePath({
        canvas,
        destWidth: 720 * dpr,
        destHeight: 1040 * dpr,
        success: (res) => {
          wx.saveImageToPhotosAlbum({
            filePath: res.tempFilePath,
            success: () => showToast(this, `已生成「${species.name}」卡牌海报`),
            fail: (err) => {
              if (err.errMsg && err.errMsg.includes('auth')) {
                showToast(this, '请在设置中允许保存图片到相册');
              } else {
                showToast(this, '海报已生成，可在临时文件中查看');
              }
            },
          });
        },
        fail: () => showToast(this, '海报导出失败，请重试'),
      });
    } catch (e) {
      showToast(this, '当前环境不支持海报导出');
    }
  },
});
