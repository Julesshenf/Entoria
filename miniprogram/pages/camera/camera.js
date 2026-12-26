const app = getApp();
const { getSpeciesById } = require('../../utils/store');
const { goBack, navigate, statusBarHeight } = require('../../utils/nav');

const ZOOM = {
  '1x': { value: 1, cls: 'zoom-100', label: '广角对焦 · 35 cm' },
  '2x': { value: 1.25, cls: 'zoom-125', label: '微距对焦 · 18 cm' },
  '3x': { value: 1.5, cls: 'zoom-150', label: '超微距 · 8 cm' },
};

Page({
  data: {
    statusBarHeight: 20,
    targetSpecies: {},
    cameraError: false,
    flashOn: false,
    gridOn: true,
    zoom: '2x',
    zoomValue: 1.25,
    zoomClass: 'zoom-125',
    zoomLabel: '微距对焦 · 18 cm',
    zoomLevels: [{ id: '1x' }, { id: '2x' }, { id: '3x' }],
    mode: 'single',
    modes: [
      { id: 'single', label: '单张识别' },
      { id: 'burst', label: '连拍优选' },
      { id: 'specimen', label: '标本对比' },
    ],
    modeHint: '已锁定虫体轮廓，点击快门立即生成卡牌',
    tipsOpen: false,
    shutterFlash: false,
  },

  onLoad() {
    this.setData({
      statusBarHeight: statusBarHeight(),
      targetSpecies: { ...getSpeciesById(app.globalData.scanTargetId || 'kabutomushi') },
    });
    this.cameraCtx = wx.createCameraContext();
  },

  onShow() {
    // 从相册/生成页返回时刷新目标物种（可能来自图鉴页切换）
    this.setData({
      targetSpecies: { ...getSpeciesById(app.globalData.scanTargetId || 'kabutomushi') },
    });
  },

  onBack() {
    goBack('atlas');
  },

  onCameraError() {
    this.setData({ cameraError: true });
  },

  toggleFlash() {
    this.setData({ flashOn: !this.data.flashOn });
  },

  toggleGrid() {
    this.setData({ gridOn: !this.data.gridOn });
  },

  setZoom(e) {
    const id = e.currentTarget.dataset.id;
    const z = ZOOM[id];
    this.setData({ zoom: id, zoomValue: z.value, zoomClass: z.cls, zoomLabel: z.label });
  },

  setMode(e) {
    const id = e.currentTarget.dataset.id;
    const hints = {
      burst: '连拍优选就绪，自动挑选清晰度最高帧',
      specimen: `标本对比模式 · 匹配「${this.data.targetSpecies.name}」`,
      single: '已锁定虫体轮廓，点击快门立即生成卡牌',
    };
    this.setData({ mode: id, modeHint: hints[id] });
  },

  toggleTips() {
    this.setData({ tipsOpen: !this.data.tipsOpen });
  },

  closeTips() {
    this.setData({ tipsOpen: false });
  },

  handleShutter() {
    this.setData({ shutterFlash: true });
    setTimeout(() => {
      if (this.data.cameraError) {
        // 相机不可用时，直接使用目标物种图进入铸卡
        app.globalData.capturedImageUrl = '';
        this.setData({ shutterFlash: false });
        navigate('generate');
        return;
      }
      this.cameraCtx.takePhoto({
        quality: 'high',
        success: (res) => {
          app.globalData.capturedImageUrl = res.tempImagePath;
          this.setData({ shutterFlash: false });
          navigate('generate');
        },
        fail: () => {
          this.setData({ shutterFlash: false });
          app.globalData.capturedImageUrl = '';
          navigate('generate');
        },
      });
    }, 160);
  },

  openAlbum() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        app.globalData.capturedImageUrl = res.tempFiles[0].tempFilePath;
        navigate('generate');
      },
      fail: () => {},
    });
  },
});
