# Mecanica - ATB Fleet Battle Strategy

## 1. Project Initialization & Migration (Completed)
- [x] **Project Setup**: Next.js 14+, Tailwind, Babylon.js.
- [x] **Legacy Archive**: Saved previous Vite code.
- [x] **Dependencies**: Installed `babylonjs`, `@babylonjs/gui`.

## 2. Core Battle Engine (ATB & Fleet Style)
- [x] **Battle Logic Hook (`useBattleSystem`)**:
    - [x] **State Machine**: `init` -> `ticking` -> `turn_active` (paused for input) -> `resolution`.
    - [x] **ATB Mechanics**: Speed-based tick system.
    - [x] **Turn Queue**: Handle multiple units ready at once (Basic FIFO implementation).
    - [x] **Reinforcements**: Add function to spawn new units into empty slots from "Reserve".

- [x] **Scene & Board (`BattleBoard`)**:
    - [x] **Layout**: Two distinct sides (Left: Player, Right: Enemy) with fixed slots (e.g., 5 slots per side).
    - [x] **Camera**: Dynamic side-view or slight angle to show the standoff.
    - [x] **Background**: Scenery instead of a grid (e.g., space, factory floor) (Basic setup done).

- [x] **Entity Visuals**:
    - [x] **Sprites**: Billboard sprites standing in their slots.
    - [ ] **Animations**: Attack move (slide forward -> strike -> slide back).
    - [ ] **Projectiles**: Visuals for ranged attacks crossing the screen.

## 3. UI/UX (Battle Interface)
- [x] **Minion Plaque**:
    - [x] **Status**: HP Bar, Circular ATB Gauge, Name, Rarity Color.
    - [x] **Placement**: Floating above each unit.
- [x] **Command Menu**:
    - [x] **Trigger**: Appears when a Player Unit's ATB is full.
    - [x] **Options**: Attack, Skill 1, Skill 2, Defend.
- [x] **Reinforcement Tray**:
    - [x] UI at bottom to drag/drop or click-to-spawn reserve units.

## 4. Meta Game (Menu & Lab)
- [x] **Main Menu**: Hero design with navigation.
- [x] **Management Views**: Lab, Store, Missions (Basic layout done).
- [x] **Data Persistence**: Save gold/inventory state (Implemented via localStorage).

## 5. Polish
- [ ] **Shields & Auras**: Visual effects for passive abilities.
- [x] **Damage Numbers**: Floating text on hit.
- [x] **Victory Screen**: Loot recap (Parts/Gold).
