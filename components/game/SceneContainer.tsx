
"use client";

import React, { useEffect, useRef } from "react";
import { Engine, Scene, EngineOptions, SceneOptions } from "@babylonjs/core";

// Remove react-dom import if not used here explicitly for portals.
// Add empty exports to treat as module if needed? No, standard component.

interface SceneContainerProps {
    antialias?: boolean;
    engineOptions?: EngineOptions;
    adaptToDeviceRatio?: boolean;
    sceneOptions?: SceneOptions;
    onSceneReady: (scene: Scene) => void;
    onRender?: (scene: Scene) => void;
    className?: string;
}

export default function SceneContainer({
    antialias,
    engineOptions,
    adaptToDeviceRatio,
    sceneOptions,
    onSceneReady,
    onRender,
    className,
}: SceneContainerProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!canvasRef.current) return;

        const engine = new Engine(
            canvasRef.current,
            antialias,
            engineOptions,
            adaptToDeviceRatio
        );
        const scene = new Scene(engine, sceneOptions);

        if (scene.isReady()) {
            onSceneReady(scene);
        } else {
            scene.onReadyObservable.addOnce((scene) => onSceneReady(scene));
        }

        engine.runRenderLoop(() => {
            if (typeof onRender === "function") {
                onRender(scene);
            }
            scene.render();
        });

        const resize = () => {
            scene.getEngine().resize();
        };

        if (window) {
            window.addEventListener("resize", resize);
        }

        return () => {
            scene.getEngine().dispose();
            if (window) {
                window.removeEventListener("resize", resize);
            }
        };
    }, [
        antialias,
        engineOptions,
        adaptToDeviceRatio,
        sceneOptions,
        onSceneReady,
        onRender,
    ]);

    return <canvas ref={canvasRef} className={className} />;
}
