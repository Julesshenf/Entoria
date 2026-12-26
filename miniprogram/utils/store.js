// 持久化状态与派生数据（对应 web 版 App.tsx 中的状态管理）
const {
  INITIAL_SPECIES,
  INITIAL_BADGES,
  INITIAL_FOOTPRINTS,
  BASE_COLLECTED_COUNT,
  TOTAL_DEX_SPECIES,
  BASE_TOTAL_POWER,
  BASE_SSR_COUNT,
  BASE_EXP,
  NEXT_LEVEL_EXP,
} = require('./data');

const STORAGE_KEY = 'chongming_atlas_state_v1';

let persisted = null;

function loadPersistedState() {
  if (persisted) return persisted;
  let parsed = null;
  try {
    parsed = wx.getStorageSync(STORAGE_KEY) || null;
  } catch (e) {
    parsed = null;
  }
  persisted = {
    unlockedExtraIds: Array.isArray(parsed && parsed.unlockedExtraIds) ? parsed.unlockedExtraIds : [],
    customImages: parsed && parsed.customImages && typeof parsed.customImages === 'object' ? parsed.customImages : {},
    footprints:
      Array.isArray(parsed && parsed.footprints) && parsed.footprints.length > 0
        ? parsed.footprints
        : INITIAL_FOOTPRINTS.slice(),
  };
  return persisted;
}

function savePersistedState() {
  try {
    wx.setStorageSync(STORAGE_KEY, persisted);
  } catch (e) {
    // 忽略配额错误（用户上传超大图时）
  }
}

function resetPersistedState() {
  persisted = {
    unlockedExtraIds: [],
    customImages: {},
    footprints: INITIAL_FOOTPRINTS.slice(),
  };
  savePersistedState();
}

// 把拍摄/相册图片复制到小程序本地用户目录，避免临时文件失效
function saveLocalImage(tempPath) {
  if (!tempPath) return '';
  return new Promise((resolve) => {
    wx.getFileSystemManager().saveFile({
      tempFilePath: tempPath,
      success: (res) => resolve(res.savedFilePath),
      fail: () => resolve(tempPath),
    });
  });
}

// 合并解锁状态与用户自定义照片后的物种列表
function getSpeciesList() {
  const state = loadPersistedState();
  return INITIAL_SPECIES.map((s) => ({
    ...s,
    unlocked: s.unlocked || state.unlockedExtraIds.includes(s.id),
    imageUrl: state.customImages[s.id] || s.imageUrl,
  }));
}

function getSpeciesById(id) {
  const list = getSpeciesList();
  return list.find((s) => s.id === id) || list[0];
}

// 派生统计数据
function getStats() {
  const state = loadPersistedState();
  const unlockedExtras = INITIAL_SPECIES.filter(
    (s) => !s.unlocked && state.unlockedExtraIds.includes(s.id)
  );
  const collectedCount = BASE_COLLECTED_COUNT + unlockedExtras.length;
  const ssrCount = BASE_SSR_COUNT + unlockedExtras.filter((s) => s.rarity === 'SSR').length;
  const totalPower = BASE_TOTAL_POWER + unlockedExtras.reduce((acc, s) => acc + s.power, 0);
  const totalExp = BASE_EXP + unlockedExtras.length * 320;
  const level = 6 + Math.floor(totalExp / NEXT_LEVEL_EXP);
  const exp = totalExp >= NEXT_LEVEL_EXP ? totalExp % NEXT_LEVEL_EXP : totalExp;
  return {
    collectedCount,
    totalDexCount: TOTAL_DEX_SPECIES,
    ssrCount,
    totalPower,
    level,
    exp,
    nextLevelExp: NEXT_LEVEL_EXP,
  };
}

function getBadges() {
  const state = loadPersistedState();
  const extraButterflies = INITIAL_SPECIES.filter(
    (s) => s.order === '鳞翅' && !s.unlocked && state.unlockedExtraIds.includes(s.id)
  ).length;
  const progress = 3 + extraButterflies;
  return INITIAL_BADGES.map((b) => {
    if (b.id === 'butterfly-master') {
      return {
        ...b,
        unlocked: progress >= 5,
        progressLabel: `${Math.min(5, progress)} / 5`,
      };
    }
    return { ...b };
  });
}

// 完成一次铸卡：解锁 + 保存照片 + 记录足迹，返回是否为新解锁
async function completeGeneration(speciesId, finalImageTempPath) {
  const state = loadPersistedState();
  const base = INITIAL_SPECIES.find((s) => s.id === speciesId);
  const isNewlyUnlocked =
    base && !base.unlocked && !state.unlockedExtraIds.includes(speciesId);

  let finalImageUrl = '';
  if (finalImageTempPath) {
    finalImageUrl = await saveLocalImage(finalImageTempPath);
  }

  if (isNewlyUnlocked) {
    state.unlockedExtraIds.push(speciesId);
  }
  if (finalImageUrl) {
    state.customImages[speciesId] = finalImageUrl;
  }
  if (isNewlyUnlocked && base) {
    state.footprints = [
      {
        id: `fp-${speciesId}-${Date.now()}`,
        location: base.location,
        detail: `新解锁 ${base.name} (${base.rarity})`,
        date: '今天',
      },
      ...state.footprints.slice(0, 5),
    ];
  }
  savePersistedState();
  return { isNewlyUnlocked, finalImageUrl };
}

module.exports = {
  loadPersistedState,
  savePersistedState,
  resetPersistedState,
  saveLocalImage,
  getSpeciesList,
  getSpeciesById,
  getStats,
  getBadges,
  completeGeneration,
};
