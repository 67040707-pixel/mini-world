import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, RefreshCw, Volume2, VolumeX } from 'lucide-react';
import { START_SCORE, sampleSessionWordsForRealm } from '../lib/gameLogic';
import type {
  RealmDefinition,
  RoundOutcome,
  SceneIllustration,
  VocabEntry,
  WordClue,
} from '../types';
import { FloatingScore, type FloatingBadge } from './FloatingScore';
import { BossBattleGame } from './games/BossBattleGame';
import { MatchingGame } from './games/MatchingGame';
import { QuizRealmGame } from './games/QuizRealmGame';

interface RealmStageProps {
  realm: RealmDefinition;
  muted: boolean;
  onToggleMute: () => void;
  onExit: () => void;
  onComplete: (outcome: Omit<RoundOutcome, 'gemsEarned' | 'expEarned' | 'newlyUnlockedRealm' | 'newAchievements'>) => void;
}

export function RealmStage({ realm, muted, onToggleMute, onExit, onComplete }: RealmStageProps) {
  const [words] = useState<VocabEntry[]>(() =>
    sampleSessionWordsForRealm(realm.id, realm.questionCount),
  );
  const [score, setScore] = useState(START_SCORE);
  const [floating, setFloating] = useState<FloatingBadge | null>(null);
  const [cluesByWord, setCluesByWord] = useState<Record<string, WordClue>>({});
  const [cluesLoading, setCluesLoading] = useState(realm.miniGame !== 'matching');
  const [cluesError, setCluesError] = useState<string | null>(null);

  const [illustrationsByWord, setIllustrationsByWord] = useState<Record<string, SceneIllustration>>({});
  const [illustrationLoadingWord, setIllustrationLoadingWord] = useState<string | null>(null);
  const [illustrationError, setIllustrationError] = useState<string | null>(null);

  const loadClues = useCallback(async () => {
    if (realm.miniGame === 'matching') {
      setCluesLoading(false);
      return;
    }

    setCluesLoading(true);
    setCluesError(null);
    try {
      const response = await fetch('/api/gemini/session-clues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          words: words.map((w) => ({ word: w.word, thai: w.thai })),
        }),
      });
      const data = await response.json();
      if (!response.ok || !Array.isArray(data.clues)) {
        throw new Error(data.error || 'Could not load word clues.');
      }

      const map: Record<string, WordClue> = {};
      (data.clues as WordClue[]).forEach((clue) => {
        map[clue.word.toLowerCase()] = clue;
      });
      setCluesByWord(map);
    } catch (err) {
      setCluesError(err instanceof Error ? err.message : 'Unable to reach Gemini API.');
    } finally {
      setCluesLoading(false);
    }
  }, [realm.miniGame, words]);

  useEffect(() => {
    loadClues();
  }, [loadClues]);

  const handleScoreDelta = useCallback(
    (delta: number, label: string, tone: 'positive' | 'negative' | 'gold') => {
      setScore((prev) => Math.max(0, prev + delta));
      setFloating({ id: Date.now() + Math.random(), text: label, tone });
    },
    [],
  );

  const handleRequestIllustration = useCallback(
    async (entry: VocabEntry, clue: WordClue | null) => {
      const key = entry.word.toLowerCase();
      if (illustrationsByWord[key]) return;

      setIllustrationLoadingWord(key);
      setIllustrationError(null);
      try {
        const res = await fetch('/api/gemini/illustration', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            word: entry.word,
            definitionEn: clue?.definitionEn || '',
            thai: entry.thai,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.illustration) {
          throw new Error(data.error || 'Illustration unavailable.');
        }
        setIllustrationsByWord((prev) => ({
          ...prev,
          [key]: data.illustration as SceneIllustration,
        }));
      } catch (err) {
        setIllustrationError(err instanceof Error ? err.message : 'Illustration unavailable.');
      } finally {
        setIllustrationLoadingWord((curr) => (curr === key ? null : curr));
      }
    },
    [illustrationsByWord],
  );

  const handleFinish = useCallback(
    (stats: {
      correctCount: number;
      wrongCount: number;
      hintsUsed: number;
      bonusPoints: number;
      victory: boolean;
    }) => {
      onComplete({
        realmId: realm.id,
        finalScore: score,
        bonusPoints: stats.bonusPoints,
        correctCount: stats.correctCount,
        totalQuestions: words.length,
        wrongCount: stats.wrongCount,
        hintsUsed: stats.hintsUsed,
        victory: stats.victory,
        wordsStudied: words.map((entry) => ({
          entry,
          clue: cluesByWord[entry.word.toLowerCase()] || null,
        })),
      });
    },
    [cluesByWord, onComplete, realm.id, score, words],
  );

  return (
    <div className="relative min-h-[calc(100vh-4rem)]">
      {/* Immersive Realm Backdrop */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <img
          src={realm.imageUrl}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover opacity-22"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B1026]/85 via-[#0B1026]/78 to-[#0B1026]/95" />
      </div>

      <FloatingScore badge={floating} />

      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Stage Header Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#2F3870]/80 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#2F3870] bg-[#141A3B]/90 px-3 py-1.5 text-xs font-medium text-[#B2B5D6] transition-colors hover:border-[#F5C451]/60 hover:text-[#F1F0FA]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Map
            </button>
            <div>
              <p className="text-xs text-[#F5C451]">
                Level {realm.levelNumber} · {realm.gameTitle}
              </p>
              <h1 className="font-display text-xl font-semibold text-[#F1F0FA] sm:text-2xl">
                {realm.name}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-xs text-[#9EA3CC]">Score</span>
              <span className="font-mono-num text-xl font-semibold text-[#F5C451]">{score}</span>
            </div>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="cursor-pointer rounded-md p-2 text-[#B2B5D6] transition-colors hover:bg-[#1C2452] hover:text-[#F5C451]"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Loading / Error / Game Body */}
        {cluesLoading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#2F3870] bg-[#141A3B]/90 px-6 py-20 text-center">
            <div className="mb-4 h-9 w-9 animate-spin rounded-full border-2 border-[#F5C451]/25 border-t-[#F5C451]" />
            <h2 className="font-display text-xl font-semibold text-[#F1F0FA]">
              Entering {realm.name}...
            </h2>
            <p className="mt-1 text-sm text-[#B2B5D6]">
              Preparing vocabulary clues, examples, and challenges
            </p>
          </div>
        ) : cluesError ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#FB7185]/35 bg-[#2A1026]/80 px-6 py-14 text-center">
            <AlertCircle className="mb-3 h-8 w-8 text-[#FB7185]" />
            <h2 className="font-display text-xl font-semibold text-[#FECDD3]">
              Could not load realm challenges
            </h2>
            <p className="mt-1 max-w-md text-sm text-[#FDA4AF]">{cluesError}</p>
            <button
              type="button"
              onClick={loadClues}
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#F5C451] px-5 py-2.5 text-sm font-semibold text-[#1A1300] hover:bg-[#FBD46D]"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          </div>
        ) : realm.miniGame === 'matching' ? (
          <div className="rounded-2xl border border-[#2F3870] bg-[#141A3B]/92 p-5 sm:p-8">
            <MatchingGame
              words={words}
              muted={muted}
              onScoreDelta={handleScoreDelta}
              onFinish={handleFinish}
            />
          </div>
        ) : realm.miniGame === 'boss' ? (
          <BossBattleGame
            words={words}
            cluesByWord={cluesByWord}
            illustrationsByWord={illustrationsByWord}
            illustrationLoadingWord={illustrationLoadingWord}
            illustrationError={illustrationError}
            onRequestIllustration={handleRequestIllustration}
            muted={muted}
            onScoreDelta={handleScoreDelta}
            onFinish={handleFinish}
          />
        ) : (
          <QuizRealmGame
            mode={realm.miniGame}
            words={words}
            cluesByWord={cluesByWord}
            illustrationsByWord={illustrationsByWord}
            illustrationLoadingWord={illustrationLoadingWord}
            illustrationError={illustrationError}
            onRequestIllustration={handleRequestIllustration}
            muted={muted}
            onScoreDelta={handleScoreDelta}
            onFinish={handleFinish}
          />
        )}
      </div>
    </div>
  );
}
