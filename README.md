# ShaderPad

在浏览器里写 GLSL，实时观察代码如何改变颜色、光照和模型形状。打开编辑器就能运行，无需安装。

**[打开 ShaderPad](https://shaderpad.lucaslib.net/)** · [GLSL 教程](https://docs.lucaslib.net/docs/图形学/glsl_tutorial/) · [Three.js 文档](https://docs.lucaslib.net/docs/图形学/threejs/) · [嵌入自己的页面](packages/shader-playground/README.md)

[![ShaderPad 编辑器，左侧是时间渐变的片元代码，右侧是带坐标轴的动态光带预览](docs/playground.png)](https://shaderpad.lucaslib.net/)

## 从一行代码开始

打开「示例库」中的「时间渐变」，在 **Fragment** 里找到这一行。

```glsl
float t = u_time * 0.15;
```

把 `0.15` 改成 `0.5`，光带就会加速。点击「暂停」定格画面，继续调整颜色。点击「重播」可以从头观察动画。

示例库里还有这些练习，打开时会自动匹配模型。

| 示例 | 改动 | 观察 |
| --- | --- | --- |
| UV 棋盘格 | 把 Fragment 中两处 `10.0` 都改成 `20.0` | 格子变小，网格更密 |
| 球体法线波动 | 把 Vertex 中的波动幅度从 `0.05` 改成 `0.15` | 球体轮廓起伏更明显 |
| Fresnel 边缘光 | 把 Fragment 中的指数从 `2.4` 降到 `1.2` | 光晕从边缘向内扩展 |

## 编辑、调试与分享

- **调试**　编辑时自动编译，也可以按 `⌘ Enter` 或 `Ctrl Enter` 手动运行。编译失败时保留上一次成功的预览，点击报错可跳到对应代码。
- **观察**　拖动画面旋转视角，滚轮缩放。网格和坐标轴默认开启，点击「辅助线」可隐藏，点击「复位」恢复初始视角。
- **保存**　平面、立方体和球体分别保存本地草稿，每份都包含 Vertex 和 Fragment。打开示例或分享链接会保留原稿，想留下改动时点击「存为草稿」。
- **分享**　点击「分享」复制包含两段源码和模型的链接。收到链接的人可以打开当时的版本。链接包含源码，请只分享愿意公开的内容。

## 本地开发

准备 Node.js 20.20.2 和 pnpm 8.11.0。在仓库根目录运行以下命令。

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm dev
```

打开 [localhost:4321](http://localhost:4321/)。首次运行 `pnpm typecheck` 会先构建共享组件及类型声明。生产构建使用 `pnpm build`，随后可用 `pnpm preview` 预览。

| 目录 | 用途 |
| --- | --- |
| [apps/web](apps/web) | Astro + React 站点、Monaco 编辑器、示例库与分享逻辑 |
| [packages/shader-playground](packages/shader-playground) | 可嵌入的 React 组件和 Three.js 渲染引擎 |
| [packages/shader-runtime](packages/shader-runtime) | 着色器语言适配与公共类型 |

当前在线编辑器支持 GLSL / WebGL。嵌入组件的用法和参数见 [组件文档](packages/shader-playground/README.md)。

## 许可证

MIT
