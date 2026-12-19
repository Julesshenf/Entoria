import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  BASE_COLLECTED_COUNT,
  BASE_EXP,
  BASE_SSR_COUNT,
  BASE_TOTAL_POWER,
  BadgeItem,
  FootprintItem,
  INITIAL_BADGES,
  INITIAL_FOOTPRINTS,
  INITIAL_SPECIES,
  InsectSpecies,
  NEXT_LEVEL_EXP,
  ScreenId,
  TOTAL_DEX_SPECIES,
} from './data/insects';
import { BottomNav } from './components/BottomNav';
import { Toast } from './components/Toast';
import { HomeScreen } from './screens/HomeScreen';
import { AtlasScreen } from './screens/AtlasScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { CardDetailScreen } from './screens/CardDetailScreen';
import { RegionGlobeScreen } from './screens/RegionGlobeScreen';
import { CameraScanScreen } from './screens/CameraScanScreen';
import { CardGenerationScreen } from './screens/CardGenerationScreen';

const STORAGE_KEY = 'chongming_atlas_state_v1';

interface PersistedState {
  unlockedExtraIds: string[];
  customImages: Record<string, string>;
  footprints: FootprintItem[];
}

function loadPersistedState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { unlockedExtraIds: [], customImages: {}, footprints: INITIAL_FOOTPRINTS };
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      unlockedExtraIds: Array.isArray(parsed.unlockedExtraIds) ? parsed.unlockedExtraIds : [],
      customImages: parsed.customImages && typeof parsed.customImages === 'object' ? parsed.customImages : {},
      footprints: Array.isArray(parsed.footprints) && parsed.footprints.length > 0 ? parsed.footprints : INITIAL_FOOTPRINTS,
    };
  } catch {
    return { unlockedExtraIds: [], customImages: {}, footprints: INITIAL_FOOTPRINTS };
  }
}

export default function App() {
  const [persisted, setPersisted] = useState<PersistedState>(loadPersistedState);
  const [screen, setScreen] = useState<ScreenId>('home');
  const [history, setHistory] = useState<ScreenId[]>(['home']);
  const [selectedSpeciesId, setSelectedSpeciesId] = useState<string>('kabutomushi');
  const [scanTargetId, setScanTargetId] = useState<string>('kabutomushi');
  const [capturedImageUrl, setCapturedImageUrl] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore quota errors if user uploads huge image
    }
  }, [persisted]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2400);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Derive live species list with unlocked extra cards & custom uploaded/captured photos
  const speciesList = useMemo<InsectSpecies[]>(() => {
    return INITIAL_SPECIES.map((s) => {
      const unlockedExtra = persisted.unlockedExtraIds.includes(s.id);
      const customImg = persisted.customImages[s.id];
      return {
        ...s,
        unlocked: s.unlocked || unlockedExtra,
        imageUrl: customImg || s.imageUrl,
      };
    });
  }, [persisted]);

  // Derived stats
  const unlockedExtras = useMemo(
    () => INITIAL_SPECIES.filter((s) => !s.unlocked && persisted.unlockedExtraIds.includes(s.id)),
    [persisted.unlockedExtraIds],
  );

  const collectedCount = BASE_COLLECTED_COUNT + unlockedExtras.length;
  const ssrCount = BASE_SSR_COUNT + unlockedExtras.filter((s) => s.rarity === 'SSR').length;
  const totalPower = BASE_TOTAL_POWER + unlockedExtras.reduce((acc, s) => acc + s.power, 0);
  const totalExp = BASE_EXP + unlockedExtras.length * 320;
  const level = 6 + Math.floor(totalExp / NEXT_LEVEL_EXP);
  const currentExp = totalExp >= NEXT_LEVEL_EXP ? totalExp % NEXT_LEVEL_EXP : totalExp;

  const badges = useMemo<BadgeItem[]>(() => {
    const extraButterflies = unlockedExtras.filter((s) => s.order === '鳞翅').length;
    const progress = 3 + extraButterflies;
    return INITIAL_BADGES.map((b) => {
      if (b.id === 'butterfly-master') {
        return {
          ...b,
          unlocked: progress >= 5,
          progressLabel: `${Math.min(5, progress)} / 5`,
        };
      }
      return b;
    });
  }, [unlockedExtras]);

  const navigate = (next: ScreenId) => {
    if (next === screen) return;
    setHistory((prev) => [...prev.slice(-10), next]);
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const goBack = (fallback: ScreenId) => {
    if (history.length <= 1) {
      setHistory([fallback]);
      setScreen(fallback);
    } else {
      const nextHistory = history.slice(0, -1);
      const prevScreen = nextHistory[nextHistory.length - 1] || fallback;
      setHistory(nextHistory);
      setScreen(prevScreen);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSelectSpecies = (id: string) => {
    setSelectedSpeciesId(id);
    navigate('detail');
  };

  const handleSelectSpeciesByName = (name: string) => {
    const match = speciesList.find((s) => s.name === name);
    if (match) {
      handleSelectSpecies(match.id);
    }
  };

  const handleStartUnlockSpecies = (species: InsectSpecies) => {
    setScanTargetId(species.id);
    setCapturedImageUrl(null);
    navigate('camera');
  };

  const handleOpenAlbumPicker = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCapturedImageUrl(reader.result);
        navigate('generate');
      }
    };
    reader.onerror = () => {
      showToast('图片读取失败，请重试');
    };
    reader.readAsDataURL(file);
  };

  const handleCapture = (imgUrl?: string) => {
    setCapturedImageUrl(imgUrl || null);
    navigate('generate');
  };

  const handleCompleteGeneration = (species: InsectSpecies, finalImgUrl?: string) => {
    const isNewlyUnlocked = !INITIAL_SPECIES.find((s) => s.id === species.id)?.unlocked &&
      !persisted.unlockedExtraIds.includes(species.id);

    setPersisted((prev) => {
      const nextUnlocked = isNewlyUnlocked
        ? [...prev.unlockedExtraIds, species.id]
        : prev.unlockedExtraIds;
      const nextImages = finalImgUrl
        ? { ...prev.customImages, [species.id]: finalImgUrl }
        : prev.customImages;
      const nextFootprints = isNewlyUnlocked
        ? [
            {
              id: `fp-${species.id}-${Date.now()}`,
              location: species.location,
              detail: `新解锁 ${species.name} (${species.rarity})`,
              date: '今天',
            },
            ...prev.footprints.slice(0, 5),
          ]
        : prev.footprints;

      return {
        unlockedExtraIds: nextUnlocked,
        customImages: nextImages,
        footprints: nextFootprints,
      };
    });

    setSelectedSpeciesId(species.id);
    setCapturedImageUrl(null);
    setScreen('detail');
    setHistory((prev) => [...prev.slice(-10), 'detail']);
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (isNewlyUnlocked) {
      showToast(`新卡入册！「${species.name}」已加入图鉴`);
    }
  };

  const handleResetDemoData = () => {
    setPersisted({ unlockedExtraIds: [], customImages: {}, footprints: INITIAL_FOOTPRINTS });
    setSelectedSpeciesId('kabutomushi');
    setScanTargetId('kabutomushi');
    setCapturedImageUrl(null);
  };

  const selectedSpecies =
    speciesList.find((s) => s.id === selectedSpeciesId) || speciesList[0];
  const scanTargetSpecies =
    speciesList.find((s) => s.id === scanTargetId) || speciesList[0];

  const showBottomNav = screen === 'home' || screen === 'atlas' || screen === 'profile';

  return (
    <div className="min-h-screen w-full bg-[#e8ede5] flex justify-center">
      {/* Hidden image picker for album import */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Mobile mini-program shell */}
      <div
        className={`relative min-h-screen w-full max-w-[420px] flex flex-col shadow-[0_0_40px_rgba(0,0,0,0.08)] sm:border-x sm:border-light-outline-variant/60 ${
          screen === 'camera' ? 'bg-dark-surface text-dark-on-surface' : 'bg-light-surface text-light-on-surface'
        }`}
      >
        {screen === 'home' && (
          <HomeScreen
            speciesList={speciesList}
            collectedCount={collectedCount}
            totalDexCount={TOTAL_DEX_SPECIES}
            ssrCount={ssrCount}
            totalPower={totalPower}
            level={level}
            onNavigate={navigate}
            onSelectSpecies={handleSelectSpecies}
            onOpenAlbumPicker={handleOpenAlbumPicker}
          />
        )}

        {screen === 'atlas' && (
          <AtlasScreen
            speciesList={speciesList}
            collectedCount={collectedCount}
            totalDexCount={TOTAL_DEX_SPECIES}
            totalPower={totalPower}
            onNavigate={navigate}
            onSelectSpecies={handleSelectSpecies}
            onStartUnlockSpecies={handleStartUnlockSpecies}
          />
        )}

        {screen === 'profile' && (
          <ProfileScreen
            collectedCount={collectedCount}
            totalDexCount={TOTAL_DEX_SPECIES}
            ssrCount={ssrCount}
            totalPower={totalPower}
            exp={currentExp}
            nextLevelExp={NEXT_LEVEL_EXP}
            level={level}
            badges={badges}
            footprints={persisted.footprints}
            onResetDemoData={handleResetDemoData}
            onShowToast={showToast}
          />
        )}

        {screen === 'detail' && (
          <CardDetailScreen
            species={selectedSpecies}
            onBack={() => goBack('atlas')}
            onRetake={() => {
              setScanTargetId(selectedSpecies.id);
              navigate('camera');
            }}
            onShowToast={showToast}
          />
        )}

        {screen === 'globe' && (
          <RegionGlobeScreen
            onBack={() => goBack('atlas')}
            onSelectSpeciesByName={handleSelectSpeciesByName}
          />
        )}

        {screen === 'camera' && (
          <CameraScanScreen
            targetSpecies={scanTargetSpecies}
            onBack={() => goBack('home')}
            onCapture={handleCapture}
            onOpenAlbumPicker={handleOpenAlbumPicker}
          />
        )}

        {screen === 'generate' && (
          <CardGenerationScreen
            species={scanTargetSpecies}
            capturedImageUrl={capturedImageUrl}
            onBack={() => goBack('camera')}
            onCompleteViewCard={handleCompleteGeneration}
          />
        )}

        {showBottomNav && <BottomNav current={screen} onNavigate={navigate} />}
        <Toast message={toastMsg} />
      </div>
    </div>
  );
}
