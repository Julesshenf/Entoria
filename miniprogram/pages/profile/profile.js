const app = getApp();
const { getStats, getBadges, loadPersistedState, resetPersistedState } = require('../../utils/store');
const { navigate, showToast, statusBarHeight } = require('../../utils/nav');

Page({
  data: {
    statusBarHeight: 20,
    toastMsg: '',
    level: 6,
    exp: 0,
    expText: '',
    nextLevelExpText: '',
    expPct: 0,
    collectedCount: 0,
    totalDexCount: 120,
    ssrCount: 0,
    totalPowerText: '',
    unlockedBadgesCount: 0,
    badges: [],
    footprints: [],
    settingsOpen: false,
    autoPlayAnim: true,
    highQualityExport: true,
  },

  onLoad() {
    this.setData({ statusBarHeight: statusBarHeight() });
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const stats = getStats();
    const badges = getBadges();
    const state = loadPersistedState();
    const expPct = Math.min(100, Math.round((stats.exp / stats.nextLevelExp) * 100));
    this.setData({
      level: stats.level,
      exp: stats.exp,
      expText: stats.exp.toLocaleString(),
      nextLevelExpText: stats.nextLevelExp.toLocaleString(),
      expPct,
      collectedCount: stats.collectedCount,
      totalDexCount: stats.totalDexCount,
      ssrCount: stats.ssrCount,
      totalPowerText: stats.totalPower.toLocaleString(),
      unlockedBadgesCount: badges.filter((b) => b.unlocked).length,
      badges,
      footprints: state.footprints,
    });
  },

  openSettings() {
    this.setData({ settingsOpen: true });
  },

  closeSettings() {
    this.setData({ settingsOpen: false });
  },

  noop() {},

  toggleAutoPlay() {
    this.setData({ autoPlayAnim: !this.data.autoPlayAnim });
  },

  toggleHighQuality() {
    this.setData({ highQualityExport: !this.data.highQualityExport });
  },

  resetData() {
    resetPersistedState();
    this.closeSettings();
    this.refresh();
    showToast(this, '已重置初始图鉴数据');
  },

  onNav(e) {
    const id = e.detail.id;
    if (id === 'camera') {
      app.globalData.scanTargetId = 'kabutomushi';
      app.globalData.capturedImageUrl = '';
    }
    navigate(id);
  },
});
