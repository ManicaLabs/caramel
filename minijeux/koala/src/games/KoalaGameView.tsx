import { mayStart, perProfile, setPlaying } from './caramel';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ClanChaptersModal } from '../components/ClanChaptersModal';
import { KoalaHud } from '../components/KoalaHud';
import { KoalaSchoolModal } from '../components/KoalaSchoolModal';
import {
  OutcomeModal,
  PauseModal,
  type OutcomeSnapshot,
} from '../components/StatusModal';
import { TitleScreen } from '../components/TitleScreen';
import {
  CanopyCanvas,
  createEmptyTouchInput,
  type CanopySyncPayload,
  type TouchInputState,
} from '../game/CanopyCanvas';
import { koalaAudio } from '../game/audio';
import {
  checkSimulationOutcome,
  computeFamilyBonuses,
  createInitialClimateState,
  createInitialFamilyState,
  depositLeavesToFamily,
  graduateChildToSanctuary,
  setChildActiveSkill,
  trainChildAtSchool,
  type ClimateState,
  type FamilyState,
  type GameModeState,
  type ParentRole,
  type SurvivalSkillId,
} from '../game/simulation';
import { saveAnimalHighScore } from './registry';
import { recordGameProgress } from './progression';

const SAVE_STORAGE_KEY = perProfile('koala_canopy_save_v1');

interface SavedCanopyState {
  family: FamilyState;
  climate: ClimateState;
  freePlayAfterVictory: boolean;
}

function loadSavedState(): SavedCanopyState | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('fresh') === '1') return null;

    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedCanopyState>;
    if (!parsed.family || !parsed.climate || !Array.isArray(parsed.family.children)) {
      return null;
    }

    const baseFamily = createInitialFamilyState();
    const baseClimate = createInitialClimateState();
    const loadedFamily: FamilyState = {
      ...baseFamily,
      ...parsed.family,
      sanctuaryCount:
        typeof parsed.family.sanctuaryCount === 'number'
          ? parsed.family.sanctuaryCount
          : 0,
      sanctuaryNames: Array.isArray(parsed.family.sanctuaryNames)
        ? parsed.family.sanctuaryNames
        : [],
    };
    const loadedClimate: ClimateState = {
      ...baseClimate,
      ...parsed.climate,
    };

    if (
      loadedFamily.papaSatiety <= 0 ||
      loadedFamily.mamanSatiety <= 0 ||
      loadedFamily.babySatiety <= 0
    ) {
      return null;
    }

    return {
      family: loadedFamily,
      climate: loadedClimate,
      freePlayAfterVictory: Boolean(parsed.freePlayAfterVictory),
    };
  } catch {
    return null;
  }
}

function persistSavedState(
  family: FamilyState,
  climate: ClimateState,
  freePlayAfterVictory: boolean,
): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: SavedCanopyState = {
      family,
      climate,
      freePlayAfterVictory,
    };
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
    saveAnimalHighScore('koala', family.score);
  } catch {
    // ignore WebView quota restrictions
  }
}

function clearSavedState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // ignore
  }
}

function getInitialMode(): GameModeState {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return 'playing';
    }
  }
  return 'title';
}

interface KoalaGameViewProps {
  embedMode: boolean;
  onExitToHub: () => void;
}

export const KoalaGameView: React.FC<KoalaGameViewProps> = ({
  embedMode,
  onExitToHub,
}) => {
  const initialSaveRef = useRef<SavedCanopyState | null>(loadSavedState());

  const [mode, setMode] = useState<GameModeState>(getInitialMode);
  const [schoolOpen, setSchoolOpen] = useState(false);
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const [muted, setMuted] = useState(() => koalaAudio.isMuted());
  const [musicOn, setMusicOn] = useState(() => koalaAudio.isMusicEnabled());
  const [resetSignal, setResetSignal] = useState(0);
  const [freePlayAfterVictory, setFreePlayAfterVictory] = useState(
    () => initialSaveRef.current?.freePlayAfterVictory ?? false,
  );
  const [outcomeSnapshot, setOutcomeSnapshot] =
    useState<OutcomeSnapshot | null>(null);
  const [announcement, setAnnouncement] = useState<string | null>(null);
  const announcementTimeoutRef = useRef<number | null>(null);

  const familyRef = useRef<FamilyState>(
    initialSaveRef.current?.family ?? createInitialFamilyState(),
  );
  const climateRef = useRef<ClimateState>(
    initialSaveRef.current?.climate ?? createInitialClimateState(),
  );
  const touchInputRef = useRef<TouchInputState>(createEmptyTouchInput());
  const lastPersistMsRef = useRef<number>(0);

  const [hudState, setHudState] = useState<CanopySyncPayload>(() => ({
    family: familyRef.current,
    climate: climateRef.current,
    nearestZone: null,
  }));

  useEffect(() => {
    document.body.dataset.state = mode;
    setPlaying(mode === 'playing');
    if (mode === 'playing') {
      koalaAudio.startMusic('cozy');
    } else if (mode === 'paused' || mode === 'gameover' || mode === 'title') {
      koalaAudio.stopMusic();
    }
  }, [mode]);

  useEffect(() => {
    return () => {
      koalaAudio.stopMusic();
    };
  }, []);

  const showAnnouncement = useCallback((msg: string) => {
    setAnnouncement(msg);
    if (announcementTimeoutRef.current) {
      window.clearTimeout(announcementTimeoutRef.current);
    }
    announcementTimeoutRef.current = window.setTimeout(() => {
      setAnnouncement(null);
    }, 3400);
  }, []);

  const resetGameState = useCallback(() => {
    clearSavedState();
    familyRef.current = createInitialFamilyState();
    climateRef.current = createInitialClimateState();
    touchInputRef.current = createEmptyTouchInput();
    setFreePlayAfterVictory(false);
    setOutcomeSnapshot(null);
    setSchoolOpen(false);
    setChaptersOpen(false);
    setResetSignal((s) => s + 1);
    setHudState({
      family: familyRef.current,
      climate: climateRef.current,
      nearestZone: null,
    });
  }, []);

  const handleStart = useCallback(() => {
    if (!mayStart()) return;
    koalaAudio.unlock();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    if (mode === 'gameover') {
      resetGameState();
    }
    document.body.dataset.state = 'playing';
    setMode('playing');
  }, [mode, resetGameState]);

  const handleRestart = useCallback(() => {
    if (!mayStart()) return;
    koalaAudio.unlock();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    resetGameState();
    document.body.dataset.state = 'playing';
    setMode('playing');
  }, [resetGameState]);

  const handleToTitle = useCallback(() => {
    resetGameState();
    document.body.dataset.state = 'title';
    setMode('title');
  }, [resetGameState]);

  const handleToggleMute = useCallback(() => {
    const next = koalaAudio.toggleMute();
    setMuted(next);
  }, []);

  const handleToggleMusic = useCallback(() => {
    const next = koalaAudio.toggleMusic();
    setMusicOn(next);
  }, []);

  const handleSwitchParent = useCallback(
    (role: ParentRole) => {
      familyRef.current = {
        ...familyRef.current,
        activeParent: role,
      };
      setHudState((prev) => ({
        ...prev,
        family: familyRef.current,
      }));
      persistSavedState(
        familyRef.current,
        climateRef.current,
        freePlayAfterVictory,
      );
      showAnnouncement(
        role === 'maman'
          ? 'Maman Koala prend la relève dans la canopée !'
          : 'Papa Koala prend la relève dans la canopée !',
      );
      window.dispatchEvent(new Event('koala-canvas-sync'));
    },
    [freePlayAfterVictory, showAnnouncement],
  );

  const handleDepositAtNest = useCallback(() => {
    const res = depositLeavesToFamily(familyRef.current);
    familyRef.current = res.family;
    setHudState((prev) => ({
      ...prev,
      family: familyRef.current,
    }));
    persistSavedState(
      familyRef.current,
      climateRef.current,
      freePlayAfterVictory,
    );
    if (res.newBabyName) {
      showAnnouncement(
        `${res.babyGraduatedName} entre à l’école et Bébé ${res.newBabyName} arrive au nid !`,
      );
    }
    return {
      babyGraduatedName: res.babyGraduatedName,
      newBabyName: res.newBabyName,
    };
  }, [freePlayAfterVictory, showAnnouncement]);

  const handleSelectSkill = useCallback(
    (childId: string, skillId: SurvivalSkillId) => {
      familyRef.current = setChildActiveSkill(
        familyRef.current,
        childId,
        skillId,
      );
      setHudState((prev) => ({
        ...prev,
        family: familyRef.current,
      }));
      persistSavedState(
        familyRef.current,
        climateRef.current,
        freePlayAfterVictory,
      );
    },
    [freePlayAfterVictory],
  );

  const handleTrainChild = useCallback(
    (childId: string) => {
      const res = trainChildAtSchool(familyRef.current, childId);
      if (res.trained) {
        familyRef.current = res.family;
        koalaAudio.playSchoolSuccess(res.leveledUp || res.graduatedNow);
        setHudState((prev) => ({
          ...prev,
          family: familyRef.current,
        }));
        persistSavedState(
          familyRef.current,
          climateRef.current,
          freePlayAfterVictory,
        );
      }
      return {
        trained: res.trained,
        leveledUp: res.leveledUp,
        graduatedNow: res.graduatedNow,
        reason: res.reason,
      };
    },
    [freePlayAfterVictory],
  );

  const handleGraduateToSanctuary = useCallback(
    (childId: string) => {
      const res = graduateChildToSanctuary(familyRef.current, childId);
      if (res.graduatedName) {
        familyRef.current = res.family;
        koalaAudio.playVictory();
        setHudState((prev) => ({
          ...prev,
          family: familyRef.current,
        }));
        persistSavedState(
          familyRef.current,
          climateRef.current,
          freePlayAfterVictory,
        );
        showAnnouncement(
          res.newBabyName
            ? `${res.graduatedName} rejoint le Sanctuaire ! Bébé ${res.newBabyName} arrive au nid.`
            : `${res.graduatedName} rejoint le Sanctuaire des Cimes !`,
        );
      }
      return {
        graduatedName: res.graduatedName,
        newBabyName: res.newBabyName,
        reason: res.reason,
      };
    },
    [freePlayAfterVictory, showAnnouncement],
  );

  const handleSyncHud = useCallback(
    (payload: CanopySyncPayload) => {
      setHudState(payload);

      const now = performance.now();
      if (now - lastPersistMsRef.current >= 1400) {
        lastPersistMsRef.current = now;
        persistSavedState(payload.family, payload.climate, freePlayAfterVictory);
      }

      const outcome = checkSimulationOutcome(
        payload.family,
        payload.climate,
        freePlayAfterVictory,
      );
      if (outcome.status !== 'ongoing') {
        const bonuses = computeFamilyBonuses(
          payload.family.children,
          payload.family.sanctuaryCount,
        );
        const progress = recordGameProgress(
          'koala',
          payload.family.score,
          Math.max(1, payload.climate.day),
          outcome.status === 'victory',
          true,
        );
        if (outcome.status === 'victory' || progress.newlyUnlocked.length > 0) {
          koalaAudio.playVictory();
        } else {
          koalaAudio.playHit();
        }
        setOutcomeSnapshot({
          status: outcome.status,
          reason: outcome.reason,
          day: payload.climate.day,
          score: payload.family.score,
          leavesDelivered: payload.family.totalLeavesDelivered,
          graduatedCount: bonuses.graduatedCount + payload.family.sanctuaryCount,
          stars: progress.runStars,
          unlockedTrophies: progress.newlyUnlocked,
        });
        setSchoolOpen(false);
        setChaptersOpen(false);
        setMode('gameover');
      }
    },
    [freePlayAfterVictory],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (mode === 'title') {
        if (e.repeat) return;
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          handleStart();
        }
        return;
      }

      if (e.code === 'KeyM' && !e.repeat) {
        handleToggleMute();
        return;
      }

      if (mode === 'playing') {
        if (e.code === 'KeyK' && !e.repeat) {
          e.preventDefault();
          setChaptersOpen(false);
          setSchoolOpen((open) => !open);
        } else if (e.code === 'KeyO' && !e.repeat) {
          e.preventDefault();
          setSchoolOpen(false);
          setChaptersOpen((open) => !open);
        } else if (e.code === 'Tab') {
          e.preventDefault();
          if (e.repeat || schoolOpen || chaptersOpen) return;
          handleSwitchParent(
            familyRef.current.activeParent === 'maman' ? 'papa' : 'maman',
          );
        } else if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
          e.preventDefault();
          if (schoolOpen) {
            setSchoolOpen(false);
          } else if (chaptersOpen) {
            setChaptersOpen(false);
          } else {
            setMode('paused');
          }
        }
      } else if (mode === 'paused') {
        if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
          e.preventDefault();
          setMode('playing');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    mode,
    schoolOpen,
    chaptersOpen,
    handleStart,
    handleToggleMute,
    handleSwitchParent,
  ]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <CanopyCanvas
        mode={mode}
        schoolOpen={schoolOpen || chaptersOpen}
        familyRef={familyRef}
        climateRef={climateRef}
        touchInputRef={touchInputRef}
        resetSignal={resetSignal}
        onSyncHud={handleSyncHud}
        onDepositAtNest={handleDepositAtNest}
        onOpenSchool={() => {
          setChaptersOpen(false);
          setSchoolOpen(true);
        }}
        onAnnouncement={showAnnouncement}
      />

      {mode === 'title' && (
        <TitleScreen
          onStart={handleStart}
          onBackToHub={embedMode ? undefined : onExitToHub}
        />
      )}

      {mode !== 'title' && (
        <KoalaHud
          family={hudState.family}
          climate={hudState.climate}
          nearestZone={hudState.nearestZone}
          announcement={announcement}
          muted={muted}
          musicOn={musicOn}
          touchInputRef={touchInputRef}
          onSwitchParent={handleSwitchParent}
          onOpenSchool={() => {
            setChaptersOpen(false);
            setSchoolOpen(true);
          }}
          onOpenChapters={() => {
            setSchoolOpen(false);
            setChaptersOpen(true);
          }}
          onBackToHub={embedMode ? undefined : onExitToHub}
          onToggleMusic={handleToggleMusic}
          onToggleMute={handleToggleMute}
          onPause={() => setMode('paused')}
        />
      )}

      {schoolOpen && mode === 'playing' && (
        <KoalaSchoolModal
          family={hudState.family}
          onSelectSkill={handleSelectSkill}
          onTrainChild={handleTrainChild}
          onGraduateToSanctuary={handleGraduateToSanctuary}
          onClose={() => setSchoolOpen(false)}
        />
      )}

      {chaptersOpen && mode === 'playing' && (
        <ClanChaptersModal
          family={hudState.family}
          climate={hudState.climate}
          onOpenSchool={() => setSchoolOpen(true)}
          onClose={() => setChaptersOpen(false)}
        />
      )}

      {mode === 'paused' && (
        <PauseModal
          onResume={() => setMode('playing')}
          onRestart={handleRestart}
          onToTitle={handleToTitle}
          onBackToHub={embedMode ? undefined : onExitToHub}
        />
      )}

      {mode === 'gameover' && outcomeSnapshot && (
        <OutcomeModal
          snapshot={outcomeSnapshot}
          onRestart={handleRestart}
          onContinueFreePlay={
            outcomeSnapshot.status === 'victory'
              ? () => {
                  if (!mayStart()) return;
                  setFreePlayAfterVictory(true);
                  persistSavedState(
                    familyRef.current,
                    climateRef.current,
                    true,
                  );
                  setOutcomeSnapshot(null);
                  setMode('playing');
                }
              : undefined
          }
          onToTitle={embedMode ? handleToTitle : onExitToHub}
        />
      )}
    </div>
  );
};
