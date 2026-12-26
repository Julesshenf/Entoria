const app = getApp();
const { getSpeciesList, getStats } = require('../../utils/store');
const { navigate, statusBarHeight } = require('../../utils/nav');

const FILTERS = [
  { value: 'all', label: '全部' },
  { value: '甲虫', label: '甲虫' },
  { value: '鳞翅', label: '鳞翅' },
  { value: '蜻蜓', label: '蜻蜓' },
  { value: '螳螂', label: '螳螂' },
];

function rarityClass(rarity) {
  if (rarity === 'SSR') return 'bg-light-secondary-container text-light-on-secondary-container';
  if (rarity === 'SR') return 'bg-light-primary-container text-light-on-primary-container';
  return 'bg-light-surface-variant text-light-on-surface-variant';
}

Page({
  data: {
    statusBarHeight: 20,
    toastMsg: '',
    filters: FILTERS,
    activeTab: 'collected',
    activeOrder: 'all',
    searchQuery: '',
    collectedCount: 0,
    totalDexCount: 120,
    uncollectedTotal: 0,
    totalPowerText: '',
    progressPct: 0,
    showSpotlight: false,
    spotlight: {},
    gridSpecies: [],
    filteredUncollected: [],
  },

  onLoad() {
    this.setData({ statusBarHeight: statusBarHeight() });
  },

  onShow() {
    this.refresh();
  },

  matchesFilter(s) {
    const { activeOrder, searchQuery } = this.data;
    const q = searchQuery.trim().toLowerCase();
    const matchOrder = activeOrder === 'all' || s.order === activeOrder;
    const haystack = `${s.name} ${s.number} ${s.latinName} ${s.orderLabel} ${s.order}`.toLowerCase();
    const matchSearch = !q || haystack.includes(q);
    return matchOrder && matchSearch;
  },

  refresh() {
    const speciesList = getSpeciesList();
    const stats = getStats();
    const collectedSpecies = speciesList.filter((s) => s.unlocked);
    const uncollectedSpecies = speciesList.filter((s) => !s.unlocked);
    const spotlight = collectedSpecies.find((s) => s.isSpotlight) || collectedSpecies[0];
    const showSpotlight = !!spotlight && this.matchesFilter(spotlight);
    const gridSpecies = collectedSpecies
      .filter((s) => s.id !== (spotlight && spotlight.id) && this.matchesFilter(s))
      .map((s) => ({ ...s, rarityClass: rarityClass(s.rarity) }));
    const filteredUncollected = uncollectedSpecies.filter((s) => this.matchesFilter(s));
    const uncollectedTotal = Math.max(0, stats.totalDexCount - stats.collectedCount);
    const progressPct = Math.min(100, Math.round((stats.collectedCount / stats.totalDexCount) * 100));

    this.setData({
      collectedCount: stats.collectedCount,
      totalDexCount: stats.totalDexCount,
      uncollectedTotal,
      totalPowerText: stats.totalPower.toLocaleString(),
      progressPct,
      showSpotlight,
      spotlight: showSpotlight ? { ...spotlight } : {},
      gridSpecies,
      filteredUncollected,
    });
  },

  onSearchInput(e) {
    this.setData({ searchQuery: e.detail.value });
    this.refresh();
  },

  clearSearch() {
    this.setData({ searchQuery: '' });
    this.refresh();
  },

  switchTab(e) {
    this.setData({ activeTab: e.currentTarget.dataset.tab });
  },

  switchOrder(e) {
    this.setData({ activeOrder: e.currentTarget.dataset.value });
    this.refresh();
  },

  onSelectSpecies(e) {
    app.globalData.selectedSpeciesId = e.currentTarget.dataset.id;
    navigate('detail');
  },

  onStartUnlock(e) {
    app.globalData.scanTargetId = e.currentTarget.dataset.id;
    app.globalData.capturedImageUrl = '';
    navigate('camera');
  },

  goGlobe() {
    navigate('globe');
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
