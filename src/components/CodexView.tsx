import { useMemo, useState } from 'react';
import { CheckCircle2, Search, Volume2, X } from 'lucide-react';
import { VOCABULARY_LETTERS, VOCABULARY_LIST } from '../data/vocabulary';
import { speakEnglishWord } from '../lib/sound';
import type { DifficultyLevel, LearnedWordCache } from '../types';

interface CodexViewProps {
  learnedWords: Record<string, LearnedWordCache>;
  muted: boolean;
}

export function CodexView({ learnedWords, muted }: CodexViewProps) {
  const [query, setQuery] = useState('');
  const [letter, setLetter] = useState<string>('ALL');
  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'ALL'>('ALL');
  const [onlyLearned, setOnlyLearned] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VOCABULARY_LIST.filter((entry) => {
      const isLearned = Boolean(learnedWords[entry.word.toLowerCase()]);
      if (onlyLearned && !isLearned) return false;
      if (letter !== 'ALL' && entry.word[0].toUpperCase() !== letter) return false;
      if (difficulty !== 'ALL' && entry.difficulty !== difficulty) return false;
      if (!q) return true;
      return entry.word.toLowerCase().includes(q) || entry.thai.toLowerCase().includes(q);
    });
  }, [difficulty, learnedWords, letter, onlyLearned, query]);

  return (
    <div className="animate-realm-enter mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-col gap-4 border-b border-[#2F3870] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#F5C451]">
            Vocabulary Codex · {Object.keys(learnedWords).length}/{VOCABULARY_LIST.length} Discovered
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#F1F0FA]">
            The Grand Lexicon
          </h1>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9EA3CC]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search English or Thai..."
            className="w-full rounded-lg border border-[#36407A] bg-[#141A3B] py-2 pl-9 pr-8 text-sm text-[#F1F0FA] placeholder:text-[#7E84B5] focus:border-[#F5C451] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-[#9EA3CC] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'Easy', 'Medium', 'Hard'] as const).map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setDifficulty(tier)}
              className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                difficulty === tier
                  ? 'bg-[#F5C451] text-[#1A1300]'
                  : 'bg-[#182049] text-[#B2B5D6] hover:text-white'
              }`}
            >
              {tier === 'ALL' ? 'All Levels' : tier}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setOnlyLearned((v) => !v)}
          className={`cursor-pointer whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
            onlyLearned
              ? 'border-[#34D399]/60 bg-[#064E3B]/40 text-[#6EE7B7]'
              : 'border-[#2F3870] bg-[#141A3B] text-[#B2B5D6] hover:text-white'
          }`}
        >
          Discovered Only
        </button>
      </div>

      <div className="mb-5 flex flex-wrap gap-1">
        <button
          type="button"
          onClick={() => setLetter('ALL')}
          className={`cursor-pointer rounded px-2 py-1 text-xs font-medium ${
            letter === 'ALL' ? 'bg-[#8B5CF6] text-white' : 'bg-[#141A3B] text-[#9EA3CC] hover:text-white'
          }`}
        >
          All
        </button>
        {VOCABULARY_LETTERS.map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => setLetter(ch)}
            className={`cursor-pointer rounded px-2 py-1 font-mono-num text-xs font-medium ${
              letter === ch ? 'bg-[#8B5CF6] text-white' : 'bg-[#141A3B] text-[#9EA3CC] hover:text-white'
            }`}
          >
            {ch}
          </button>
        ))}
      </div>

      <p className="mb-3 text-xs text-[#9EA3CC]">
        Showing <span className="font-mono-num text-[#F1F0FA]">{filtered.length}</span> words
      </p>

      {/* Word Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#2F3870] bg-[#141A3B] px-6 py-16 text-center text-sm text-[#9EA3CC]">
          No vocabulary words match your filters.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((entry) => {
            const cached = learnedWords[entry.word.toLowerCase()];
            return (
              <article
                key={entry.word}
                className={`rounded-xl border p-4 ${
                  cached
                    ? 'border-[#34D399]/35 bg-[#151D43]'
                    : 'border-[#262E5F] bg-[#121736]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-lg font-semibold text-[#F1F0FA]">
                        {entry.word}
                      </h2>
                      <button
                        type="button"
                        onClick={() => speakEnglishWord(entry.word, muted)}
                        aria-label={`Pronounce ${entry.word}`}
                        className="cursor-pointer rounded p-1 text-[#A78BFA] hover:bg-[#1C2452] hover:text-[#F5C451]"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-[#9EA3CC]">
                      {entry.difficulty}
                      {cached?.partOfSpeech ? ` · ${cached.partOfSpeech}` : ''}
                      {cached?.phonetic ? ` · ${cached.phonetic}` : ''}
                    </p>
                  </div>
                  {cached && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34D399]" />}
                </div>

                <p className="mt-2 text-sm font-medium text-[#34D399]">{entry.thai}</p>

                {cached?.definitionEn && (
                  <p className="mt-2 border-t border-[#232A56] pt-2 text-xs leading-relaxed text-[#B2B5D6]">
                    {cached.definitionEn}
                  </p>
                )}
                {cached?.exampleEn && (
                  <p className="mt-1 text-xs italic text-[#8E93BF]">"{cached.exampleEn}"</p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
