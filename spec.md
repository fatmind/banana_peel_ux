# 项目代码与模块结构说明书 (spec.md)

这份文件旨在梳理项目结构与核心模块，为后续开发改动提供参考。

## 1. 项目概览

本项目是一个基于 React 的移动端风格 Web 应用，主打“黑色幽默”与“梗图”社交。主要功能包括首页信息流（展示梗图、状态）、发布功能、以及一个“吸烟室”风格的聊天室。

核心设计风格：暗黑模式、霓虹光效、粒子背景。

## 2. 技术栈 (Tech Stack)

-   **核心框架**: React 18
-   **构建工具**: Webpack 5
-   **样式方案**: Tailwind CSS + PostCSS + 自定义 CSS 动画
-   **路由/导航**: 目前使用 React 内部 State (`currentPage`) 进行简单的视图切换，未使用 `react-router-dom` 的路由功能（尽管依赖中已安装）。

## 3. 目录结构 (Directory Structure)

```
/
├── 1D.md / 1D_SKILL.md    # 项目文档/技能说明
├── index.html             # HTML 入口文件
├── package.json           # 项目依赖与脚本配置
├── webpack.config.js      # Webpack 打包配置
├── tailwind.config.js     # Tailwind 样式配置
├── postcss.config.js      # PostCSS 配置
├── src/                   # 源码目录
│   ├── index.jsx          # React 应用入口 (挂载 App)
│   ├── App.jsx            # 主应用组件 (核心路由与布局逻辑)
│   ├── styles/            # 样式目录
│   │   └── index.css      # 全局样式 (Tailwind引入 + 自定义动画/类)
│   └── components/        # UI 组件库
│       ├── BottomNav.jsx  # 底部导航栏 (首页/吸烟室切换)
│       ├── ChatRoom.jsx   # 火堆聊天室 (倒计时+消息气泡+发送)
│       ├── CreateCard.jsx # 发布梗图入口 (上传图片+文字)
│       ├── HeroCard.jsx   # 首页顶部 Banner 卡片
│       ├── MemeCard.jsx   # 梗图展示卡片 (敬一杯/递纸巾互动)
│       ├── SharePage.jsx  # 梗图详情/分享页 (全屏覆盖)
│       ├── SmokingRoom.jsx# 吸烟室页面 (聊天室话题列表)
│       └── StatusBar.jsx  # 顶部模拟状态栏 (时间/信号)
└── skills/                # 辅助工具/脚本 (非核心业务代码)
```

## 4. 核心模块说明

### 4.1. 导航与视图控制 (`src/App.jsx`)
应用采用单页应用模式，通过 `App.jsx` 中的 State 控制视图渲染：
-   `currentPage`: 控制主视图显示 `'home'` (首页列表) 还是 `'smoking-room'` (吸烟室)。
-   `showSharePage`: 布尔值，控制是否覆盖显示“分享详情页” (`SharePage`)。
-   **背景**: 全局统一的动态粒子背景 (`animate-twinkle`) 和渐变装饰位于 `App.jsx` 根节点。

### 4.2. 首页模块 (`Home`)
由多个组件组合而成，按顺序排列：
1.  `StatusBar`: 顶部状态栏（时间/信号模拟）。
2.  `HeroCard`: 首页顶部 Banner 卡片。
3.  `CreateCard`: 发布梗图入口（上传图片+文字），点击触发 `setShowSharePage(true)`。
4.  `MemeCard`: 梗图展示卡片，含互动标签（敬一杯/递纸巾），支持点击查看详情。
5.  `BottomNav`: 底部导航切换（首页/吸烟室）。

### 4.3. 吸烟室模块 (`SmokingRoom`)
对应组件 `src/components/SmokingRoom.jsx`。
-   展示聊天室话题列表（火堆+用户头像围坐）。
-   横向滑动查看话题相关梗图。
-   点击进入 `ChatRoom` 火堆聊天室。

### 4.4. 火堆聊天室 (`ChatRoom`)
对应组件 `src/components/ChatRoom.jsx`。
-   **倒计时**: 8分钟限时聊天，"烟抽完就散场"。
-   **消息气泡**: 随机位置飘浮显示，有透明度渐变效果。
-   **火堆场景**: 人影围坐 + 火花装饰。
-   **发送消息**: 底部输入框，消息会以气泡形式飘出。

### 4.5. 详情/分享页 (`SharePage`)
对应组件 `src/components/SharePage.jsx`。
-   **全屏覆盖**: 作为一个全屏层覆盖在主内容之上。
-   **交互**: 提供返回按钮 (`onBack`) 和"扔进火堆"按钮 (`onGoToChat`)。

## 5. 样式与设计系统 (`src/styles/index.css`)

项目在 `src/styles/index.css` 中定义了核心视觉风格，基于 Tailwind 的 Utility Class 进行扩展：

-   **色彩**:
    -   `dark-humor-bg`: 主背景渐变 (深灰/黑)。
    -   `humor-primary/secondary`: 主题色 (红/黄/橙渐变)。
    -   `neon-*`: 霓虹色点缀。
-   **组件类**:
    -   `.dark-card`: 深色卡片，带模糊 (`backdrop-filter`) 和边框。
    -   `.meme-card`: 梗图卡片特定样式。
    -   `.glass-morphism`: 毛玻璃效果。
-   **动画**:
    -   `.animate-twinkle`: 背景粒子闪烁。
    -   `.animate-slideInUp`: 页面/卡片进入动画。
    -   `.animate-goldGlow`: 金色发光特效。

## 6. 修改建议

-   **修改页面布局**: 主要关注 `src/App.jsx`。
-   **修改组件样式**: 优先查看组件对应的 `.jsx` 文件内的 Tailwind 类名，复杂效果查看 `src/styles/index.css`。
-   **新增页面**: 建议在 `src/components/` 下新建组件，并在 `App.jsx` 中添加状态控制显示。
