import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { TreeSceneController } from '../scene/TreeSceneController';
import type { SceneControlState, ThemeMode } from '../types';

export interface SceneCanvasHandle {
  triggerFirework: () => void;
  captureCleanPng: (greeting: string, theme: ThemeMode) => Promise<boolean>;
}

interface SceneCanvasProps {
  controlState: SceneControlState;
  onCanvasTap?: () => boolean;
}

const SceneCanvasInner = forwardRef<SceneCanvasHandle, SceneCanvasProps>(
  ({ controlState, onCanvasTap }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const controllerRef = useRef<TreeSceneController | null>(null);
    const initialStateRef = useRef(controlState);
    const onCanvasTapRef = useRef(onCanvasTap);

    useEffect(() => {
      onCanvasTapRef.current = onCanvasTap;
    }, [onCanvasTap]);

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const controller = new TreeSceneController(container, initialStateRef.current);
      controller.setOnCanvasTap(() => onCanvasTapRef.current?.() ?? false);
      controllerRef.current = controller;

      return () => {
        controller.setOnCanvasTap(null);
        controller.dispose();
        controllerRef.current = null;
      };
    }, []);

    useEffect(() => {
      controllerRef.current?.applyState(controlState);
    }, [controlState]);

    useImperativeHandle(
      ref,
      () => ({
        triggerFirework: () => {
          controllerRef.current?.triggerFirework();
        },
        captureCleanPng: (greeting: string, theme: ThemeMode) => {
          if (!controllerRef.current) return Promise.resolve(false);
          return controllerRef.current.captureCleanPng(greeting, theme);
        },
      }),
      [],
    );

    return (
      <div
        ref={containerRef}
        className="scene-canvas"
        aria-label="Interactive 3D ASCII Christmas Tree. Click sky to launch fireworks."
      />
    );
  },
);

SceneCanvasInner.displayName = 'SceneCanvas';

export const SceneCanvas = React.memo(SceneCanvasInner);
