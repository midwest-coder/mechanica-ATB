
import { useState, useEffect, useRef, useCallback } from 'react';
import { Minion } from '@/lib/types';

export interface BattleMinion extends Minion {
    currentHp: number;
    currentAtb: number; // 0-100
    team: 'player' | 'enemy';
    slotIndex: number; // Position on field (0-4)
}

export type BattleState = 'init' | 'ticking' | 'turn_active' | 'victory' | 'defeat';

export interface BattleEvent {
    id: string;
    type: 'damage' | 'heal' | 'miss';
    targetId: string;
    sourceId: string;
    value: number;
    timestamp: number;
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
            setBattleMinions(prev => {
                let anyoneReady = false;
                let readyId = null;

                const nextMinions = prev.map(m => {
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

        // Use current state to check basic win/loss
        // Note: useEffect dependency on battleMinions might trigger often, but it's cheap
        const playersAlive = battleMinions.some(m => m.team === 'player' && m.currentHp > 0);
        const enemiesAlive = battleMinions.some(m => m.team === 'enemy' && m.currentHp > 0);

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
            const activeUnit = battleMinions.find(m => m.id === activeMinionId);
            if (activeUnit && activeUnit.team === 'enemy') {
                const timer = setTimeout(() => {
                    const target = getRandomTarget('enemy');
                    if (target) {
                        executeAction({ type: 'attack', sourceId: activeUnit.id, targetId: target });
                    } else {
                        endTurn();
                    }
                }, 800);
                return () => clearTimeout(timer);
            }
        }
    }, [battleState, activeMinionId, battleMinions]);

    const getRandomTarget = (myTeam: string) => {
        const targets = battleMinions.filter(m => m.team !== myTeam && m.currentHp > 0);
        if (targets.length === 0) return null;
        return targets[Math.floor(Math.random() * targets.length)].id;
    };

    const executeAction = (action: { type: 'attack' | 'skill', sourceId: string, targetId: string }) => {
        setBattleMinions(prev => {
            const source = prev.find(m => m.id === action.sourceId);
            const target = prev.find(m => m.id === action.targetId);

            if (!source || !target) return prev;

            // Damage Calculation
            let damage = 0;
            if (action.type === 'attack') {
                damage = Math.floor(20 + (source.level * 2) + (Math.random() * 5));
            }

            // Create Event
            const event: BattleEvent = {
                id: Date.now().toString() + Math.random(),
                type: 'damage',
                targetId: action.targetId,
                sourceId: action.sourceId,
                value: damage,
                timestamp: Date.now()
            };
            // We can't update 'battleEvents' state inside this callback efficiently without refs or external trigger.
            // Hack: Use setTimeout or assume the next render will pick it up? 
            // Better: Just set it here. We can call setBattleEvents inside setBattleMinions callback? No.
            // We must calculate everything first.
            return prev;
        });

        // Correct pattern: Calculate new state based on current, then update.
        // But we need the *latest* state. `battleMinions` might be stale in closure if we don't use functional update.
        // We will use functional update for minions, and just push event based on that calculation?
        // Complex. Let's simplfy:

        setBattleMinions(prev => {
            const source = prev.find(m => m.id === action.sourceId);
            const target = prev.find(m => m.id === action.targetId);
            if (!source || !target) return prev;

            let damage = 0;
            if (action.type === 'attack') {
                damage = Math.floor(20 + (source.level * 2) + (Math.random() * 5));
            }

            // Trigger Event Update
            // We do this by scheduling it to happen immediately after.
            setTimeout(() => {
                setBattleEvents(currentEvents => [...currentEvents, {
                    id: Date.now().toString() + Math.random(),
                    type: 'damage',
                    targetId: action.targetId,
                    sourceId: action.sourceId,
                    value: damage,
                    timestamp: Date.now()
                }]);
            }, 0);

            return prev.map(m => {
                if (m.id === action.targetId) {
                    return { ...m, currentHp: Math.max(0, m.currentHp - damage) };
                }
                if (m.id === action.sourceId) {
                    return { ...m, currentAtb: 0 };
                }
                return m;
            });
        });

        endTurn();
    };

    const spawnMinion = (minionIdFromReserve: string) => {
        // Check validity...
        const usedSlots = battleMinions.filter(m => m.team === 'player' && m.currentHp > 0).map(m => m.slotIndex);
        let emptySlot = -1;
        for (let i = 0; i < MAX_SLOTS; i++) {
            if (!usedSlots.includes(i)) {
                emptySlot = i;
                break;
            }
        }
        if (emptySlot === -1) return;

        const minionToSpawn = reserveMinions.find(m => m.id === minionIdFromReserve);
        if (!minionToSpawn) return;

        setReserveMinions(prev => prev.filter(m => m.id !== minionIdFromReserve));

        const newBattleMinion: BattleMinion = {
            ...minionToSpawn,
            currentHp: minionToSpawn.hp,
            currentAtb: 0,
            team: 'player',
            slotIndex: emptySlot
        };

        setBattleMinions(prev => [...prev, newBattleMinion]);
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
        executeAction,
        spawnMinion,
        setBattleEvents
    };
};
