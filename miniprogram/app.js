const { loadPersistedState } = require('./utils/store');

App({
  globalData: {
    statusBarHeight: 20,
    navBarHeight: 44,
    // 跨页面传递的瞬时状态
    selectedSpeciesId: 'kabutomushi',
    scanTargetId: 'kabutomushi',
    capturedImageUrl: '',
    pendingToast: '',
  },

  onLaunch() {
    const sys = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
    const statusBarHeight = sys.statusBarHeight || 20;
    const menuBtn = wx.getMenuButtonBoundingClientRect ? wx.getMenuButtonBoundingClientRect() : null;
    let navBarHeight = 44;
    if (menuBtn && menuBtn.height) {
      navBarHeight = (menuBtn.top - statusBarHeight) * 2 + menuBtn.height;
    }
    this.globalData.statusBarHeight = statusBarHeight;
    this.globalData.navBarHeight = navBarHeight;

    // 全局加载 Material Symbols 图标字体（含 CORS，真机与模拟器均可加载）
    wx.loadFontFace({
      global: true,
      family: 'Material Symbols Outlined',
      source: 'url("https://cdn.jsdelivr.net/npm/material-symbols@0.28.2/material-symbols-outlined.woff2")',
      scopes: ['webview', 'native'],
      success: () => console.log('[font] material symbols loaded'),
      fail: (err) => console.warn('[font] material symbols load failed', err),
    });

    loadPersistedState();
  },
});
