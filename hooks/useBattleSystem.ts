
import { useState, useEffect, useRef, useCallback } from 'react';
import { Minion } from '@/lib/types';
import { SKILL_DATABASE } from '@/lib/constants';

export interface BattleMinion extends Minion {
    currentHp: number;
    currentAtb: number; // 0-100
    team: 'player' | 'enemy';
    slotIndex: number; // Position on field (0-4)
}

export type BattleState = 'init' | 'ticking' | 'turn_active' | 'victory' | 'defeat';

export interface BattleEvent {
    id: string;
    type: 'damage' | 'heal' | 'miss' | 'buff';
    targetId: string;
    sourceId: string;
    value: number;
    timestamp: number;
    description?: string;
}

const ATB_FILL_RATE = 10;
const TICK_RATE_MS = 50;
const MAX_SLOTS = 5;

export const useBattleSystem = (
    initialPlayerMinions: Minion[],
    initialEnemyMinions: Minion[],
    onBattleEnd: (result: 'win' | 'loss') => void
) => {
    const [battleMinions, setBattleMinions] = useState<BattleMinion[]>([]);
    const [reserveMinions, setReserveMinions] = useState<Minion[]>([]);
    const [battleState, setBattleState] = useState<BattleState>('init');
    const [activeMinionId, setActiveMinionId] = useState<string | null>(null);
    const [battleEvents, setBattleEvents] = useState<BattleEvent[]>([]);

    // Initialize Battle
    useEffect(() => {
        if (battleState === 'init') {
            const deployCount = Math.min(initialPlayerMinions.length, MAX_SLOTS);
            const deployed = initialPlayerMinions.slice(0, deployCount).map((m, idx) => ({
                ...m,
                currentHp: m.hp,
                currentAtb: Math.random() * 20,
                team: 'player' as const,
                slotIndex: idx
            }));

            const enemies = initialEnemyMinions.slice(0, MAX_SLOTS).map((m, idx) => ({
                ...m,
                currentHp: m.hp,
                currentAtb: Math.random() * 20,
                team: 'enemy' as const,
                slotIndex: idx
            }));

            setBattleMinions([...deployed, ...enemies]);
            setReserveMinions(initialPlayerMinions.slice(deployCount));
            setBattleState('ticking');
        }
    }, [initialPlayerMinions, initialEnemyMinions, battleState]);

    // Tick Loop
    useEffect(() => {
        if (battleState !== 'ticking') return;

        const tickInterval = setInterval(() => {
            setBattleMinions((prev: BattleMinion[]) => {
                let anyoneReady = false;
                let readyId: string | null = null;

                const nextMinions = prev.map((m: BattleMinion) => {
                    if (m.currentHp <= 0) return m;

                    const gain = (m.speed / 100) * 1.5;
                    let newAtb = m.currentAtb + gain;

                    if (newAtb >= 100 && !anyoneReady) {
                        newAtb = 100;
                        anyoneReady = true;
                        readyId = m.id;
                    }

                    return { ...m, currentAtb: Math.min(newAtb, 100) };
                });

                if (anyoneReady) {
                    setActiveMinionId(readyId);
                    setBattleState('turn_active');
                }

                return nextMinions;
            });
        }, TICK_RATE_MS);

        return () => clearInterval(tickInterval);
    }, [battleState]);

    // Win/Loss Check
    useEffect(() => {
        if (battleState === 'init') return;

        const playersAlive = battleMinions.some((m: BattleMinion) => m.team === 'player' && m.currentHp > 0);
        const enemiesAlive = battleMinions.some((m: BattleMinion) => m.team === 'enemy' && m.currentHp > 0);

        if (!playersAlive && battleMinions.length > 0) {
            setBattleState('defeat');
            onBattleEnd('loss');
        } else if (!enemiesAlive && battleMinions.length > 0) {
            setBattleState('victory');
            onBattleEnd('win');
        }
    }, [battleMinions, battleState, onBattleEnd]);

    // AI Turn
    useEffect(() => {
        if (battleState === 'turn_active' && activeMinionId) {
            const activeUnit = battleMinions.find((m: BattleMinion) => m.id === activeMinionId);
            if (activeUnit && activeUnit.team === 'enemy') {
                const timer = setTimeout(() => {
                    // AI Logic: Pick a random move
                    const moveId = activeUnit.moves[Math.floor(Math.random() * activeUnit.moves.length)] || 'attack_basic';
                    const skill = SKILL_DATABASE[moveId] || SKILL_DATABASE['attack_basic'];

                    // Target Logic
                    let targetId: string | null = null;
                    if (skill.targetType === 'single_enemy') targetId = getRandomTarget('enemy'); // target player
                    else if (skill.targetType === 'single_ally') targetId = getRandomTarget('player'); // target ally
                    else if (skill.targetType === 'self') targetId = activeUnit.id;

                    // For area skills, valid target needed to trigger, usually just center enemy (or just execute)
                    if (skill.targetType === 'all_enemies') targetId = getRandomTarget('enemy');

                    if (targetId) {
                        executeSkill(skill.id, activeUnit.id, targetId);
                    } else {
                        endTurn();
                    }
                }, 1000);
                return () => clearTimeout(timer);
            }
        }
    }, [battleState, activeMinionId, battleMinions]);

    const getRandomTarget = (myTeam: string) => {
        // If myTeam is enemy, I want to target player.
        // Wait, the parameter is "myTeam", so target the OTHERS? 
        // Previous logic: targets = filter(m => m.team !== myTeam)
        // AI usually passes 'enemy' as myTeam.
        const targets = battleMinions.filter((m: BattleMinion) => m.team !== myTeam && m.currentHp > 0);
        if (targets.length === 0) return null;
        return targets[Math.floor(Math.random() * targets.length)].id;
    };

    const executeSkill = (skillId: string, sourceId: string, mainTargetId: string) => {
        const skill = SKILL_DATABASE[skillId];
        if (!skill) return;

        setBattleMinions((prev: BattleMinion[]) => {
            const source = prev.find((m: BattleMinion) => m.id === sourceId);
            if (!source) return prev; // Should not happen

            // Determine final targets based on skill type
            let targets: BattleMinion[] = [];

            if (skill.targetType === 'single_enemy' || skill.targetType === 'single_ally' || skill.targetType === 'self') {
                const t = prev.find((m: BattleMinion) => m.id === mainTargetId);
                if (t) targets.push(t);
            } else if (skill.targetType === 'all_enemies') {
                targets = prev.filter((m: BattleMinion) => m.team !== source.team && m.currentHp > 0);
            } else if (skill.targetType === 'all_allies') {
                targets = prev.filter((m: BattleMinion) => m.team === source.team && m.currentHp > 0);
            }

            const events: BattleEvent[] = [];

            const nextMinions = prev.map((m: BattleMinion) => {
                // Reset ATB for source
                if (m.id === sourceId) {
                    return { ...m, currentAtb: 0 };
                }

                // Apply effects to targets
                if (targets.some(t => t.id === m.id)) {
                    if (skill.type === 'attack') {
                        // Damage Formula: (Atk * Power) / (Def * 0.5) + Random
                        const atk = source.atk || 10;
                        const def = m.def || 10;
                        const raw = (atk * skill.power) * (100 / (100 + def));
                        const damage = Math.floor(raw * (0.9 + Math.random() * 0.2));

                        events.push({
                            id: Date.now() + Math.random().toString(),
                            type: 'damage',
                            targetId: m.id,
                            sourceId: sourceId,
                            value: damage,
                            timestamp: Date.now()
                        });

                        return { ...m, currentHp: Math.max(0, m.currentHp - damage) };
                    } else if (skill.type === 'heal') {
                        const heal = Math.floor((source.atk || 10) * skill.power);
                        events.push({
                            id: Date.now() + Math.random().toString(),
                            type: 'heal',
                            targetId: m.id,
                            sourceId: sourceId,
                            value: heal,
                            timestamp: Date.now()
                        });
                        return { ...m, currentHp: Math.min(m.maxHp, m.currentHp + heal) };
                    } else if (skill.type === 'buff') {
                        // Apply buff logic (todo)
                        events.push({
                            id: Date.now() + Math.random().toString(),
                            type: 'buff',
                            targetId: m.id,
                            sourceId: sourceId,
                            value: 0,
                            timestamp: Date.now(),
                            description: skill.name
                        });
                    }
                }

                return m;
            });

            // Push Events Side-Effect
            setTimeout(() => {
                setBattleEvents((cur: BattleEvent[]) => [...cur, ...events]);
            }, 0);

            return nextMinions;
        });

        endTurn();
    };

    const spawnMinion = (minionIdFromReserve: string) => {
        const usedSlots = battleMinions.filter((m: BattleMinion) => m.team === 'player' && m.currentHp > 0).map((m: BattleMinion) => m.slotIndex);
        let emptySlot = -1;
        for (let i = 0; i < MAX_SLOTS; i++) {
            if (!usedSlots.includes(i)) {
                emptySlot = i;
                break;
            }
        }
        if (emptySlot === -1) return;

        const minionToSpawn = reserveMinions.find((m: BattleMinion) => m.id === minionIdFromReserve);
        if (!minionToSpawn) return;

        setReserveMinions((prev: BattleMinion[]) => prev.filter((m: BattleMinion) => m.id !== minionIdFromReserve));

        const newBattleMinion: BattleMinion = {
            ...minionToSpawn,
            currentHp: minionToSpawn.hp,
            currentAtb: 0,
            team: 'player',
            slotIndex: emptySlot
        };

        setBattleMinions((prev: BattleMinion[]) => [...prev, newBattleMinion]);
    };

    const endTurn = () => {
        setActiveMinionId(null);
        setBattleState('ticking');
    };

    return {
        battleMinions,
        reserveMinions,
        battleState,
        activeMinionId,
        battleEvents,
        executeSkill,
        spawnMinion,
        setBattleEvents
    };
};
