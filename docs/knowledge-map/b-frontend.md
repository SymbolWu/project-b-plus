# B · Web 前端与构建工具

[总目录](README.md) · [项目对照](projects.md) · [离线检索](index.html#B)

必会 · 独立用和排错　｜　熟悉 · 能读懂和改动　｜　了解 · 知道用途和边界

[B01 HTML 与 CSS](#b01) · [B02 浏览器与 Web API](#b02) · [B03 React](#b03) · [B04 状态、路由与全栈渲染](#b04) · [B05 产品界面与交互](#b05) · [B06 Webpack](#b06) · [B07 前端工具链与 Monorepo](#b07) · [B08 性能、可发现性与多端](#b08)

## B01

### HTML 与 CSS

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| HTML | 语义标签、表单、原生校验、资源加载、文档结构 | 图片响应式、媒体标签、iframe | Web Components、Shadow DOM |
| CSS 基础 | 选择器、优先级、层叠、继承、盒模型、定位、层叠上下文 | CSS 变量、伪类与伪元素、过渡与动画 | 层叠层、Houdini |
| 布局 | Flexbox、Grid、响应式、媒体查询、溢出与滚动 | 容器查询、逻辑属性、移动端适配、暗色模式 | 打印样式 |

关联 · [B02 浏览器与 Web API](#b02) · [B05 产品界面与交互](#b05) · [B08 性能、可发现性与多端](#b08)

## B02

### 浏览器与 Web API

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 渲染 | DOM、CSSOM、渲染树、布局、绘制、合成、重排与重绘 | 关键渲染路径、进程与线程、requestAnimationFrame | 合成层、GPU 加速 |
| 事件 | 捕获与冒泡、事件委托、默认行为、防抖、节流 | IntersectionObserver、ResizeObserver、MutationObserver | 事件循环调度优先级 |
| 数据 | Fetch、FormData、Blob、File、URL、Cookie、localStorage、sessionStorage | IndexedDB、Cache Storage、ReadableStream | OPFS、跨标签页通信 |
| 后台 | 主线程、长任务 | Web Worker、Service Worker、离线缓存 | PWA、WebAssembly |

关联 · [A05 JavaScript](a-foundations.md#a05) · [B08 性能、可发现性与多端](#b08) · [F01 身份认证与会话](f-delivery.md#f01)

## B03

### React

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 组件 | JSX、Props、State、单向数据流、条件渲染、列表与 key、受控组件 | 组合模式、Context、Portal、错误边界 | 协调算法、Fiber |
| Hooks | useState、useEffect、依赖数组、清理函数、useRef、自定义 Hook | useReducer、useMemo、useCallback、useLayoutEffect | useSyncExternalStore |
| 更新 | 渲染与提交、批量更新、状态快照、不可变更新 | StrictMode、Suspense、lazy、Transition | 并发渲染调度、React Compiler |
| 其他框架 | — | Vue 响应式、组合式 API、单文件组件 SFC | Angular、Svelte、Solid |

关联 · [B04 状态、路由与全栈渲染](#b04) · [B05 产品界面与交互](#b05) · [F03 测试与调试](f-delivery.md#f03)

## B04

### 状态、路由与全栈渲染

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 状态 | 本地状态、共享状态、服务端状态、URL 状态、派生状态 | Redux Toolkit、Zustand、TanStack Query、缓存失效、乐观更新 | 状态机驱动 UI |
| 路由 | History API、路由参数、嵌套路由、路由守卫 | React Router、数据加载器、错误页面 | 文件系统路由 |
| 渲染 | SPA、CSR、SSR、Hydration | Next.js、SSG、ISR、React Server Components、Server Actions | 边缘渲染、流式 SSR |

关联 · [C04 HTTP 与 API 设计](c-backend.md#c04) · [B08 性能、可发现性与多端](#b08) · [I09 对话界面与流式运行](i-agent.md#i09)

## B05

### 产品界面与交互

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 组件体系 | 组件 API、表单联动、校验、表格、分页、上传进度 | 设计令牌、主题、Storybook、组件文档 | 低代码表单 |
| 体验 | 加载态、空态、错误态、重试、取消、离开保护、键盘导航、焦点管理 | 无障碍 a11y、ARIA、国际化 i18n、时区展示 | 双向文本、屏幕阅读器测试 |
| 富交互 | 文本高亮、滚动定位、文件预览 | 虚拟列表、拖拽、富文本、Markdown、图表、SVG、Canvas | WebGL、WebGPU、协同光标 |
| 文档协作 | 双栏比对、选区与批注、撤销与重做 | Range、Selection、虚拟滚动定位 | ProseMirror、协同编辑 |

关联 · [I09 对话界面与流式运行](i-agent.md#i09) · [G02 OCR、版面与多模态](g-retrieval.md#g02) · [F03 测试与调试](f-delivery.md#f03)

## B06

### Webpack

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 模块打包 | Entry 入口、Output 输出、Module 模块、依赖图、Chunk、Bundle | Resolve、Alias、Mode、Runtime、Asset Modules | 模块联邦 Module Federation |
| Loader 加载器 | module.rules、test、use、执行顺序、babel-loader、css-loader、style-loader | ts-loader、sass-loader、options、Loader Context | pitch、编写 Loader |
| Plugin 插件 | plugins 配置、HtmlWebpackPlugin、DefinePlugin | MiniCssExtractPlugin、Compiler、Compilation、生命周期钩子 | Tapable、自定义 Plugin |
| 优化与开发 | Tree Shaking、Code Splitting、Source Map、HMR | SplitChunks、contenthash、持久化缓存、devServer | Bundle Analyzer、运行时代码拆分 |

关联 · [B07 前端工具链与 Monorepo](#b07) · [A05 JavaScript](a-foundations.md#a05) · [B08 性能、可发现性与多端](#b08)

## B07

### 前端工具链与 Monorepo

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 包管理 | npm、pnpm、package.json、脚本、语义化版本 SemVer、锁文件、依赖分类 | peerDependencies、Workspace、软链接、幽灵依赖 | Yarn PnP、私有包仓库 |
| Vite | 开发服务器、ESM、HMR、环境变量、代理、构建产物 | 插件钩子、依赖预构建、库模式、静态资源路径 | Rollup、Rolldown、esbuild、Rspack |
| 编译 | 转译与类型检查、Babel、Polyfill、浏览器兼容 | AST、SWC、PostCSS、Sass、CSS Modules、Tailwind CSS | 编译器插件 |
| 协作 | Monorepo、共享类型、ESLint、Prettier | 依赖边界、Changesets、增量构建、Git Hooks | Nx、Turborepo、微前端 |

关联 · [B06 Webpack](#b06) · [A06 TypeScript](a-foundations.md#a06) · [F04 工程质量与 CI/CD](f-delivery.md#f04)

## B08

### 性能、可发现性与多端

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 性能 | 首屏、懒加载、请求瀑布、浏览器缓存、资源压缩、性能面板 | LCP、INP、CLS、TTFB、预加载、图片优化、内存泄漏 | 真实用户监控 RUM、性能预算 |
| SEO | 标题与元信息、语义结构 | 站点地图、robots.txt、canonical、结构化数据 | 爬虫渲染 |
| 多端 | — | 移动端 Web、WebView、JS Bridge、小程序 | React Native、Flutter、Electron、Tauri |

关联 · [C04 HTTP 与 API 设计](c-backend.md#c04) · [F07 可观测性与性能](f-delivery.md#f07) · [B02 浏览器与 Web API](#b02)
