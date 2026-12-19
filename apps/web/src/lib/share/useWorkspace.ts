import { useRef, useState } from "react";
import type { GeometryType } from "@lucascv/shaderpad-playground";
import { getDefaultExample, type ShaderExample } from "@/shaders/examples";
import { getCurrentSharePayload } from "./url";
import {
  loadLastGeometry,
  loadLastStage,
  readDraft,
  saveLastGeometry,
  saveLastStage,
  writeDraft,
  type Pair,
} from "./store";

type Stage = keyof Pair;
type Scene = Pair & {
  geometry: GeometryType;
  trial?: string;
  example?: ShaderExample;
};

function draft(geometry: GeometryType): Scene {
  const example = getDefaultExample("glsl", geometry);
  const saved = readDraft(geometry, example);
  return {
    geometry,
    vertex: saved?.vertex ?? example.vertex,
    fragment: saved?.fragment ?? example.fragment,
    example: saved ? undefined : example,
  };
}

function initial(
  vertex?: string,
  fragment?: string,
  initialGeometry?: GeometryType,
  initialTitle?: string,
): Scene {
  const payload = getCurrentSharePayload();
  const share = payload?.lang === "glsl" ? payload : null;
  if (!share && vertex == null && fragment == null)
    return draft(loadLastGeometry() ?? "plane");
  const geometry = share?.geometry ?? initialGeometry ?? "plane";
  const fallback = getDefaultExample("glsl", geometry);
  return {
    geometry,
    trial: share ? "来自分享" : (initialTitle ?? "教程示例"),
    vertex: share
      ? share.vertex || fallback.vertex
      : (vertex ?? fallback.vertex),
    fragment: share?.fragment ?? fragment ?? fallback.fragment,
  };
}

export function useWorkspace(
  vertex?: string,
  fragment?: string,
  initialGeometry?: GeometryType,
  initialStage?: Stage,
  initialTitle?: string,
) {
  const [scene, setScene] = useState(() =>
    initial(vertex, fragment, initialGeometry, initialTitle),
  );
  const [stage, setStage] = useState<Stage>(() =>
    scene.trial
      ? (initialStage ?? "fragment")
      : loadLastStage() === "vertex"
        ? "vertex"
        : "fragment",
  );
  const [undo, setUndo] = useState<Scene>();
  const [warning, setWarning] = useState(false);
  const [revision, setRevision] = useState(0);
  const origin = useRef<{ scene: Scene; stage: Stage }>();
  const current = useRef(scene);
  const dirty = useRef(false);

  function open(next: Scene, tab: Stage, preserveEdits = false) {
    if (!preserveEdits) dirty.current = false;
    current.current = next;
    setScene(next);
    setStage(tab);
    setRevision((n) => n + 1);
    if (!next.trial) {
      saveLastGeometry(next.geometry);
      saveLastStage(tab);
      if (location.pathname.startsWith("/play"))
        history.replaceState(null, "", "/");
    }
  }

  function edit(value: string) {
    if (current.current[stage] === value) return;
    const next = { ...current.current, [stage]: value, example: undefined };
    current.current = next;
    setScene(next);
    // 一次同步写入小型源码快照，切换和刷新均没有延迟写入窗口。
    if (next.trial) dirty.current = true;
    else setWarning(!writeDraft(next.geometry, next));
  }

  function canLeave() {
    return (
      !dirty.current || window.confirm("放弃未保存的修改？原草稿会保留。")
    );
  }

  function tryExample(example: ShaderExample) {
    if (!canLeave()) return;
    if (!scene.trial) origin.current = { scene: current.current, stage };
    open(
      {
        example,
        geometry: example.geometry ?? "plane",
        trial: example.name,
        vertex: example.vertex,
        fragment: example.fragment,
      },
      example.geometry && example.id !== "fresnel" ? "vertex" : "fragment",
    );
  }

  function restore() {
    if (!canLeave()) return;
    open(
      origin.current?.scene ?? draft(loadLastGeometry() ?? "plane"),
      origin.current?.stage ??
        (loadLastStage() === "vertex" ? "vertex" : "fragment"),
    );
    origin.current = undefined;
  }

  function adopt() {
    const old = draft(scene.geometry);
    if (!old.example && !window.confirm("替换这个模型的草稿？本次会话可撤销。"))
      return;
    if (!writeDraft(scene.geometry, current.current, true)) {
      setWarning(true);
      return;
    }
    setUndo(old);
    setWarning(false);
    origin.current = undefined;
    open({ ...current.current, trial: undefined, example: undefined }, stage);
  }

  function revert() {
    if (!undo || !window.confirm("恢复替换前的草稿？替换后的编辑会丢失。"))
      return;
    setWarning(!writeDraft(undo.geometry, undo));
    setUndo(undefined);
    open(undo, stage);
  }

  function changeModel(model: GeometryType) {
    if (model === scene.geometry) return;
    if (scene.trial) open({ ...current.current, geometry: model }, stage, true);
    else open(draft(model), stage);
  }

  function changeStage(tab: Stage) {
    setStage(tab);
    if (!scene.trial) saveLastStage(tab);
  }

  return {
    scene,
    stage,
    revision,
    edit,
    changeStage,
    changeModel,
    tryExample,
    restore,
    adopt,
    revert,
    canUndo: !!undo && !scene.trial && undo.geometry === scene.geometry,
    warning,
  };
}
