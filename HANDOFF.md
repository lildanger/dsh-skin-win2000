# HANDOFF — dsh-skin-win2000

DSH Web GUI 的 Windows 2000 皮肤插件。单文件客户端 bundle，无构建步骤。

**仓库**：<https://github.com/lildanger/dsh-skin-win2000>（public）
**npm**：<https://www.npmjs.com/package/dsh-skin-win2000>（当前 `1.3.3`）

---

## 1. 目标与验收

把 DSH Web GUI 的外观换成 Windows 2000 经典控件风格：中性灰 3D 浮雕、双色渐变标题栏、直角、深灰代码块、无纯白。

验收口径（全部可执行，全部从仓库根运行）：

| 检查 | 命令 | 通过条件 |
|---|---|---|
| 客户端规范与样式 | `node check.mjs` | `ok — spec verified, …` |
| 宿主字体路由 | `node check-host.mjs` | `ok — host font route serves the bundled face and refuses the rest` |
| 配色对齐度量表 | `node verify-metrics.mjs` | `全部对齐度量表`、`纯白出现次数: 0`、退出码 0（有差异为 1） |
| 语法 | `node --check client.js` | 退出码 0 |
| **运行时真实生效** | `node tools/probe-live-css.mjs` | `核对 199 个 token: 缺失 0，不一致 0`（199 = 值为色值的 token，见第 7 节坑 17） |

---

## 2. 交付物与位置

**仓库根就是包本体**——DSH 从 Git 地址安装时读的是根 manifest，所以 `dsh.bundle.patch` 必须在根。

```
D:\Desktop\fuck\DSH\                 ← 仓库根 = npm 包根 = junction 目标
├── package.json          插件清单 + npm 元数据（version 在这里改）
├── cordis.patch.yml      bundle 层补丁：insert 一行 skin-win2000
├── client.js             全部客户端实现（单文件，无构建）
├── index.js              宿主半：webServer 前缀路由，从包内 fonts/ 供字体
├── check.mjs             客户端最小可运行检查（stub loader + React + DOM）
├── check-host.mjs        宿主半检查（直接驱动路由 handler）
├── verify-metrics.mjs    对照度量表的配色回归
├── fonts/
│   ├── unsciiCJKV18.woff2 随包分发的点阵字体（1.42 MB，许可见该目录 README）
│   ├── COPYING            GPL 全文（字体衍生自 unscii-16-full）
│   └── README.md          来源、许可、格式与移除方法
├── docs/screenshots/     四张实机截图（tools/capture.mjs 生成，第四张是暗色）
├── tools/
│   ├── capture.mjs       用 CDP 抓真实界面截图
│   ├── probe-live-css.mjs 核对注入后的样式表（199 个带色值 token）
│   ├── probe-diff-palette.mjs 实测 diff 行/行号列/符号/计数的颜色
│   ├── probe-font-state.mjs   document.fonts 状态与字体请求
│   ├── probe-woff2-decisive.mjs 注入单一来源字体，判定 woff2 能否被加载
│   ├── inspect-highlight.mjs  打开命令菜单，报告深蓝高亮里的文字与图标颜色
│   └── font-license.mjs  读字体 name 表的许可字段
├── README.md             中文说明（GitHub 默认显示）
├── README.en.md          英文说明
├── LICENSE               MIT
├── HANDOFF.md            本文档
└── workspace/            本地脚本与锁文件（已 gitignore，不随包发布）
```

**字体服务**（`index.js`）：`ctx.webServer.register({kind:"prefix", path:"/api/dsh-skin-win2000/fonts"})`，只接受包内白名单里的两个 `.woff2`，`content-type` 固定 `font/woff2`。目录请求、白名单外文件、路径穿越一律 404/400；不再读作者本机字体目录，也不发 CORS 头。
**路径不带尾斜杠**——服务器的匹配规则是 `pathname === prefix || pathname.startsWith(prefix + "/")`，
存了尾斜杠就要求请求里出现双斜杠，永远匹配不上（详见第 7 节坑 16）。
解析：文件名经白名单检查后 `statSync` 必须是普通文件，再 `createReadStream`；流上挂了 `error`，打开失败只销毁响应，不会以未捕获异常打挂宿主。

**安装位置**（本机当前状态）：

| 项 | 值 |
|---|---|
| profile | `web`（`~/.dsh/profiles/web`） |
| 链接 | `node_modules/dsh-skin-win2000` → **Junction** → `D:\Desktop\fuck\DSH`（改源码即时生效） |
| profile 补丁 | `~/.dsh/profiles/web/cordis.patch.yml`：`insert: [{id: skin-win2000, name: dsh-skin-win2000}]` |
| 浏览器入口 | `plugins/??dsh-skin-win2000/client.js&rev=<hash>`（host 按文件 mtime/size 生成 rev） |

---

## 3. client.js 结构

**本表只锁顺序与职责，不写行号**——行号随每次编辑漂移。需要行号时现场取：`grep -n "const SPEC" client.js`。

| 符号 | 职责 |
|---|---|
| 文件头注释 | 说明为何不走 `ctx.theme.register()`；**禁止裸反引号**（坑 2） |
| `React` / `SKIN_ATTRIBUTE` / `SKIN_VALUE` / `STORAGE_KEY` / `PIXEL_VALUE` | 皮肤属性 `data-dsh-skin="win2000"`、点阵属性值 |
| `WIN2000_TOKENS` | 主配色表（**210 个 token**；另有 `LUNA_TOKENS` 50 个覆盖，合计 260 个定义行） |
| `LUNA_TOKENS` | 变体差异表 |
| `toHsl()` / `fromHsl()` / `mirrorColor()` / `darkValue()` / `DARK_TOKENS` | 暗色表：把每个**色值** token 的亮度镜像（HSL 里 `L→1-L`，钳到 `0.09–0.92`，H/S 不动），非色值 token 原样返回（见坑 37） |
| `chromeStep()` / `shadeStep()` / `tintStep()` / `DARK_SCALE` / `DARK_VARS` | 暗色手写层用的一套阶梯：`chromeStep` 保亮色的立体方向，`shadeStep` 取表面的固定比例当阴影，`tintStep` 抬亮度做弱化文字；`DARK_VARS` 经 `@@DARKVARS@@` 槽位落成 `--dsh-dark-*` 变量（4.1 节） |
| `declarations()` | 把 token 表摊平成 `--x:#y !important;…` |
| `TOKEN_SLOT` / `LUNA_SLOT` / `DARK_SLOT` / `DARK_VAR_SLOT` / `buildStylesheet()` | 运行时把三张 token 表和暗色阶梯注入样式表（坑 2、坑 17） |
| `STYLESHEET` | 全部 CSS 规则（含 `@font-face`、点阵字体规则和暗色字面量层） |
| `readSettings` / `writeSettings` | `enabled` + `pixel` + `dark`，存 `dsh.skin.win2000`；**三项都是默认值时删键** |
| `project()` | 投影到 DOM：`data-dsh-skin` / `-variant` / `-pixel` / `-dark`；**不写**根元素的 `color-scheme`，明暗由皮肤自己的 CSS 声明 |
| `PALETTES` / `MENUS` | 配色列表（死代码）、窗口示例的菜单数据 |
| `SPEC` | **规范值常量表**，check 直接断言它 |
| `ClassicWindow()` | 窗口示例（标题栏 + 三标题按钮 + 菜单栏 + 客户区 + 状态栏 + 操作行）；标题栏可拖动、双击最大化/还原 |
| `WINDOW_KEY` / `readWindowPos` / `writeWindowPos` | 窗口位置，存 `dsh.skin.win2000.window`（`{x,y}`；null 表示 CSS 默认居中） |
| `UI_KEY` / `readUi` / `writeUi` | 面板位置与**档位**，存 `dsh.skin.win2000.ui` |
| `SkinSettings()` | 右下角面板：可拖、**三档循环**（见第 6 节） |
| `drag` / `dragged` ref | 拖动状态；`dragged` 用来吞掉拖动结束时浏览器补发的 click（坑 19）；`ClassicWindow` 里另有一个同名 `drag` ref 管窗口拖动 |
| `cycleStage()` | 档位 0→1→2→0 |
| `inject = ["slots"]` | **必须导出**，否则 fiber 早于 slot 服务激活 |
| `apply(ctx)` | 注入 `<style>`、应用设置、注册面板 |
| exports | `inject` / `apply` / `SkinSettings` / `ClassicWindow` / `SPEC` |

---

## 4. 配色规范（度量表，已逐项对齐）

| 界面元素 | 值 | 落地位置 |
|---|---|---|
| 3D 控件表面 / 任务栏 / 菜单栏 | `#D4D0C8` | `--dsw-alias-bg-base`、面板与窗口背景 |
| 活动标题栏起点 → 终点 | `#0A246A` → `#A6CAF0` | `--dsh-skin-titlebar-active` |
| 失焦标题栏起点 → 终点 | `#808080` → `#C0C0C0` | `--dsh-skin-titlebar-inactive` |
| 3D 高光 | `#F5F5F5` | `--dsh-skin-shadow-raised/…` 第一层 |
| 3D 投影 | `#808080` | 同上，第二层 |
| 最深投影 | `#404040` | `--dsw-alias-border-l4` |
| 选中高亮 | `#0A246A` | `--dsw-specific-sidebar-nav-item-active` |
| **网页链接** | 亮色 **`#0000FF`**，暗色 **`#8EA2FF`** | `--dsw-alias-link` 与 `--shiki-token-link`（98.css 的 `--link-blue`，见坑 20；暗色在 `DARK_OVERRIDES` 单独覆盖） |
| 提示气泡 | `#FFFFE1` 底 + `#000000` 字 | `--dsw-alias-tooltip-bg` + `[class*="bubble"]` |
| 代码块 | `#C8C4BC` / 标题条 `#BFBBB2` | `--dsw-alias-markdown-code-block*` |
| 变更卡片 | `#C8C4BC`，标题带 `#BFBBB2` | `[class*="_card"]` 与 `--changes-fill` |
| 主按钮 | `#003C74`，悬停 `#316AC5` | `--dsw-alias-button-primary-fill/hover` |
| 停止生成 | `#CC0000` | `aria-label="停止生成"` 命中 |
| 侧栏分隔 | 凹槽 `inset -1px 0 #808080, -2px 0 #F5F5F5` | `[class*="_sidebarCol"]` |

**纯白是被刻意移除的**：度量表的 ButtonHighlight `#FFFFFF` 换成 `#F5F5F5`，Window `#FFFFFF` 换成 `#D4D0C8`。`verify-metrics.mjs` 守住"纯白计数 = 0"。

**98.css 参照值**（用于对齐经典观感的权威来源，取自其 `style.css`）：
`--surface:#c0c0c0`、`--button-highlight:#ffffff`、`--button-face:#dfdfdf`、`--button-shadow:#808080`、
`--window-frame:#0a0a0a`、`--dialog-blue:#000080`、`--dialog-blue-light:#1084d0`、`--link-blue:#0000ff`。
皮肤用的是同一套 bevel 关系，只把纯白换成 `#F5F5F5`。

### 4.1 暗色层（`data-dsh-skin-dark`，默认关闭）

暗色不做第二套设计，而是**同一张表的亮度镜像**：`DARK_TOKENS` 由 `WIN2000_TOKENS` 逐项算出来（色值在 HSL 里 `L→1-L`，钳在 `0.09–0.92`，色相/饱和度不动），命中 199 个色值 token；`0px`、`none` 之类原样保留。镜像后的表面落在 `#1A1815`——比纯黑亮一档，正好是亮色 `#D4D0C8` 的镜像亮度。

手写规则里的字面量颜色不再各写各的，而是从同一个阶梯里取（`DARK_SCALE`，由 `mirrorColor` / `chromeStep` / `shadeStep` / `tintStep` 算出来，经 `@@DARKVARS@@` 槽位落成 CSS 变量），规则里只写 `var(--dsh-dark-*)`：

| 阶梯（变量） | 值 | 取法 |
|---|---|---|
| `--dsh-dark-surface` | `#1A1815` | 亮色表面 `#D4D0C8` 的镜像 |
| `--dsh-dark-card` / `--dsh-dark-fill` | `#201E1A` / `#25231F` | 同一镜像规则，所以和 token 驱动的侧栏、代码块**落在同一个值上** |
| `--dsh-dark-face` / `--dsh-dark-light` | `#2B2823` / `#413C34` | `chromeStep`：保留亮色里"亮面比表面高多少"，方向不变 |
| `--dsh-dark-shadow` / `--dsh-dark-pressed` | `#0C0B09` / `#100E0C` | `shadeStep`：表面的固定比例，不是绝对黑 |
| `--dsh-dark-paper` | `#090909` | 凹陷纸面（输入框、代码底）直接镜像 |
| `--dsh-dark-muted` | `#7D7365` | 表面亮度 +0.35，禁用行用 |

一句话：**漆面镜像、立体边框保方向、阴影按表面比例、纸面翻到底**。标题栏渐变、深蓝选中、`#000000` 最深边在两边都不变；暗色层同样必须给面板与窗口再写一遍规则（坑 4），否则关掉皮肤时自包含的外观会被暗色层污染。`tests` 里 `check.mjs` 会按这个阶梯断言顺序：`light > face > surface`、`surface > shadow > 0`、`card` 不能偏离 `surface` 超过 0.05 亮度。

---

## 5. CSS 规则要点

| 规则 | 作用 |
|---|---|
| `body[data-dsh-skin="win2000"]{…}` | 注入 token（`@@TOKENS@@` 槽位）+ 3D 阴影变量 + `font-size:11px` + `-webkit-font-smoothing:none` |
| `… :is(button,summary){box-shadow:…raised}` | 按钮凸起；**只给原生按钮与 summary**（坑 8） |
| `… :is(input,textarea,select,…){…sunken}` | 输入框凹陷 |
| `… :is([role="dialog"],[role="alertdialog"])` | 对话框凸起 |
| `… :is(pre,table,fieldset)` | 代码块/表格凹陷 |
| `… :is(…){border-radius:0 !important}` | 全直角（含面板/窗口子树） |
| `… *::-webkit-scrollbar*` | 16px 直角滚动条；`thumb` 必须 `background-clip:border-box`（坑 18） |
| `… :is([role="button"],…):not([aria-pressed="true"]){background:#D4D0C8 !important}` | 防白底；**不碰原生 `<button>`**（坑 5） |
| `nav[aria-label] button[data-index]` | 轮次导航的快速定位标记——**从凸起规则里排除**，否则每个标记都套框（坑 21） |
| `[class*="_sidebarCol"]` / `[class$="_handle"]` | 侧栏边缘的两像素凹槽与把手反馈（原本是 0.5px 细线 + 全透明 8px 把手） |
| `[data-dsh-skin-panel]…` / `[data-dsh-skin-window]…` | 面板与窗口的**自包含**样式，不读皮肤变量（坑 4） |
| `… [class*="bubble"]{color:#000;background:#FFFFE1}` | 提示气泡（坑 6） |
| `@font-face{font-family:"unsciiCJKV18";src:url(…),local(…)}` | 包内字体优先，本机同名字体仅兜底 |
| `body[…][data-dsh-skin-pixel] :is(…)` | **主字体**：点阵开关打开时接管全局；`16px` / `line-height:1.25` / `font-synthesis:none` / **`text-rendering:optimizeSpeed`**（点阵字吸附整数像素的命脉，坑 15） |
| `:is(strong,b){text-shadow:1px 0 0 currentColor}` | 粗体用 1px 整数位移叠印，而非合成描边（坑 13） |
| `body[…][data-dsh-skin-dark]{@@DARK@@}` + 末尾字面量层 | 暗色：镜像 token 表 + 重写字面量规则（4.1 节、坑 37） |

---

## 6. 持久化与运行时行为

| key | 内容 |
|---|---|
| `dsh.skin.win2000` | `{ enabled, pixel, dark }`；**三项都是默认值时不落盘**（`dark` 默认 `false`） |
| `dsh.skin.win2000.ui` | `{ x, y, stage }`——`x/y` 为 null 表示默认右下角；**`stage` 是三档**：0 完整面板 / 1 只剩标题栏 / 2 一个小 ＋。旧的 `folded:true` 会读成 stage 1 |
| `dsh.skin.win2000.window` | `{ x, y }`——窗口示例拖到的视口坐标；键不存在 = CSS 默认（居中，`left:50%` + `translateX(-50%)`） |

- **默认：皮肤开启 + 点阵字体开启 + 暗色关闭**。
- **暗色模式**：面板里一行开关，只切 `data-dsh-skin-dark`；`color-scheme` 由皮肤自己的 `body` 规则给出（默认 `light`，带暗色属性时 `dark`），不碰宿主根元素的内联值。位置、档位、字体都不受影响；关皮肤时四个属性一起移除，`color-scheme` 随属性自动失效、交还宿主。
- **面板三档循环**：标题栏右侧按钮点击循环 0→1→2→0；**最小档的小 ＋ 本身也是拖动把手**，拖动超过 3px 只记位置、**不换档**（坑 19）。换档时以**点击处的鼠标坐标**为准：`requestAnimationFrame` 里量出新档按钮的中心，反推面板 `x/y` 写回，所以不管怎么缩，开关都停在点击的位置（坑 36）。拖动钳制：左/上留 8px 抓取余量，**右/下允许贴到屏幕边缘（0px）**，`tools/probe-edge.mjs` 实测面板与窗口示例的右边缘都能到 `innerWidth`。
- **双击标题栏**把面板位置重置回右下角。
- **窗口示例**：标题栏按住即可拖到视口任意位置（pointer capture，和面板同一套手势），拖动时按窗口实际宽高夹在视口内；`pointerup` 才写 localStorage。**双击标题栏或点 `□`** 最大化 —— 内联 `left/top/right/bottom:0` + `width/height:auto` 铺满视口；再双击或再点一次还原，**回到原来拖到的坐标**，不会位移。最大化期间标题栏拖动被忽略，避免把铺满的窗口拖歪。
- 关闭皮肤 = 移除四个属性（`color-scheme` 的明暗自随属性失效，不写根元素）；面板与窗口因自包含而**保持 2000 外观**。
- 卸载插件会移除 `<style>`、清四个 body 属性；设置键 `dsh.skin.win2000` 以及面板/窗口位置键**全部保留**，下次装回来保持原样。

**为什么不注册主题**：DSH「设置 → 通用 → 外观」那一行写死 `light/dark/system`，第三方主题 id 进不去，皮肤因此自己驱动 `body` 属性。

---

## 7. 踩过的坑（重要，别再犯）

| # | 症状 | 真因 | 修法 |
|---|---|---|---|
| 1 | 3D 边框完全不显示 | `:where(...)` 特异性为 0，被组件类规则反超 | 改 `:is(...)`；check 有断言守住 |
| 2 | 皮肤整片消失 / `node --check` 报 `Unexpected identifier` | 模块级模板字面量里的 `${…}` 解析异常；**或 CSS 注释里写了反引号，当场截断模板字符串** | 改 `@@TOKENS@@` 槽位 + `buildStylesheet()`；**`STYLESHEET` 内部一律不得出现反引号**（已踩两次） |
| 3 | 编辑后皮肤毫无变化 | bundle 响应头 `immutable` + 页面里 `index.html` 带旧 rev | 必须 `Ctrl+Shift+R` |
| 4 | 关掉皮肤后面板塌成白底方块 | 面板样式挂在 `body[data-dsh-skin]` 下，属性一移除就失效 | 面板/窗口样式全部写字面量 |
| 5 | 发送按钮变灰 | 防白底规则用 `background-color !important`，在 `!important` 层长属性压过简写 | 不命中原生 `<button>`，改用 `background` 简写 |
| 6 | 提示气泡淡黄底 + 近白字 | 基础库拿"静态最亮档"当**文字色**，而皮肤把那档设成近白 | 单独给 `[class*="bubble"]` 定文字色 |
| 7 | 部分框仍是圆角 | 394 处组件圆角全走 `var(--dsw-radius-*)` | 把 6 个 radius token 直接归零 |
| 8 | 工具调用行被套假边框 | 凸起规则命中了 `role=button` 的 div | 凸起只给原生 `<button>`/`<summary>`/`[role=dialog]` |
| 9 | 面板开关看不出开/关 | 按钮基础样式带 `!important` 压过按下态 | 选中项深蓝高亮 + 黑色对勾 |
| 10 | 变更卡片头部太黑 | `--changes-fill` 继承深色底 | 覆盖 `[class*="_card"]` 的 `--changes-fill` |
| 11 | 点阵字体未命中 | 字体族未包含本地原版名 | 字体族逐个列出 + host 路由兜底 |
| 12 | 代码字体下拉与主字体打架 | 同一下拉同时驱动两个轴 | 取消该下拉，代码字体跟随主字体 |
| 13 | 加粗边缘发虚 | 字体只有一个字重，浏览器**合成粗体**描边 | `font-synthesis:none` + 1px 叠印 |
| 14 | 英文加粗糊、中文正常 | 拉丁 advance 只有 8px，抗锯齿灰边占比过大 | 见坑 15。**死路**：借 Consolas Bold——advance 8.8px ≠ 8px，等宽布局漂移 10%，已回退 |
| 15 | 拉丁加粗带灰边 | `text-rendering:geometricPrecision` 允许非整数像素定位，与点阵网格冲突 | 改 `optimizeSpeed`；check 禁止 `geometricPrecision` 回来 |
| 16 | **字体路由一直 404** | 注册的前缀写成 `/api/…/fonts/`（带尾斜杠），而服务器按 `startsWith(prefix + "/")` 匹配，实际要求双斜杠 | 前缀去掉尾斜杠；`check-host.mjs` 复现匹配规则并断言 |
| 17 | **改完 token 却"验证不到"** | **客户端 bundle 发给浏览器的是源码文本**，`${TOKEN_SLOT}` → `@@TOKENS@@` → token 声明这三步**全在浏览器里发生**。grep bundle 永远搜不到展开后的 CSS | 用 `tools/probe-live-css.mjs` 在浏览器里读注入后的样式表；搜 bundle 只能验证源码字符串 |
| 18 | **滚动条滑块偏左、左边亮边被裁** | 主题包给 `thumb` 设了 `background-clip:content-box` + 透明边框，绘制盒比元素盒窄 1px 且偏移 | thumb 重设 `background-clip:border-box` + `border:0` |
| 19 | **拖小加号会弹出面板** | 小加号既是拖动把手又是按钮，浏览器在 `pointerup` 后**还会补一个 click** | 记录位移，超过 3px 就判定为拖动并**吞掉随后的 click** |
| 20 | 链接色不是经典蓝 | 皮肤用了 Luna 的 `#003C74`，而经典参照是 98.css 的 `--link-blue:#0000ff` | 两个 link token 都改 `#0000FF`；check 断言 |
| 21 | 每个定位标记都套着框 | 标记是 `<button>`，被"所有按钮凸起"的规则命中；DSH 原本画的是无边框标记 | `nav[aria-label] button[data-index]` 排除，且特异性要高于按下态规则 |
| 22 | **改错了元素** | 报告说"侧边栏"，我改了**聊天区**的 `[data-width-handle]` | 先用像素/DOM 证据定位到具体元素（`_sidebarCol` / `_handle` 各自全局唯一），再改 |
| 23 | 脚本 anchor 匹配不上 | 工作区文件是 **CRLF**，而脚本里的锚点用 LF | 脚本读入后 `.replace(/\r\n/g, "\n")`，写回统一 LF |
| 25 | **字体路由返回 200，浏览器却不用它** | 宿主端 MIME 写死成 `font/ttf`（旧代码只认 `.otf`）。Chromium 对同源字体不严格校验，Firefox/Safari 会拒绝 | `index.js` 按扩展名给 MIME；改完**必须重启**宿主端才生效（进程启动早于改动就还是旧代码，用 `Get-NetTCPConnection -LocalPort 3080` 对比进程启动时间与文件修改时间） |
| 26 | **`local()` 让验证结论失效** | `@font-face` 里 `url()` 后面跟着 `local()`，任一成功都会让 `document.fonts` 状态为 `loaded`，无法区分来源 | 注入一个**只有 `url()`** 的同名字体再测（`tools/probe-woff2-decisive.mjs`）——headless 里 `local()` 取不到系统字体，于是结果无歧义 |
| 27 | **断言写在函数定义之前** | `const specificity` 定义在第 200 行，断言在第 194 行 → TDZ 报 `Cannot access before initialization`，症状像测试失败，其实是求值顺序错误 | 辅助函数统一提到 `assert` 之后（文件顶部），一处定义全文可用。**已踩两次** |
| 28 | **断言用正则手写转义** | 转义了 `]` 却漏了 `)`，正则非法 → `SyntaxError: Unmatched ')'` | 能用 `css.includes('…')` 就别用正则；必须用正则时整段复制实际文本 |
| 29 | **多行规则的字符串匹配** | 规则跨三行，`includes(单行拼接)` 必然失败 | 分段匹配（首行末尾的逗号 + 声明体），或改用 `indexOf` 比较顺序 |
| 30 | **一条规则抢走另一条的语义色** | 卡片黑字规则 `:is(卡片) :is(span,…)` 特异性 (0,5,2)，压过 `_added`/`_deleted`/`_sign` 的语义色 | 给强规则加 `:not(…)` 排除；深蓝选中态另加一条**全局兜底**（重复属性选择器抬特异性 + 放在样式表末尾，靠顺序也赢） |
| 31 | **杀进程范围过大，关掉用户浏览器** | `Get-Process chrome \| Stop-Process` 按进程名杀，把用户正在用的窗口一起杀了 | 只按命令行特征筛自己启动的实例：`Get-CimInstance Win32_Process -Filter "Name='chrome.exe'"` 再 `Where-Object { $_.CommandLine -like '*dsh-*-profile*' }`；脚本内的 `chrome.kill()` 本就只杀自己那个 |
| 32 | **JS 双引号串里写半角引号** | `（含"xxx"的…）` 里的半角引号提前终止字符串 → `SyntaxError: Unexpected identifier`。**已踩两次** | 中文引号用「」或全角；或改用单引号/模板字符串 |
| 34 | **升级 DSH 后皮肤不出现，配置里却看得到** | DSH 0.2.0 起宿主端先查 profile 的 `dependencies`；本插件当初只用 junction + patch 行挂载，没登记 → 行被静默跳过，客户端清单里没有它 | `dsh plugin --profile web add link:<仓库路径>` 登记依赖（会写进 profile 的 package.json，`link:` 形式仍指向仓库），然后**重启 DSH**（清单在启动时算）。确认方法：解析首页 `__DSH_BOOT__` 的 entries，看有没有 `dsh-skin-win2000` |
| 35 | **深蓝高亮里的文字还是黑的** | 兜底选择器只认 `aria-selected` / `data-selected` / `class*="_selected"`，而 DSH 设置页的导航用 **`aria-current="true"`** 标记当前项 —— 第四类标记漏了 | 三条选中态规则 + 三条兜底规则全部加上 `[aria-current="true"]`。诊断用 `tools/inspect-settings-highlight.mjs`：它会打开设置页、列出所有深蓝元素并报出里面的黑色后代 |
| 33 | `git add -A` 把提交消息文件卷进仓库 | 消息写在仓库内的临时 `.txt`，`add -A` 一并暂存。**已踩两次** | 消息文件写进 `$env:TEMP`，或把文件名加进 `.gitignore` |
| 36 | **面板换档后档位自己跳回去、面板莫名上移** | 换档后 `requestAnimationFrame` 里的回调闭包捕获的是**点击前那次渲染**的 `ui`，其中 `chrome({x,y})` 展开旧 `ui`，把刚写入的 `stage` 又写回旧值；视口钳制同时按写死的 240px 估面板高度，展开时把面板顶到上面 | 用 `uiRef` 保存最新 `ui` 再合并；面板宽高一律用 `getBoundingClientRect()` 实测后再钳制。验证脚本 `tools/probe-panel-fold.mjs` 在真实界面里连点三次，断言按钮中心偏移 ≤2px |
| 24 | PowerShell 吃掉/误解脚本内容 | here-string 里的反引号、引号、`!` 会被解析 | **用 `write` 工具写脚本文件**，再 `node 脚本` 执行；提交消息用 `git commit -F 文件` |
| 37 | **暗色模式下某些地方还是亮底 / token 没变** | ① 暗色 token 块最初放在 light token 块旁边，`check.mjs` 按"暗色注释之前"切亮色表时把暗色声明算进了亮色计数；② 字面量颜色（立体边框、滚动条贴图、面板/窗口）不读 token，只镜像 token 改不到它们 | ① 三张 token 表全部放在样式表末尾的暗色注释之后，亮色计数只切注释之前；② 字面量规则在末尾再写一层，选择器带 `[data-dsh-skin-dark]`，立体边框换成 `--dsh-skin-shadow-*` 的暗色值（方向不变） |
| 38 | **字体路由能读本机任意文件，目录请求还会打挂宿主** | 旧路由把用户字体目录和 `D:\fontwork` 当兜底且不校验扩展名；`createReadStream` 无 error 监听，目录会触发 `EISDIR` 未捕获异常 | 发布版只允许包内两个 woff2（`FONT_NAMES` 白名单）；`statSync().isFile()` 后才写 200；流挂 `error` → `res.destroy()`；去掉本机目录与 CORS 头。`check-host.mjs` 验证白名单外真实文件也是 404 |
| 39 | **皮肤卸掉后宿主深色主题的原生控件变亮；宿主切主题后皮肤的原生控件变暗** | 皮肤和 DSH ThemePresenter 都写 `document.documentElement.style.colorScheme`，互相覆盖；卸载时清空还会抹掉宿主的值 | 不再碰根元素内联样式；皮肤在 `body[data-dsh-skin]` 上声明 `color-scheme: light`，暗色属性下 `dark`。Chrome 实测：宿主 root=dark 时皮肤 body 仍为 light，开暗色为 dark |
| 40 | **面板和窗口里写好的 padding 全被改成了 3px 6px** | 全局 padding 规则用 `:is(...)`，参数里的 `[data-dsh-skin-status] span` 把特异性抬到 (0,2,2)，压过面板自己的 (0,1,1)/(0,2,0) 规则 | 改 `:where(...)` 并把整条规则挪到面板/窗口规则之前，特异性降到 (0,1,1)。Chrome 实测：面板按钮 5/10、折叠 0、菜单栏 2/7、输入 2/4、状态栏 2/6、操作按钮 5/12 |
| 41 | **小加号第一次点不动 / 键盘换档面板跳到左上 / 小屏窗口跑到屏外** | 任意阶段拖动都会置 `dragged`，但只有迷你档消费；键盘触发的 click 坐标是 0,0，被当成鼠标位置；窗口位置保存后不随视口夹取 | `drag.current` 记录 `fromMini`，pointerdown 先清 `dragged`；`cycleStage` 仅在 `event.detail > 0` 时按鼠标坐标重定位；窗口读取、挂载和 resize 时按实测宽高夹取 |
| 42 | **卸载或重载插件后暗色和点阵选择丢失** | 清理函数调 `project(disabled)` 后又删掉设置键 | 清理只移除 `<style>` 和四个 body 属性，保留 `dsh.skin.win2000`；面板里关闭皮肤仍会照常落盘 |
| 43 | **暗色下面板按下、停止生成、禁用按钮全都失去颜色** | 暗色通用按钮规则 `:is(button,summary):not(...)` 用 `!important` 强制了背景和文字色，且四个 `:not()` 把特异性抬得很高，压过面板 `aria-pressed`、`停止生成` 红色和组件 `:disabled` 颜色 | 从通用规则删掉背景/文字色，只留浮雕；另加零特异性的 `:where(body[...]) :where(button,summary)` 兜底给无样式按钮。headless Chrome 实测暗色 pressed 回到海军蓝、停止保持红色、禁用文字变暗 |
| 44 | **暗色链接还是纯蓝 `#0000FF`，几乎看不见** | `#0000FF` 亮度正好 0.5，`mirrorColor()` 镜像后原样返回；暗底对比只有 1.9–2.3:1 | `DARK_OVERRIDES` 单独把两个 link token 设为 `#8EA2FF`（暗底 7.4:1，代码块 6.9:1） |
| 45 | **禁用输入框和启用看起来一样** | 输入框强制规则用 `!important` 盖住了组件的 `:disabled` 文字色 | 明暗两条输入框规则都加 `:not(:disabled)`；禁用色交回组件与 `--dsw-alias-label-dimmed` |
| 46 | **弱化文字、空闲点、警告色、diff 标记和状态色互相撞色** | 多个 token 被压成同一个值（如 primary/secondary error 同为 `#CC0000`、`label-primary-dimmed` 与 primary 同为黑/白、空闲点与边框同为 `#ACA899`、warn-secondary 当文字只有 1.64:1） | 拉开各角色：primary-dimmed `#444444`、dimmed `#6B6B6B`、idle `#777264`、placeholder `#555555`、error-secondary `#A80000`、warn-primary `#8A6D00`、warn-secondary `#6F5500`、diff 标记 `#1E6B2E/#A12626`；语法 constant/function 不再复用品牌蓝 `#003C74` |

---

## 8. 验证

```powershell
cd D:\Desktop\fuck\DSH
node --check client.js          # 语法
node check.mjs                  # 250 条亮色声明 / 规范值 / 字体约定 / 暗色层 / 面板三档 / 窗口拖动与最大化 / 越界夹取 / dispose 保留设置
node check-host.mjs             # 宿主字体路由：白名单供包内字体、404 未知、拒绝穿越与白名单外文件
node verify-metrics.mjs         # 对照度量表，纯白必须为 0
node tools/probe-live-css.mjs   # 浏览器里核对注入后的样式表（需要 Chrome + DSH 在跑）
node tools/probe-window-drag.mjs 3080   # CDP 真拖动窗口：位移、夹取、刷新记忆、双击最大化/还原
node tools/probe-dark.mjs 3080  # CDP 实测暗色：切开关后逐项读 computed 颜色 + 阶梯值 + 亮底残留计数 + 截图
node tools/probe-dark-settings.mjs 3080  # CDP 实测设置页暗色：黑字压暗底计数必须为 0，当前导航行必须是深蓝
```

`tools/probe-dark-settings.mjs` 用快捷键（Ctrl+Alt+`,`，页面内派发 `KeyboardEvent`）打开设置页——点侧栏「设置」入口依赖当时停在哪个界面，探索版探针曾因此误点进别的页面；设置页从 `更多` 菜单也进不去。

`check.mjs` 覆盖：SPEC 常量逐值、样式表逐条（阴影三态、标题栏渐变、11px、无纯白、radius 归零、滚动条、面板/窗口规则、气泡、侧栏凹槽、定位标记排除、链接色）、字体约定、投影属性（含皮肤不写宿主根 `color-scheme`）、**暗色层**（自带属性、暗色立体边框方向、重新声明 ≥180 个色值 token、勾选标记可见、通用按钮规则不再盖掉状态色、暗色链接与角色分离）、**禁用输入框不被强制文字色覆盖**、**面板三档循环**（含"拖动后的 click 不换档"的真实指针流程）、**窗口拖动 + 视口夹取 + 位置记忆 + 双击最大化/还原 + 越界存储位置夹取**、**暗色开关的落盘与属性投影**、窗口示例交互、dispose 清理且保留设置。

`tools/probe-dark.mjs`：CDP 开无头 Chrome → 读亮色 computed → 点面板「暗色模式」→ 复核 body/侧栏/卡片/面板/菜单/状态栏/窗口示例/输入框的 computed 颜色 → 统计仍渲染 `rgb(212,208,200)` 的元素个数（必须为 0）→ 打开会话确认真实代码块与工具行 → 三张截图（`workspace/dark-mode.png`、`dark-window.png`、`dark-chat.png`）。

`tools/probe-window-drag.mjs`：CDP 开无头 Chrome → 打开面板的「窗口示例」→ 真实鼠标事件拖动标题栏（请求 180/320，实测一致）→ 读内联坐标与 localStorage → 刷新后重开确认记忆 → 双击最大化（1424×805，正好等于视口）→ 再双击还原回 682,449。这是窗口放置行为唯一的端到端证据。

`tools/probe-live-css.mjs`：CDP 开无头 Chrome → 等样式表注入 → **逐条比对 199 个带色值的 token**（另有 11 个值不是色值，如 `0px`、`none`）→ 报告缺失/不一致/槽位残留。**这是唯一能证明 token 真正生效的方法**（坑 17）。

---

## 9. 发布：Git 与 npm（版本号规则见下）

**约定：用户说「git 上去」时，`commit + push + npm publish` 三件一起做**，版本号按下面的规则自动判定。

### 版本号怎么定

**按这次改了多少东西判断**，不是按提交数量：

| 改动性质 | 版本位 | 例子 |
|---|---|---|
| **修正**：改颜色、文案、单条样式、修 bug | **patch** `1.0.1 → 1.0.2` | 链接色、滑块定位、卡片底色 |
| **新增**：加交互、加组件、加一组规则、加文件 | **minor** `1.0.2 → 1.1.0` | 三档面板、字体打包、侧栏凹槽 |
| **不兼容**：改安装方式、改 token 名或皮肤属性、删功能 | **major** `1.1.0 → 2.0.0` | 改 `data-dsh-skin` 值、改包名 |

**拿不准就往小的一档算**（改动里既有修正又有新增时，按**最高的那一档**）。

### 发布流程

```powershell
cd D:\Desktop\fuck\DSH

# 1. 先跑验证，四条全绿再往下
node check.mjs; node check-host.mjs; node verify-metrics.mjs

# 2. 按上面的规则改 package.json 的 version
#    （node -e "const f='package.json'..." 或直接编辑）

# 3. 提交推送
git add -A
git commit -m "<提交信息>"
git push

# 4. 发布
npm publish

# 5. 验证（注意索引延迟，见下）
npm view dsh-skin-win2000@<新版本> version
```

### 包里带什么

`package.json` 的 `files` **逐项列出**字体文件（`fonts/unsciiCJKV18.woff2`、`fonts/README.md`、`fonts/COPYING`），而不是整个 `fonts` 目录 —— 否则转换用的源文件会跟着进包（`.gitignore` 管不住 npm 的 `files`）。发版前用 `npm publish --dry-run` 核对清单。

### 字体的许可义务

随包分发的字体是 **GPL**（衍生自 `unscii-16-full`，该变体因 Unifont 而受 GPL 约束），**不是公有领域**。再分发时必须带 `fonts/COPYING`，并注明 CJK 层是对 `unscii-16-full` 的修改。皮肤本体仍是 MIT —— 字体是被样式表按 URL 引用的数据，不是链接进插件的代码。

### 文档也算发布内容

`HANDOFF.md` 已在 `package.json` 的 `files` 里，**随包发布** —— 否则一次纯文档改动会发出版本号不同、内容却逐字节相同的 tarball。

由此推出两条操作口径：

- **代码、样式、字体、包结构、README 的任何变化 → 必须发版**（patch 起）。
- **同一轮工作里的文档措辞微调 → 并进下一次发版**，不单独占一个版本号。

### 发布相关的既知事实

- **认证**：本机 `~/.npmrc` 里有带 **Bypass 2FA** 的 granular access token（90 天有效），所以 `npm publish` **不需要动态码**。token **不要发给任何人**，也不要贴进对话。
- **索引延迟**：`npm publish` 返回成功后，`npm view` 可能**还要 30–90 秒**才能看到新版本，并提示 "being processed"。查具体版本号（`@1.0.1`）比查 `latest` 更快。
- **不可撤销**：发布 72 小时内可 unpublish，之后只能 `deprecate`。所以**字体、包名这类难以更改的东西，发布前确认好**。
- **包名占用**：`dsh-skin-win2000` 已发布，别人不能再占。
- **本地 devDeps**：本机的 junction 指向仓库根，所以改源码立即生效，与 npm 上的版本互不影响。

### npm 徽章

两个 README 顶部都有 `img.shields.io/npm/v/dsh-skin-win2000` 徽章，会自动跟随最新版本，无需手工维护。

---

## 10. 已知限制与风险

1. **依赖哈希类名**：`[class*="bubble"]`、`[class*="_card"]`、`[class*="_selected"]`、`[class$="_handle"]` 这类选择器依赖 CSS-module 命名。DSH 升级后若命名变化会**静默失效**。改动前先用 `grep` 确认该后缀在已装包里是否唯一。
2. **`--dsw-static-*` 被改写过**：若有组件把"静态最亮档"当文字色用（气泡就是例证），会出现浅底浅字。
3. **11px 全局字号**是度量表的一部分，正文与代码块一起降到 11px。
4. **`-webkit-font-smoothing:none` 在 Windows Chromium 上不生效**（走 DirectWrite），真正起作用的是 `text-rendering:optimizeSpeed`。
5. **字体由皮肤接管**：点阵开关打开时（默认）`unsciiCJKV18` 覆盖全局字体并把字号抬到 16px；关掉才回到用户字体。
6. **直角是通杀的**：头像、状态圆点、开关滑块都会变方。
7. **粗体只能靠叠印**：字体只有一个字重，必须配合 `optimizeSpeed` 才实心。若真需要 Bold 字重，得给字体造一个（advance 必须逐字等于 8px）。
8. **宿主端字体路由要重启才对**：`index.js` 的改动只有重启 DSH 才生效（进程内仍是旧代码）。现在路由只接受包内白名单里的两个 `.woff2` 并固定 `font/woff2`，不再读本机字体目录；判断方法：`Get-NetTCPConnection -LocalPort 3080` 拿进程启动时间，与 `index.js` 的修改时间对比。
9. **截图是实拍但环境是你本机**：`docs/screenshots/` 由 `tools/capture.mjs` 抓取，用的是你的点阵字体与配色设置，所以**字体观感与你一致、与别人可能不同**。

---

## 11. 后续可做

- **桌面背景 `#3A6EA5`**（度量表里的 Background/Desktop）：Web GUI 无对应表面，尚未使用。
- **面板"重置位置"入口**：现在只能拖 + 双击归位。
- **若 DSH 给第三方主题开放「外观」入口**：可以改回 `ctx.theme.register()` 走官方路径。
- **死代码**：`PALETTES` 与 `settings.variant` 只列 luna 一项且面板未消费，可清理。
- **字体子集化**：`unsciiCJKV18.woff2` 1.42 MB（已由 6.37 MB 的 OTF 转换而来），若只保留常用字还能更小（代价是生僻字回退，破坏「显示一致」的目标，故未做）。
- **粗体字重**：给 `unsciiCJKV18` 造一个 Bold（位图膨胀 1px → 轮廓化），能根治坑 13/14/15 的叠印方案。本机 `fontTools 4.63` 可用。
