
export enum Rarity {
  COMMON = 'Common',
  UNCOMMON = 'Uncommon',
  RARE = 'Rare',
  LEGENDARY = 'Legendary'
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
  speed: number;
  atb: number; // 0 to 100
  moves: string[];
  passive?: string;
  spriteUrl: string;
  skillTree: SkillTree;
  isAdvanced: boolean; // Controls if player input is required
  isOnMission: boolean;
  position?: { x: number; y: number }; // For 2.5D grid positioning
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
