import type { GeometryType } from "@lucascv/shaderpad-playground";
import type { ShaderLanguageId, ShaderStage } from "@shaderpad/runtime";

const STORAGE_PREFIX = "shaderpad:code:";
const STORAGE_STAGE_KEY = "shaderpad:stage";
const STORAGE_GEOMETRY_KEY = "shaderpad:geometry";

function storageKey(
  lang: ShaderLanguageId,
  stage: ShaderStage,
  geometry: GeometryType,
): string {
  return `${STORAGE_PREFIX}${lang}:${stage}:${geometry}`;
}

export function loadSavedCode(
  lang: ShaderLanguageId,
  stage: ShaderStage,
  geometry: GeometryType,
): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(storageKey(lang, stage, geometry));
  } catch {
    return null;
  }
}

export function loadLastStage(): ShaderStage | null {
  if (typeof window === "undefined") return null;
  try {
    const v = localStorage.getItem(STORAGE_STAGE_KEY);
    if (v === "vertex" || v === "fragment" || v === "compute") return v;
    return null;
  } catch {
    return null;
  }
}

export function saveLastStage(stage: ShaderStage): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_STAGE_KEY, stage);
  } catch {
    // ignore
  }
}

export function loadLastGeometry(): GeometryType | null {
  if (typeof window === "undefined") return null;
  try {
    const v = localStorage.getItem(STORAGE_GEOMETRY_KEY);
    if (v === "plane" || v === "box" || v === "sphere") return v;
    return null;
  } catch {
    return null;
  }
}

export function saveLastGeometry(geometry: GeometryType): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_GEOMETRY_KEY, geometry);
  } catch {
    // ignore
  }
}

export type Pair = { vertex: string; fragment: string };
const draftKey = (model: GeometryType) => "shaderpad:draft:glsl:" + model;
const memory = new Map<GeometryType, Pair>();

// 新草稿一次写入两个阶段。保留旧键，兼容升级前只编辑过单个阶段的草稿。
export function readDraft(model: GeometryType, fallback: Pair) {
  const cached = memory.get(model);
  if (cached) return cached;
  try {
    const value = JSON.parse(localStorage.getItem(draftKey(model)) || "null");
    if (typeof value?.vertex === "string" && typeof value.fragment === "string")
      return { vertex: value.vertex, fragment: value.fragment };
  } catch {
    /* 存储不可用时仍可编辑 */
  }
  const vertex = loadSavedCode("glsl", "vertex", model);
  const fragment = loadSavedCode("glsl", "fragment", model);
  if (vertex === null && fragment === null) return null;
  return {
    vertex: vertex ?? fallback.vertex,
    fragment: fragment ?? fallback.fragment,
  };
}

export function writeDraft(
  model: GeometryType,
  { vertex, fragment }: Pair,
  requireStorage = false,
) {
  const pair = { vertex, fragment };
  try {
    localStorage.setItem(draftKey(model), JSON.stringify(pair));
    memory.delete(model);
    return true;
  } catch {
    if (!requireStorage) memory.set(model, pair);
    return false;
  }
}
