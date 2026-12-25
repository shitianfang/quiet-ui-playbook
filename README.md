# Quiet UI Playbook

> **写给没系统学过美学、配色与 UI 设计的开发者 / Vibe Coder 的「干净、克制、高度一致」UI 工程方法论。**

大多数产品和 Vibe Coding 生成的界面之所以显得“廉价、割裂、拼凑感重”，并不是因为缺少艺术天赋，而是因为**把每一次写页面都当成了一次即兴审美发挥**。

本仓库整理并复刻了一套经过工业级验证的 UI 一致性方法论（核心思路受 [n8n-io/nod](https://github.com/n8n-io/nod) 的设计系统工程实践与 *Refactoring UI* 启发）：**不是靠“画得好看”，而是靠“剥夺局部自由度 + 数学化 Token + 分维度全站清洗 + 自动化门禁”来保证界面干净统一。**

---

## 核心理念：约束大于自由

一套“看起来像同一个厂出品、安静而高级”的界面，本质上是 4 层漏斗：

1. **Token 层（统一词汇）**：禁止业务代码里出现裸色值（`#xxx`）和随意像素，用 `color-mix()` 推导边框透明度，用 `oklch()` 数学公式推导明暗与主题色。
2. **原语层（统一零件）**：先封装基础交互控件（Button、Input、Dialog、Switch、Notice 等），业务页面只能“组装零件”，不能发明新圆角和新高度。
3. **照妖镜层（Style Guide）**：把所有基础组件及其 `default / hover / active / focus / disabled` 状态、亮暗模式摊在同一个画布上横向对比，任何 1px 的违和都会立刻暴露。
4. **门禁层（防熵增）**：把禁令写进 `DESIGN.md` / `AGENTS.md`，用自动化脚本拦截硬编码颜色、混用灰阶和 `!important` 补丁回流。

---

## 仓库结构

| 文件 | 用途 |
| :--- | :--- |
| [`DESIGN.md`](./DESIGN.md) | **AI 视觉宪法**：直接复制到你的项目根目录，约束 AI 每次写 UI 都遵守同一套克制规则 |
| [`WORKFLOW.md`](./WORKFLOW.md) | **分维度全站清洗手册**：含 6 个阶段可直接复制的 AI 提示词，按维度把乱掉的 UI 洗干净 |
| [`rules/AGENTS-UI-SNIPPET.md`](./rules/AGENTS-UI-SNIPPET.md) | **Agent 规则片段**：直接粘贴到 `AGENTS.md` / `CLAUDE.md` / `.cursorrules` |
| [`tokens/theme.css`](./tokens/theme.css) | **语义 Token 架构参考**：灰阶、语义前景色/背景色、5 档 `color-mix()` 透明边框、圆角与字号阶梯、亮暗双模式 |
| [`tokens/tones.css`](./tokens/tones.css) | **数学化配色公式参考**：仅用 3 个 `oklch` 参数推导出感知均匀的整套交互强调色 |
| [`tokens/base.css`](./tokens/base.css) | **排印与交互底座**：标题防孤字、段落优化、区分鼠标/键盘焦点环、基础控件状态 |
| [`preview/style-guide.html`](./preview/style-guide.html) | **零构建静态照妖镜**：浏览器直接双击打开，演示亮暗切换、`oklch` 公式推导、强制伪类状态矩阵与「AI 味 vs 克制系统」对比 |
| [`scripts/check-ui.mjs`](./scripts/check-ui.mjs) | **零依赖 UI 门禁脚本**：自动扫描项目里泄露的裸 hex 颜色、混用灰阶、随意像素值与 `!important` |

---

## 3 分钟接入你的项目

### 1. 给 AI 立规矩
把 [`DESIGN.md`](./DESIGN.md) 复制到你的项目根目录，并把 [`rules/AGENTS-UI-SNIPPET.md`](./rules/AGENTS-UI-SNIPPET.md) 的内容追加到你的 `AGENTS.md` / `CLAUDE.md` / `.cursorrules` 中。

### 2. 引入语义 Token 底座
参考 [`tokens/theme.css`](./tokens/theme.css) 和 [`tokens/base.css`](./tokens/base.css) 建立项目的唯一样式真相源（CSS Variables）。
> **注意**：`tokens/` 展示的是**比例关系和数学推导结构**，而非固定皮肤。你可以把主色换成任何你喜欢的品牌色，整套明暗层次和边框克制感依然成立。

### 3. 本地体验「照妖镜」思路
直接用浏览器打开 [`preview/style-guide.html`](./preview/style-guide.html)（无需安装任何依赖，无需构建），感受：
- 为什么 5 档透明度边框比写死灰色更干净；
- 为什么 `oklch` 公式能保证切换任意主色时视觉重量一致；
- 为什么把所有组件的伪类状态并排展示能瞬间抓住不协调。

### 4. 用“分维度清洗”改造已有项目
如果你已经用 Vibe Coding 写了一半、界面开始发散，请按 [`WORKFLOW.md`](./WORKFLOW.md) 里的 6 轮提示词，**每次只让 AI 洗全站的一个维度**（颜色 → 边框 → 间距圆角 → 图标减法 → 原语收口）。

### 5. 跑一遍门禁检查
```bash
node scripts/check-ui.mjs ./src
```

---

## 致谢与灵感来源

- 工程化的 Token 架构、5 档 `color-mix()` 边框分层、`oklch` 数学主题推导、强制伪类 Style Guide 及自动化 UI 门禁思路，深受开源项目 [n8n-io/nod](https://github.com/n8n-io/nod)（Apache 2.0）的启发。
- 灰度优先、受限标尺与留白减法原则，呼应 Adam Wathan & Steve Schoger 的 *Refactoring UI*。

## License

[MIT](./LICENSE)
