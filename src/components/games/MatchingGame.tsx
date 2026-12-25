import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Clock, Eye, Volume2 } from 'lucide-react';
import {
  CORRECT_POINTS,
  HINT_PENALTY,
  WRONG_PENALTY,
  shuffle,
} from '../../lib/gameLogic';
import {
  playHintSound,
  playMatchSound,
  playTickSound,
  playWrongSound,
  speakEnglishWord,
} from '../../lib/sound';
import type { VocabEntry } from '../../types';

interface MatchingGameProps {
  words: VocabEntry[];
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

const MATCH_TIME_SECONDS = 90;

export function MatchingGame({ words, muted, onScoreDelta, onFinish }: MatchingGameProps) {
  // Split into 2 waves of 5 pairs each so cards stay large, crisp, and mobile-friendly!
  const waves = useMemo(() => {
    const first = words.slice(0, Math.min(5, words.length));
    const second = words.slice(5, Math.min(10, words.length));
    return second.length > 0 ? [first, second] : [first];
  }, [words]);

  const [waveIdx, setWaveIdx] = useState(0);
  const currentWave = waves[waveIdx];

  const [shuffledThai, setShuffledThai] = useState<VocabEntry[]>(() => shuffle(currentWave));
  const [selectedEn, setSelectedEn] = useState<string | null>(null);
  const [draggedEn, setDraggedEn] = useState<string | null>(null);
  const [matchedWords, setMatchedWords] = useState<string[]>([]);
  const [hintPair, setHintPair] = useState<string | null>(null);
  const [wrongFlash, setWrongFlash] = useState<{ en?: string; th?: string } | null>(null);
  const [timeLeft, setTimeLeft] = useState(MATCH_TIME_SECONDS);

  const correctRef = useRef(0);
  const wrongRef = useRef(0);
  const hintsRef = useRef(0);
  const finishedRef = useRef(false);

  useEffect(() => {
    setShuffledThai(shuffle(currentWave));
    setSelectedEn(null);
    setHintPair(null);
  }, [currentWave]);

  useEffect(() => {
    if (finishedRef.current) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          if (!finishedRef.current) {
            finishedRef.current = true;
            onFinish({
              correctCount: correctRef.current,
              wrongCount: wrongRef.current,
              hintsUsed: hintsRef.current,
              bonusPoints: 0,
              victory: correctRef.current >= Math.ceil(words.length * 0.5),
            });
          }
          return 0;
        }
        if (prev <= 11) playTickSound(muted);
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [muted, onFinish, words.length]);

  const attemptPair = (enWord: string, thaiWord: string) => {
    if (matchedWords.includes(enWord) || matchedWords.includes(thaiWord) || finishedRef.current) {
      return;
    }

    if (enWord === thaiWord) {
      playMatchSound(muted);
      speakEnglishWord(enWord, muted);
      correctRef.current += 1;
      onScoreDelta(CORRECT_POINTS, `+${CORRECT_POINTS}`, 'positive');

      const nextMatched = [...matchedWords, enWord];
      setMatchedWords(nextMatched);
      setSelectedEn(null);
      if (hintPair === enWord) setHintPair(null);

      // Check wave clear
      const waveDone = currentWave.every((w) => nextMatched.includes(w.word));
      if (waveDone) {
        if (waveIdx + 1 < waves.length) {
          window.setTimeout(() => {
            setWaveIdx((w) => w + 1);
          }, 420);
        } else {
          finishedRef.current = true;
          const timeBonus = Math.min(25, Math.floor(timeLeft / 3));
          if (timeBonus > 0) {
            onScoreDelta(timeBonus, `+${timeBonus} Time Bonus`, 'gold');
          }
          window.setTimeout(() => {
            onFinish({
              correctCount: correctRef.current,
              wrongCount: wrongRef.current,
              hintsUsed: hintsRef.current,
              bonusPoints: timeBonus,
              victory: true,
            });
          }, 500);
        }
      }
    } else {
      playWrongSound(muted);
      wrongRef.current += 1;
      onScoreDelta(-WRONG_PENALTY, `−${WRONG_PENALTY}`, 'negative');
      setWrongFlash({ en: enWord, th: thaiWord });
      setSelectedEn(null);
      window.setTimeout(() => setWrongFlash(null), 380);
    }
  };

  const handleUseHint = () => {
    const remaining = currentWave.filter((w) => !matchedWords.includes(w.word));
    if (remaining.length === 0) return;
    playHintSound(muted);
    hintsRef.current += 1;
    onScoreDelta(-HINT_PENALTY, `−${HINT_PENALTY} Hint`, 'gold');
    setHintPair(remaining[0].word);
    setSelectedEn(remaining[0].word);
  };

  const timerPct = Math.round((timeLeft / MATCH_TIME_SECONDS) * 100);
  const urgent = timeLeft <= 15;

  return (
    <div className="space-y-6">
      {/* Wave & Timer Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="text-sm text-[#B2B5D6]">
          Wave <span className="font-mono-num font-semibold text-[#F1F0FA]">{waveIdx + 1}/{waves.length}</span>
          <span className="mx-2 text-[#47518F]">·</span>
          Matched <span className="font-mono-num font-semibold text-[#34D399]">{matchedWords.length}/{words.length}</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleUseHint}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#3B4689] bg-[#1B224D] px-3 py-1.5 text-xs font-medium text-[#FDE68A] transition-colors hover:border-[#F5C451]/60"
          >
            <Eye className="h-3.5 w-3.5" />
            Highlight Pair (−{HINT_PENALTY})
          </button>

          <div
            className={`flex items-center gap-1.5 font-mono-num text-base font-semibold ${
              urgent ? 'text-[#FB7185]' : 'text-[#F5C451]'
            }`}
          >
            <Clock className="h-4 w-4" />
            {timeLeft}s
          </div>
        </div>
      </div>

      {/* Timer Bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0B1026]">
        <div
          className={`h-full transition-transform duration-500 ${
            urgent ? 'bg-[#FB7185]' : 'bg-gradient-to-r from-[#8B5CF6] to-[#F5C451]'
          }`}
          style={{ transform: `translateX(-${100 - timerPct}%)` }}
        />
      </div>

      <p className="text-center text-xs text-[#9EA3CC]">
        คลิกจับคู่คำศัพท์อังกฤษกับคำแปลภาษาไทย หรือ <span className="text-[#FDE68A]">ลากคำศัพท์ไปวางบนคำแปล</span>
      </p>

      {/* Two-Column Matching Board */}
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
        {/* English Column */}
        <div className="space-y-2.5">
          <p className="text-xs font-medium text-[#9EA3CC]">English Words</p>
          {currentWave.map((item) => {
            const isMatched = matchedWords.includes(item.word);
            const isSelected = selectedEn === item.word;
            const isHinted = hintPair === item.word;
            const isWrong = wrongFlash?.en === item.word;

            return (
              <div
                key={item.word}
                draggable={!isMatched}
                onDragStart={() => {
                  setDraggedEn(item.word);
                  setSelectedEn(item.word);
                }}
                onDragEnd={() => setDraggedEn(null)}
                onClick={() => {
                  if (isMatched) return;
                  setSelectedEn((prev) => (prev === item.word ? null : item.word));
                  speakEnglishWord(item.word, muted);
                }}
                role="button"
                tabIndex={isMatched ? -1 : 0}
                onKeyDown={(e) => {
                  if (isMatched) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedEn((prev) => (prev === item.word ? null : item.word));
                    speakEnglishWord(item.word, muted);
                  }
                }}
                className={`flex min-h-[54px] items-center justify-between rounded-xl border px-4 py-3 text-left transition-all ${
                  isMatched
                    ? 'border-[#34D399]/30 bg-[#064E3B]/25 text-[#6EE7B7] opacity-70'
                    : isWrong
                      ? 'animate-player-hurt border-[#FB7185] bg-[#4C0519]/60 text-[#FECDD3]'
                      : isSelected || isHinted
                        ? 'cursor-pointer border-[#F5C451] bg-[#2D2558] text-[#FDE68A] shadow-[0_0_0_1px_rgba(245,196,81,0.35)]'
                        : 'cursor-pointer border-[#2F3870] bg-[#182049] text-[#F1F0FA] hover:border-[#8B5CF6]'
                }`}
              >
                <span className="font-display text-lg font-medium">{item.word}</span>
                {isMatched ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34D399]" />
                ) : (
                  <Volume2 className="h-4 w-4 shrink-0 text-[#9EA3CC]" />
                )}
              </div>
            );
          })}
        </div>

        {/* Thai Column */}
        <div className="space-y-2.5">
          <p className="text-xs font-medium text-[#9EA3CC]">Thai Meanings</p>
          {shuffledThai.map((item) => {
            const isMatched = matchedWords.includes(item.word);
            const isHinted = hintPair === item.word;
            const isWrong = wrongFlash?.th === item.word;

            return (
              <button
                key={item.word}
                type="button"
                disabled={isMatched}
                onDragOver={(e) => {
                  if (!isMatched) e.preventDefault();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (draggedEn && !isMatched) {
                    attemptPair(draggedEn, item.word);
                    setDraggedEn(null);
                  }
                }}
                onClick={() => {
                  if (isMatched || !selectedEn) return;
                  attemptPair(selectedEn, item.word);
                }}
                className={`flex min-h-[54px] w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all sm:text-base ${
                  isMatched
                    ? 'border-[#34D399]/30 bg-[#064E3B]/25 text-[#6EE7B7] opacity-70'
                    : isWrong
                      ? 'animate-player-hurt border-[#FB7185] bg-[#4C0519]/60 text-[#FECDD3]'
                      : isHinted
                        ? 'cursor-pointer border-[#F5C451] bg-[#2D2558] text-[#FDE68A]'
                        : selectedEn
                          ? 'cursor-pointer border-[#4F5BAA] bg-[#1D2554] text-[#F1F0FA] hover:border-[#F5C451]'
                          : 'cursor-pointer border-[#2F3870] bg-[#151B3E] text-[#D8DAF0]'
                }`}
              >
                <span className="line-clamp-2">{item.thai}</span>
                {isMatched && <CheckCircle2 className="ml-2 h-4 w-4 shrink-0 text-[#34D399]" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
