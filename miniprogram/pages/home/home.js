const app = getApp();
const { getSpeciesList, getStats } = require('../../utils/store');
const { navigate, showToast, statusBarHeight } = require('../../utils/nav');

function rarityClass(rarity) {
  if (rarity === 'SSR') return 'bg-light-secondary-container text-light-on-secondary-container';
  if (rarity === 'SR') return 'bg-light-primary-container text-light-on-primary-container';
  return 'bg-light-surface-variant text-light-on-surface-variant';
}

Page({
  data: {
    statusBarHeight: 20,
    toastMsg: '',
    level: 6,
    collectedCount: 0,
    totalDexCount: 120,
    ssrCount: 0,
    totalPowerText: '',
    featured: {},
    recentCaptures: [],
  },

  onLoad() {
    this.setData({ statusBarHeight: statusBarHeight() });
  },

  onShow() {
    this.refresh();
    // 铸卡完成后的提示
    const pending = app.globalData.pendingToast;
    if (pending) {
      app.globalData.pendingToast = '';
      showToast(this, pending);
    }
  },

  refresh() {
    const speciesList = getSpeciesList();
    const stats = getStats();
    const featured = speciesList.find((s) => s.isFeatured) || speciesList[0];
    const recentCaptures = speciesList
      .filter((s) => s.unlocked && s.id !== featured.id)
      .slice(0, 2)
      .map((s) => ({ ...s, rarityClass: rarityClass(s.rarity) }));

    this.setData({
      level: stats.level,
      collectedCount: stats.collectedCount,
      totalDexCount: stats.totalDexCount,
      ssrCount: stats.ssrCount,
      totalPowerText: stats.totalPower.toLocaleString(),
      featured: { ...featured },
      recentCaptures,
    });
  },

  onSelectSpecies(e) {
    app.globalData.selectedSpeciesId = e.currentTarget.dataset.id;
    navigate('detail');
  },

  goCamera() {
    app.globalData.scanTargetId = 'kabutomushi';
    app.globalData.capturedImageUrl = '';
    navigate('camera');
  },

  goAtlas() {
    navigate('atlas');
  },

  goProfile() {
    navigate('profile');
  },

  openAlbum() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album'],
      success: (res) => {
        const temp = res.tempFiles[0].tempFilePath;
        app.globalData.scanTargetId = app.globalData.scanTargetId || 'kabutomushi';
        app.globalData.capturedImageUrl = temp;
        navigate('generate');
      },
      fail: () => {},
    });
  },

  onNav(e) {
    const id = e.detail.id;
    if (id === 'camera') {
      this.goCamera();
    } else {
      navigate(id);
    }
  },
});
