
import { Rarity, Minion, Part, Mission, Skill } from './types';

export const SKILL_DATABASE: Record<string, Skill> = {
    // Basic
    'attack_basic': { id: 'attack_basic', name: 'Strike', type: 'attack', targetType: 'single_enemy', power: 1.0, cooldown: 0, description: 'Standard attack.' },
    // Skills
    'shield_bash': { id: 'shield_bash', name: 'Shield Bash', type: 'attack', targetType: 'single_enemy', power: 1.5, cooldown: 2, description: 'Strike with shield. Chance to stun.' },
    'fortify': { id: 'fortify', name: 'Fortify', type: 'buff', targetType: 'self', power: 0, cooldown: 3, description: 'Increase defense.' },
    'kinetic_burst': { id: 'kinetic_burst', name: 'Kinetic Burst', type: 'attack', targetType: 'all_enemies', power: 0.8, cooldown: 4, description: 'Wave of force hitting all enemies.' },
    'zap': { id: 'zap', name: 'Zap', type: 'attack', targetType: 'single_enemy', power: 1.2, cooldown: 1, description: 'Electric shock.' },
    'smash': { id: 'smash', name: 'Smash', type: 'attack', targetType: 'single_enemy', power: 2.0, cooldown: 3, description: 'Heavy hit.' },
    'repair': { id: 'repair', name: 'Quick Fix', type: 'heal', targetType: 'single_ally', power: 50, cooldown: 4, description: 'Restore HP.' },
};

export const INITIAL_PARTS: Part[] = [
    { id: 'p1', name: 'Screw', type: 'basic', count: 50, icon: '⚙️' },
    { id: 'p2', name: 'Bolt', type: 'basic', count: 30, icon: '🔩' },
    { id: 'p3', name: 'Joint', type: 'basic', count: 15, icon: '🔗' },
    { id: 'p4', name: 'Flame Core', type: 'advanced', clan: 'Flame', count: 2, icon: '🔥' },
    { id: 'p5', name: 'Electric Coil', type: 'advanced', clan: 'Electric', count: 5, icon: '⚡' },
];

export const MOCK_MINIONS: Minion[] = [
    {
        id: 'm1',
        name: 'Aegis-7',
        rarity: Rarity.LEGENDARY,
        level: 1,
        hp: 500,
        maxHp: 500,
        atk: 50,
        def: 80,
        speed: 45,
        atb: 0,
        moves: ['attack_basic', 'shield_bash', 'fortify', 'kinetic_burst'],
        spriteUrl: '/assets/sprites/minion_legendary.png',
        isAdvanced: true,
        isOnMission: false,
        skillTree: { branch1: [], branch2: [], branch3: [] },
    },
    {
        id: 'm2',
        name: 'Spark Unit',
        rarity: Rarity.UNCOMMON,
        level: 5,
        hp: 120,
        maxHp: 120,
        atk: 40,
        def: 20,
        speed: 70,
        atb: 0,
        moves: ['attack_basic', 'zap'],
        spriteUrl: '/assets/sprites/minion_common.png',
        isAdvanced: false,
        isOnMission: false,
        skillTree: { branch1: [], branch2: [], branch3: [] },
    }
];

export const AVAILABLE_MISSIONS: Mission[] = [
    { id: 'mis1', name: 'Scrap Metal Scavenge', duration: 30, rewards: { gold: 50, parts: ['p1', 'p2'] } },
    { id: 'mis2', name: 'Abandoned Power Plant', duration: 120, rewards: { gold: 200, parts: ['p5'] } },
];
