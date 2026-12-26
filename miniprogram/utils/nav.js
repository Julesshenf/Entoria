// 页面跳转与返回（对应 web 版 App.tsx 的 navigate / goBack）
const TABS = { home: 1, atlas: 1, profile: 1 };

function navigate(screen) {
  const url = `/pages/${screen}/${screen}`;
  if (TABS[screen]) {
    wx.reLaunch({ url });
  } else {
    wx.navigateTo({ url });
  }
}

function goBack(fallback) {
  wx.navigateBack({
    delta: 1,
    fail: () => {
      wx.reLaunch({ url: `/pages/${fallback}/${fallback}` });
    },
  });
}

function showToast(page, msg, duration = 2400) {
  page.setData({ toastMsg: msg });
  if (page._toastTimer) clearTimeout(page._toastTimer);
  page._toastTimer = setTimeout(() => {
    page.setData({ toastMsg: '' });
  }, duration);
}

function statusBarHeight() {
  const app = getApp();
  return (app && app.globalData.statusBarHeight) || 20;
}

module.exports = { navigate, goBack, showToast, statusBarHeight };
