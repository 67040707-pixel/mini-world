import { Award, Crown, Gem, RotateCcw, Map } from 'lucide-react';
import { ACHIEVEMENTS, REALM_IMAGES } from '../data/realms';
import { VOCABULARY_LIST } from '../data/vocabulary';
import type { PlayerProgress } from '../types';

interface ChampionEndingViewProps {
  progress: PlayerProgress;
  onContinueExploring: () => void;
  onRestartAdventure: () => void;
}

export function ChampionEndingView({
  progress,
  onContinueExploring,
  onRestartAdventure,
}: ChampionEndingViewProps) {
  const totalBestScore = Object.values(progress.bestScoresByRealm).reduce(
    (sum, s) => sum + (s || 0),
    0,
  );
  const learnedCount = Object.keys(progress.learnedWords).length;
  const unlockedAchDefs = ACHIEVEMENTS.filter((a) => progress.achievements.includes(a.id));

  return (
    <div className="animate-realm-enter mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <section className="overflow-hidden rounded-2xl border border-[#F5C451]/60 bg-[#141A3B] shadow-[0_0_50px_rgba(245,196,81,0.12)]">
        <div className="relative aspect-[16/7] w-full overflow-hidden bg-[#0B1026]">
          <img
            src={REALM_IMAGES.arena}
            alt="English Champion Arena glowing under the stars"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141A3B] via-[#141A3B]/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-6 flex flex-col items-center px-6 text-center">
            <Crown className="mb-2 h-11 w-11 text-[#F5C451] drop-shadow-[0_0_14px_rgba(245,196,81,0.8)]" />
            <p className="text-xs font-semibold tracking-widest text-[#FDE68A]">
              ALL 5 REALMS CONQUERED
            </p>
            <h1 className="mt-1 font-display text-4xl font-bold text-white sm:text-5xl">
              English Champion
            </h1>
            <p className="mt-2 max-w-xl text-sm text-[#E2E8F0]">
              ขอแสดงความยินดี {progress.playerName}! คุณได้พิชิตทุกอาณาจักรแห่งคำศัพท์และขึ้นครองตำแหน่งแชมเปี้ยนภาษาอังกฤษอย่างสง่างาม
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-10">
          <div className="grid grid-cols-2 gap-5 border-b border-[#262E5F] pb-8 sm:grid-cols-4">
            <div className="text-center">
              <p className="text-xs text-[#9EA3CC]">Total Quest Score</p>
              <p className="font-mono-num mt-1 text-3xl font-bold text-[#F5C451]">
                {totalBestScore}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-[#9EA3CC]">Words Learned</p>
              <p className="font-mono-num mt-1 text-3xl font-bold text-[#34D399]">
                {learnedCount}/{VOCABULARY_LIST.length}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-[#9EA3CC]">Word Gems</p>
              <p className="font-mono-num mt-1 flex items-center justify-center gap-1.5 text-3xl font-bold text-[#FDE68A]">
                <Gem className="h-6 w-6 text-[#F5C451]" />
                {progress.totalGems}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-[#9EA3CC]">Achievements</p>
              <p className="font-mono-num mt-1 text-3xl font-bold text-[#A78BFA]">
                {unlockedAchDefs.length}/{ACHIEVEMENTS.length}
              </p>
            </div>
          </div>

          <div className="mt-8">
            <h2 className="font-display flex items-center gap-2 text-xl font-semibold text-[#F1F0FA]">
              <Award className="h-5 w-5 text-[#F5C451]" />
              Achievements Earned
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {unlockedAchDefs.map((ach) => (
                <div
                  key={ach.id}
                  className="rounded-xl border border-[#F5C451]/30 bg-[#1B224D] px-4 py-3"
                >
                  <p className="font-semibold text-[#FDE68A]">{ach.title}</p>
                  <p className="text-xs text-[#B2B5D6]">{ach.thaiTitle} · {ach.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onContinueExploring}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[#F5C451] px-6 py-3 text-sm font-semibold text-[#1A1300] hover:bg-[#FBD46D]"
            >
              <Map className="h-4 w-4" />
              Continue Exploring
            </button>
            <button
              type="button"
              onClick={onRestartAdventure}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-[#3B4689] bg-[#1B224D] px-6 py-3 text-sm font-medium text-[#F1F0FA] hover:border-[#FB7185] hover:text-[#FECDD3]"
            >
              <RotateCcw className="h-4 w-4" />
              Restart Adventure
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
