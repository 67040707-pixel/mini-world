import { ACHIEVEMENTS, REALMS } from '../data/realms';
import { VOCABULARY_LIST } from '../data/vocabulary';
import type {
  AchievementDef,
  DifficultyLevel,
  PlayerProgress,
  RealmDefinition,
  RealmId,
  VocabEntry,
  WordClue,
} from '../types';

export const START_SCORE = 100;
export const CORRECT_POINTS = 10;
export const WRONG_PENALTY = 2;
export const HINT_PENALTY = 1;
export const EXP_PER_LEVEL = 150;

const STORAGE_KEY = 'gwc_adventure_progress_v2';

export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getLevelFromExp(exp: number): {
  level: number;
  currentLevelExp: number;
  expToNext: number;
  percent: number;
} {
  const level = Math.floor(exp / EXP_PER_LEVEL) + 1;
  const currentLevelExp = exp % EXP_PER_LEVEL;
  const percent = Math.min(100, Math.round((currentLevelExp / EXP_PER_LEVEL) * 100));
  return { level, currentLevelExp, expToNext: EXP_PER_LEVEL, percent };
}

export function sampleSessionWordsForRealm(realmId: RealmId, count: number): VocabEntry[] {
  const easy = shuffle(VOCABULARY_LIST.filter((w) => w.difficulty === 'Easy'));
  const medium = shuffle(VOCABULARY_LIST.filter((w) => w.difficulty === 'Medium'));
  const hard = shuffle(VOCABULARY_LIST.filter((w) => w.difficulty === 'Hard'));

  const picked: VocabEntry[] = [];
  const used = new Set<string>();

  const take = (pool: VocabEntry[], n: number) => {
    for (const item of pool) {
      if (picked.length >= count || n <= 0) break;
      if (used.has(item.word)) continue;
      picked.push(item);
      used.add(item.word);
      n--;
    }
  };

  if (realmId === 'forest') {
    take(easy, Math.ceil(count * 0.7));
    take(medium, count - picked.length);
  } else if (realmId === 'castle') {
    take(easy, Math.floor(count * 0.5));
    take(medium, Math.ceil(count * 0.5));
  } else if (realmId === 'city') {
    take(easy, Math.floor(count * 0.3));
    take(medium, Math.ceil(count * 0.5));
    take(hard, count - picked.length);
  } else if (realmId === 'island') {
    take(medium, Math.ceil(count * 0.6));
    take(hard, Math.floor(count * 0.25));
    take(easy, count - picked.length);
  } else {
    // Boss battle escalates strictly Easy -> Medium -> Hard!
    take(easy, 3);
    take(medium, 4);
    take(hard, count - picked.length);
    return picked;
  }

  // Fallback fill if any pool ran short
  if (picked.length < count) {
    take(shuffle(VOCABULARY_LIST), count - picked.length);
  }

  return shuffle(picked);
}

export function buildChoices(target: VocabEntry, totalChoices = 4): VocabEntry[] {
  const sameDiff = shuffle(
    VOCABULARY_LIST.filter(
      (w) => w.word !== target.word && w.difficulty === target.difficulty,
    ),
  );
  const otherDiff = shuffle(
    VOCABULARY_LIST.filter(
      (w) => w.word !== target.word && w.difficulty !== target.difficulty,
    ),
  );

  const distractors: VocabEntry[] = [];
  for (const w of [...sameDiff, ...otherDiff]) {
    if (distractors.length >= totalChoices - 1) break;
    if (!distractors.some((d) => d.thai === w.thai)) {
      distractors.push(w);
    }
  }

  return shuffle([target, ...distractors]);
}

export function maskClozeSentence(clue: WordClue | null, targetWord: string): string {
  if (clue?.clozeSentence && clue.clozeSentence.includes('_____')) {
    return clue.clozeSentence;
  }
  const base = clue?.exampleEn || `Please use the word "${targetWord}" in a sentence.`;
  const escaped = targetWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`\\b${escaped}\\w*\\b`, 'i');
  if (regex.test(base)) {
    return base.replace(regex, '_____');
  }
  return base;
}

export function difficultyRank(d: DifficultyLevel): number {
  if (d === 'Easy') return 1;
  if (d === 'Medium') return 2;
  return 3;
}

export function createDefaultProgress(): PlayerProgress {
  return {
    playerName: 'Adventurer',
    totalGems: 0,
    totalExp: 0,
    unlockedRealmIds: ['forest'],
    clearedRealmIds: [],
    bestScoresByRealm: {},
    highScores: [],
    achievements: [],
    learnedWords: {},
    totalCorrectAnswers: 0,
    totalHintsUsed: 0,
    championUnlocked: false,
    endingShown: false,
  };
}

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const defaults = createDefaultProgress();
    return {
      ...defaults,
      ...parsed,
      unlockedRealmIds:
        Array.isArray(parsed.unlockedRealmIds) && parsed.unlockedRealmIds.length > 0
          ? Array.from(new Set(['forest', ...parsed.unlockedRealmIds]))
          : ['forest'],
      clearedRealmIds: Array.isArray(parsed.clearedRealmIds) ? parsed.clearedRealmIds : [],
      highScores: Array.isArray(parsed.highScores) ? parsed.highScores : [],
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      learnedWords:
        parsed.learnedWords && typeof parsed.learnedWords === 'object' ? parsed.learnedWords : {},
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetProgress(): PlayerProgress {
  const fresh = createDefaultProgress();
  saveProgress(fresh);
  return fresh;
}

export function evaluateUnlocksAndAchievements(
  progress: PlayerProgress,
  realm: RealmDefinition,
  victory: boolean,
): {
  nextUnlockedRealmIds: RealmId[];
  newlyUnlockedRealm: RealmDefinition | null;
  newAchievements: AchievementDef[];
  championNow: boolean;
} {
  const unlockedSet = new Set<RealmId>(progress.unlockedRealmIds);
  const clearedSet = new Set<RealmId>(progress.clearedRealmIds);
  if (victory) clearedSet.add(realm.id);

  let newlyUnlockedRealm: RealmDefinition | null = null;
  for (const r of REALMS) {
    if (!unlockedSet.has(r.id) && progress.totalGems >= r.unlockGems) {
      unlockedSet.add(r.id);
      if (!newlyUnlockedRealm) newlyUnlockedRealm = r;
    }
  }

  const ownedAch = new Set<string>(progress.achievements);
  const newAchievements: AchievementDef[] = [];
  const grant = (id: string) => {
    if (!ownedAch.has(id)) {
      const def = ACHIEVEMENTS.find((a) => a.id === id);
      if (def) {
        ownedAch.add(id);
        newAchievements.push(def);
      }
    }
  };

  if (clearedSet.size >= 1) grant('first_step');
  if (clearedSet.has('forest')) grant('forest_detective');
  if (clearedSet.has('castle')) grant('castle_scholar');
  if (clearedSet.has('city')) grant('city_sprinter');
  if (clearedSet.has('island')) grant('island_decoder');
  if (clearedSet.has('arena')) grant('boss_slayer');
  if (progress.totalGems >= 100) grant('gem_hoarder');

  const championNow = REALMS.every((r) => clearedSet.has(r.id));
  if (championNow) grant('english_champion');

  return {
    nextUnlockedRealmIds: Array.from(unlockedSet),
    newlyUnlockedRealm,
    newAchievements,
    championNow,
  };
}
