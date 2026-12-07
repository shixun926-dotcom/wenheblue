## 目录

- [[#一、Vue 与前端工程化]]
    - [[#1.1 Vue 是什么]]
    - [[#1.2 为什么需要前端工程化]]
    - [[#1.3 工程化的四个特征]]
- [[#二、环境准备与项目创建]]
    - [[#2.1 Node.js 与 npm 的关系]]
    - [[#2.2 npm 常用命令]]
    - [[#2.3 用 create-vue 创建项目]]
    - [[#2.4 项目启动流程]]
- [[#三、工程目录结构]]
    - [[#3.1 整体目录树]]
    - [[#3.2 各文件与目录的职责]]
    - [[#3.3 入口挂载点与 id 选择器]]
- [[#四、单文件组件 App.vue]]
    - [[#4.1 三段式结构]]
    - [[#4.2 template 模板部分]]
    - [[#4.3 script 脚本部分]]
    - [[#4.4 style 样式部分]]
- [[#五、响应式数据与 ref]]
    - [[#5.1 响应式解决了什么问题]]
    - [[#5.2 ref 的基本用法]]
    - [[#5.3 模板与脚本中的访问差异]]
    - [[#5.4 ref 与 reactive 的取舍]]
- [[#六、两种 API 风格]]
    - [[#6.1 选项式 API]]
    - [[#6.2 组合式 API]]
    - [[#6.3 风格对比与选型]]
    - [[#6.4 组合式 API 中没有 this]]
    - [[#6.5 组合式 API 更新响应式数据]]
- [[#七、速查表与自测]]
    - [[#7.1 速查表]]
    - [[#7.2 自测问题]]

---

## 一、Vue 与前端工程化

**本章目录**

- [[#1.1 Vue 是什么]]
- [[#1.2 为什么需要前端工程化]]
- [[#1.3 工程化的四个特征]]

### 1.1 Vue 是什么

Vue 是一套用于构建用户界面的**渐进式 JavaScript 框架**（Progressive Framework）。「渐进式」的含义是：框架能力可以按需引入，而非一次性接管整个应用。

它对应两种典型使用姿态：

| 姿态 | 引入方式 | 适用场景 |
| --- | --- | --- |
| 局部增强 | 一个 `script` 标签引入运行时，挂载到页面某个 `div` | 老项目改造、单页少量交互 |
| 整体构建 | 用官方脚手架创建工程，配合路由与状态管理 | 中大型单页应用（SPA） |

这两条路径共用同一套核心 API，因此可以从前者平滑过渡到后者——这正是「渐进式」的实际价值。

本篇讨论的是第二种姿态：**工程化开发**。与之相对的基础用法（模板语法、常用指令）见 [[五、Vue]]。

Vue 的核心能力有三项，后续章节都围绕它们展开：

- **声明式渲染**：描述「数据应该长什么样」，由框架负责把数据映射为 DOM
- **响应式系统**：数据变更后自动触发视图更新，无需手动操作 DOM
- **组件化**：页面拆分为可复用、可组合的组件单元

> [!note] Vue 2 与 Vue 3 的分界
> 本篇基于 Vue 3。Vue 3 引入了**组合式 API**（Composition API）、基于 `Proxy` 的响应式实现与更好的 TypeScript 支持。面试与阅读旧资料时最容易混淆的是生命周期钩子更名：`beforeDestroy` → `beforeUnmount`，`destroyed` → `unmounted`。

### 1.2 为什么需要前端工程化

直接用 `script` 标签逐个引入文件时，一旦项目规模上去，会出现五类稳定复现的问题：

1. **依赖顺序靠人维护**：A 依赖 B，就必须先引入 B，顺序错了运行时才报错
2. **全局命名空间污染**：所有脚本共享 `window`，变量重名即冲突
3. **无法使用现代语法与预处理器**：ES Module、TypeScript、SCSS 都需要编译步骤
4. **开发反馈慢**：改一行代码要手动刷新浏览器，且无法保留页面状态
5. **产物未优化**：源码直接上线，没有压缩、没有按需加载、没有资源指纹

工程化的本质是**把上述人工操作交给工具链**：依赖由包管理器解析，语法由编译器转换，模块由打包器合并，变更由开发服务器热替换，上线由构建命令产出优化产物。

### 1.3 工程化的四个特征

一个「工程化」的 Vue 项目，通常同时具备以下四个特征。这张表可作为判断项目成熟度的检查项。

| 特征 | 含义 | 在本项目中的具体体现 |
| --- | --- | --- |
| 模块化 | 代码按职责拆分文件，依赖通过显式导入声明 | `src/` 下每个 `.vue`、`.js` 文件都是独立模块，用 `import` / `export` 连接 |
| 组件化 | 以组件为复用与组合单元，页面由组件树拼装 | `App.vue` 引入 `components/` 下的子组件 |
| 规范化 | 目录、命名、代码风格有统一约定并可自动检查 | 脚手架约定的目录结构；可选的 ESLint / Prettier 配置 |
| 自动化 | 安装、编译、热更新、打包、预览均由命令完成 | `npm install` / `npm run dev` / `npm run build` |

其中「自动化」是最容易被低估的一项：它决定了从改一行代码到看到结果需要几秒，直接影响开发节奏。

---

## 二、环境准备与项目创建

**本章目录**

- [[#2.1 Node.js 与 npm 的关系]]
- [[#2.2 npm 常用命令]]
- [[#2.3 用 create-vue 创建项目]]
- [[#2.4 项目启动流程]]

### 2.1 Node.js 与 npm 的关系

两者的关系常被混淆，需要先厘清：

- **Node.js** 是 JavaScript 的运行时，让 JS 可以脱离浏览器在操作系统上执行
- **npm**（Node Package Manager）是随 Node.js 一同安装的包管理器，负责下载、安装、管理项目依赖

前端工程化的整条工具链（Vite、编译器、ESLint）本身都是用 JS 写的程序，必须由 Node.js 运行，因此 Node.js 是前置条件。

版本要求如下。create-vue 基于 Vite，而 Vite 各版本对 Node 有下限要求：

| Vite 版本 | Node.js 要求 |
| --- | --- |
| Vite 5 | 18 及以上 |
| Vite 7 | 20.19 及以上，或 22.12 及以上 |

实际下限以脚手架运行时的提示为准。安装完成后用两条命令验证环境：

```bash
node -v
npm -v
```

> [!warning] 版本过低的表现
> Node 版本不满足要求时，`npm create` 可能安装成功但启动即报错，典型信息包含 `SyntaxError` 或 `Unsupported engine`。此时不是代码问题，先升级 Node 再重试。

### 2.2 npm 常用命令

日常开发只需掌握下表中的命令，全部在项目根目录（含 `package.json` 的目录）执行。

| 命令 | 作用 | 使用频率 |
| --- | --- | --- |
| `npm install` | 按 `package.json` 安装全部依赖 | 首次拉取项目必执行 |
| `npm install 包名` | 安装依赖并写入 `dependencies` | 高 |
| `npm install -D 包名` | 安装为开发依赖，写入 `devDependencies` | 中 |
| `npm uninstall 包名` | 卸载依赖 | 低 |
| `npm run dev` | 启动开发服务器 | 每次开发 |
| `npm run build` | 生产构建，产物输出到 `dist/` | 每次上线 |
| `npm run preview` | 本地预览 `dist/` 产物 | 上线前自查 |
| `npm ls` | 查看已安装依赖树 | 排查版本冲突 |

`dependencies` 与 `devDependencies` 的区别在于**是否随产物发布**：运行时用到的库（如 `vue`、`axios`）放前者；只在开发或构建期用到的工具（如 `vite`、`eslint`）放后者。

依赖安装涉及三个文件/目录，职责不同，不要混用：

- `package.json`：声明依赖的名称与版本**范围**（如 `^3.4.0`）
- `package-lock.json`：锁定每个包的**精确版本**与下载地址，保证团队安装结果一致
- `node_modules/`：实际解压的依赖代码，体积大，由 npm 生成，**不提交版本库、不手工修改**

> [!tip] 依赖异常的标准处理顺序
> 出现「明明装了却找不到模块」时，按此顺序处理：① 确认命令在项目根目录执行；② 删除 `node_modules` 与 `package-lock.json` 后重新 `npm install`；③ 检查 Node 版本。先排查这三项，再怀疑代码。

### 2.3 用 create-vue 创建项目

create-vue 是 Vue 官方维护的脚手架，基于 Vite 构建。它通过交互式问答生成项目骨架：

```bash
npm create vue@latest
```

执行后会依次询问项目名与可选能力（TypeScript、JSX、Vue Router、Pinia、单元测试、ESLint、Prettier）。初学者建议先全部选「否」，得到一个最小可运行的项目，后续再按需补装。

指定项目名的等价写法：

```bash
npm create vue@latest my-app
```

脚手架完成后按三步启动：

```bash
cd my-app        # 进入项目目录
npm install      # 安装脚手架声明的依赖
npm run dev      # 启动开发服务器
```

终端会打印本地访问地址（默认 `http://localhost:5173`）。

另一个选项是 Vite 官方模板 `npm create vite@latest my-app -- --template vue`，它只包含 Vue + Vite，不含路由、状态管理等可选层。两者对比：

| 对比项 | create-vue | vite 模板 |
| --- | --- | --- |
| 维护方 | Vue 官方 | Vite 官方 |
| 默认内容 | 配置齐全的演示页面与示例组件 | 极简，近乎空项目 |
| 可选能力 | 问答式勾选路由、Pinia、测试、Lint | 需手工安装配置 |
| 适用场景 | 正式项目起步 | 教学演示、快速验证想法 |

> [!warning] 项目名不要含大写字母
> npm 包名规范要求全小写。项目名含大写字母或中文时，后续 `package.json` 的 `name` 字段可能触发校验错误。目录路径也建议避免中文与空格，部分工具链在解析路径时存在编码问题。

### 2.4 项目启动流程

理解这个流程，就能明白「为什么改了 `.vue` 文件页面会自动更新」。整条链路只有四个环节：

```mermaid
flowchart LR
    A["index.html<br/>含 div id=app"] --> B["src/main.js<br/>应用入口脚本"]
    B --> C["createApp(App)<br/>创建应用实例"]
    C --> D["mount('#app')<br/>挂载到 DOM 节点"]
    D --> E["App.vue<br/>渲染为真实 DOM"]
```

关键点在于 Vite 与传统打包器（如 webpack）的入口差异：Vite 以 `index.html` 作为入口，开发阶段**不预先打包**，浏览器请求哪个模块就即时编译哪个模块。因此首次启动极快，且模块级热更新只重编译改动部分。

浏览器看到的始终是 `index.html`，Vue 接管其中 `#app` 容器后，用组件树生成的内容替换掉容器内部。

---

## 三、工程目录结构

**本章目录**

- [[#3.1 整体目录树]]
- [[#3.2 各文件与目录的职责]]
- [[#3.3 入口挂载点与 id 选择器]]

### 3.1 整体目录树

脚手架生成的默认结构如下（`router/`、`stores/`、`views/` 仅在勾选对应能力时出现）。注释标出的是「需要关注」与「不要改动」的分界。

```text
my-app/
├── node_modules/          # 依赖代码，自动生成，不入库
├── public/                # 原样拷贝的静态资源，不参与编译
│   └── favicon.ico
├── src/                   # 源码目录，所有开发工作在此进行
│   ├── assets/            # 参与构建的资源：图片、全局 CSS
│   │   ├── main.css
│   │   └── logo.svg
│   ├── components/        # 可复用组件
│   │   └── HelloWorld.vue
│   ├── App.vue            # 根组件
│   └── main.js            # 应用入口
├── index.html             # 页面模板与挂载点
├── package.json           # 项目元信息、依赖、脚本
├── package-lock.json      # 依赖精确版本锁
├── vite.config.js         # 构建与开发服务器配置
└── jsconfig.json          # 路径别名与编辑器提示
```

结构本身没有强制约束力，但**沿用约定结构**能让协作与后续查阅成本显著下降。新人接手项目时，第一反应就是去 `src/components` 找组件、去 `main.js` 找入口。

### 3.2 各文件与目录的职责

| 文件 / 目录 | 职责 | 是否需要手动修改 |
| --- | --- | --- |
| `node_modules/` | 存放已安装的依赖 | 否，由 npm 管理 |
| `public/` | 不参与编译的静态文件，按根路径 `/` 引用 | 需要时放入文件 |
| `src/` | 全部业务源码，构建的编译对象 | 是，主要工作区 |
| `src/assets/` | 需经构建处理的资源（被 `import` 引用时会加指纹） | 是 |
| `src/components/` | 可复用组件 | 是 |
| `App.vue` | 根组件，所有页面的最外层容器 | 是 |
| `main.js` | 创建应用实例、注册全局插件、挂载 | 是 |
| `index.html` | 页面骨架，提供挂载点 | 一般不改 |
| `package.json` | 依赖声明与 npm 脚本 | 装依赖时由 npm 改写 |
| `vite.config.js` | 别名、代理、构建选项 | 按需修改 |

`assets` 与 `public` 的取舍是常见疑问，判据只有一条：

| 对比项 | `src/assets/` | `public/` |
| --- | --- | --- |
| 是否被构建处理 | 是，小文件可内联为 base64 | 否，原样拷贝 |
| 引用方式 | `import` 或模板内相对路径 | 绝对路径 `/文件名` |
| 文件名 | 内容哈希，利于缓存 | 保持原名 |
| 适用 | 组件内使用的图片、样式 | `favicon`、第三方 SDK、`robots.txt` |

结论：**组件内部用到的资源放 `assets`，需要固定路径访问的文件放 `public`**。

### 3.3 入口挂载点与 id 选择器

`index.html` 中有一行容易被忽略但至关重要的标签：

```html
<div id="app"></div>
```

`main.js` 通过这个 id 找到该节点，把 Vue 应用的渲染结果挂载进去：

```javascript
import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'

// '#app' 与 index.html 中 div 的 id 必须一致
createApp(App).mount('#app')
```

四行代码的职责分别是：引入全局样式、创建应用实例、引入根组件、挂载到指定 DOM 节点。`mount()` 接收的是 CSS 选择器字符串，因此除了 id 也可以用类选择器，但**约定统一使用 id**，因为一个页面通常只有一个应用根节点，id 的唯一性正好匹配这个语义。

> [!warning] 选择器不一致的报错
> 若 `mount('#app')` 与 `index.html` 中的 id 不匹配，控制台输出 `Failed to mount app: mount target selector "#app" returned null`，页面为空白。这不是组件代码的问题，检查两处拼写即可。

> [!note] 挂载会替换容器内容
> 挂载时，`#app` 内部原有的 HTML 会被组件渲染结果替换。因此不要在该 `div` 里写占位内容，写了也看不到。若确有需要（如首屏骨架），应写在组件模板内。

同一页面需要多个独立 Vue 应用时，可多次调用 `createApp` 挂载到不同 id；但常规 SPA 只有一个根应用，页面切换由路由在应用内部完成。

---

## 四、单文件组件 App.vue

**本章目录**

- [[#4.1 三段式结构]]
- [[#4.2 template 模板部分]]
- [[#4.3 script 脚本部分]]
- [[#4.4 style 样式部分]]

### 4.1 三段式结构

`.vue` 文件叫**单文件组件**（Single-File Component，SFC）。它把同一个组件的结构、逻辑、样式收在一个文件里，由 Vite 插件在构建时拆解并编译为 JS 模块。

```vue
<script setup>
import { ref } from 'vue'

// 逻辑层：定义数据与行为
const message = ref('Hello Vue')
</script>

<template>
  <!-- 结构层：定义页面长什么样 -->
  <h1>{{ message }}</h1>
</template>

<style scoped>
/* 样式层：只作用于当前组件 */
h1 {
  color: #42b883;
}
</style>
```

三个块各有明确边界，这种「关注点分离但物理聚合」的设计，正是组件化在文件层面的落地：

| 块 | 作用 | 数量限制 |
| --- | --- | --- |
| `<template>` | 描述页面结构（HTML 超集） | 最多一个 |
| `<script>` | 定义数据、行为、生命周期 | 一个，可搭配一个 `script setup` |
| `<style>` | 定义当前组件样式 | 可多个 |

书写的块顺序不影响功能，脚手架约定为 `script` → `template` → `style`，建议保持一致以降低阅读成本。

### 4.2 template 模板部分

模板负责「页面结构」。它写的是 HTML，但比 HTML 多两类能力：**插值**与**指令**。

```vue
<template>
  <div class="card">
    <!-- 插值：输出变量的值 -->
    <h2>{{ title }}</h2>

    <!-- 指令：带 v- 前缀的特殊属性 -->
    <p v-if="visible">可见内容</p>
    <button @click="toggle">切换</button>
  </div>
</template>
```

使用时有三条边界需要注意：

- 插值 `{{ }}` 内只能写**表达式**，不能写语句。`{{ count + 1 }}` 合法，`{{ if (x) {} }}` 非法
- Vue 3 允许模板有**多个根节点**（Vue 2 强制单根），因此不再需要为包裹而多写一层 `div`
- 模板中的 `ref` 变量会被**自动解包**，直接写变量名即可，不要写 `count.value`

### 4.3 script 脚本部分

脚本负责「数据与行为」。Vue 3 提供两种书写风格，对应第六、第七章讨论的两种 API：

```vue
<!-- 组合式写法：script setup -->
<script setup>
import { ref } from 'vue'
const count = ref(0)
const add = () => count.value++
</script>
```

```vue
<!-- 选项式写法：普通 script + export default -->
<script>
export default {
  data() {
    return { count: 0 }
  },
  methods: {
    add() {
      this.count++
    }
  }
}
</script>
```

`<script setup>` 的关键特性是：**顶层声明的变量、函数、导入的组件，全部自动暴露给模板**，无需 `return`、无需在 `components` 选项中注册。这也是它比选项式写法更简洁的主要原因。

### 4.4 style 样式部分

样式写在 `<style>` 中，默认是**全局生效**的——这意味着 `App.vue` 里写一条 `h1 {}`，会污染整个应用的所有 `h1`。加 `scoped` 可将其限定在当前组件：

```vue
<style scoped>
h1 { color: #42b883; }
</style>
```

`scoped` 的实现方式不是 `Shadow DOM`，而是编译期改造：给当前组件渲染的每个元素加上唯一属性（形如 `data-v-7ba5bd90`），并把选择器编译为 `h1[data-v-7ba5bd90]`。因此样式隔离是「选择器层面」的，不是真正的封装。

使用预处理器时声明 `lang`，需先安装对应依赖（如 `sass`）：

```vue
<style scoped lang="scss">
.card {
  &:hover { opacity: 0.8; }
}
</style>
```

> [!note] scoped 的一条例外
> `scoped` 不影响子组件的**根元素**——父组件的 `scoped` 样式可以穿透到子组件最外层标签。这是刻意设计，便于父组件控制子组件的外部布局。若要影响子组件内部结构，需用深度选择器 `:deep()`。

---

## 五、响应式数据与 ref

**本章目录**

- [[#5.1 响应式解决了什么问题]]
- [[#5.2 ref 的基本用法]]
- [[#5.3 模板与脚本中的访问差异]]
- [[#5.4 ref 与 reactive 的取舍]]

### 5.1 响应式解决了什么问题

先看不用响应式时会怎样。模板只在首次渲染时读取一次变量，此后变量再变，页面不会重绘：

```javascript
let count = 0
// 即使 count 变化，模板中的 {{ count }} 也不会更新
```

要让视图跟着变，就必须在每次修改后手动找到 DOM 并改文本——这正是 jQuery 时代的做法，逻辑分散且容易漏改。

Vue 的做法是用 `Proxy` 包装数据，拦截属性的读取与写入：读取时记录「哪些渲染函数用到了我」，写入时通知这些函数重新执行。这条链路就是响应式的全部机制：

```mermaid
flowchart LR
    A["组件渲染<br/>读取 count"] --> B["Proxy 记录依赖"]
    B --> C["代码修改 count"]
    C --> D["Proxy 拦截 set"]
    D --> E["通知依赖重新渲染"]
    E --> F["更新真实 DOM"]
```

代价需要说明：每个响应式对象都有一层代理开销，依赖收集与派发也需要计算。因此**不需要响应式的大数据（如纯展示的静态配置）不应包成 `ref`**，否则只会增加无谓开销而不带来收益。

### 5.2 ref 的基本用法

`ref` 是最常用的响应式 API，用于把普通值包装成响应式对象。

```vue
<script setup>
import { ref } from 'vue'

// 基本类型
const count = ref(0)

// 对象与数组同样可用
const user = ref({ name: '张三', age: 18 })
const list = ref(['Vue', 'React'])

// 修改：脚本中必须通过 .value
const add = () => {
  count.value++
  user.value.age++
  list.value.push('Angular')
}
</script>

<template>
  <!-- 模板中无需 .value -->
  <p>{{ count }}</p>
  <p>{{ user.name }}</p>
  <button @click="add">加一</button>
</template>
```

`ref` 的返回值是一个带 `.value` 属性的**包装对象**（Ref 对象）。之所以需要这层包装，是因为 JavaScript 无法拦截基本类型的赋值——只能把值装进对象，再拦截对象的属性访问。

### 5.3 模板与脚本中的访问差异

`.value` 的规则是初学阶段最高频的出错点。下表按使用场景逐条列出，可作为排查依据。

| 使用场景 | 访问方式 | 示例 |
| --- | --- | --- |
| 模板插值 / 指令表达式 | 直接写变量名，自动解包 | `{{ count }}`、`:class="isActive"` |
| `script setup` 顶层代码 | 必须加 `.value` | `count.value++` |
| 作为 `reactive` 对象的属性 | 自动解包，不加 `.value` | `state.count` |
| 数组中存放的 ref | 不解包，需加 `.value` | `list[0].value` |
| 整体替换 | 直接替换 `.value` | `user.value = { name: '李四' }` |

> [!warning] 忘记写 value 的两种表现
> 一是 `count + 1` 得到字符串 `"[object Object]1"`——因为参与运算的是 Ref 对象本身，而它的 `toString()` 返回对象描述；二是 `count = 5` 直接报错或静默失效——`const` 声明的变量不能重新赋值，修改的是变量指向而非内部值。两者都不会报「未定义」这类显眼错误，因此排查时要主动检查是否漏了 `.value`。

> [!tip] 判断要不要写 value 的简单规则
> 看这段代码是否在**模板之外**、且是否直接操作**变量本身**。两个条件同时成立，就写 `.value`。模板内由框架负责解包，无需干预。

### 5.4 ref 与 reactive 的取舍

`reactive` 是另一个响应式 API，只接受对象类型，返回其代理。两者能力有重叠，选型依据如下：

| 对比项 | `ref` | `reactive` |
| --- | --- | --- |
| 可接受的类型 | 任意类型（基本类型、对象、数组） | 仅对象类型（Object / Array / Map / Set） |
| 脚本中访问 | 需 `.value` | 直接访问属性 |
| 整体替换 | 支持，替换 `.value` 即可 | **不支持**，替换后丢失响应性 |
| 解构赋值 | 保留响应性（返回 Ref） | 丢失响应性，需 `toRefs` |
| 模板中使用 | 自动解包 | 本就是对象，直接访问 |

两条实际结论：

1. **默认用 `ref`**。它对数据类型无要求，且能整体替换，覆盖绝大多数场景
2. 一组**强关联**的字段（如 `form` 的多个输入项）可用 `reactive` 减少 `.value` 噪音，但前提是**不整体替换、不直接解构**

> [!note] reactive 的响应性丢失为何是「静默」的
> `let state = reactive({ a: 1 })` 之后执行 `state = { a: 2 }`，只是让变量指向了一个新的普通对象，原来的代理对象仍存在于内存中但已无人引用。页面因此不再更新，且不产生任何报错——这是它比 `ref` 更容易踩坑的根源。

---

## 六、两种 API 风格

**本章目录**

- [[#6.1 选项式 API]]
- [[#6.2 组合式 API]]
- [[#6.3 风格对比与选型]]
- [[#6.4 组合式 API 中没有 this]]
- [[#6.5 组合式 API 更新响应式数据]]

### 6.1 选项式 API

选项式 API（Options API）用一组固定选项组织代码：`data` 放数据、`methods` 放方法、`computed` 放计算属性、`mounted` 等放生命周期钩子。组件实例通过 `this` 访问。

```vue
<script>
export default {
  data() {
    // 必须是函数并返回对象，保证每个实例拥有独立数据
    return {
      count: 0
    }
  },
  computed: {
    double() {
      return this.count * 2
    }
  },
  methods: {
    add() {
      // this 指向当前组件实例
      this.count++
    }
  },
  mounted() {
    console.log('组件已挂载')
  }
}
</script>

<template>
  <p>{{ count }} / {{ double }}</p>
  <button @click="add">加一</button>
</template>
```

优点是结构清晰、心智负担低：写 `data` 就找 `data`，写方法就找 `methods`。缺点是当组件变复杂时，**同一功能的代码被拆散在多个选项里**——一个「搜索」功能的数据在 `data`、逻辑在 `methods`、监听在 `watch`、初始化在 `mounted`，阅读时要上下跳转。

`data` 必须是函数而非对象，原因也在这里：对象是引用类型，多个实例会共享同一份数据；函数每次调用返回新对象，才能保证实例间隔离。

### 6.2 组合式 API

组合式 API（Composition API）按**逻辑关注点**组织代码：同一个功能的数据、方法、监听写在一起，通过 `setup` 或 `<script setup>` 暴露给模板。

```vue
<script setup>
import { ref, computed, onMounted } from 'vue'

// ---- 计数器功能：数据、派生、行为、生命周期写在一起 ----
const count = ref(0)
const double = computed(() => count.value * 2)

function add() {
  count.value++
}

onMounted(() => {
  console.log('组件已挂载')
})
</script>

<template>
  <p>{{ count }} / {{ double }}</p>
  <button @click="add">加一</button>
</template>
```

两种写法实现的功能完全等价。差异只在**代码的组织维度**：选项式按「是什么类型的代码」分组，组合式按「解决什么问题」分组。组件越大，后者的优势越明显。

### 6.3 风格对比与选型

| 对比项 | 选项式 API | 组合式 API |
| --- | --- | --- |
| 代码组织 | 按选项类型分组 | 按逻辑功能分组 |
| 访问实例 | 通过 `this` | 无 `this`，直接访问变量 |
| 逻辑复用 | `mixins`，来源不透明、易命名冲突 | 组合式函数（`useXxx`），来源清晰 |
| TypeScript 支持 | 较弱，`this` 类型推断不完整 | 良好，普通函数与变量天然可推断 |
| 学习曲线 | 平缓，概念少 | 略陡，需理解 `ref`、`setup` 执行时机 |
| 官方定位 | 维护性支持，适合老项目 | 新项目推荐 |

选型建议：

- **新项目**：统一使用组合式 API + `<script setup>`
- **接手老项目**：沿用原风格，避免同一文件混用两种写法
- **两者可共存**：同一个项目中不同组件可用不同风格，互不影响

### 6.4 组合式 API 中没有 this

这是从选项式迁移过来时最直接的困惑。答案是：**没有 `this`**，在 `setup` 与 `<script setup>` 中访问 `this` 得到的是 `undefined`。

原因是执行时机。`setup` 在组件实例创建**之前**执行，此时实例尚不存在，自然没有可供指向的对象：

| 阶段 | 是否已创建实例 | `this` 可用性 |
| --- | --- | --- |
| `setup` / `script setup` 执行 | 否 | 不可用，为 `undefined` |
| `beforeCreate` 之后 | 是 | 可用（选项式中） |

```vue
<script setup>
import { ref } from 'vue'

const count = ref(0)

// ❌ 错误：this 为 undefined，抛 Cannot read properties of undefined
// this.count++

// ✅ 正确：直接使用顶层变量
count.value++
</script>
```

需要访问组件实例时可用 `getCurrentInstance()`，但官方明确不推荐在业务代码中使用——它主要服务于需要操作实例的库作者。绝大多数「想用 this」的诉求，在组合式中都能用普通变量、组合式函数或模板引用（`ref` + `ref="domRef"`）替代。

> [!warning] 混用两种写法的典型报错
> 在 `<script setup>` 中写了 `this.xxx`，报错信息是 `Cannot read properties of undefined (reading 'xxx')`，而非「this 不存在」。看到这类错误先怀疑是否在组合式代码里残留了选项式的写法。

### 6.5 组合式 API 更新响应式数据

核心规则只有一条：**改写 `ref` 的 `.value`，不要重新赋值变量本身**。按数据类型分别看：

| 数据类型 | 修改方式 | 示例 |
| --- | --- | --- |
| 基本类型 | 自增或整体赋值 | `count.value++`、`count.value = 10` |
| 对象属性 | 直接改属性 | `user.value.name = '李四'` |
| 对象整体 | 替换 `.value` | `user.value = { name: '李四', age: 20 }` |
| 数组 | 调用变异方法或整体替换 | `list.value.push('Vue')`、`list.value = [...]` |

完整示例，覆盖三类常见更新：

```vue
<script setup>
import { ref } from 'vue'

const count = ref(0)
const user = ref({ name: '张三', age: 18 })
const todos = ref([])

// 1. 基本类型：自增
function increment() {
  count.value++
}

// 2. 对象：改属性，无需整体替换
function rename() {
  user.value.name = '李四'
}

// 3. 数组：变异方法会触发更新
function addTodo(text) {
  todos.value.push({ id: Date.now(), text, done: false })
}
</script>

<template>
  <p>{{ count }}</p>
  <p>{{ user.name }} - {{ user.age }}</p>
  <ul>
    <li v-for="item in todos" :key="item.id">{{ item.text }}</li>
  </ul>
  <button @click="increment">加一</button>
  <button @click="rename">改名</button>
  <button @click="addTodo('学习 Vue')">添加待办</button>
</template>
```

两个容易被追问的细节：

- **修改 `ref` 内部属性是响应式的**，因为 `ref` 会用 `reactive` 包装对象类型的值，深层属性同样被代理
- **`push` / `splice` 等变异方法会触发更新**，因为 `Proxy` 拦截到了 `set` 操作；而 `filter` / `map` 返回新数组，赋值给 `.value` 后同样会触发更新

> [!tip] 把修改逻辑封装成函数
> 模板中只写事件绑定与函数调用，把「怎么改数据」收进 `script` 里。这样模板保持声明式、可读，逻辑也能被单元测试直接调用。

---

## 七、速查表与自测

**本章目录**

- [[#7.1 速查表]]
- [[#7.2 自测问题]]

### 7.1 速查表

**命令速查**

| 目标 | 命令 |
| --- | --- |
| 创建项目 | `npm create vue@latest` |
| 安装依赖 | `npm install` |
| 启动开发服务器 | `npm run dev` |
| 生产构建 | `npm run build` |
| 预览构建产物 | `npm run preview` |

**文件职责速查**

| 文件 | 一句话职责 |
| --- | --- |
| `index.html` | 提供挂载点 `#app` |
| `main.js` | 创建实例并挂载 |
| `App.vue` | 根组件，三段式结构 |
| `vite.config.js` | 构建与开发服务器配置 |
| `package.json` | 依赖声明与脚本 |

**响应式速查**

| 场景 | 正确写法 |
| --- | --- |
| 模板中读 ref | `{{ count }}` |
| 脚本中读 ref | `count.value` |
| 脚本中改 ref | `count.value = 1` |
| 改 ref 内对象属性 | `user.value.name = 'x'` |
| 组合式 API 中访问实例 | 无 `this`，直接访问变量 |

### 7.2 自测问题

1. 「渐进式框架」中的「渐进」具体指什么？举出两种引入方式作为说明。
2. 前端工程化要解决的五个原生问题分别是什么？
3. `package.json` 与 `package-lock.json` 的职责差异是什么？为什么后者要提交版本库？
4. `node_modules` 为什么不提交版本库？依赖异常时的标准处理顺序是什么？
5. `src/assets/` 与 `public/` 该按什么标准选择？各举一个适用例子。
6. `mount('#app')` 与 `index.html` 中的 id 不一致会出现什么现象？如何排查？
7. 一个 `.vue` 文件最多能有几个 `<template>`、几个 `<style>`？为什么 `style` 可以多个？
8. `scoped` 的隔离是靠什么机制实现的？它对子组件根元素是否生效？
9. 模板中写 `{{ count }}` 与脚本中写 `count` 有何区别？为什么需要 `.value`？
10. `ref` 与 `reactive` 在「整体替换」上的行为差异是什么？为什么 `reactive` 的失效是静默的？
11. 组合式 API 中为什么没有 `this`？这与 `setup` 的执行时机有何关系？
12. 从选项式迁移到组合式时，`this.count++` 应改写成什么？
