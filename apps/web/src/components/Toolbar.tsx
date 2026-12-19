import { useRef, useState, useEffect } from "react";
import { links } from "@/lib/links";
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
}: {
  load: (example: ShaderExample) => void;
  share: () => string;
}) {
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
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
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
          <p>试用时保留原草稿，选择示例会自动匹配模型。</p>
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
