
"use client";

import React, { useState, useEffect } from "react";
import { GameState, Minion, Part, Blueprint } from "@/lib/types";
import { MOCK_MINIONS, INITIAL_PARTS, AVAILABLE_MISSIONS } from "@/lib/constants";
import BattleBoard from "./game/BattleBoard";
import { Menu, Store, Calculator, TabletSmartphone, Swords } from "lucide-react"; // Icons

// Sub-components as placeholders or inline for now
const MainMenu = ({ onPlay, onStore, onLab, onMissions }: any) => (
    <div className="flex flex-col items-center justify-center h-full gap-6 bg-gradient-to-b from-slate-900 to-black text-white p-8">
        <h1 className="text-6xl font-black bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-600 drop-shadow-lg mb-8 uppercase tracking-widest">
            Mecanica
        </h1>

        <button
            onClick={onPlay}
            className="group relative px-12 py-4 bg-gradient-to-r from-rose-600 to-orange-500 rounded-full font-bold text-2xl shadow-[0_0_30px_rgba(244,63,94,0.6)] hover:scale-105 transition-all w-64 flex items-center justify-center gap-3 overflow-hidden border-2 border-rose-400/30"
        >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
            <Swords size={28} />
            <span>BATTLE</span>
        </button>

        <div className="grid grid-cols-3 gap-4 w-full max-w-2xl mt-8">
            <MenuButton icon={<Menu size={24} />} label="MISSIONS" onClick={onMissions} color="emerald" />
            <MenuButton icon={<Calculator size={24} />} label="LAB" onClick={onLab} color="cyan" />
            <MenuButton icon={<TabletSmartphone size={24} />} label="STORE" onClick={onStore} color="amber" />
        </div>
    </div>
);

const MenuButton = ({ icon, label, onClick, color }: any) => {
    const colorClasses = {
        emerald: "from-emerald-600 to-green-500 hover:shadow-emerald-500/50",
        cyan: "from-cyan-600 to-blue-500 hover:shadow-cyan-500/50",
        amber: "from-amber-500 to-yellow-600 hover:shadow-amber-500/50"
    };

    return (
        <button
            onClick={onClick}
            className={`flex flex-col items-center justify-center gap-2 p-6 rounded-2xl bg-gradient-to-br ${colorClasses[color as keyof typeof colorClasses]} shadow-lg transition-transform hover:-translate-y-1 active:scale-95 border border-white/10 backdrop-blur-sm`}
        >
            <div className="p-3 bg-white/20 rounded-full">{icon}</div>
            <span className="font-bold tracking-wider text-sm text-white/90">{label}</span>
        </button>
    );
};

const LabView = ({ onBack, minions }: any) => (
    <div className="h-full bg-slate-900 text-white p-8 overflow-y-auto">
        <div className="flex justify-between items-center mb-8">
            <h2 className="text-4xl font-bold text-cyan-400">Research Lab</h2>
            <button onClick={onBack} className="px-4 py-2 bg-slate-700 rounded hover:bg-slate-600">Back</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {minions.map((m: Minion) => (
                <div key={m.id} className="bg-slate-800 p-4 rounded-xl border border-slate-700 hover:border-cyan-500 transition-colors cursor-pointer group">
                    <div className="h-40 bg-slate-950 rounded-lg mb-4 flex items-center justify-center relative overflow-hidden">
                        {/* Minion Preview Placeholder */}
                        <div className="w-20 h-20 bg-cyan-500/20 rounded-full blur-xl absolute" />
                        <span className="z-10 text-4xl">{m.rarity === 'Legendary' ? '👑' : '🤖'}</span>
                    </div>
                    <h3 className="text-xl font-bold">{m.name}</h3>
                    <p className={`text-sm font-semibold mb-2 ${m.rarity === 'Legendary' ? 'text-amber-400' : 'text-slate-400'}`}>{m.rarity}</p>

                    <div className="mt-4 pt-4 border-t border-slate-700 flex justify-between text-xs text-slate-400">
                        <span>Lvl {m.level}</span>
                        <span className="group-hover:text-cyan-400 transition-colors">Details →</span>
                    </div>
                </div>
            ))}
        </div>
    </div>
);

// New: Store view logic
const StoreView = ({ onBack, gold }: any) => (
    <div className="h-full bg-slate-900 text-white p-8 flex flex-col items-center">
        <div className="w-full flex justify-between items-center mb-12">
            <h2 className="text-4xl font-bold text-amber-500">Supply Depot</h2>
            <div className="bg-slate-800 px-6 py-2 rounded-full border border-amber-500/30 text-amber-400 font-mono font-bold">
                {gold} G
            </div>
            <button onClick={onBack} className="px-4 py-2 bg-slate-700 rounded hover:bg-slate-600">Back</button>
        </div>

        <div className="bg-gradient-to-b from-slate-800 to-slate-900 p-8 rounded-3xl border border-slate-700 shadow-2xl max-w-md w-full text-center group cursor-pointer hover:border-amber-500 transition-all hover:shadow-[0_0_50px_rgba(245,158,11,0.2)]">
            <div className="w-48 h-64 mx-auto bg-slate-950 rounded-lg mb-6 relative border-4 border-slate-700 group-hover:border-amber-500 transition-colors flex items-center justify-center">
                <span className="text-6xl animate-pulse">📦</span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Mechanic's Bag</h3>
            <p className="text-slate-400 mb-6">Guaranteed 1 Blueprint + Advanced Parts</p>
            <button className="w-full py-4 bg-amber-600 hover:bg-amber-500 rounded-xl font-bold text-white shadow-lg active:scale-95 transition-transform">
                PURCHASE - 500 G
            </button>
        </div>
    </div>
);

const MissionsView = ({ onBack, missions }: any) => (
    <div className="h-full bg-slate-900 text-white p-8 overflow-y-auto">
        <div className="flex justify-between items-center mb-8">
            <h2 className="text-4xl font-bold text-emerald-500">Ops Center</h2>
            <button onClick={onBack} className="px-4 py-2 bg-slate-700 rounded hover:bg-slate-600">Back</button>
        </div>

        <div className="space-y-4 max-w-4xl mx-auto">
            {missions.map((mission: any) => (
                <div key={mission.id} className="bg-slate-800 p-6 rounded-xl border-l-4 border-emerald-500 flex justify-between items-center hover:bg-slate-750 transition-colors">
                    <div>
                        <h3 className="text-xl font-bold mb-1">{mission.name}</h3>
                        <div className="flex gap-4 text-sm text-slate-400">
                            <span>⏱ {mission.duration}s</span>
                            <span className="text-amber-400">💰 {mission.rewards.gold} G</span>
                        </div>
                    </div>
                    <button className="px-6 py-2 bg-emerald-600/20 text-emerald-400 font-bold rounded-lg border border-emerald-600/50 hover:bg-emerald-600 hover:text-white transition-all">
                        DEPLOY
                    </button>
                </div>
            ))}
        </div>
    </div>
);


export default function GameContainer() {
    const [gameState, setState] = useState<GameState>({
        playerGold: 1000,
        minions: MOCK_MINIONS,
        parts: INITIAL_PARTS,
        blueprints: [],
        missions: AVAILABLE_MISSIONS,
        view: 'menu'
    });

    // Load State
    useEffect(() => {
        const saved = localStorage.getItem('mecanica_save');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                setState(prev => ({ ...prev, ...parsed, view: 'menu' })); // Always start at menu
            } catch (e) {
                console.error("Failed to load save", e);
            }
        }
    }, []);

    // Save State
    useEffect(() => {
        const toSave = { ...gameState, view: undefined }; // Don't save transient view
        localStorage.setItem('mecanica_save', JSON.stringify(toSave));
    }, [gameState]);

    const setGameState = (updater: (prev: GameState) => GameState) => {
        setState(updater);
    };

    const [battleResult, setBattleResult] = useState<'win' | 'loss' | null>(null);

    const handleBattleEnd = (result: 'win' | 'loss') => {
        setBattleResult(result);
        if (result === 'win') {
            setGameState(prev => ({
                ...prev,
                playerGold: prev.playerGold + 100,
            }));
        }
    };

    const closeBattle = () => {
        setBattleResult(null);
        setGameState(prev => ({ ...prev, view: 'menu' }));
    };

    const renderView = () => {
        switch (gameState.view) {
            case 'battle':
                return (
                    <div className="relative w-full h-full">
                        <BattleBoard
                            playerMinions={gameState.minions.filter(m => !m.isOnMission)}
                            onBattleEnd={handleBattleEnd}
                        />

                        {/* Victory/Defeat Modal */}
                        {battleResult && (
                            <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-500">
                                <div className="bg-slate-900 border-2 border-cyan-500/50 p-8 rounded-2xl max-w-md w-full text-center shadow-[0_0_100px_rgba(6,182,212,0.3)]">
                                    <h2 className={`text-5xl font-black uppercase mb-4 ${battleResult === 'win' ? 'text-yellow-400 drop-shadow-[0_0_10px_gold]' : 'text-red-500 drop-shadow-[0_0_10px_red]'}`}>
                                        {battleResult === 'win' ? 'Victory' : 'Defeat'}
                                    </h2>

                                    {battleResult === 'win' && (
                                        <div className="mb-8 space-y-2">
                                            <div className="text-xl text-slate-300">Rewards Acquired</div>
                                            <div className="flex justify-center gap-4 text-amber-400 font-bold text-2xl">
                                                <span>💰 +100 G</span>
                                                <span>📦 1 Part</span>
                                            </div>
                                        </div>
                                    )}

                                    <button
                                        onClick={closeBattle}
                                        className="px-8 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg transition-all hover:scale-105"
                                    >
                                        RETURN TO BASE
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Overlay Back Button for Dev */}
                        <button
                            onClick={() => setGameState(p => ({ ...p, view: 'menu' }))}
                            className="absolute top-4 right-4 z-50 text-white/50 hover:text-white"
                        >
                            Exit Battle
                        </button>
                    </div>
                );
            case 'lab':
                return <LabView onBack={() => setGameState(p => ({ ...p, view: 'menu' }))} minions={gameState.minions} />;
            case 'store':
                return <StoreView onBack={() => setGameState(p => ({ ...p, view: 'menu' }))} gold={gameState.playerGold} />;
            case 'missions':
                return <MissionsView onBack={() => setGameState(p => ({ ...p, view: 'menu' }))} missions={gameState.missions} />;
            case 'menu':
            default:
                return (
                    <MainMenu
                        onPlay={() => setGameState(p => ({ ...p, view: 'battle' }))}
                        onLab={() => setGameState(p => ({ ...p, view: 'lab' }))}
                        onStore={() => setGameState(p => ({ ...p, view: 'store' }))}
                        onMissions={() => setGameState(p => ({ ...p, view: 'missions' }))}
                    />
                );
        }
    };

    return (
        <main className="w-full h-screen overflow-hidden bg-black font-sans selection:bg-cyan-500/30">
            {renderView()}
        </main>
    );
}
