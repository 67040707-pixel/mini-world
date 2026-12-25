import { useState } from 'react';
import {
  Anchor,
  Castle,
  Compass,
  Crown,
  Gem,
  RotateCcw,
  Swords,
  Trees,
  Zap,
  Check,
} from 'lucide-react';
import { ACHIEVEMENTS, REALMS, getPlayerTitle } from '../data/realms';
import { VOCABULARY_LIST } from '../data/vocabulary';
import { getLevelFromExp } from '../lib/gameLogic';
import type { AchievementDef, PlayerProgress } from '../types';

interface ProfileViewProps {
  progress: PlayerProgress;
  onUpdateName: (name: string) => void;
  onRestartAdventure: () => void;
}

function AchievementIcon({ iconKey, unlocked }: { iconKey: AchievementDef['iconKey']; unlocked: boolean }) {
  const cls = `h-5 w-5 ${unlocked ? 'text-[#F5C451]' : 'text-[#525A8A]'}`;
  switch (iconKey) {
    case 'compass': return <Compass className={cls} />;
    case 'trees': return <Trees className={cls} />;
    case 'castle': return <Castle className={cls} />;
    case 'zap': return <Zap className={cls} />;
    case 'anchor': return <Anchor className={cls} />;
    case 'swords': return <Swords className={cls} />;
    case 'gem': return <Gem className={cls} />;
    case 'crown': return <Crown className={cls} />;
  }
}

export function ProfileView({ progress, onUpdateName, onRestartAdventure }: ProfileViewProps) {
  const [nameDraft, setNameDraft] = useState(progress.playerName);
  const [savedNotice, setSavedNotice] = useState(false);

  const { level, currentLevelExp, expToNext, percent } = getLevelFromExp(progress.totalExp);
  const title = getPlayerTitle(level, progress.championUnlocked);
  const learnedCount = Object.keys(progress.learnedWords).length;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameDraft.trim() || 'Adventurer';
    onUpdateName(cleaned.slice(0, 28));
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="animate-realm-enter mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <section className="rounded-2xl border border-[#2F3870] bg-[#141A3B] p-6 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-medium text-[#A78BFA]">
              {title.en} · {title.th}
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold text-[#F1F0FA]">
              {progress.playerName}
            </h1>
            <form onSubmit={handleSaveName} className="mt-4 flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={nameDraft}
                maxLength={28}
                onChange={(e) => setNameDraft(e.target.value)}
                aria-label="Adventurer name"
                className="w-52 rounded-lg border border-[#36407A] bg-[#0E1330] px-3 py-2 text-sm text-[#F1F0FA] focus:border-[#F5C451] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#F5C451] px-4 py-2 text-xs font-semibold text-[#1A1300] hover:bg-[#FBD46D]"
              >
                {savedNotice ? <Check className="h-3.5 w-3.5" /> : null}
                {savedNotice ? 'Saved' : 'Save Name'}
              </button>
            </form>
          </div>

          <div className="w-full max-w-xs space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="font-mono-num text-lg font-semibold text-[#F5C451]">
                Level {level}
              </span>
              <span className="font-mono-num text-xs text-[#B2B5D6]">
                {currentLevelExp} / {expToNext} EXP
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#0B1026]">
              <div
                className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#F5C451]"
                style={{ transform: `translateX(-${100 - percent}%)` }}
              />
            </div>
            <p className="text-xs text-[#9EA3CC]">
              Total EXP: <span className="font-mono-num text-[#F1F0FA]">{progress.totalExp}</span>
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[#262E5F] pt-6 sm:grid-cols-4">
          <div>
            <p className="text-xs text-[#9EA3CC]">Word Gems</p>
            <p className="font-mono-num mt-1 flex items-center gap-1.5 text-2xl font-semibold text-[#F5C451]">
              <Gem className="h-5 w-5" />
              {progress.totalGems}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#9EA3CC]">Realms Cleared</p>
            <p className="font-mono-num mt-1 text-2xl font-semibold text-[#F1F0FA]">
              {progress.clearedRealmIds.length}/{REALMS.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#9EA3CC]">Words Learned</p>
            <p className="font-mono-num mt-1 text-2xl font-semibold text-[#34D399]">
              {learnedCount}/{VOCABULARY_LIST.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#9EA3CC]">Correct Answers</p>
            <p className="font-mono-num mt-1 text-2xl font-semibold text-[#A78BFA]">
              {progress.totalCorrectAnswers}
            </p>
          </div>
        </div>
      </section>

      {/* Achievements */}
      <section className="mt-8">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#F1F0FA]">Achievements</h2>
          <p className="font-mono-num text-xs text-[#9EA3CC]">
            {progress.achievements.length}/{ACHIEVEMENTS.length} unlocked
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = progress.achievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-4 transition-colors ${
                  unlocked
                    ? 'border-[#F5C451]/45 bg-[#1B214D]'
                    : 'border-[#232A56] bg-[#101531]/80 opacity-65'
                }`}
              >
                <div className="mb-2.5 flex items-center justify-between">
                  <AchievementIcon iconKey={ach.iconKey} unlocked={unlocked} />
                  <span className={`text-[11px] font-medium ${unlocked ? 'text-[#34D399]' : 'text-[#666C99]'}`}>
                    {unlocked ? 'Unlocked' : 'Locked'}
                  </span>
                </div>
                <h3 className={`text-sm font-semibold ${unlocked ? 'text-[#FDE68A]' : 'text-[#B2B5D6]'}`}>
                  {ach.title}
                </h3>
                <p className="mt-0.5 text-xs text-[#9EA3CC]">{ach.thaiTitle}</p>
                <p className="mt-2 text-xs text-[#7E84B5]">{ach.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <div className="mt-8 flex justify-end">
        <button
          type="button"
          onClick={onRestartAdventure}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#3B4689] bg-[#141A3B] px-4 py-2 text-xs font-medium text-[#FDA4AF] hover:border-[#FB7185]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Restart Adventure Progress
        </button>
      </div>
    </div>
  );
}
