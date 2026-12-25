import { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, Heart, ShieldAlert, Swords, Volume2, ArrowRight } from 'lucide-react';
import { REALM_IMAGES } from '../../data/realms';
import {
  CORRECT_POINTS,
  HINT_PENALTY,
  WRONG_PENALTY,
  buildChoices,
} from '../../lib/gameLogic';
import {
  playAttackSound,
  playHintSound,
  playPlayerHurtSound,
  speakEnglishWord,
} from '../../lib/sound';
import type { SceneIllustration, VocabEntry, WordClue } from '../../types';
import { WordIllustration } from '../WordIllustration';

interface BossBattleGameProps {
  words: VocabEntry[];
  cluesByWord: Record<string, WordClue>;
  illustrationsByWord: Record<string, SceneIllustration>;
  illustrationLoadingWord: string | null;
  illustrationError: string | null;
  onRequestIllustration: (entry: VocabEntry, clue: WordClue | null) => void;
  muted: boolean;
  onScoreDelta: (delta: number, label: string, tone: 'positive' | 'negative' | 'gold') => void;
  onFinish: (stats: {
    correctCount: number;
    wrongCount: number;
    hintsUsed: number;
    bonusPoints: number;
    victory: boolean;
  }) => void;
}

const MAX_BOSS_HP = 100;
const MAX_PLAYER_HP = 5;

export function BossBattleGame({
  words,
  cluesByWord,
  illustrationsByWord,
  illustrationLoadingWord,
  illustrationError,
  onRequestIllustration,
  muted,
  onScoreDelta,
  onFinish,
}: BossBattleGameProps) {
  const [index, setIndex] = useState(0);
  const [bossHp, setBossHp] = useState(MAX_BOSS_HP);
  const [playerHp, setPlayerHp] = useState(MAX_PLAYER_HP);
  const [eliminated, setEliminated] = useState<string[]>([]);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [answeredCorrectly, setAnsweredCorrectly] = useState(false);
  const [bossHit, setBossHit] = useState(false);
  const [playerHurt, setPlayerHurt] = useState(false);
  const [streak, setStreak] = useState(0);
  const [battleLog, setBattleLog] = useState('The Lexicon Guardian awaits your first strike!');

  const correctRef = useRef(0);
  const wrongRef = useRef(0);
  const hintsRef = useRef(0);
  const bonusRef = useRef(0);

  const current = words[index];
  const clue = current ? cluesByWord[current.word.toLowerCase()] || null : null;
  const choices = useMemo(() => (current ? buildChoices(current, 4) : []), [current]);

  const dmgPerHit = Math.ceil(MAX_BOSS_HP / Math.max(1, words.length - 1));

  useEffect(() => {
    setEliminated([]);
    setSelectedChoice(null);
    setAnsweredCorrectly(false);
  }, [index]);

  if (!current) return null;

  const bossPct = Math.max(0, Math.round((bossHp / MAX_BOSS_HP) * 100));

  const handleUseHint = () => {
    if (answeredCorrectly) return;
    const wrongChoices = choices.filter(
      (c) => c.word !== current.word && !eliminated.includes(c.word),
    );
    if (wrongChoices.length === 0) return;

    playHintSound(muted);
    hintsRef.current += 1;
    onScoreDelta(-HINT_PENALTY, `−${HINT_PENALTY} Hint`, 'gold');
    const toRemove = wrongChoices.slice(0, 2).map((c) => c.word);
    setEliminated((prev) => [...prev, ...toRemove]);
    setBattleLog('Arcane Insight banished distracting runes!');
  };

  const handleSelect = (choice: VocabEntry) => {
    if (answeredCorrectly || eliminated.includes(choice.word)) return;
    setSelectedChoice(choice.word);

    if (choice.word === current.word) {
      playAttackSound(muted);
      speakEnglishWord(current.word, muted);
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      const streakBonus = nextStreak >= 3 ? 5 : 0;
      const damage = dmgPerHit + (streakBonus > 0 ? 4 : 0);
      const nextBossHp = Math.max(0, bossHp - damage);

      setBossHp(nextBossHp);
      setBossHit(true);
      window.setTimeout(() => setBossHit(false), 450);

      correctRef.current += 1;
      bonusRef.current += streakBonus;
      onScoreDelta(
        CORRECT_POINTS + streakBonus,
        streakBonus > 0 ? `CRITICAL +${CORRECT_POINTS + streakBonus}!` : `+${CORRECT_POINTS} Strike!`,
        streakBonus > 0 ? 'gold' : 'positive',
      );
      setBattleLog(
        streakBonus > 0
          ? `Critical Strike! Combo ×${nextStreak} dealt ${damage} damage!`
          : `Direct Hit! You dealt ${damage} damage to the Guardian!`,
      );
      setAnsweredCorrectly(true);
      onRequestIllustration(current, clue);

      if (nextBossHp <= 0) {
        window.setTimeout(() => {
          onFinish({
            correctCount: correctRef.current,
            wrongCount: wrongRef.current,
            hintsUsed: hintsRef.current,
            bonusPoints: bonusRef.current,
            victory: true,
          });
        }, 1400);
      }
    } else {
      playPlayerHurtSound(muted);
      setStreak(0);
      wrongRef.current += 1;
      const nextHp = Math.max(0, playerHp - 1);
      setPlayerHp(nextHp);
      setPlayerHurt(true);
      window.setTimeout(() => setPlayerHurt(false), 400);
      onScoreDelta(-WRONG_PENALTY, `−${WRONG_PENALTY} Hit`, 'negative');
      setEliminated((prev) => [...prev, choice.word]);
      setBattleLog('The Guardian countered your wrong guess! −1 Heart.');

      if (nextHp <= 0) {
        window.setTimeout(() => {
          onFinish({
            correctCount: correctRef.current,
            wrongCount: wrongRef.current,
            hintsUsed: hintsRef.current,
            bonusPoints: bonusRef.current,
            victory: false,
          });
        }, 700);
      }
    }
  };

  const handleNext = () => {
    if (bossHp <= 0) {
      onFinish({
        correctCount: correctRef.current,
        wrongCount: wrongRef.current,
        hintsUsed: hintsRef.current,
        bonusPoints: bonusRef.current,
        victory: true,
      });
      return;
    }

    if (index + 1 >= words.length) {
      onFinish({
        correctCount: correctRef.current,
        wrongCount: wrongRef.current,
        hintsUsed: hintsRef.current,
        bonusPoints: bonusRef.current,
        victory: bossHp <= 30 || correctRef.current >= Math.ceil(words.length * 0.6),
      });
      return;
    }
    setIndex((prev) => prev + 1);
  };

  const illustration = illustrationsByWord[current.word.toLowerCase()] || null;

  return (
    <div className="space-y-6">
      {/* Boss Arena Status */}
      <div
        className={`grid items-center gap-5 rounded-2xl border border-[#4C3F86] bg-[#121638]/95 p-5 sm:grid-cols-12 ${
          playerHurt ? 'animate-player-hurt border-[#FB7185]' : ''
        }`}
      >
        <div className="flex justify-center sm:col-span-3">
          <div
            className={`relative h-28 w-28 overflow-hidden rounded-2xl border-2 border-[#F5C451]/60 bg-[#0B1026] shadow-[0_0_24px_rgba(139,92,246,0.35)] sm:h-32 sm:w-32 ${
              bossHit ? 'animate-boss-hit' : ''
            }`}
          >
            <img
              src={REALM_IMAGES.boss}
              alt="The Lexicon Guardian boss"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="space-y-3 sm:col-span-9">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#F5C451]">
                The Lexicon Guardian
              </h2>
              <p className="text-xs text-[#A78BFA]">
                Round {index + 1}/{words.length} · Difficulty: {current.difficulty}
              </p>
            </div>
            <span className="font-mono-num text-sm font-semibold text-[#FB7185]">
              HP {bossHp}/{MAX_BOSS_HP}
            </span>
          </div>

          <div className="h-3 w-full overflow-hidden rounded-full bg-[#090D20]">
            <div
              className="h-full bg-gradient-to-r from-[#DC2626] via-[#F59E0B] to-[#F5C451] transition-transform duration-300"
              style={{ transform: `translateX(-${100 - bossPct}%)` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-1.5" aria-label={`Player HP: ${playerHp} of ${MAX_PLAYER_HP}`}>
              <span className="mr-1 text-xs text-[#B2B5D6]">Your HP</span>
              {Array.from({ length: MAX_PLAYER_HP }).map((_, i) => (
                <Heart
                  key={i}
                  className={`h-4 w-4 ${
                    i < playerHp ? 'fill-[#FB7185] text-[#FB7185]' : 'text-[#3B4689]'
                  }`}
                />
              ))}
            </div>
            <p className="text-xs text-[#FDE68A]">{battleLog}</p>
          </div>
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-2xl border border-[#2F3870] bg-[#141A3B]/95 p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A78BFA]">
            <Swords className="h-3.5 w-3.5" />
            Choose the word that matches the clue
          </span>
          {!answeredCorrectly && (
            <button
              type="button"
              onClick={handleUseHint}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#3B4689] bg-[#1B224D] px-3 py-1.5 text-xs font-medium text-[#FDE68A] transition-colors hover:border-[#F5C451]/60"
            >
              <Eye className="h-3.5 w-3.5" />
              Banish 2 (−{HINT_PENALTY})
            </button>
          )}
        </div>

        <div className="space-y-3 border-t border-b border-[#262E5F] py-5">
          <div>
            <p className="text-xs text-[#9EA3CC]">English Clue</p>
            <p className="mt-1 text-base leading-relaxed text-[#F1F0FA] sm:text-lg">
              {clue?.definitionEn || `Meaning: ${current.thai}`}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#9EA3CC]">Thai Explanation</p>
            <p className="mt-1 text-sm leading-relaxed text-[#C4B5FD] sm:text-base">
              {clue?.definitionTh || current.thai}
            </p>
          </div>
        </div>

        {/* 4 Choice Buttons */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {choices.map((choice) => {
            const isEliminated = eliminated.includes(choice.word);
            const isRight = answeredCorrectly && choice.word === current.word;
            const isWrongPick = selectedChoice === choice.word && choice.word !== current.word;

            return (
              <button
                key={choice.word}
                type="button"
                disabled={answeredCorrectly || isEliminated || playerHp <= 0}
                onClick={() => handleSelect(choice)}
                className={`flex min-h-[56px] cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-left transition-all ${
                  isRight
                    ? 'border-[#34D399] bg-[#064E3B]/45 text-[#6EE7B7]'
                    : isWrongPick || isEliminated
                      ? 'cursor-not-allowed border-[#262E5F] bg-[#0E1330]/60 text-[#666C99] line-through opacity-55'
                      : 'border-[#36407A] bg-[#1B224D] text-[#F1F0FA] hover:border-[#F5C451] hover:bg-[#232B5E]'
                }`}
              >
                <span className="font-display text-lg font-medium">{choice.word}</span>
                {isWrongPick && <ShieldAlert className="h-4 w-4 text-[#FB7185]" />}
              </button>
            );
          })}
        </div>

        {/* Post-Strike Reveal */}
        {answeredCorrectly && (
          <div className="animate-realm-enter mt-6 grid items-center gap-5 border-t border-[#262E5F] pt-6 md:grid-cols-12">
            <div className="md:col-span-5">
              <WordIllustration
                word={current.word}
                illustration={illustration}
                loading={illustrationLoadingWord === current.word.toLowerCase()}
                error={illustrationError}
                onRetry={() => onRequestIllustration(current, clue)}
              />
            </div>
            <div className="space-y-3 md:col-span-7">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-2xl font-semibold text-[#F5C451]">
                  {current.word}
                </h3>
                <button
                  type="button"
                  onClick={() => speakEnglishWord(current.word, muted)}
                  aria-label={`Pronounce ${current.word}`}
                  className="cursor-pointer rounded-md p-1.5 text-[#A78BFA] hover:bg-[#1C2452] hover:text-[#F5C451]"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
              <p className="text-lg font-semibold text-[#34D399]">{current.thai}</p>
              {clue?.exampleEn && (
                <p className="text-sm text-[#D8DAF0]">"{clue.exampleEn}"</p>
              )}
              {bossHp > 0 && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#F5C451] px-5 py-2.5 text-sm font-semibold text-[#1A1300] hover:bg-[#FBD46D]"
                  >
                    <span>Next Strike</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
