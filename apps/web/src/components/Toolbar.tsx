import { useRef, useState, useEffect } from "react";
import { links } from "@/lib/links";
import { trackEvent } from "@/lib/analytics";
import { EXAMPLES, type ShaderExample } from "@/shaders/examples";
import { ThemeToggle } from "./ThemeToggle";

export const models = { plane: "平面", box: "立方体", sphere: "球体" };
const groups = [
  ["基础与输入", "time-gradient", "uv-checker", "mouse-circle"],
  ["程序纹理", "noise-2d", "fbm-cloud"],
  ["形状与光照", "rounded-sdf", "fresnel"],
  ["顶点变形", "box-spin", "box-explode", "sphere-spin", "sphere-wave"],
];

export function Thumbnail({ example }: { example: ShaderExample }) {
  return <span className={"thumb " + example.id} aria-hidden="true" />;
}

export function Toolbar({
  load,
  share,
  geometry = "plane",
}: {
  load: (example: ShaderExample) => void;
  share: () => string;
  geometry?: string;
}) {
  const about = useRef<HTMLDialogElement>(null);
  const gallery = useRef<HTMLDialogElement>(null);
  const more = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copyLink() {
    const url = share();
    setCopied(false);
    try {
      await navigator.clipboard.writeText(url);
      trackEvent("shader_share_copy", { geometry, method: "clipboard" });
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      trackEvent("shader_share_copy", { geometry, method: "prompt" });
      window.prompt("无法自动复制，请手动复制链接", url);
    }
  }
  const resources = (
    <>
      <a href={links.glsl} target="_blank" rel="noopener noreferrer">
        GLSL 教程 ↗
      </a>
      <a href={links.docs} target="_blank" rel="noopener noreferrer">
        Three.js 文档 ↗
      </a>
      <a href={links.github} target="_blank" rel="noopener noreferrer">
        GitHub ↗
      </a>
    </>
  );
  return (
    <header className="bar">
      <div className="brand">
        <strong className="wordmark">
          <svg
            width="26"
            height="26"
            viewBox="0 0 26 26"
            fill="none"
            aria-hidden="true"
          >
            <path d="M13 2 25 8 13 14 1 8Z" fill="currentColor" />
            <path
              d="m2 13 11 5.5L24 13M2 18l11 5.5L24 18"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </svg>
          ShaderPad
        </strong>
        <button
          className="info"
          aria-label="关于 ShaderPad"
          aria-haspopup="dialog"
          title="ShaderPad 是什么？"
          onClick={() => about.current?.showModal()}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5M12 7.5v.2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <dialog
        ref={about}
        className="about"
        aria-label="关于 ShaderPad"
        onClick={(e) => {
          if (e.target === about.current) about.current.close();
        }}
      >
        <div className="sheet">
          <div className="row">
            <strong>关于 ShaderPad</strong>
            <button onClick={() => about.current?.close()}>关闭</button>
          </div>
          <p>
            ShaderPad 是在线 GLSL
            着色器编辑器。修改顶点或片元代码，就能实时看到模型形状和颜色的变化。
          </p>
          <p>
            从「示例库」打开「时间渐变」，把 Fragment 中的 0.15 改成
            0.5，看看光带如何加速。
          </p>
          <button
            onClick={() => {
              about.current?.close();
              gallery.current?.showModal();
            }}
          >
            打开示例库
          </button>
        </div>
      </dialog>
      <button
        className="browse"
        aria-label="示例库"
        onClick={() => gallery.current?.showModal()}
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path d="M1 1h5v5H1zM10 1h5v5h-5zM1 10h5v5H1zM10 10h5v5h-5z" />
        </svg>
        示例<span>库</span>
      </button>
      <nav>
        {resources}
        <ThemeToggle />
      </nav>
      <button className="share" onClick={copyLink}>
        {copied ? "已复制" : "分享"}
      </button>
      <button
        className="more"
        aria-label="更多"
        onClick={() => more.current?.showModal()}
      >
        •••
      </button>
      <dialog
        ref={more}
        aria-label="更多"
        onClick={(e) => {
          if (e.target === more.current) more.current.close();
        }}
      >
        <div className="sheet">
          <div className="row">
            <b>更多</b>
            <button onClick={() => more.current?.close()}>关闭</button>
          </div>
          {resources}
          <div className="row">
            切换主题
            <ThemeToggle />
          </div>
        </div>
      </dialog>
      <dialog
        ref={gallery}
        aria-label="示例库"
        onClick={(e) => {
          if (e.target === gallery.current) gallery.current.close();
        }}
      >
        <div className="gallery">
          <div className="row">
            <strong>示例库</strong>
            <button onClick={() => gallery.current?.close()}>关闭</button>
          </div>
          <p>
            打开示例会自动切换模型，原草稿保持不变。
            <a href="/examples/" style={{ marginLeft: 8 }}>
              浏览带原理解析的示例页 ↗
            </a>
          </p>
          {groups.map(([name, ...ids]) => (
            <section key={name}>
              <h3>{name}</h3>
              <div className="tiles">
                {ids.map((id) => {
                  const ex = EXAMPLES.find((e) => e.id === id)!;
                  return (
                    <button
                      key={id}
                      onClick={() => {
                        gallery.current?.close();
                        load(ex);
                      }}
                    >
                      <Thumbnail example={ex} />
                      <span>
                        <b>{ex.name}</b>
                        <small>
                          {models[ex.geometry ?? "plane"]} · {ex.description}
                        </small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </dialog>
    </header>
  );
}
