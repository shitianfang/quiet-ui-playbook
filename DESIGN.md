# DESIGN.md — Quiet & Consistent UI Constitution

> 将本文件放在项目根目录，并在 `AGENTS.md` / `CLAUDE.md` / Cursor Rules 中要求 AI：**在编写或修改任何 UI 之前，必须先阅读并严格遵守本文件。**

---

## 1. 核心设计原则（不可违背）

1. **灰度优先（Grayscale First）**：界面 85% 以上的面积必须是安静的中性灰阶与留白。如果纯黑白灰下信息层级还不清晰，绝不允许用“加颜色”来掩盖布局问题。
2. **一屏一个焦点（One Primary Focal Point）**：单个页面、卡片或弹窗中，高饱和度的主操作按钮（Primary Button）**最多出现 1 个**；其余操作全部降级为 `outline` / `ghost` / `secondary`。
3. **用极淡边框和轻微底色差替代重阴影**：优先使用基于 `color-mix()` 的半透明边框（`--border-light` / `--border`）和页面/卡片的轻微明度差（`--color-bg-page` vs `--color-bg-raised`）来分层，禁止滥用大阴影（如 `shadow-lg`、`shadow-xl`）和装饰性渐变。
4. **克制嵌套（Max 2 Surface Levels）**：禁止“卡片里套卡片再套卡片”。页面底色上最多承载 1 层主容器 + 1 层轻量内嵌块。
5. **删减优于堆砌**：拿不准要不要加分割线、徽章（Badge）、小图标或提示语时，默认**不加**。
6. **在共享层修复，禁止打特例补丁**：如果某个按钮、输入框或间距在某处看着别扭，优先检查共享原语或 Token，禁止在业务页面里写 `!important` 或内联 `style` 硬调。

---

## 2. 色彩与语义 Token 约束

- **禁止硬编码颜色**：业务组件和页面 CSS 中禁止出现裸 `#hex`、`rgb()`、`hsl()`。所有颜色必须引用语义 Token：
  - **背景层级**：`--color-bg-page`（页面底）、`--color-bg-sidebar`（侧栏）、`--color-bg-raised`（卡片/浮起面）、`--color-bg-subtle`（次级区块）、`--color-bg-overlay`（菜单/弹窗）
  - **文字层级**：`--color-text`（主文）、`--color-text-secondary`（次文）、`--color-text-tertiary`（辅助说明）、`--color-text-placeholder`（占位符）
  - **边框 5 档透明度**（由 `--base` 通过 `color-mix()` 派生，自动适配亮暗模式）：
    - `--border-faint` (5%)：极轻分隔
    - `--border-light` (8%)：次级容器、表头
    - `--border` (12%)：常规卡片、输入框静息态、分割线
    - `--border-strong` (20%)：输入框/卡片 hover 态
    - `--border-active` (50%)：复选框、单选框、当前激活项
  - **语义状态色**：`--error` / `--error-soft`、`--success` / `--success-soft`、`--warning` / `--warning-soft`、`--info` / `--info-soft`
- **禁止混用灰阶**：全站只能有一套中性灰阶（如果使用 Tailwind，选定 `neutral` 或 `zinc` 之一后，严禁混用 `slate` / `gray` / `stone`）。
- **暗黑模式一等公民**：任何新增语义色必须同时在 `:root[data-theme='dark']` 中有明确定义，不得依赖浏览器反色或放任对比度失效。

---

## 3. 尺寸、间距与圆角标尺

### 间距（4px 网格）
- 严禁使用任意值（如 `13px`、`19px`、`p-[15px]`）。
- 只从受限序列取值：`4px`、`8px`、`12px`、`16px`、`24px`、`32px`、`48px`。
- **留白宁多勿少**：相关元素用 `4px–8px`，同一卡片内部区块用 `12px–16px`，独立模块之间用 `24px–32px`。

### 控件高度与圆角阶梯（严格按角色绑定）
| 角色 | 高度 / 尺寸 | 圆角 Token | 数值 |
| :--- | :--- | :--- | :--- |
| 按钮（默认 / 小号 / 图标） | `40px` / `32px` / `32×32` | `--radius-full` 或 `--control-radius` | `999px` / `8px` |
| 输入框 / 下拉选择 | `40px`（移动端 `44px`） | `--input-radius` | `12px` |
| 下拉菜单项 | `32px–36px` | `--menu-item-radius` | `8px` |
| 卡片 / 下拉菜单容器 | 自适应 | `--card-radius` / `--menu-radius` | `12px` |
| 弹窗（Dialog） | 自适应 | `--dialog-radius` | `16px` |

> **嵌套圆角原则**：内层元素的圆角应小于外层容器（例如外层菜单 `12px`，内层菜单项 `8px`），避免内外圆角打架。

---

## 4. 排印（Typography）约束

- **字号收敛为 3~4 档**：
  - 控件与辅助信息：`14px`（`--text-control`）
  - 正文内容：`16px`（`--text-body`）
  - 页面主标题：`28px–32px`（`--text-title`，字重 `500` 或 `600`，紧凑字距 `-0.03em`）
- **靠字重与灰度拉层级**，不要动不动发明新字号。
- **标题与正文细节**：
  - `h1, h2, h3` 开启 `text-wrap: balance`（避免最后一行落单字）。
  - `p` 开启 `text-wrap: pretty`。
  - 禁用纯黑 `#000000` 与纯白 `#ffffff` 的极端刺眼对比，正文使用接近黑的深灰（如 `#191919`）配近白底色（如 `#fdfdfd`）。

---

## 5. 图标与动效约束

- **全站唯一图标库**：锁定一套风格一致的线性图标库（推荐 Phosphor 或 Lucide），统一线宽。
- **锁死命名尺寸**：只允许使用 `xs (12)` / `sm (14)` / `nav (16)` / `md (20)` / `lg (24)` / `xl (32)`，禁止随手传 `size={17}`。
- **图标做减法**：不要在每个标题、每个菜单项、每个表单标签前机械地配图标或 Emoji；只有当图标能明显加速扫描时才放。
- **统一动效曲线**：交互过渡时间控制在 `120ms–200ms`，统一使用全局 easing 变量（`--ease-enter`），并尊重 `prefers-reduced-motion: reduce`。

---

## 6. 全状态验收清单（禁止只做静态图）

每个交互组件必须完整闭环以下状态：
- [ ] **Resting**（静息态）：安静、低噪
- [ ] **Hover**（悬浮态）：轻微明度/背景变化，不跳动布局
- [ ] **Active / Pressed**（按下态）：明确的触觉反馈
- [ ] **Focus-Visible**（键盘聚焦态）：清晰可见的焦点环；配合 pointer 检测避免鼠标点击出现多余焦框
- [ ] **Disabled**（禁用态）：统一 `opacity: 0.45` + `cursor: not-allowed`
- [ ] **Loading / Empty / Error**（加载骨架屏、空态引导、具体且克制的错误提示）
- [ ] **Overflow**（超长标题、长 URL、多行文本不撑爆布局）

---

## 7. 明确禁令（“AI 味”黑名单）

- ❌ 禁止无故添加紫/蓝霓虹渐变背景或发光外阴影
- ❌ 禁止一屏出现多个高饱和度主按钮
- ❌ 禁止业务页面直接手写原语级控件（Button/Input/Dialog/Switch/Select 必须复用共享原语）
- ❌ 禁止在业务样式中写 `!important` 来覆盖共享组件
- ❌ 禁止为了“显得丰富”而塞入无意义的装饰卡片、进度环、Emoji 或多余分割线
