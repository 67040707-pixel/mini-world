import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { WorldMapView } from './components/WorldMapView';
import { RealmStage } from './components/RealmStage';
import { OutcomeView } from './components/OutcomeView';
import { ChampionEndingView } from './components/ChampionEndingView';
import { ProfileView } from './components/ProfileView';
import { CodexView } from './components/CodexView';
import { RankingsView } from './components/RankingsView';
import { REALMS } from './data/realms';
import {
  evaluateUnlocksAndAchievements,
  loadProgress,
  resetProgress,
  saveProgress,
} from './lib/gameLogic';
import { playUnlockFanfare } from './lib/sound';
import type {
  AppView,
  HighScoreRecord,
  LearnedWordCache,
  PlayerProgress,
  RealmDefinition,
  RoundOutcome,
} from './types';

export default function App() {
  const [view, setView] = useState<AppView>('map');
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [activeRealm, setActiveRealm] = useState<RealmDefinition | null>(null);
  const [lastOutcome, setLastOutcome] = useState<RoundOutcome | null>(null);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const handleEnterRealm = useCallback((realm: RealmDefinition) => {
    setActiveRealm(realm);
    setView('playing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleQuickPlay = useCallback(() => {
    // Launch the highest unlocked un-cleared realm, or Realm 1
    const unlocked = REALMS.filter(
      (r) => progress.unlockedRealmIds.includes(r.id) || progress.totalGems >= r.unlockGems,
    );
    const nextTarget =
      unlocked.find((r) => !progress.clearedRealmIds.includes(r.id)) || unlocked[0] || REALMS[0];
    handleEnterRealm(nextTarget);
  }, [handleEnterRealm, progress.clearedRealmIds, progress.totalGems, progress.unlockedRealmIds]);

  const handleRealmComplete = useCallback(
    (
      raw: Omit<
        RoundOutcome,
        'gemsEarned' | 'expEarned' | 'newlyUnlockedRealm' | 'newAchievements'
      >,
    ) => {
      const realm = REALMS.find((r) => r.id === raw.realmId) || REALMS[0];
      const alreadyCleared = progress.clearedRealmIds.includes(realm.id);

      const gemsEarned = raw.victory
        ? alreadyCleared
          ? Math.max(8, Math.round(realm.rewardGems * 0.5))
          : realm.rewardGems
        : Math.max(3, Math.round(raw.correctCount * 1.5));
      const expEarned = raw.victory
        ? alreadyCleared
          ? Math.round(realm.rewardExp * 0.55)
          : realm.rewardExp
        : Math.max(25, raw.correctCount * 10);

      // Update learned word cache
      const nextLearned: Record<string, LearnedWordCache> = { ...progress.learnedWords };
      const nowIso = new Date().toISOString();
      raw.wordsStudied.forEach(({ entry, clue }) => {
        const key = entry.word.toLowerCase();
        nextLearned[key] = {
          word: entry.word,
          thai: entry.thai,
          difficulty: entry.difficulty,
          definitionEn: clue?.definitionEn || nextLearned[key]?.definitionEn,
          definitionTh: clue?.definitionTh || nextLearned[key]?.definitionTh,
          exampleEn: clue?.exampleEn || nextLearned[key]?.exampleEn,
          exampleTh: clue?.exampleTh || nextLearned[key]?.exampleTh,
          phonetic: clue?.phonetic || nextLearned[key]?.phonetic,
          partOfSpeech: clue?.partOfSpeech || nextLearned[key]?.partOfSpeech,
          learnedAt: nextLearned[key]?.learnedAt || nowIso,
        };
      });

      const scoreEntry: HighScoreRecord = {
        id: `${Date.now()}`,
        realmId: realm.id,
        realmName: realm.name,
        score: raw.finalScore,
        bonus: raw.bonusPoints,
        correctCount: raw.correctCount,
        totalQuestions: raw.totalQuestions,
        hintsUsed: raw.hintsUsed,
        completedAt: nowIso,
      };

      const prevBest = progress.bestScoresByRealm[realm.id] ?? -1;
      const draft: PlayerProgress = {
        ...progress,
        totalGems: progress.totalGems + gemsEarned,
        totalExp: progress.totalExp + expEarned,
        clearedRealmIds: raw.victory
          ? Array.from(new Set([...progress.clearedRealmIds, realm.id]))
          : progress.clearedRealmIds,
        bestScoresByRealm: {
          ...progress.bestScoresByRealm,
          [realm.id]: Math.max(prevBest, raw.finalScore),
        },
        highScores: [scoreEntry, ...progress.highScores].slice(0, 80),
        learnedWords: nextLearned,
        totalCorrectAnswers: progress.totalCorrectAnswers + raw.correctCount,
        totalHintsUsed: progress.totalHintsUsed + raw.hintsUsed,
      };

      const evaluated = evaluateUnlocksAndAchievements(draft, realm, raw.victory);
      const nextProgress: PlayerProgress = {
        ...draft,
        unlockedRealmIds: evaluated.nextUnlockedRealmIds,
        achievements: Array.from(
          new Set([
            ...draft.achievements,
            ...evaluated.newAchievements.map((a) => a.id),
          ]),
        ),
        championUnlocked: evaluated.championNow || progress.championUnlocked,
      };

      setProgress(nextProgress);

      if (evaluated.newlyUnlockedRealm || evaluated.newAchievements.length > 0 || raw.victory) {
        playUnlockFanfare(muted);
      }

      setLastOutcome({
        ...raw,
        gemsEarned,
        expEarned,
        newlyUnlockedRealm: evaluated.newlyUnlockedRealm,
        newAchievements: evaluated.newAchievements,
      });
      setView('outcome');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [muted, progress],
  );

  const handleRestartAdventure = useCallback(() => {
    const fresh = resetProgress();
    setProgress(fresh);
    setActiveRealm(null);
    setLastOutcome(null);
    setView('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="flex min-h-screen flex-col text-[#F1F0FA]">
      <Header
        activeView={view}
        onNavigate={(next) => {
          setView(next);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onQuickPlay={handleQuickPlay}
      />

      <main className="flex-1">
        {view === 'map' && (
          <WorldMapView
            progress={progress}
            onEnterRealm={handleEnterRealm}
            onOpenProfile={() => setView('profile')}
            onOpenEnding={() => setView('ending')}
          />
        )}

        {view === 'playing' && activeRealm && (
          <RealmStage
            key={`${activeRealm.id}-${progress.highScores.length}`}
            realm={activeRealm}
            muted={muted}
            onToggleMute={() => setMuted((m) => !m)}
            onExit={() => setView('map')}
            onComplete={handleRealmComplete}
          />
        )}

        {view === 'outcome' && lastOutcome && (
          <OutcomeView
            outcome={lastOutcome}
            muted={muted}
            championUnlocked={progress.championUnlocked}
            onReturnMap={() => setView('map')}
            onReplay={handleEnterRealm}
            onEnterRealm={handleEnterRealm}
            onOpenEnding={() => setView('ending')}
          />
        )}

        {view === 'ending' && (
          <ChampionEndingView
            progress={progress}
            onContinueExploring={() => setView('map')}
            onRestartAdventure={handleRestartAdventure}
          />
        )}

        {view === 'profile' && (
          <ProfileView
            progress={progress}
            onUpdateName={(name) => setProgress((p) => ({ ...p, playerName: name }))}
            onRestartAdventure={handleRestartAdventure}
          />
        )}

        {view === 'codex' && (
          <CodexView learnedWords={progress.learnedWords} muted={muted} />
        )}

        {view === 'rankings' && (
          <RankingsView highScores={progress.highScores} onPlayMap={() => setView('map')} />
        )}
      </main>

      <footer className="border-t border-[#262E5F]/80 py-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-[#8E93BF] sm:px-6">
          <span>The Gemini Word Challenge (GWC)</span>
          <span>English Adventure · 5 Realms · 372 Vocabulary Words</span>
        </div>
      </footer>
    </div>
  );
}
