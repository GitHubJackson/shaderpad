import Editor, { loader, type EditorProps } from "@monaco-editor/react";
import * as monaco from "monaco-editor/esm/vs/editor/editor.api";
import Worker from "monaco-editor/esm/vs/editor/editor.worker?worker";

self.MonacoEnvironment = { getWorker: () => new Worker() };
loader.config({ monaco });

function setupMonacoThemes(monaco: any) {
  monaco.editor.defineTheme("shaderpad-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "8796aa", fontStyle: "italic" },
      { token: "type", foreground: "5eb3ff" },
      { token: "function", foreground: "bf9bff" },
      { token: "number", foreground: "ffb86b" },
    ],
    colors: {
      "editor.background": "#10131b",
    },
  });

  monaco.editor.defineTheme("shaderpad-light", {
    base: "vs",
    inherit: true,
    rules: [
      { token: "comment", foreground: "9090a0", fontStyle: "italic" },
      { token: "type", foreground: "0070d8" },
      { token: "function", foreground: "8b3fbf" },
      { token: "number", foreground: "d97a1e" },
    ],
    colors: {
      "editor.background": "#ffffff",
    },
  });
}

function register(monaco: any) {
  setupMonacoThemes(monaco);
  // 注册 GLSL 语言
  if (
    !monaco.languages
      .getLanguages()
      .some((l: { id: string }) => l.id === "glsl")
  ) {
    monaco.languages.register({ id: "glsl" });
    monaco.languages.setMonarchTokensProvider("glsl", {
      keywords: [
        "attribute",
        "const",
        "uniform",
        "varying",
        "break",
        "continue",
        "do",
        "for",
        "while",
        "if",
        "else",
        "in",
        "out",
        "inout",
        "true",
        "false",
        "lowp",
        "mediump",
        "highp",
        "precision",
        "invariant",
        "discard",
        "return",
        "mat2",
        "mat3",
        "mat4",
        "vec2",
        "vec3",
        "vec4",
        "ivec2",
        "ivec3",
        "ivec4",
        "bvec2",
        "bvec3",
        "bvec4",
        "sampler2D",
        "samplerCube",
        "void",
        "struct",
      ],
      builtins: [
        "gl_Position",
        "gl_FragColor",
        "gl_FragCoord",
        "gl_PointSize",
        "gl_FrontFacing",
        "gl_PointCoord",
        "sin",
        "cos",
        "tan",
        "asin",
        "acos",
        "atan",
        "pow",
        "exp",
        "log",
        "sqrt",
        "inversesqrt",
        "abs",
        "sign",
        "floor",
        "ceil",
        "fract",
        "mod",
        "min",
        "max",
        "clamp",
        "mix",
        "step",
        "smoothstep",
        "length",
        "distance",
        "dot",
        "cross",
        "normalize",
        "reflect",
        "refract",
        "texture",
        "texture2D",
        "textureCube",
        "radians",
        "degrees",
      ],
      tokenizer: {
        root: [
          [/\/\/.*$/, "comment"],
          [/\/\*/, "comment", "@comment"],
          [/\b(?:void|bool|int|float|vec[234]|ivec[234]|mat[234])\b/, "type"],
          [/\b\w+(?=\s*\()/, "function"],
          [/[0-9]+\.[0-9]+/, "number.float"],
          [/\.[0-9]+/, "number.float"],
          [/[0-9]+/, "number"],
          [/"([^"\\]|\\.)*$/, "string.invalid"],
          [/"/, "string", "@string"],
        ],
        comment: [
          [/[^/*]+/, "comment"],
          [/\*\//, "comment", "@pop"],
          [/[/*]/, "comment"],
        ],
        string: [
          [/[^\\"]+/, "string"],
          [/\\./, "string.escape"],
          [/"/, "string", "@pop"],
        ],
      },
    } as any);
  }
}

export default function ShaderEditor(props: EditorProps) {
  return (
    <Editor
      {...props}
      beforeMount={register}
      language="glsl"
      loading="正在加载编辑器…"
      options={{
        minimap: { enabled: false },
        fontSize: 14,
        lineHeight: 23,
        lineNumbersMinChars: 3,
        tabSize: 2,
        automaticLayout: true,
        scrollBeyondLastLine: false,
        wordWrap: "on",
        fontFamily: "Menlo, Consolas, monospace",
        padding: { top: 18 },
        fixedOverflowWidgets: true,
      }}
    />
  );
}
