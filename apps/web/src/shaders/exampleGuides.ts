import { links } from "@/lib/links";

export interface ExampleGuide {
  id: string;
  group: "基础与输入" | "程序纹理" | "形状与光照" | "顶点变形";
  seoTitle: string;
  seoDescription: string;
  keywords: string;
  summary: string;
  keyPoints: string[];
  tryTip: string;
  relatedIds: string[];
  readingLinks: { label: string; href: string; external?: boolean }[];
}

export const EXAMPLE_GROUPS: ExampleGuide["group"][] = [
  "基础与输入",
  "程序纹理",
  "形状与光照",
  "顶点变形",
];

export const EXAMPLE_GUIDES: Record<string, ExampleGuide> = {
  "time-gradient": {
    id: "time-gradient",
    group: "基础与输入",
    seoTitle: "GLSL 时间渐变光带 Shader 在线示例 | ShaderPad",
    seoDescription:
      "使用 u_time 与双层正弦波在 GLSL 片元着色器中实现流动霓虹光带效果，支持在线实时修改速度与配色。",
    keywords: "GLSL 渐变, u_time 动画, Fragment Shader 示例, WebGL 光带效果",
    summary:
      "通过内置时间变量 u_time 驱动双层正弦波扰动，再用指数衰减函数 exp() 塑造发光核心，适合作为第一个动手修改的 GLSL 示例。",
    keyPoints: [
      "使用 v_uv * 2.0 - 1.0 将纹理坐标映射到 [-1, 1] 中心坐标系。",
      "叠加两层不同频率和相位的 sin() 波，避免单一波形过于呆板。",
      "通过 exp(-3.5 * abs(y)) 与 pow(glow, 5.0) 叠加柔光与高亮中心。",
    ],
    tryTip: "把 Fragment 中的 0.15 改成 0.5 加快光带流动，或调小 3.5 让光带更宽。",
    relatedIds: ["uv-checker", "mouse-circle", "fbm-cloud"],
    readingLinks: [
      { label: "Shader 基础入门（站内教程）", href: "/learn/shader-fundamentals/" },
      { label: "GLSL 系统教程（Lucas's Docs）", href: links.glsl, external: true },
    ],
  },
  "uv-checker": {
    id: "uv-checker",
    group: "基础与输入",
    seoTitle: "GLSL UV 棋盘格与网格线 Shader 在线示例 | ShaderPad",
    seoDescription:
      "利用 floor、fract、mod 和 step 函数在 GLSL 中零贴图绘制 10×10 UV 棋盘格与橙色网格线，快速理解 UV 坐标空间。",
    keywords: "GLSL UV 坐标, 棋盘格 Shader, fract floor mod, WebGL 调试纹理",
    summary:
      "图形学调试最常用的程序化棋盘格：不依赖外部图片，仅用 floor() 和 fract() 拆分网格单元格，即可直观观察 UV 映射与拉伸情况。",
    keyPoints: [
      "floor(v_uv * 10.0) 计算每个像素所属的格子整数索引。",
      "mod(grid.x + grid.y, 2.0) 实现黑白交替的棋盘格奇偶判定。",
      "fract(v_uv * 10.0) 配合 step(0.95, ...) 绘制精确的格子边界线。",
    ],
    tryTip: "将 10.0 改为 20.0 增加格子密度，或调整 0.95 改变网格线粗细。",
    relatedIds: ["time-gradient", "mouse-circle", "rounded-sdf"],
    readingLinks: [
      { label: "GLSL UV 坐标教程（站内教程）", href: "/learn/glsl-uv-coordinates/" },
      { label: "GLSL 系统教程（Lucas's Docs）", href: links.glsl, external: true },
    ],
  },
  "mouse-circle": {
    id: "mouse-circle",
    group: "基础与输入",
    seoTitle: "GLSL 鼠标跟随光圈交互 Shader 在线示例 | ShaderPad",
    seoDescription:
      "结合裁剪空间坐标与 u_mouse、u_resolution 实现精准宽高比校正的鼠标跟随动态光圈效果，支持在线实时体验。",
    keywords: "GLSL u_mouse 交互, WebGL 鼠标跟随效果, 宽高比校正, Fragment Shader",
    summary:
      "演示如何在顶点着色器中传递裁剪空间坐标 v_clip，并在片元着色器里结合 u_mouse 与屏幕宽高比校正，绘制始终保持正圆的指针跟随光环。",
    keyPoints: [
      "通过 v_clip.xy / v_clip.w 归一化后映射到 [0, 1]，与 u_mouse 坐标系对齐。",
      "乘以 u_resolution.x / u_resolution.y 修正宽屏下的椭圆拉伸。",
      "结合 sin(u_time * 2.0) 让圆环半径产生呼吸律动。",
    ],
    tryTip: "在画布上移动指针观察光圈跟随效果，也可调大 0.1 改变光圈基础半径。",
    relatedIds: ["time-gradient", "uv-checker", "rounded-sdf"],
    readingLinks: [
      { label: "GLSL UV 坐标教程（站内教程）", href: "/learn/glsl-uv-coordinates/" },
      { label: "Three.js Shader 文档（Lucas's Docs）", href: links.shader, external: true },
    ],
  },
  "noise-2d": {
    id: "noise-2d",
    group: "程序纹理",
    seoTitle: "GLSL Value Noise 2D 程序噪声 Shader 在线示例 | ShaderPad",
    seoDescription:
      "手写 2D 伪随机哈希与双线性平滑插值，在 GLSL 中实现 Value Noise 2D 程序化纹理，支持在线调节噪声频率。",
    keywords: "GLSL Value Noise, 2D 噪声函数, 程序纹理 Shader, WebGL 伪随机",
    summary:
      "程序化纹理的核心积木：对整数网格顶点生成伪随机值，再使用平滑 Hermite 曲线对四个角进行双线性插值，得到连续自然的 2D 噪声场。",
    keyPoints: [
      "利用 sin(dot(...)) * 43758.5453 构造无贴图依赖的 2D 哈希函数。",
      "使用 f * f * (3.0 - 2.0 * f) 平滑插值权重，消除网格接缝感。",
      "对比单层 Value Noise 与多层 FBM，可直观理解多尺度细节叠加。",
    ],
    tryTip: "将缩放系数 8.0 改为 16.0 缩小噪声颗粒，或改为 3.0 观察大块平滑纹理。",
    relatedIds: ["fbm-cloud", "time-gradient", "sphere-wave"],
    readingLinks: [
      { label: "GLSL 噪声函数详解（站内教程）", href: "/learn/glsl-noise-functions/" },
      { label: "FBM 分形布朗运动（站内教程）", href: links.fbm },
    ],
  },
  "fbm-cloud": {
    id: "fbm-cloud",
    group: "程序纹理",
    seoTitle: "GLSL FBM 云雾分形噪声 Shader 在线示例 | ShaderPad",
    seoDescription:
      "通过 5 层八度（Octaves）叠加实现 FBM 分形布朗运动云雾纹理，支持在 ShaderPad 中实时调节层数与流动速度。",
    keywords: "GLSL FBM, 分形布朗运动, WebGL 云雾 Shader, Procedural Clouds",
    summary:
      "FBM（Fractional Brownian Motion）是制作云雾、火焰、水面与地形的经典技法：每层迭代频率翻倍、振幅减半，将多层噪声合成为富有层次的自然云团。",
    keyPoints: [
      "通过 5 次循环累加不同尺度的噪声，兼顾细节丰富度与实时帧率。",
      "每次迭代 p *= 2.0 提高空间频率，a *= 0.5 衰减高频权重。",
      "叠加 u_time 偏移坐标，使云雾呈现出柔和飘动感。",
    ],
    tryTip: "增减循环次数（如 2 层 vs 6 层），直接对比云层细节变化。",
    relatedIds: ["noise-2d", "time-gradient", "fresnel"],
    readingLinks: [
      { label: "FBM 分形布朗运动教程（站内教程）", href: links.fbm },
      { label: "GLSL 噪声函数详解（站内教程）", href: links.noise },
    ],
  },
  "rounded-sdf": {
    id: "rounded-sdf",
    group: "形状与光照",
    seoTitle: "GLSL SDF 圆角矩形有向距离场 Shader 在线示例 | ShaderPad",
    seoDescription:
      "使用 2D 有向距离场（SDF）与 smoothstep 抗锯齿绘制清晰锐利的圆角矩形，适合学习 UI 图形与形状合成。",
    keywords: "GLSL SDF, 有向距离场, 圆角矩形 Shader, smoothstep 抗锯齿",
    summary:
      "展示 2D 有向距离场（Signed Distance Field）的优雅之处：仅用几行向量运算即可精确描述圆角矩形的边界、描边与柔边抗锯齿，无限缩放不失真。",
    keyPoints: [
      "利用对称性 abs(p) 将四个象限折叠到第一象限统一计算距离。",
      "通过外部欧氏距离与内部负距离组合，得到完整的符号距离值。",
      "配合 smoothstep() 实现无锯齿边缘过渡与发光描边。",
    ],
    tryTip: "调整圆角半径参数 0.12，观察矩形从直角变为胶囊形状的变化。",
    relatedIds: ["uv-checker", "mouse-circle", "fresnel"],
    readingLinks: [
      { label: "Shader 基础入门（站内教程）", href: "/learn/shader-fundamentals/" },
      { label: "GLSL 系统教程（Lucas's Docs）", href: links.glsl, external: true },
    ],
  },
  fresnel: {
    id: "fresnel",
    group: "形状与光照",
    seoTitle: "GLSL Fresnel 菲涅尔边缘光 3D 球体 Shader 在线示例 | ShaderPad",
    seoDescription:
      "在 3D 球体上结合法线向量与视线方向计算 Fresnel 菲涅尔边缘发光效果，支持在线拖拽旋转视角与调整光晕宽度。",
    keywords: "GLSL Fresnel, 菲涅尔边缘光, Rim Light Shader, Three.js 3D 光照",
    summary:
      "游戏与 3D 视觉中最常见的轮廓发光效果：当表面法线与相机视线夹角越接近 90°（物体边缘）时，反射/发光越强，轻松营造能量护盾、全息投影或玉石质感。",
    keyPoints: [
      "顶点着色器将法线与世界位置传给片元着色器，确保光照随相机旋转实时更新。",
      "使用 pow(1.0 - max(dot(N, V), 0.0), power) 计算菲涅尔项。",
      "幂次越高，边缘光越集中锐利；幂次越低，整体包裹感越强。",
    ],
    tryTip: "把指数 2.4 调小到 1.2 或调大到 5.0，观察球体光晕宽度的变化。",
    relatedIds: ["sphere-wave", "sphere-spin", "rounded-sdf"],
    readingLinks: [
      { label: "Three.js Shader 文档（Lucas's Docs）", href: links.shader, external: true },
      { label: "Three.js 图形学文档（Lucas's Docs）", href: links.docs, external: true },
    ],
  },
  "box-spin": {
    id: "box-spin",
    group: "顶点变形",
    seoTitle: "GLSL 3D 立方体顶点旋转矩阵 Shader 在线示例 | ShaderPad",
    seoDescription:
      "在 Vertex Shader 中手动构造旋转矩阵驱动 3D 立方体自转，无需 CPU 每帧更新模型矩阵，支持在线调节旋转速度。",
    keywords: "GLSL 顶点着色器, 旋转矩阵 Vertex Shader, 3D 立方体动画, WebGL",
    summary:
      "直接把旋转逻辑写进顶点着色器（Vertex Shader）：使用 u_time 构造二维旋转矩阵变换顶点坐标，理解 GPU 顶点流水线如何高效驱动几何体动画。",
    keyPoints: [
      "在模型空间先对 position 做旋转变换，再乘以 MVP 矩阵投影到屏幕。",
      "使用 mat2(c, -s, s, c) 围绕指定坐标轴进行旋转。",
      "顶点阶段控制几何运动，片元阶段负责表面着色，各司其职。",
    ],
    tryTip: "切换到 Vertex 标签，把 0.8 改成 2.0 或负数，改变旋转速度与方向。",
    relatedIds: ["box-explode", "sphere-spin", "sphere-wave"],
    readingLinks: [
      { label: "Three.js Shader 文档（Lucas's Docs）", href: links.shader, external: true },
      { label: "Shader 基础入门（站内教程）", href: "/learn/shader-fundamentals/" },
    ],
  },
  "box-explode": {
    id: "box-explode",
    group: "顶点变形",
    seoTitle: "GLSL 立方体六面沿法线爆破动画 Shader 在线示例 | ShaderPad",
    seoDescription:
      "在 Vertex Shader 中利用顶点法线 normal 推动立方体六个面周期性分离与聚合，体验零 CPU 开销的 3D 拆解动画。",
    keywords: "GLSL 顶点位移, 立方体爆破 Shader, normal 法线位移, Three.js Vertex Shader",
    summary:
      "经典的法线位移（Normal Displacement）案例：立方体每个面的顶点共享该面的法线方向，沿 normal 方向叠加随时间变化的偏移量，即可让六个面优雅地“炸开”与复原。",
    keyPoints: [
      "通过 attribute vec3 normal 获取每个顶点所在面的朝向向量。",
      "使用 pos += normal * offset 实现各面独立外扩。",
      "结合 sin(u_time) 做往复运动，便于观察 3D 内部结构。",
    ],
    tryTip: "在 Vertex 着色器中增大位移系数 0.3，把立方体的六个面拉得更开。",
    relatedIds: ["box-spin", "sphere-wave", "fresnel"],
    readingLinks: [
      { label: "Three.js Shader 文档（Lucas's Docs）", href: links.shader, external: true },
      { label: "Three.js 图形学文档（Lucas's Docs）", href: links.docs, external: true },
    ],
  },
  "sphere-spin": {
    id: "sphere-spin",
    group: "顶点变形",
    seoTitle: "GLSL 3D 球体顶点自转 Shader 在线示例 | ShaderPad",
    seoDescription:
      "在 GLSL 顶点着色器中驱动 3D 球体平滑自转，并结合片元着色器呈现立体明暗渐变，适合快速上手 3D 顶点变换。",
    keywords: "GLSL 球体自转, 3D Vertex Shader 示例, WebGL 球体着色器, Three.js",
    summary:
      "在球体几何上演示顶点旋转变换与表面着色配合，方便对照理解球体 UV 映射与法线在旋转过程中的变化。",
    keyPoints: [
      "在 Vertex Shader 中基于 u_time 计算旋转角并更新顶点位置。",
      "旋转后保持法线/UV 传递一致，避免表面光照或纹理错位。",
      "可配合右上角辅助线（AxesHelper）直观辨认 X/Y/Z 旋转轴。",
    ],
    tryTip: "在 Vertex 中把 0.5 改为负数反转旋转方向，或开启辅助线观察坐标轴。",
    relatedIds: ["sphere-wave", "fresnel", "box-spin"],
    readingLinks: [
      { label: "Three.js Shader 文档（Lucas's Docs）", href: links.shader, external: true },
      { label: "Three.js 图形学文档（Lucas's Docs）", href: links.docs, external: true },
    ],
  },
  "sphere-wave": {
    id: "sphere-wave",
    group: "顶点变形",
    seoTitle: "GLSL 3D 球体法线波动变形 Shader 在线示例 | ShaderPad",
    seoDescription:
      "在 GLSL 顶点着色器中用正弦波沿法线扰动球体表面，打造液态呼吸球体变形效果，支持在线实时调节振幅与频率。",
    keywords: "GLSL 球体波动, 顶点位移变形, Liquid Sphere Shader, WebGL 3D 动画",
    summary:
      "利用三维空间坐标与 u_time 生成行波，沿顶点法线方向起伏推拉球面网格，做出类似水滴或声波律动的有机 3D 变形效果。",
    keyPoints: [
      "根据顶点位置坐标与时间计算波形相位，形成连续流动的表面涟漪。",
      "沿 normal 方向位移避免球体形状塌陷。",
      "把位移量通过 varying 传给片元着色器，还能让波峰波谷呈现不同色彩。",
    ],
    tryTip: "在 Vertex 中增大 0.05 增强波动幅度，或调高频率系数制造细密波纹。",
    relatedIds: ["fresnel", "sphere-spin", "box-explode"],
    readingLinks: [
      { label: "Three.js Shader 文档（Lucas's Docs）", href: links.shader, external: true },
      { label: "GLSL 噪声函数详解（站内教程）", href: links.noise },
    ],
  },
};
