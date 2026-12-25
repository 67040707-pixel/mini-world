import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Eye, Volume2, XCircle } from 'lucide-react';
import {
  CORRECT_POINTS,
  HINT_PENALTY,
  WRONG_PENALTY,
  buildChoices,
  maskClozeSentence,
} from '../../lib/gameLogic';
import {
  playCorrectSound,
  playHintSound,
  playTickSound,
  playWrongSound,
  speakEnglishWord,
} from '../../lib/sound';
import type { MiniGameType, SceneIllustration, VocabEntry, WordClue } from '../../types';
import { WordIllustration } from '../WordIllustration';

interface QuizRealmGameProps {
  mode: Extract<MiniGameType, 'detective' | 'speed' | 'sentence'>;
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

const SPEED_SECONDS = 12;

export function QuizRealmGame({
  mode,
  words,
  cluesByWord,
  illustrationsByWord,
  illustrationLoadingWord,
  illustrationError,
  onRequestIllustration,
  muted,
  onScoreDelta,
  onFinish,
}: QuizRealmGameProps) {
  const [index, setIndex] = useState(0);
  const [eliminated, setEliminated] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [wrongPick, setWrongPick] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(SPEED_SECONDS);

  const correctRef = useRef(0);
  const wrongRef = useRef(0);
  const hintsRef = useRef(0);
  const bonusRef = useRef(0);

  const current = words[index];
  const clue = current ? cluesByWord[current.word.toLowerCase()] || null : null;
  const choices = useMemo(() => (current ? buildChoices(current, 4) : []), [current]);

  useEffect(() => {
    setEliminated([]);
    setSolved(false);
    setTimedOut(false);
    setWrongPick(null);
    setTimeLeft(SPEED_SECONDS);
  }, [index]);

  // Speed Challenge per-question timer
  useEffect(() => {
    if (mode !== 'speed' || solved || timedOut) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setTimedOut(true);
          wrongRef.current += 1;
          playWrongSound(muted);
          onScoreDelta(-WRONG_PENALTY, `Time's up −${WRONG_PENALTY}`, 'negative');
          return 0;
        }
        if (prev <= 4) playTickSound(muted);
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, muted, onScoreDelta, solved, timedOut, index]);

  if (!current) return null;

  const handleUseHint = () => {
    if (solved || timedOut) return;
    const wrongChoices = choices.filter(
      (c) => c.word !== current.word && !eliminated.includes(c.word),
    );
    if (wrongChoices.length === 0) return;

    playHintSound(muted);
    hintsRef.current += 1;
    onScoreDelta(-HINT_PENALTY, `−${HINT_PENALTY} Hint`, 'gold');
    setEliminated((prev) => [...prev, ...wrongChoices.slice(0, 2).map((c) => c.word)]);
  };

  const handlePick = (choice: VocabEntry) => {
    if (solved || timedOut || eliminated.includes(choice.word)) return;

    if (choice.word === current.word) {
      playCorrectSound(muted);
      speakEnglishWord(current.word, muted);
      correctRef.current += 1;

      const speedBonus = mode === 'speed' ? Math.max(0, Math.floor((timeLeft / SPEED_SECONDS) * 8)) : 0;
      bonusRef.current += speedBonus;
      onScoreDelta(
        CORRECT_POINTS + speedBonus,
        speedBonus > 0 ? `+${CORRECT_POINTS} (+${speedBonus} Fast)` : `+${CORRECT_POINTS}`,
        speedBonus > 0 ? 'gold' : 'positive',
      );
      setSolved(true);
      onRequestIllustration(current, clue);
    } else {
      playWrongSound(muted);
      wrongRef.current += 1;
      setWrongPick(choice.word);
      onScoreDelta(-WRONG_PENALTY, `−${WRONG_PENALTY}`, 'negative');
      setEliminated((prev) => [...prev, choice.word]);
      window.setTimeout(() => setWrongPick(null), 350);
    }
  };

  const handleNext = () => {
    if (index + 1 >= words.length) {
      onFinish({
        correctCount: correctRef.current,
        wrongCount: wrongRef.current,
        hintsUsed: hintsRef.current,
        bonusPoints: bonusRef.current,
        victory: correctRef.current >= Math.ceil(words.length * 0.5),
      });
    } else {
      setIndex((i) => i + 1);
    }
  };

  const illustration = illustrationsByWord[current.word.toLowerCase()] || null;
  const speedPct = Math.round((timeLeft / SPEED_SECONDS) * 100);
  const progressPct = Math.round(((index + (solved || timedOut ? 1 : 0)) / words.length) * 100);
  const clozeSentence = maskClozeSentence(clue, current.word);

  return (
    <div className="space-y-6">
      {/* Round Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="text-sm text-[#B2B5D6]">
          Question{' '}
          <span className="font-mono-num font-semibold text-[#F1F0FA]">
            {index + 1}/{words.length}
          </span>
          <span className="mx-2 text-[#47518F]">·</span>
          <span>{current.difficulty}</span>
          {clue?.partOfSpeech && (
            <>
              <span className="mx-2 text-[#47518F]">·</span>
              <span>{clue.partOfSpeech}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          {!solved && !timedOut && (
            <button
              type="button"
              onClick={handleUseHint}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#3B4689] bg-[#1B224D] px-3 py-1.5 text-xs font-medium text-[#FDE68A] transition-colors hover:border-[#F5C451]/60"
            >
              <Eye className="h-3.5 w-3.5" />
              Hint (−{HINT_PENALTY})
            </button>
          )}
          {mode === 'speed' && !solved && !timedOut && (
            <span
              className={`inline-flex items-center gap-1 font-mono-num text-base font-semibold ${
                timeLeft <= 4 ? 'text-[#FB7185]' : 'text-[#F5C451]'
              }`}
            >
              <Clock className="h-4 w-4" />
              {timeLeft}s
            </span>
          )}
        </div>
      </div>

      {/* Progress / Timer Bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0B1026]">
        <div
          className={`h-full transition-transform duration-300 ${
            mode === 'speed'
              ? timeLeft <= 4
                ? 'bg-[#FB7185]'
                : 'bg-gradient-to-r from-[#60A5FA] to-[#F5C451]'
              : 'bg-gradient-to-r from-[#8B5CF6] to-[#F5C451]'
          }`}
          style={{
            transform: `translateX(-${100 - (mode === 'speed' && !solved && !timedOut ? speedPct : progressPct)}%)`,
          }}
        />
      </div>

      {/* Prompt Card */}
      <div className="rounded-2xl border border-[#2F3870] bg-[#141A3B]/95 p-6 sm:p-8">
        {mode === 'sentence' ? (
          <div className="space-y-4">
            <p className="text-xs font-medium text-[#F5C451]">
              Fill in the blank to complete the sentence
            </p>
            <p className="font-display text-2xl leading-relaxed text-[#F1F0FA] sm:text-3xl">
              {clozeSentence}
            </p>
            {clue?.exampleTh && (
              <p className="text-sm text-[#B2B5D6]">
                บริบท: {clue.exampleTh}
              </p>
            )}
          </div>
        ) : mode === 'speed' ? (
          <div className="space-y-3 text-center">
            <p className="text-xs font-medium text-[#60A5FA]">
              Quick! Which English word matches this meaning?
            </p>
            <p className="font-display text-2xl font-semibold text-[#F1F0FA] sm:text-3xl">
              {current.thai}
            </p>
            {clue?.definitionEn && (
              <p className="mx-auto max-w-xl text-sm text-[#B2B5D6]">{clue.definitionEn}</p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <p className="text-xs font-medium text-[#34D399]">Definition (English)</p>
              <p className="mt-1 text-lg leading-relaxed text-[#F1F0FA] sm:text-xl">
                {clue?.definitionEn || `Find the English word meaning "${current.thai}".`}
              </p>
            </div>
            <div className="border-t border-[#262E5F] pt-4">
              <p className="text-xs font-medium text-[#A78BFA]">Definition (Thai)</p>
              <p className="mt-1 text-base leading-relaxed text-[#D8DAF0] sm:text-lg">
                {clue?.definitionTh || current.thai}
              </p>
            </div>
          </div>
        )}

        {/* 4 Choice Options */}
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          {choices.map((choice) => {
            const isEliminated = eliminated.includes(choice.word);
            const isRight = (solved || timedOut) && choice.word === current.word;
            const isShaking = wrongPick === choice.word;

            return (
              <button
                key={choice.word}
                type="button"
                disabled={solved || timedOut || isEliminated}
                onClick={() => handlePick(choice)}
                className={`flex min-h-[60px] cursor-pointer items-center justify-between rounded-xl border px-5 py-3.5 text-left transition-all ${
                  isRight
                    ? 'border-[#34D399] bg-[#064E3B]/45 text-[#6EE7B7]'
                    : isShaking
                      ? 'animate-player-hurt border-[#FB7185] bg-[#4C0519]/60 text-[#FECDD3]'
                      : isEliminated
                        ? 'cursor-not-allowed border-[#262E5F] bg-[#0E1330]/55 text-[#666C99] line-through opacity-55'
                        : 'border-[#36407A] bg-[#1B224D] text-[#F1F0FA] hover:border-[#F5C451] hover:bg-[#232B5E]'
                }`}
              >
                <span className="font-display text-lg font-medium">{choice.word}</span>
                {isRight && <CheckCircle2 className="h-5 w-5 shrink-0 text-[#34D399]" />}
                {isEliminated && !isRight && <XCircle className="h-4 w-4 shrink-0 text-[#666C99]" />}
              </button>
            );
          })}
        </div>

        {/* Post-Answer Reveal */}
        {(solved || timedOut) && (
          <div className="animate-realm-enter mt-7 grid items-center gap-6 border-t border-[#262E5F] pt-6 md:grid-cols-12">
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
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="font-display text-3xl font-semibold text-[#F5C451]">
                  {current.word}
                </h3>
                {clue?.phonetic && (
                  <span className="font-mono-num text-sm text-[#9EA3CC]">{clue.phonetic}</span>
                )}
                <button
                  type="button"
                  onClick={() => speakEnglishWord(current.word, muted)}
                  aria-label={`Listen to ${current.word}`}
                  className="cursor-pointer rounded-md p-1.5 text-[#A78BFA] hover:bg-[#1C2452] hover:text-[#F5C451]"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>

              <p className="text-xl font-semibold text-[#34D399]">{current.thai}</p>

              {clue?.exampleEn && (
                <div className="border-t border-[#262E5F] pt-3 text-sm">
                  <p className="text-[#F1F0FA]">"{clue.exampleEn}"</p>
                  {clue.exampleTh && (
                    <p className="mt-1 text-[#B2B5D6]">{clue.exampleTh}</p>
                  )}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[#F5C451] px-5 py-2.5 text-sm font-semibold text-[#1A1300] hover:bg-[#FBD46D]"
                >
                  <span>{index + 1 >= words.length ? 'Claim Rewards' : 'Next Word'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
