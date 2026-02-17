# Mecanica Game Project

This project simulates an ATB (Active Time Battle) tilemap game with a 2.5D view, built using Next.js and Babylon.js.

## current State & Next Steps

**IMPORTANT:** The project was initialized, but dependencies could not be fully installed due to **insufficient disk space** (0 bytes free detected).

### 1. Free Up Disk Space
Please free up at least 1-2 GB of space on your C: drive to allow for `node_modules` installation and build artifacts.

### 2. Install Dependencies
Once space is available, run:
```bash
npm install
```
This will install Next.js, React, Babylon.js, and Lucide Icons.

### 3. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Project Structure

- **src/components/game/SceneContainer.tsx**: Reusable Babylon.js Canvas.
- **src/components/game/BattleBoard.tsx**: The core battle view (2.5D Isometric Camera, Sprites, Grid).
- **src/components/GameContainer.tsx**: Main State Manager (Menu, Lab, Store, Battle switching).
- **src/lib/types.ts**: Game Data Structures (Minions, Parts, Missions).
- **src/lib/constants.ts**: Mock Data.

## Features Implemented
- **Next.js 15 + Tailwind Setup**
- **Babylon.js Integration**
- **Game State Management** (Gold, Minions, Parts)
- **UI Views**:
  - **Menu**: Stylish main hub.
  - **Lab**: View owned minions and details.
  - **Store**: "Mechanics Bag" purchase UI.
  - **Missions**: Dispatch interface.
  - **Battle**: 3D View foundation.

## Pending Tasks (See IMPLEMENTATION_PLAN.md)
- [ ] Connect ATB Tick logic to the Visuals.
- [ ] Implement Minion Plaques (Health/Name/Rarity).
- [ ] Implement Skill Tree UI in Lab.
