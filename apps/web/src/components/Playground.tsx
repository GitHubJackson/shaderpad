import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { editor } from "monaco-editor";
import { useStore } from "@nanostores/react";
import type { GeometryType, ShaderError } from "@lucascv/shaderpad-playground";
import { EXAMPLES } from "@/shaders/examples";
import { useWorkspace } from "@/lib/share/useWorkspace";
import { encodeShareUrl } from "@/lib/share/url";
import { Toolbar, Thumbnail, models } from "./Toolbar";
import { SceneInfoButton } from "./SceneInfoButton";
import { CopyButton } from "./CopyButton";
import { usePreview } from "./usePreview";
import { resolvedTheme, initTheme } from "@/lib/theme";
import { trackEvent } from "@/lib/analytics";

const ShaderEditor = lazy(() => import("./ShaderEditor"));
const featured = ["fbm-cloud", "mouse-circle", "sphere-wave"].map((id) =>
  EXAMPLES.find((ex) => ex.id === id)!,
);

export function Playground({
  initialVertex,
  initialFragment,
  initialGeometry,
  initialStage,
  initialTitle,
}: {
  initialVertex?: string;
  initialFragment?: string;
  initialGeometry?: GeometryType;
  initialStage?: "vertex" | "fragment";
  initialTitle?: string;
} = {}) {
  const theme = useStore(resolvedTheme);
  useEffect(() => {
    initTheme();
  }, []);
  const ws = useWorkspace(
    initialVertex,
    initialFragment,
    initialGeometry,
    initialStage,
    initialTitle,
  );
  const { scene, stage, revision } = ws;
  const view = usePreview(scene, revision);
  const [split, setSplit] = useState(48);
  const [folded, setFolded] = useState(false);
  const [details, setDetails] = useState(false);
  const editorRef = useRef<editor.IStandaloneCodeEditor>();
  const jump = useRef<number>();
  const [hint, setHint] = useState(true);
  const [fallback, setFallback] = useState(false);
  const first =
    scene.example?.id === "time-gradient" &&
    !scene.trial &&
    stage === "fragment" &&
    hint;
  const failure = view.errors.length > 0;
  const title = scene.trial ?? scene.example?.name ?? "我的草稿";
  useEffect(() => {
    setDetails(failure);
  }, [failure]);
  function focusLine(line: number) {
    const editor = editorRef.current;
    if (!editor) return;
    editor.revealLineInCenter(line);
    editor.setPosition({ lineNumber: line, column: 1 });
    editor.focus();
  }
  function locate(err: ShaderError) {
    const target = err.message.startsWith("[vertex]")
      ? "vertex"
      : err.message.startsWith("[fragment]")
        ? "fragment"
        : stage;
    const line = Math.max(err.line, 1);
    if (target === stage) focusLine(line);
    else {
      jump.current = line;
      ws.changeStage(target);
    }
    setDetails(false);
  }
  const resize = (value: number) => setSplit(Math.min(68, Math.max(32, value)));
  return (
    <div
      className={"studio" + (folded ? " folded" : "")}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
          e.preventDefault();
          trackEvent("shader_run", { geometry: scene.geometry, stage });
          view.run();
        }
      }}
    >
      <Toolbar
        load={(ex) => {
          trackEvent("shader_select_example", {
            example_id: ex.id,
            geometry: ex.geometry ?? "plane",
          });
          ws.tryExample(ex);
        }}
        share={() => encodeShareUrl({ ...scene, lang: "glsl" })}
        geometry={scene.geometry}
      />
      {scene.trial && (
        <div className="notice">
          <b>{title}</b>
          <button onClick={ws.restore}>恢复草稿</button>
          <button onClick={ws.adopt}>存为草稿</button>
        </div>
      )}
      {ws.warning && (
        <div role="alert" className="notice danger">
          无法保存到本地，请在离开前复制两段代码备份。
        </div>
      )}
      <div
        className="panels"
        style={{ gridTemplateColumns: split + "% 6px minmax(0,1fr)" }}
      >
        <section className="source">
          <div className="strip">
            {(["vertex", "fragment"] as const).map((tab) => (
              <button
                key={tab}
                aria-pressed={stage === tab}
                className="tab"
                onClick={() => ws.changeStage(tab)}
              >
                {tab === "vertex" ? "Vertex" : "Fragment"}
              </button>
            ))}
            <span className="spacer" />
            <CopyButton text={scene[stage]} />
            <button
              className="run"
              title="运行 (⌘ / Ctrl + Enter)"
              onClick={() => {
                trackEvent("shader_run", { geometry: scene.geometry, stage });
                view.run();
              }}
              disabled={!view.ready}
            >
              ▶ 运行
            </button>
          </div>
          {first && (
            <div className="tip">
              <span>
                把 <code>0.15</code> 改成 <code>0.5</code>
                ，让光带流动更快
              </span>
              <button aria-label="关闭提示" onClick={() => setHint(false)}>
                ×
              </button>
            </div>
          )}
          <div className="codearea">
            {fallback ? (
              <textarea
                aria-label="GLSL 源码"
                spellCheck={false}
                value={scene[stage]}
                onChange={(e) => ws.edit(e.target.value)}
              />
            ) : (
              <Suspense
                fallback={
                  <div className="loading">
                    正在加载编辑器…{" "}
                    <button onClick={() => setFallback(true)}>
                      使用纯文本
                    </button>
                  </div>
                }
              >
                <ShaderEditor
                  key={revision + "-" + stage}
                  value={scene[stage]}
                  onChange={(value) => ws.edit(value ?? "")}
                  onMount={(editor) => {
                    editorRef.current = editor;
                    if (jump.current) {
                      focusLine(jump.current);
                      jump.current = undefined;
                    }
                  }}
                  theme={
                    theme === "light" ? "shaderpad-light" : "shaderpad-dark"
                  }
                />
              </Suspense>
            )}
          </div>
          {details && (
            <div className="diagnostics" role="status">
              {view.errors.map((err, i) => (
                <button key={i} onClick={() => locate(err)}>
                  {err.line > 0 ? "L" + err.line + " · " : ""}
                  {err.message}
                </button>
              ))}
              {view.warnings.map((message, i) => (
                <p key={i}>{message}</p>
              ))}
              {!failure && !view.warnings.length && (
                <p>
                  {view.ready
                    ? "GLSL · 顶点与片元着色器编译成功"
                    : "等待 WebGL 初始化"}
                </p>
              )}
            </div>
          )}
          <footer className="strip status">
            <button
              aria-expanded={details}
              onClick={() => setDetails(!details)}
              className={failure || view.failure ? "danger" : "live"}
            >
              ●{" "}
              {view.failure
                ? "预览不可用"
                : view.pending
                  ? "编译中"
                  : failure
                    ? "编译错误"
                    : view.paused
                      ? "已暂停"
                      : "运行中"}{" "}
              {view.warnings.length > 0 ? "⚠" : ""} {details ? "⌄" : "⌃"}
            </button>
            <span className="spacer" />
            {ws.canUndo && <button onClick={ws.revert}>撤销替换</button>}
            <small>
              {scene.trial
                ? "原草稿已保留"
                : ws.warning
                  ? "未保存"
                  : scene.example
                    ? "内置示例"
                    : "已自动保存"}
            </small>
            <small>GLSL</small>
          </footer>
        </section>
        <div
          className="divider"
          role="separator"
          aria-label="调整编辑器宽度"
          tabIndex={0}
          aria-orientation="vertical"
          aria-valuemin={32}
          aria-valuemax={68}
          aria-valuenow={Math.round(split)}
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              const box =
                e.currentTarget.parentElement!.getBoundingClientRect();
              resize((100 * (e.clientX - box.left)) / box.width);
            }
          }}
          onDoubleClick={() => setSplit(48)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") resize(split - 2);
            if (e.key === "ArrowRight") resize(split + 2);
          }}
        />
        <section className="output">
          <div className="strip">
            <b className="previewTitle">实时预览</b>
            <select
              aria-label="模型"
              value={scene.geometry}
              onChange={(e) => {
                const next = e.target.value as GeometryType;
                trackEvent("shader_change_model", { geometry: next });
                ws.changeModel(next);
              }}
            >
              {Object.entries(models).map(([key, name]) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </select>
            <span className="spacer" />
            <button onClick={view.pause}>
              {view.paused ? "继续" : "暂停"}
            </button>
            <button onClick={view.replay}>重播</button>
            <button onClick={view.toggleGrid} aria-pressed={view.grid}>
              辅助线
            </button>
            <button onClick={view.reset} title="重置视角">
              复位
            </button>
            <button className="collapse" onClick={() => setFolded(!folded)}>
              {folded ? "展开" : "收起"}
            </button>
          </div>
          <div className="viewport">
            <div ref={view.canvas} className="surface" />
            {view.ready && <SceneInfoButton geometry={scene.geometry} />}
            {view.failure ? (
              <div className="loading">
                {view.failure}
                <button onClick={view.retry}>重试</button>
              </div>
            ) : !view.ready ? (
              <div className="loading">正在启动预览…</div>
            ) : failure ? (
              <div className="errorTag">
                当前代码有误{view.valid ? "，保留上次预览" : ""}
              </div>
            ) : null}
          </div>
          <div className="caption">
            <b>{title}</b>
            <small>{scene.example?.description ?? "拖动旋转 · 滚轮缩放"}</small>
          </div>
          {!scene.trial && scene.example && (
            <div className="picks">
              {featured.map((ex) => (
                <button
                  key={ex.id}
                  onClick={() => {
                    trackEvent("shader_select_example", {
                      example_id: ex.id,
                      geometry: ex.geometry ?? "plane",
                    });
                    ws.tryExample(ex);
                  }}
                >
                  <Thumbnail example={ex} />
                  {ex.name}
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
