import { Award, Crown, Gem, RotateCcw, Sparkles, Volume2, Map, ArrowRight } from 'lucide-react';
import { REALMS } from '../data/realms';
import { speakEnglishWord } from '../lib/sound';
import type { RealmDefinition, RoundOutcome } from '../types';

interface OutcomeViewProps {
  outcome: RoundOutcome;
  muted: boolean;
  championUnlocked: boolean;
  onReturnMap: () => void;
  onReplay: (realm: RealmDefinition) => void;
  onEnterRealm: (realm: RealmDefinition) => void;
  onOpenEnding: () => void;
}

export function OutcomeView({
  outcome,
  muted,
  championUnlocked,
  onReturnMap,
  onReplay,
  onEnterRealm,
  onOpenEnding,
}: OutcomeViewProps) {
  const realm = REALMS.find((r) => r.id === outcome.realmId) || REALMS[0];

  return (
    <div className="animate-realm-enter mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <section className="overflow-hidden rounded-2xl border border-[#2F3870] bg-[#141A3B]">
        <div className="relative aspect-[16/6] w-full overflow-hidden bg-[#0B1026]">
          <img
            src={realm.imageUrl}
            alt={realm.name}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141A3B] via-[#141A3B]/45 to-transparent" />
          <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#F5C451]">
                {outcome.victory ? 'Realm Conquered' : 'Quest Attempt Complete'} · {realm.name}
              </p>
              <h1 className="mt-1 font-display text-3xl font-semibold text-white sm:text-4xl">
                Final Score: <span className="font-mono-num text-[#F5C451]">{outcome.finalScore}</span>
              </h1>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {/* Reward Metrics */}
          <div className="grid grid-cols-2 gap-4 border-b border-[#262E5F] pb-6 sm:grid-cols-4">
            <div>
              <p className="text-xs text-[#9EA3CC]">Gems Earned</p>
              <p className="font-mono-num mt-1 flex items-center gap-1.5 text-2xl font-semibold text-[#F5C451]">
                <Gem className="h-5 w-5" />+{outcome.gemsEarned}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#9EA3CC]">EXP Earned</p>
              <p className="font-mono-num mt-1 text-2xl font-semibold text-[#A78BFA]">
                +{outcome.expEarned}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#9EA3CC]">Correct</p>
              <p className="font-mono-num mt-1 text-2xl font-semibold text-[#34D399]">
                {outcome.correctCount}/{outcome.totalQuestions}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#9EA3CC]">Speed / Combo Bonus</p>
              <p className="font-mono-num mt-1 text-2xl font-semibold text-[#60A5FA]">
                +{outcome.bonusPoints}
              </p>
            </div>
          </div>

          {/* Newly Unlocked Realm Banner */}
          {outcome.newlyUnlockedRealm && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#F5C451]/45 bg-[#2A214A] p-4">
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 shrink-0 text-[#F5C451]" />
                <div>
                  <p className="text-xs font-medium text-[#FDE68A]">New Realm Unlocked</p>
                  <p className="font-display text-lg font-semibold text-white">
                    Level {outcome.newlyUnlockedRealm.levelNumber}: {outcome.newlyUnlockedRealm.name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onEnterRealm(outcome.newlyUnlockedRealm!)}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#F5C451] px-4 py-2 text-xs font-semibold text-[#1A1300] hover:bg-[#FBD46D]"
              >
                <span>Enter Now</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* New Achievements */}
          {outcome.newAchievements.length > 0 && (
            <div className="mt-6 rounded-xl border border-[#8B5CF6]/40 bg-[#1B1F4A] p-4">
              <p className="flex items-center gap-2 text-xs font-medium text-[#C4B5FD]">
                <Award className="h-4 w-4 text-[#F5C451]" />
                Achievements Unlocked
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {outcome.newAchievements.map((ach) => (
                  <div key={ach.id} className="rounded-lg bg-[#111636] px-3 py-2">
                    <p className="text-sm font-semibold text-[#FDE68A]">{ach.title}</p>
                    <p className="text-xs text-[#9EA3CC]">{ach.thaiTitle}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="mt-6 flex flex-wrap gap-3">
            {championUnlocked && outcome.realmId === 'arena' && outcome.victory && (
              <button
                type="button"
                onClick={onOpenEnding}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[#F5C451] px-5 py-2.5 text-sm font-semibold text-[#1A1300] hover:bg-[#FBD46D]"
              >
                <Crown className="h-4 w-4" />
                Claim Champion Title
              </button>
            )}
            <button
              type="button"
              onClick={() => onReplay(realm)}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-[#3B4689] bg-[#1B224D] px-5 py-2.5 text-sm font-medium text-[#F1F0FA] hover:border-[#F5C451]/60"
            >
              <RotateCcw className="h-4 w-4" />
              Play Again
            </button>
            <button
              type="button"
              onClick={onReturnMap}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-[#3B4689] bg-[#141A3B] px-5 py-2.5 text-sm font-medium text-[#B2B5D6] hover:text-[#F1F0FA]"
            >
              <Map className="h-4 w-4" />
              World Map
            </button>
          </div>
        </div>
      </section>

      {/* Studied Words Recap */}
      <section className="mt-6 overflow-hidden rounded-2xl border border-[#2F3870] bg-[#141A3B]">
        <div className="border-b border-[#262E5F] px-6 py-4">
          <h2 className="font-display text-xl font-semibold text-[#F1F0FA]">
            Words Discovered ({outcome.wordsStudied.length})
          </h2>
        </div>
        <div className="divide-y divide-[#232A56]">
          {outcome.wordsStudied.map(({ entry, clue }) => (
            <div
              key={entry.word}
              className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-lg font-medium text-[#F1F0FA]">
                    {entry.word}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakEnglishWord(entry.word, muted)}
                    aria-label={`Pronounce ${entry.word}`}
                    className="cursor-pointer rounded p-1 text-[#A78BFA] hover:bg-[#1C2452] hover:text-[#F5C451]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-xs text-[#9EA3CC]">{entry.difficulty}</span>
                </div>
                {clue?.exampleEn && (
                  <p className="mt-0.5 text-xs text-[#9EA3CC]">"{clue.exampleEn}"</p>
                )}
              </div>
              <span className="text-sm font-medium text-[#34D399]">{entry.thai}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
