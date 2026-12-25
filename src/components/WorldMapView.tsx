import { CheckCircle2, Crown, Gem, Lock, Play, Sparkles } from 'lucide-react';
import { REALMS, getPlayerTitle } from '../data/realms';
import { VOCABULARY_LIST } from '../data/vocabulary';
import { getLevelFromExp } from '../lib/gameLogic';
import type { PlayerProgress, RealmDefinition } from '../types';

interface WorldMapViewProps {
  progress: PlayerProgress;
  onEnterRealm: (realm: RealmDefinition) => void;
  onOpenProfile: () => void;
  onOpenEnding: () => void;
}

export function WorldMapView({
  progress,
  onEnterRealm,
  onOpenProfile,
  onOpenEnding,
}: WorldMapViewProps) {
  const { level, currentLevelExp, expToNext, percent } = getLevelFromExp(progress.totalExp);
  const title = getPlayerTitle(level, progress.championUnlocked);
  const learnedCount = Object.keys(progress.learnedWords).length;
  const clearedCount = progress.clearedRealmIds.length;

  return (
    <div className="animate-realm-enter mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#2F3870] bg-[#141A3B] p-6 sm:p-10">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-25 blur-3xl"
          style={{ background: 'radial-gradient(circle, #8B5CF6, transparent 70%)' }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #F5C451, transparent 70%)' }}
          aria-hidden="true"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#F5C451]">
              The Gemini Word Challenge (GWC) · {VOCABULARY_LIST.length} Vocabulary Words
            </p>
            <h1 className="mt-2 text-balance text-3xl font-semibold tracking-tight text-[#F1F0FA] sm:text-5xl">
              English Adventure: The Ultimate Word Quest
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#B2B5D6] sm:text-base">
              เดินทางผ่าน 5 อาณาจักรแห่งภาษาอังกฤษ สะสม Word Gems เพื่อปลดล็อกด่านใหม่ ฝึกคำศัพท์ทั้ง 372 คำ และพิชิตผู้พิทักษ์แห่งลานประลองเพื่อรับตำแหน่ง English Champion
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {progress.championUnlocked && (
              <button
                type="button"
                onClick={onOpenEnding}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-[#F5C451]/60 bg-[#F5C451]/15 px-4 py-2.5 text-sm font-semibold text-[#FDE68A] transition-colors hover:bg-[#F5C451]/25"
              >
                <Crown className="h-4 w-4" />
                Champion Crown
              </button>
            )}
            <button
              type="button"
              onClick={onOpenProfile}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-[#3B4689] bg-[#1C2452] px-4 py-2.5 text-sm font-medium text-[#F1F0FA] transition-colors hover:border-[#F5C451]/50 hover:text-[#FDE68A]"
            >
              <span>View Profile</span>
            </button>
          </div>
        </div>

        {/* Player Adventure HUD Strip */}
        <div className="relative mt-8 grid grid-cols-2 gap-4 border-t border-[#2F3870] pt-6 sm:grid-cols-4">
          <div>
            <p className="text-xs text-[#9EA3CC]">Adventurer Level</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono-num text-2xl font-semibold text-[#F1F0FA]">Lv.{level}</span>
              <span className="truncate text-xs text-[#A78BFA]">{title.en}</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#0B1026]">
              <div
                className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#F5C451] transition-transform duration-300"
                style={{ transform: `translateX(-${100 - percent}%)` }}
              />
            </div>
            <p className="font-mono-num mt-1 text-[11px] text-[#8E93BF]">
              {currentLevelExp}/{expToNext} EXP
            </p>
          </div>

          <div>
            <p className="text-xs text-[#9EA3CC]">Word Gems</p>
            <p className="font-mono-num mt-1 flex items-center gap-1.5 text-2xl font-semibold text-[#F5C451]">
              <Gem className="h-5 w-5" />
              {progress.totalGems}
            </p>
            <p className="mt-1 text-xs text-[#8E93BF]">Use gems to unlock realms</p>
          </div>

          <div>
            <p className="text-xs text-[#9EA3CC]">Realms Cleared</p>
            <p className="font-mono-num mt-1 text-2xl font-semibold text-[#F1F0FA]">
              {clearedCount}/{REALMS.length}
            </p>
            <p className="mt-1 text-xs text-[#8E93BF]">
              {progress.championUnlocked ? 'English Champion' : 'Quest in progress'}
            </p>
          </div>

          <div>
            <p className="text-xs text-[#9EA3CC]">Words Learned</p>
            <p className="font-mono-num mt-1 text-2xl font-semibold text-[#34D399]">
              {learnedCount}/{VOCABULARY_LIST.length}
            </p>
            <p className="mt-1 text-xs text-[#8E93BF]">Saved in Codex</p>
          </div>
        </div>
      </section>

      {/* Realm Expedition Map Grid */}
      <section className="mt-8">
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-[#F1F0FA]">
            Choose Your Realm
          </h2>
          <p className="text-xs text-[#9EA3CC]">
            5 Realms · Escalating Difficulty
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {REALMS.map((realm) => {
            const isUnlocked =
              progress.unlockedRealmIds.includes(realm.id) ||
              progress.totalGems >= realm.unlockGems;
            const isCleared = progress.clearedRealmIds.includes(realm.id);
            const best = progress.bestScoresByRealm[realm.id];
            const isArena = realm.id === 'arena';

            return (
              <article
                key={realm.id}
                className={`group flex flex-col overflow-hidden rounded-2xl border transition-colors ${
                  isArena ? 'md:col-span-2 lg:col-span-2' : ''
                } ${
                  isUnlocked
                    ? 'border-[#2F3870] bg-[#141A3B] hover:border-[#F5C451]/60'
                    : 'border-[#232A56] bg-[#101531]/80 opacity-90'
                }`}
              >
                {/* Realm Image */}
                <div className={`relative w-full overflow-hidden bg-[#0B1026] ${isArena ? 'aspect-[16/7]' : 'aspect-[16/10]'}`}>
                  <img
                    src={realm.imageUrl}
                    alt={`${realm.name} fantasy landscape`}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover transition-transform duration-500 ${
                      isUnlocked ? 'group-hover:scale-105' : 'grayscale-[55%] brightness-70'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141A3B] via-[#141A3B]/25 to-transparent" />

                  <div className="absolute left-4 right-4 top-3 flex items-center justify-between text-xs font-medium">
                    <span className="text-[#FDE68A] drop-shadow">
                      Level {realm.levelNumber}
                    </span>
                    {isCleared ? (
                      <span className="inline-flex items-center gap-1 text-[#34D399] drop-shadow">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Cleared
                      </span>
                    ) : !isUnlocked ? (
                      <span className="inline-flex items-center gap-1 text-[#E2E8F0] drop-shadow">
                        <Lock className="h-3.5 w-3.5" />
                        {realm.unlockGems} Gems
                      </span>
                    ) : (
                      <span className="text-[#E2E8F0] drop-shadow">
                        +{realm.rewardGems} Gems
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 left-4 right-4">
                    <h3 className="font-display text-xl font-semibold text-white drop-shadow sm:text-2xl">
                      {realm.name}
                    </h3>
                    <p className="text-xs text-[#E2E8F0]/90">
                      {realm.thaiName} · {realm.gameTitle}
                    </p>
                  </div>
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <p className="text-sm leading-relaxed text-[#B2B5D6]">{realm.gameSubtitle}</p>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#262E5F] pt-4">
                    <div className="text-xs text-[#9EA3CC]">
                      {best !== undefined ? (
                        <span>
                          Best <span className="font-mono-num font-semibold text-[#F5C451]">{best}</span>
                        </span>
                      ) : (
                        <span>
                          Reward <span className="font-mono-num text-[#FDE68A]">+{realm.rewardGems}</span> Gems ·{' '}
                          <span className="font-mono-num text-[#C4B5FD]">+{realm.rewardExp}</span> EXP
                        </span>
                      )}
                    </div>

                    {isUnlocked ? (
                      <button
                        type="button"
                        onClick={() => onEnterRealm(realm)}
                        className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#F5C451] px-4 py-2 text-xs font-semibold text-[#1A1300] transition-colors hover:bg-[#FBD46D]"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        {isCleared ? 'Replay' : 'Enter Realm'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="inline-flex cursor-not-allowed items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#2F3870] bg-[#1A2044] px-3.5 py-2 text-xs font-medium text-[#8E93BF]"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Need {Math.max(0, realm.unlockGems - progress.totalGems)} more
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
