/**
 * URL 分享协议
 *
 * https://shaderpad.lucaslib.net/play?vertex=<base64url>&fragment=<base64url>&lang=glsl&v=1
 *
 * - vertex:   顶点源码（LZString 压缩 + base64url）
 * - fragment: 片元源码（LZString 压缩 + base64url）
 * - lang:     当前支持 glsl
 * - geometry: plane | box | sphere，旧链接默认 plane
 * - v:        schema 版本
 *
 * 一个完整 shader = vertex + fragment 一对，stage 信息冗余（旧协议的 t 已废弃）。
 */

import type { GeometryType } from "@lucascv/shaderpad-playground";
import LZString from "lz-string";
import type { ShaderLanguageId } from "@shaderpad/runtime";

const SCHEMA_VERSION = "1";

export interface SharePayload {
  vertex: string;
  fragment: string;
  lang: ShaderLanguageId;
  geometry?: GeometryType;
}

export function encodeShareUrl(payload: SharePayload): string {
  const v = LZString.compressToEncodedURIComponent(payload.vertex);
  const f = LZString.compressToEncodedURIComponent(payload.fragment);
  const params = new URLSearchParams({
    vertex: v,
    fragment: f,
    lang: payload.lang,
    v: SCHEMA_VERSION,
  });
  if (payload.geometry) params.set("geometry", payload.geometry);
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  return `${origin}/play?${params.toString()}`;
}

export function decodeShareUrl(search: string): SharePayload | null {
  try {
    const params = new URLSearchParams(search);
    const vComp = params.get("vertex");
    const fComp = params.get("fragment");
    // 向后兼容旧协议：单 code 字段当作 fragment 传入
    const legacyCode = params.get("code");
    const encoded = fComp || legacyCode;
    if (!encoded) return null;
    const fragment = LZString.decompressFromEncodedURIComponent(encoded);
    const vertex = vComp
      ? LZString.decompressFromEncodedURIComponent(vComp)
      : "";
    if (fragment == null || vertex == null) return null;
    const model = params.get("geometry");
    const geometry = model === "sphere" || model === "box" ? model : "plane";
    const id = params.get("lang");
    const lang = id === "tsl" || id === "wgsl" ? id : "glsl";
    return { vertex, fragment, lang, geometry };
  } catch {
    return null;
  }
}

export function getCurrentSharePayload(): SharePayload | null {
  if (typeof window === "undefined") return null;
  return decodeShareUrl(window.location.search);
}
