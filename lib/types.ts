
export enum Rarity {
  COMMON = 'Common',
  UNCOMMON = 'Uncommon',
  RARE = 'Rare',
  LEGENDARY = 'Legendary'
}

export type SkillType = 'attack' | 'heal' | 'buff' | 'debuff';
export type TargetType = 'single_enemy' | 'all_enemies' | 'single_ally' | 'all_allies' | 'self';

export interface Skill {
  id: string;
  name: string;
  type: SkillType;
  targetType: TargetType;
  power: number; // Multiplier for damage/heal (e.g. 1.5x)
  cooldown: number;
  description: string;
  icon?: string;
}

export interface Part {
  id: string;
  name: string;
  type: 'basic' | 'advanced';
  clan?: 'Flame' | 'Ice' | 'Electric';
  count: number;
  icon: string;
}

export interface SkillNode {
  id: string;
  name: string;
  description: string;
  cost: { partId: string; amount: number }[];
  isUnlocked: boolean;
}

export interface SkillTree {
  branch1: SkillNode[];
  branch2: SkillNode[];
  branch3: SkillNode[];
}

export interface Minion {
  id: string;
  name: string;
  rarity: Rarity;
  level: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  speed: number;
  atb: number; // 0 to 100
  moves: string[]; // Skill IDs
  passive?: string;
  spriteUrl: string;
  skillTree: SkillTree;
  isAdvanced: boolean;
  isOnMission: boolean;
}

export interface Blueprint {
  id: string;
  minionName: string;
  rarity: Rarity;
  requiredParts: { partId: string; amount: number }[];
}

export interface Mission {
  id: string;
  name: string;
  duration: number; // in seconds
  rewards: { gold: number; parts: string[] };
  minionId?: string;
  startTime?: number;
}

export interface GameState {
  playerGold: number;
  minions: Minion[];
  parts: Part[];
  blueprints: Blueprint[];
  missions: Mission[];
  view: 'menu' | 'battle' | 'lab' | 'store' | 'missions';
}
