import type { AchievementDef, RealmDefinition } from '../types';

export const REALM_IMAGES = {
  forest: '/src/assets/images/realm_word_forest_1798196213123.jpg',
  castle: '/src/assets/images/realm_grammar_castle_1798196213714.jpg',
  city: '/src/assets/images/realm_vocab_city_1798196213540.jpg',
  island: '/src/assets/images/realm_mystery_island_1798196212925.jpg',
  arena: '/src/assets/images/realm_champion_arena_1798196214076.jpg',
  boss: '/src/assets/images/boss_lexicon_guardian_1798196215154.jpg',
} as const;

export const REALMS: RealmDefinition[] = [
  {
    id: 'forest',
    levelNumber: 1,
    name: 'Word Forest',
    thaiName: 'ป่าแห่งคำศัพท์',
    gameTitle: 'Word Detective',
    gameSubtitle: 'อ่านคำใบ้สองภาษาและสืบหาคำศัพท์ที่ถูกต้องจาก 4 ตัวเลือก',
    miniGame: 'detective',
    unlockGems: 0,
    rewardGems: 15,
    rewardExp: 110,
    questionCount: 8,
    accentHex: '#34D399',
    imageUrl: REALM_IMAGES.forest,
    description:
      'Step beneath glowing violet canopies to uncover carved vocabulary monoliths by decoding English and Thai clues.',
  },
  {
    id: 'castle',
    levelNumber: 2,
    name: 'Grammar Castle',
    thaiName: 'ปราสาทแห่งภาษา',
    gameTitle: 'Word Matching',
    gameSubtitle: 'จับคู่คำศัพท์ภาษาอังกฤษกับคำแปลไทยด้วยการลากวางหรือคลิกภายในเวลาจำกัด',
    miniGame: 'matching',
    unlockGems: 10,
    rewardGems: 20,
    rewardExp: 135,
    questionCount: 10,
    accentHex: '#A78BFA',
    imageUrl: REALM_IMAGES.castle,
    description:
      'Pair enchanted scrolls of English words with their true Thai meanings before the castle hourglass runs dry.',
  },
  {
    id: 'city',
    levelNumber: 3,
    name: 'Vocabulary City',
    thaiName: 'มหานครคำศัพท์',
    gameTitle: 'Word Speed Challenge',
    gameSubtitle: 'แข่งกับเวลาทายความหมายคำศัพท์ ตอบเร็วยิ่งได้คะแนนโบนัสสูง',
    miniGame: 'speed',
    unlockGems: 25,
    rewardGems: 25,
    rewardExp: 160,
    questionCount: 10,
    accentHex: '#60A5FA',
    imageUrl: REALM_IMAGES.city,
    description:
      'Race the gilded clocktowers of Vocabulary City where swift answers ignite golden streak bonuses.',
  },
  {
    id: 'island',
    levelNumber: 4,
    name: 'Mystery Island',
    thaiName: 'เกาะปริศนา',
    gameTitle: 'Mystery Sentence',
    gameSubtitle: 'เติมคำศัพท์ที่เหมาะกับบริบทของประโยคภาษาอังกฤษ พร้อมคำอธิบายหลังตอบ',
    miniGame: 'sentence',
    unlockGems: 45,
    rewardGems: 30,
    rewardExp: 185,
    questionCount: 8,
    accentHex: '#FBBF24',
    imageUrl: REALM_IMAGES.island,
    description:
      'Follow the lighthouse beam across ancient ruins and restore missing words inside living English sentences.',
  },
  {
    id: 'arena',
    levelNumber: 5,
    name: 'English Champion Arena',
    thaiName: 'ลานประลองแชมเปี้ยน',
    gameTitle: 'Word Boss Battle',
    gameSubtitle: 'ดวลตอบคำถามคำศัพท์ที่ยากขึ้นเรื่อยๆ เพื่อลด HP ของผู้พิทักษ์จนหมด',
    miniGame: 'boss',
    unlockGems: 70,
    rewardGems: 50,
    rewardExp: 260,
    questionCount: 10,
    accentHex: '#F5C451',
    imageUrl: REALM_IMAGES.arena,
    description:
      'Challenge the Lexicon Guardian beneath the cosmos. Every correct strike shatters Boss HP as difficulty climbs.',
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_step',
    title: 'First Word Unsealed',
    thaiTitle: 'นักสำรวจฝึกหัด',
    description: 'Clear your first adventure realm.',
    iconKey: 'compass',
  },
  {
    id: 'forest_detective',
    title: 'Forest Detective',
    thaiTitle: 'นักสืบแห่งป่าคำศัพท์',
    description: 'Conquer Level 1: Word Forest.',
    iconKey: 'trees',
  },
  {
    id: 'castle_scholar',
    title: 'Castle Matcher',
    thaiTitle: 'ผู้พิทักษ์ปราสาท',
    description: 'Conquer Level 2: Grammar Castle.',
    iconKey: 'castle',
  },
  {
    id: 'city_sprinter',
    title: 'Clocktower Sprinter',
    thaiTitle: 'จ้าวความเร็วแห่งมหานคร',
    description: 'Conquer Level 3: Vocabulary City.',
    iconKey: 'zap',
  },
  {
    id: 'island_decoder',
    title: 'Island Decoder',
    thaiTitle: 'นักถอดรหัสเกาะปริศนา',
    description: 'Conquer Level 4: Mystery Island.',
    iconKey: 'anchor',
  },
  {
    id: 'boss_slayer',
    title: 'Guardian Slayer',
    thaiTitle: 'ผู้พิชิตผู้พิทักษ์คำศัพท์',
    description: 'Defeat the Lexicon Guardian in Level 5.',
    iconKey: 'swords',
  },
  {
    id: 'gem_hoarder',
    title: 'Word Gem Collector',
    thaiTitle: 'นักสะสมอัญมณีคำศัพท์',
    description: 'Accumulate 100 or more Word Gems.',
    iconKey: 'gem',
  },
  {
    id: 'english_champion',
    title: 'English Champion',
    thaiTitle: 'แชมเปี้ยนภาษาอังกฤษ',
    description: 'Complete all 5 realms of the Ultimate Word Quest.',
    iconKey: 'crown',
  },
];

export function getPlayerTitle(level: number, championUnlocked: boolean): { en: string; th: string } {
  if (championUnlocked) return { en: 'English Champion', th: 'แชมเปี้ยนภาษาอังกฤษ' };
  if (level >= 7) return { en: 'Grand Lexicographer', th: 'ปรมาจารย์คำศัพท์' };
  if (level >= 5) return { en: 'Realm Scholar', th: 'ปราชญ์แห่งอาณาจักร' };
  if (level >= 3) return { en: 'Lexicon Knight', th: 'อัศวินแห่งคำศัพท์' };
  if (level >= 2) return { en: 'Word Seeker', th: 'ผู้แสวงหาคำศัพท์' };
  return { en: 'Novice Adventurer', th: 'นักผจญภัยฝึกหัด' };
}
