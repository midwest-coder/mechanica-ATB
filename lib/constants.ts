
import { Rarity, Minion, Part, Mission } from './types';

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
        speed: 45,
        atb: 0,
        moves: ['Shield Bash', 'Fortify', 'Kinetic Burst', 'Ultimate: Aegis Wall'],
        spriteUrl: '/assets/sprites/minion_legendary.png', // Updated to local path assumption
        isAdvanced: true,
        isOnMission: false,
        skillTree: { branch1: [], branch2: [], branch3: [] },
        position: { x: 0, y: 0 }
    },
    {
        id: 'm2',
        name: 'Spark Unit',
        rarity: Rarity.UNCOMMON,
        level: 5,
        hp: 120,
        maxHp: 120,
        speed: 70,
        atb: 0,
        moves: ['Static', 'Charge', 'Zolt', 'Tackle'],
        spriteUrl: '/assets/sprites/minion_common.png',
        isAdvanced: false,
        isOnMission: false,
        skillTree: { branch1: [], branch2: [], branch3: [] },
        position: { x: 2, y: 2 }
    }
];

export const AVAILABLE_MISSIONS: Mission[] = [
    { id: 'mis1', name: 'Scrap Metal Scavenge', duration: 30, rewards: { gold: 50, parts: ['p1', 'p2'] } },
    { id: 'mis2', name: 'Abandoned Power Plant', duration: 120, rewards: { gold: 200, parts: ['p5'] } },
];
