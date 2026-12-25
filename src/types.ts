export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';

export interface VocabEntry {
  word: string;
  thai: string;
  difficulty: DifficultyLevel;
  note?: string;
}

export interface WordClue {
  word: string;
  definitionEn: string;
  definitionTh: string;
  partOfSpeech: string;
  phonetic: string;
  exampleEn: string;
  exampleTh: string;
  clozeSentence: string;
}

export type SvgShape =
  | {
      kind: 'rect';
      x: number;
      y: number;
      width: number;
      height: number;
      rx?: number;
      fill?: string;
      stroke?: string;
      strokeWidth?: number;
      opacity?: number;
      transform?: string;
    }
  | {
      kind: 'circle';
      cx: number;
      cy: number;
      r: number;
      fill?: string;
      stroke?: string;
      strokeWidth?: number;
      opacity?: number;
    }
  | {
      kind: 'ellipse';
      cx: number;
      cy: number;
      rx: number;
      ry: number;
      fill?: string;
      stroke?: string;
      strokeWidth?: number;
      opacity?: number;
      transform?: string;
    }
  | {
      kind: 'line';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      stroke: string;
      strokeWidth?: number;
      strokeLinecap?: 'round' | 'butt' | 'square';
      opacity?: number;
    }
  | {
      kind: 'path';
      d: string;
      fill?: string;
      stroke?: string;
      strokeWidth?: number;
      strokeLinecap?: 'round' | 'butt' | 'square';
      strokeLinejoin?: 'round' | 'miter' | 'bevel';
      opacity?: number;
    }
  | {
      kind: 'polygon';
      points: string;
      fill?: string;
      stroke?: string;
      strokeWidth?: number;
      opacity?: number;
    };

export interface SceneIllustration {
  background: string;
  caption: string;
  shapes: SvgShape[];
}

export type RealmId = 'forest' | 'castle' | 'city' | 'island' | 'arena';

export type MiniGameType =
  | 'detective'
  | 'matching'
  | 'speed'
  | 'sentence'
  | 'boss';

export interface RealmDefinition {
  id: RealmId;
  levelNumber: number;
  name: string;
  thaiName: string;
  gameTitle: string;
  gameSubtitle: string;
  miniGame: MiniGameType;
  unlockGems: number;
  rewardGems: number;
  rewardExp: number;
  questionCount: number;
  accentHex: string;
  imageUrl: string;
  description: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  thaiTitle: string;
  description: string;
  iconKey: 'compass' | 'trees' | 'castle' | 'zap' | 'anchor' | 'swords' | 'gem' | 'crown';
}

export interface HighScoreRecord {
  id: string;
  realmId: RealmId;
  realmName: string;
  score: number;
  bonus: number;
  correctCount: number;
  totalQuestions: number;
  hintsUsed: number;
  completedAt: string;
}

export interface LearnedWordCache {
  word: string;
  thai: string;
  definitionEn?: string;
  definitionTh?: string;
  exampleEn?: string;
  exampleTh?: string;
  phonetic?: string;
  partOfSpeech?: string;
  difficulty: DifficultyLevel;
  learnedAt: string;
}

export interface PlayerProgress {
  playerName: string;
  totalGems: number;
  totalExp: number;
  unlockedRealmIds: RealmId[];
  clearedRealmIds: RealmId[];
  bestScoresByRealm: Partial<Record<RealmId, number>>;
  highScores: HighScoreRecord[];
  achievements: string[];
  learnedWords: Record<string, LearnedWordCache>;
  totalCorrectAnswers: number;
  totalHintsUsed: number;
  championUnlocked: boolean;
  endingShown: boolean;
}

export interface RoundOutcome {
  realmId: RealmId;
  finalScore: number;
  bonusPoints: number;
  correctCount: number;
  totalQuestions: number;
  wrongCount: number;
  hintsUsed: number;
  gemsEarned: number;
  expEarned: number;
  newlyUnlockedRealm: RealmDefinition | null;
  newAchievements: AchievementDef[];
  victory: boolean;
  wordsStudied: Array<{ entry: VocabEntry; clue: WordClue | null }>;
}

export type AppView = 'map' | 'playing' | 'outcome' | 'ending' | 'profile' | 'codex' | 'rankings';
