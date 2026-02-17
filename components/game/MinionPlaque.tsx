
"use client";

import React from "react";
import { Rarity } from "@/lib/types";

interface MinionPlaqueProps {
    name: string;
    rarity: Rarity | string;
    level: number;
    hp: number;
    maxHp: number;
    atb: number;
    screenPosition: { x: number; y: number };
    visible: boolean;
    isTurn: boolean;
    team: 'player' | 'enemy';
}

const rarityColors: Record<string, string> = {
    [Rarity.COMMON]: "border-slate-400 bg-slate-800/90 text-slate-200",
    [Rarity.UNCOMMON]: "border-emerald-500 bg-emerald-900/90 text-emerald-100",
    [Rarity.RARE]: "border-blue-500 bg-blue-900/90 text-blue-100",
    [Rarity.LEGENDARY]: "border-amber-500 bg-amber-900/90 text-amber-100",
};

export default function MinionPlaque({
    name,
    rarity,
    level,
    hp,
    maxHp,
    atb,
    screenPosition,
    visible,
    isTurn,
    team
}: MinionPlaqueProps) {
    if (!visible) return null;

    const colorClass = rarityColors[rarity] || rarityColors['Common'];
    const hpPercent = Math.max(0, Math.min((hp / maxHp) * 100, 100));

    // Circle Progress Math
    const radius = 22;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (atb / 100) * circumference;

    // Offset placement based on team to avoid overlapping sprites
    // Player: slightly left, Enemy: slightly right? Or just centered above.
    // Standard center above is usually safest for 2.5D.

    return (
        <div
            className={`absolute flex flex-col items-center pointer-events-none transition-all duration-300 ease-out z-20 ${isTurn ? 'scale-110 z-30' : ''}`}
            style={{
                left: screenPosition.x,
                top: screenPosition.y,
                transform: "translate(-50%, -100%) translateY(-50px)",
            }}
        >
            {/* Name Plate */}
            <div className={`
        px-3 py-1 rounded-full border-2 text-xs font-bold shadow-[0_0_15px_rgba(0,0,0,0.5)] backdrop-blur-md mb-2 whitespace-nowrap flex items-center gap-2 
        ${colorClass}
        ${team === 'enemy' ? 'flex-row-reverse' : ''}
      `}>
                {isTurn && <span className="animate-pulse text-yellow-300">⚡</span>}
                <span className="uppercase tracking-wider">{name}</span>
                <span className="opacity-70 text-[10px] bg-black/30 px-1.5 rounded">Lv.{level}</span>
            </div>

            {/* Stats Container */}
            <div className="relative w-14 h-14 flex items-center justify-center">
                {/* ATB Circle (Outer Ring) */}
                <svg className="absolute w-full h-full -rotate-90 overflow-visible drop-shadow-lg">
                    {/* Track */}
                    <circle cx="28" cy="28" r={radius} stroke="rgba(0,0,0,0.5)" strokeWidth="6" fill="rgba(0,0,0,0.5)" />
                    {/* Progress */}
                    <circle
                        cx="28"
                        cy="28"
                        r={radius}
                        stroke={atb >= 100 ? "#facc15" : (team === 'player' ? "#38bdf8" : "#f87171")}
                        strokeWidth="6"
                        fill="transparent"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        className="transition-all duration-100 ease-linear"
                    />
                </svg>

                {/* HP Bar (Inner) */}
                <div className="absolute w-16 h-2 -bottom-2 bg-slate-950 rounded-full overflow-hidden border border-slate-600 shadow-md">
                    <div
                        className={`h-full transition-all duration-300 ${hpPercent < 30 ? 'bg-red-600 animate-pulse' : 'bg-emerald-500'}`}
                        style={{ width: `${hpPercent}%` }}
                    />
                </div>
            </div>
        </div>
    );
}
