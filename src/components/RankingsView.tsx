import { useMemo, useState } from 'react';
import { Trophy } from 'lucide-react';
import { REALMS } from '../data/realms';
import type { HighScoreRecord, RealmId } from '../types';

interface RankingsViewProps {
  highScores: HighScoreRecord[];
  onPlayMap: () => void;
}

export function RankingsView({ highScores, onPlayMap }: RankingsViewProps) {
  const [filter, setFilter] = useState<RealmId | 'all'>('all');

  const rows = useMemo(() => {
    return highScores
      .filter((r) => (filter === 'all' ? true : r.realmId === filter))
      .sort((a, b) => b.score - a.score)
      .slice(0, 30);
  }, [filter, highScores]);

  return (
    <div className="animate-realm-enter mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#2F3870] pb-6">
        <div>
          <p className="text-xs font-medium text-[#F5C451]">
            High Score Leaderboard
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-[#F1F0FA]">
            Hall of Rankings
          </h1>
        </div>
        <span className="font-mono-num text-xs text-[#9EA3CC]">
          {highScores.length} recorded runs
        </span>
      </div>

      <div className="mb-5 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium ${
            filter === 'all' ? 'bg-[#F5C451] text-[#1A1300]' : 'bg-[#182049] text-[#B2B5D6] hover:text-white'
          }`}
        >
          All Realms
        </button>
        {REALMS.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setFilter(r.id)}
            className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium ${
              filter === r.id ? 'bg-[#F5C451] text-[#1A1300]' : 'bg-[#182049] text-[#B2B5D6] hover:text-white'
            }`}
          >
            {r.name}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-[#2F3870] bg-[#141A3B] px-6 py-16 text-center">
          <Trophy className="mx-auto mb-3 h-10 w-10 text-[#F5C451]/60" strokeWidth={1.5} />
          <p className="font-display text-xl font-semibold text-[#F1F0FA]">
            No high scores yet
          </p>
          <p className="mt-1 text-sm text-[#9EA3CC]">
            Complete a realm quest to etch your name into the rankings.
          </p>
          <button
            type="button"
            onClick={onPlayMap}
            className="mt-5 cursor-pointer rounded-lg bg-[#F5C451] px-5 py-2.5 text-sm font-semibold text-[#1A1300] hover:bg-[#FBD46D]"
          >
            Enter World Map
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#2F3870] bg-[#141A3B]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#262E5F] bg-[#0F1430] text-xs font-medium text-[#9EA3CC]">
                  <th className="px-6 py-3">#</th>
                  <th className="px-4 py-3">Realm</th>
                  <th className="px-4 py-3 text-right">Score</th>
                  <th className="px-4 py-3 text-right">Correct</th>
                  <th className="px-6 py-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232A56]">
                {rows.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-[#1C2452]/50">
                    <td className="font-mono-num px-6 py-3.5 text-[#F5C451]">{idx + 1}</td>
                    <td className="px-4 py-3.5 font-medium text-[#F1F0FA]">{row.realmName}</td>
                    <td className="font-mono-num px-4 py-3.5 text-right font-semibold text-[#FDE68A]">
                      {row.score}
                    </td>
                    <td className="font-mono-num px-4 py-3.5 text-right text-[#34D399]">
                      {row.correctCount}/{row.totalQuestions}
                    </td>
                    <td className="px-6 py-3.5 text-right text-xs text-[#9EA3CC]">
                      {new Date(row.completedAt).toLocaleDateString(undefined, {
                        dateStyle: 'medium',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
