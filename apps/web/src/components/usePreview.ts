import { useEffect, useRef, useState } from "react";
import {
  ShaderEngine,
  type ShaderError,
  type GeometryType,
} from "@lucascv/shaderpad-playground";
import type { Pair } from "@/lib/share/store";

export function usePreview(
  { vertex, fragment, geometry }: Pair & { geometry: GeometryType },
  revision: number,
) {
  const canvas = useRef<HTMLDivElement>(null);
  const engine = useRef<ShaderEngine>();
  const [ready, setReady] = useState(false);
  const [failure, setFailure] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [paused, setPaused] = useState(false);
  const [grid, setGrid] = useState(false);
  const [errors, setErrors] = useState<ShaderError[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [pending, setPending] = useState(true);
  const [valid, setValid] = useState(false);
  const lastRevision = useRef(-1);
  const timer = useRef<number>();

  useEffect(() => {
    const host = canvas.current!;
    const renderer = new ShaderEngine({
      container: host,
      clearColor: 0x090c14,
    });
    engine.current = renderer;
    let disposed = false;
    const observer = new ResizeObserver(() => renderer.resize());
    function move(e: PointerEvent) {
      const rect = host.getBoundingClientRect();
      renderer.setMouse(
        (e.clientX - rect.left) / rect.width,
        1 - (e.clientY - rect.top) / rect.height,
      );
    }
    renderer.init().then((result) => {
      if (disposed) return;
      if (!result.ok) {
        setFailure(result.reason);
        return;
      }
      observer.observe(host);
      host.addEventListener("pointermove", move);
      host.addEventListener("pointerdown", move);
      renderer.start();
      setReady(true);
    });
    return () => {
      disposed = true;
      observer.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerdown", move);
      renderer.dispose();
      engine.current = undefined;
    };
  }, [attempt]);

  useEffect(() => engine.current?.pauseTime(paused), [paused, ready]);
  useEffect(() => engine.current?.setHelpersVisible(grid), [grid, ready]);

  function run() {
    clearTimeout(timer.current);
    const renderer = engine.current;
    if (!ready || !renderer) return;
    setPending(false);
    // WebGL 检查同步完成。延迟期间有新输入或切换场景时，effect 清除旧任务。
    const result = renderer.validateShader(vertex, fragment);
    if (!result.ok) {
      setErrors(result.errors);
      setWarnings([]);
      return;
    }
    const applied = renderer.applyShader(vertex, fragment);
    if (!applied.ok) {
      setErrors(applied.errors);
      return;
    }
    if (lastRevision.current !== revision) {
      renderer.setGeometry(geometry);
      renderer.resetView();
      renderer.restartTime();
      lastRevision.current = revision;
    }
    setValid(true);
    setErrors([]);
    setWarnings(result.warnings);
  }

  useEffect(() => {
    if (!ready) return;
    if (lastRevision.current !== revision) run();
    else {
      setPending(true);
      timer.current = window.setTimeout(run, 150);
    }
    return () => clearTimeout(timer.current);
  }, [ready, revision, vertex, fragment, geometry]);

  return {
    canvas,
    ready,
    failure,
    errors,
    warnings,
    pending,
    valid,
    paused,
    grid,
    run,
    retry() {
      setFailure("");
      setAttempt((n) => n + 1);
    },
    pause() {
      setPaused((v) => !v);
    },
    toggleGrid() {
      setGrid((v) => !v);
    },
    reset() {
      engine.current?.resetView();
    },
    replay() {
      engine.current?.restartTime();
      setPaused(false);
    },
  };
}
