
"use client";

import React, { useCallback, useRef, useState, useMemo, useEffect } from "react";
import {
    Vector3,
    HemisphericLight,
    MeshBuilder,
    StandardMaterial,
    Color3,
    Scene,
    ArcRotateCamera,
    SpriteManager,
    Sprite,
    Color4,
    Matrix
} from "@babylonjs/core";
import SceneContainer from "./SceneContainer";
import { Minion } from "@/lib/types";
import { useBattleSystem, BattleEvent } from "@/hooks/useBattleSystem";
import MinionPlaque from "./MinionPlaque";
import { Sword, Zap, Shield, Plus, X, Skull } from "lucide-react";

interface BattleBoardProps {
    playerMinions: Minion[];
    onBattleEnd: (result: "win" | "loss") => void;
}

// Visual Slot positions
const PLAYER_SLOTS = [
    new Vector3(-4, 0, 2),
    new Vector3(-6, 0, 0),
    new Vector3(-4, 0, -2),
    new Vector3(-8, 0, 1),
    new Vector3(-8, 0, -1),
];

const ENEMY_SLOTS = [
    new Vector3(4, 0, 2),
    new Vector3(6, 0, 0),
    new Vector3(4, 0, -2),
    new Vector3(8, 0, 1),
    new Vector3(8, 0, -1),
];

interface DamageNumber {
    id: string;
    value: number;
    x: number;
    y: number;
    life: number; // 0-1, animation progress
}

export default function BattleBoard({ playerMinions, onBattleEnd }: BattleBoardProps) {
    // Mock Enemy Team
    const mockEnemies = useMemo<Minion[]>(() => [
        { id: 'e1', name: 'Drone A', rarity: 'Common', level: 2, hp: 100, maxHp: 100, speed: 45, atb: 0, moves: ['Zap'], spriteUrl: '', skillTree: { branch1: [], branch2: [], branch3: [] }, isAdvanced: false, isOnMission: false },
        { id: 'e2', name: 'Tank Bot', rarity: 'Uncommon', level: 3, hp: 300, maxHp: 300, speed: 20, atb: 0, moves: ['Smash'], spriteUrl: '', skillTree: { branch1: [], branch2: [], branch3: [] }, isAdvanced: false, isOnMission: false },
        { id: 'e3', name: 'Drone B', rarity: 'Common', level: 2, hp: 100, maxHp: 100, speed: 48, atb: 0, moves: ['Zap'], spriteUrl: '', skillTree: { branch1: [], branch2: [], branch3: [] }, isAdvanced: false, isOnMission: false },
    ], []);

    const {
        battleMinions,
        reserveMinions,
        battleState,
        activeMinionId,
        executeAction,
        spawnMinion,
        battleEvents,
        setBattleEvents
    } = useBattleSystem(playerMinions, mockEnemies, onBattleEnd);

    // UI State
    const [minionScreenPositions, setMinionScreenPositions] = useState<Record<string, { x: number, y: number }>>({});
    const [damageNumbers, setDamageNumbers] = useState<DamageNumber[]>([]);
    const [uiMode, setUiMode] = useState<'menu' | 'target'>('menu');

    const sceneRef = useRef<Scene | null>(null);

    // Reset UI Mode when turn changes
    useEffect(() => {
        if (activeMinionId) {
            setUiMode('menu');
        }
    }, [activeMinionId]);

    // Handle Battle Events (Damage Numbers)
    useEffect(() => {
        if (battleEvents.length > 0) {
            const newNumbers = battleEvents.map(evt => {
                const pos = minionScreenPositions[evt.targetId];
                if (!pos) return null;
                return {
                    id: evt.id,
                    value: evt.value,
                    x: pos.x,
                    y: pos.y - 50, // Slight offset up
                    life: 1.0
                };
            }).filter(Boolean) as DamageNumber[];

            setDamageNumbers(prev => [...prev, ...newNumbers]);
            setBattleEvents([]); // Clear queue
        }
    }, [battleEvents, minionScreenPositions, setBattleEvents]);

    // Animate Damage Numbers
    useEffect(() => {
        const interval = setInterval(() => {
            setDamageNumbers(prev => prev.map(d => ({
                ...d,
                life: d.life - 0.05,
                y: d.y - 1 // Float up
            })).filter(d => d.life > 0));
        }, 50);
        return () => clearInterval(interval);
    }, []);

    // Scene Setup
    const onSceneReady = useCallback((scene: Scene) => {
        sceneRef.current = scene;
        scene.clearColor = new Color4(0.05, 0.05, 0.1, 1);

        const camera = new ArcRotateCamera(
            "camera1",
            -Math.PI / 2,
            Math.PI / 2.5,
            20,
            Vector3.Zero(),
            scene
        );
        camera.inputs.removeByType("ArcRotateCameraPointersInput");

        new HemisphericLight("light1", new Vector3(0, 1, 0), scene);

        const ground = MeshBuilder.CreateGround("ground", { width: 30, height: 15 }, scene);
        const groundMat = new StandardMaterial("groundMat", scene);
        groundMat.diffuseColor = new Color3(0.1, 0.15, 0.2);
        groundMat.specularColor = Color3.Black();
        ground.material = groundMat;
        ground.visibility = 0.5;

        new SpriteManager("minionManager", "https://playground.babylonjs.com/textures/player.png", 2000, { width: 64, height: 64 }, scene);

    }, []);

    // Sync Sprites Effect
    useEffect(() => {
        if (!sceneRef.current) return;
        const scene = sceneRef.current;

        const manager = scene.getSpriteManagerByName("minionManager");
        if (!manager) return;

        battleMinions.forEach(m => {
            const spriteName = `sprite-${m.id}`;
            let sprite = manager.sprites.find(s => s.name === spriteName);

            if (!sprite) {
                sprite = new Sprite(spriteName, manager);
                sprite.width = 2;
                sprite.height = 2;
            }

            const slotPos = (m.team === 'player' ? PLAYER_SLOTS : ENEMY_SLOTS)[m.slotIndex] || Vector3.Zero();
            sprite.position = slotPos.add(new Vector3(0, 1, 0));
            sprite.invertU = m.team === 'enemy';

            if (m.currentHp <= 0) {
                sprite.color = new Color4(0.2, 0.2, 0.2, 0.5); // Fade if dead
            } else {
                sprite.color = new Color4(1, 1, 1, 1);
            }
        });

        // Cleanup logic for removed minions? Not needed for mock.

    }, [battleMinions]);


    // Update Screen Positions
    useEffect(() => {
        const interval = setInterval(() => {
            if (!sceneRef.current) return;
            const scene = sceneRef.current;
            const camera = scene.activeCamera;
            const engine = scene.getEngine();
            if (!camera || !engine) return;

            const newPositions: Record<string, { x: number, y: number }> = {};

            battleMinions.forEach(m => {
                const slotPos = (m.team === 'player' ? PLAYER_SLOTS : ENEMY_SLOTS)[m.slotIndex] || Vector3.Zero();
                const screenPos = Vector3.Project(
                    slotPos.add(new Vector3(0, 2.5, 0)),
                    Matrix.Identity(),
                    scene.getTransformMatrix(),
                    camera.viewport.toGlobal(engine.getRenderWidth(), engine.getRenderHeight())
                );
                newPositions[m.id] = { x: screenPos.x, y: screenPos.y };
            });

            setMinionScreenPositions(newPositions);
        }, 50);
        return () => clearInterval(interval);
    }, [battleMinions]);

    const activeMinion = battleMinions.find(m => m.id === activeMinionId);
    const isPlayerTurn = activeMinion?.team === 'player';


    return (
        <div className="w-full h-full relative bg-slate-900">
            <SceneContainer className="w-full h-full" antialias onSceneReady={onSceneReady} adaptToDeviceRatio />

            {/* UI: Plaques */}
            {battleMinions.map(m => (
                <MinionPlaque
                    key={m.id}
                    {...m}
                    level={m.level}
                    atb={m.currentAtb}
                    hp={m.currentHp}
                    maxHp={m.maxHp}
                    isTurn={activeMinionId === m.id}
                    screenPosition={minionScreenPositions[m.id] || { x: -999, y: -999 }}
                    visible={m.currentHp > 0}
                    team={m.team}
                />
            ))}

            {/* UI: Damage Numbers */}
            {damageNumbers.map(dn => (
                <div
                    key={dn.id}
                    className="absolute z-50 text-3xl font-black text-white stroke-black pointer-events-none"
                    style={{
                        left: dn.x,
                        top: dn.y,
                        opacity: dn.life,
                        transform: `translate(-50%, -50%) scale(${0.5 + dn.life})`,
                        textShadow: '0 0 5px red'
                    }}
                >
                    {dn.value}
                </div>
            ))}

            {/* Action Menu (Player Only) */}
            {isPlayerTurn && activeMinion && uiMode === 'menu' && (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-4 z-50">
                    <div className="bg-slate-900/90 border-2 border-cyan-500 rounded-2xl p-6 shadow-[0_0_50px_rgba(6,182,212,0.5)] backdrop-blur-xl animate-in zoom-in-90 duration-200">
                        <h2 className="text-cyan-400 font-bold mb-4 text-center uppercase tracking-widest text-lg drop-shadow-md">
                            {activeMinion.name} Ready
                        </h2>

                        <div className="grid grid-cols-2 gap-3 w-64">
                            <button
                                onClick={() => setUiMode('target')}
                                className="p-4 bg-gradient-to-br from-red-600 to-rose-700 rounded-xl hover:scale-105 transition-transform flex flex-col items-center gap-1 shadow-lg group"
                            >
                                <Sword size={24} className="text-white group-hover:rotate-12 transition-transform" />
                                <span className="font-bold text-sm text-white">Attack</span>
                            </button>

                            <button className="p-4 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-xl hover:scale-105 transition-transform flex flex-col items-center gap-1 shadow-lg cursor-not-allowed opacity-70">
                                <Zap size={24} className="text-white" />
                                <span className="font-bold text-sm text-white">Skills</span>
                            </button>

                            <button className="p-4 bg-gradient-to-br from-emerald-600 to-teal-700 rounded-xl hover:scale-105 transition-transform flex flex-col items-center gap-1 shadow-lg cursor-not-allowed opacity-70">
                                <Shield size={24} className="text-white" />
                                <span className="font-bold text-sm text-white">Defend</span>
                            </button>

                            <button className="p-4 bg-slate-700 rounded-xl hover:bg-slate-600 transition-transform flex flex-col items-center gap-1 shadow-lg cursor-not-allowed opacity-70">
                                <span className="font-bold text-sm text-white">Item</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Target Overlay */}
            {isPlayerTurn && uiMode === 'target' && (
                <div className="absolute inset-0 z-40 bg-black/20 backdrop-blur-[1px]">
                    <div className="absolute top-20 w-full text-center text-white font-bold text-2xl animate-pulse">
                        SELECT TARGET
                    </div>
                    <button
                        onClick={() => setUiMode('menu')}
                        className="absolute top-20 right-20 bg-slate-800 text-white px-4 py-2 rounded border border-white/20 hover:bg-slate-700 pointer-events-auto"
                    >
                        CANCEL
                    </button>

                    {/* Clickable Zones */}
                    {battleMinions.filter(m => m.team === 'enemy' && m.currentHp > 0).map(e => (
                        <div
                            key={e.id}
                            className="absolute w-24 h-24 border-4 border-red-500 rounded-full animate-ping pointer-events-auto cursor-pointer hover:bg-red-500/30 flex items-center justify-center group"
                            style={{
                                left: minionScreenPositions[e.id]?.x,
                                top: minionScreenPositions[e.id]?.y,
                                transform: 'translate(-50%, -50%)'
                            }}
                            onClick={() => executeAction({ type: 'attack', sourceId: activeMinionId!, targetId: e.id })}
                        >
                            <Skull size={32} className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                    ))}
                </div>
            )}

            {/* Reserves */}
            <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black to-transparent z-40 flex gap-4 overflow-x-auto items-end pb-8 pl-8">
                {reserveMinions.map(r => (
                    <button
                        key={r.id}
                        onClick={() => spawnMinion(r.id)}
                        className="w-16 h-20 bg-slate-800 border-2 border-slate-600 rounded-lg hover:-translate-y-4 hover:border-cyan-400 transition-all shadow-lg flex flex-col items-center justify-center group relative"
                    >
                        <div className="text-2xl">🤖</div>
                        <div className="text-[10px] font-bold mt-1 text-slate-300 group-hover:text-white truncate w-full text-center px-1">{r.name}</div>
                        <div className="absolute -top-2 -right-2 bg-green-500 rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Plus size={12} className="text-black" />
                        </div>
                    </button>
                ))}
            </div>

        </div>
    );
}
