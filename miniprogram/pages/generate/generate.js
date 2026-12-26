const app = getApp();
const { getSpeciesById, completeGeneration } = require('../../utils/store');
const { goBack, statusBarHeight } = require('../../utils/nav');

function buildStages(species) {
  return {
    1: {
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
      cardClass: 'bg-light-surface-container-lowest border border-light-outline-variant',
    },
    2: {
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
      cardClass: 'bg-light-surface-container-lowest border border-light-primary',
    },
    3: {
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
      cardClass: 'bg-light-surface-container-lowest border-2 border-light-secondary',
    },
    4: {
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
      cardClass: 'bg-light-secondary-container border-2 border-light-secondary',
    },
  };
}

Page({
  data: {
    statusBarHeight: 20,
    toastMsg: '',
    species: {},
    displayImage: '',
    step: 1,
    stage: {},
  },

  stages: null,
  timer: null,

  onLoad() {
    this.setData({ statusBarHeight: statusBarHeight() });
  },

  onShow() {
    const species = { ...getSpeciesById(app.globalData.scanTargetId || 'kabutomushi') };
    const displayImage = app.globalData.capturedImageUrl || species.imageUrl;
    this.stages = buildStages(species);
    this.setData({ species, displayImage, stage: this.stages[1], step: 1 });
    this.startAutoSequence();
  },

  onUnload() {
    this.stopTimer();
  },

  onHide() {
    this.stopTimer();
  },

  stopTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  },

  startAutoSequence() {
    this.stopTimer();
    let current = 1;
    this.setData({ step: 1, stage: this.stages[1] });
    this.timer = setInterval(() => {
      if (current < 4) {
        current += 1;
        this.setData({ step: current, stage: this.stages[current] });
      } else {
        this.stopTimer();
      }
    }, 1800);
  },

  replay() {
    this.startAutoSequence();
  },

  setStep(e) {
    this.stopTimer();
    const step = Number(e.currentTarget.dataset.step);
    this.setData({ step, stage: this.stages[step] });
  },

  nextStep() {
    this.stopTimer();
    const next = this.data.step >= 4 ? 1 : this.data.step + 1;
    this.setData({ step: next, stage: this.stages[next] });
  },

  onBack() {
    goBack('camera');
  },

  async onComplete() {
    this.stopTimer();
    const species = this.data.species;
    const captured = app.globalData.capturedImageUrl;
    const { isNewlyUnlocked } = await completeGeneration(species.id, captured || '');
    app.globalData.selectedSpeciesId = species.id;
    app.globalData.capturedImageUrl = '';
    if (isNewlyUnlocked) {
      app.globalData.pendingToast = `新卡入册！「${species.name}」已加入图鉴`;
    }
    // 替换当前页为详情页
    wx.redirectTo({ url: '/pages/detail/detail' });
  },
});
