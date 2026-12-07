## 目录

- [[#一、Element Plus 概述]]
    - [[#1.1 什么是 Element Plus]]
    - [[#1.2 与 Element UI 的差异]]
    - [[#1.3 文档与生态]]
- [[#二、安装与引入]]
    - [[#2.1 前置条件]]
    - [[#2.2 安装组件库]]
    - [[#2.3 完整引入]]
    - [[#2.4 按需引入]]
    - [[#2.5 中文化配置]]
    - [[#2.6 验证安装结果]]
- [[#三、表格组件]]
    - [[#3.1 最小可用示例]]
    - [[#3.2 常用属性]]
    - [[#3.3 自定义列内容]]
    - [[#3.4 常见易错点]]
- [[#四、分页组件]]
    - [[#4.1 最小可用示例]]
    - [[#4.2 常用属性与事件]]
    - [[#4.3 与表格联动]]
    - [[#4.4 常见易错点]]
- [[#五、对话框组件]]
    - [[#5.1 最小可用示例]]
    - [[#5.2 显隐控制方式]]
    - [[#5.3 常用属性]]
    - [[#5.4 与表格联动的完整流程]]
- [[#六、表单组件]]
    - [[#6.1 基本结构]]
    - [[#6.2 数据采集与双向绑定]]
    - [[#6.3 校验规则配置]]
    - [[#6.4 数据提交]]
    - [[#6.5 常见易错点]]
- [[#七、布局容器]]
    - [[#7.1 Container 布局容器]]
    - [[#7.2 Layout 栅格布局]]
    - [[#7.3 响应式断点]]
    - [[#7.4 两种布局的取舍]]
- [[#八、速查表与自测]]
    - [[#8.1 速查表]]
    - [[#8.2 自测问题]]

---

## 一、Element Plus 概述

**本章目录**

- [[#1.1 什么是 Element Plus]]
- [[#1.2 与 Element UI 的差异]]
- [[#1.3 文档与生态]]

### 1.1 什么是 Element Plus

Element Plus 是一套基于 Vue 3 的**桌面端组件库**，提供表格、表单、对话框、布局等 60 余个开箱即用的组件，采用 MIT 协议开源。

它解决的问题很具体：后台管理系统里大量重复出现的交互（增删改查列表、分页、弹窗表单、栅格布局）如果每次手写，既耗时又难保证一致性。组件库把这些模式沉淀为标准化组件，开发者只需绑定数据。

定位上要注意一点：Element Plus **只负责 UI 层**。它不提供路由、不提供请求库、不提供状态管理，这些仍需配合 Vue Router、axios、Pinia 使用。

### 1.2 与 Element UI 的差异

Element UI 是 Vue 2 时代的同名组件库，两者的组件名与标签前缀完全一致（都以 `el-` 开头），但底层针对的框架不同，写法差异集中在绑定与插槽上。这一点在照抄旧教程时最容易出错。

| 对比项 | Element UI | Element Plus |
| --- | --- | --- |
| 对应 Vue 版本 | Vue 2 | Vue 3 |
| 标签前缀 | `el-` | `el-`（相同） |
| 双向绑定 | `:visible.sync` | `v-model` |
| 具名插槽 | `slot="footer"` | `#footer` |
| 作用域插槽 | `slot-scope="scope"` | `#default="scope"` |
| 组件注册 | `Vue.use()` | `app.use()` |
| TypeScript | 支持有限 | 用 TS 重写，类型完整 |
| 维护状态 | 停止新特性 | 活跃维护 |

> [!warning] 不要混用两套写法
> 在 Vue 3 项目里写 `:visible.sync="show"` 不会报错，但绑定**不生效**——`.sync` 修饰符在 Vue 3 中已被移除。看到「弹窗打不开」先检查这一处，而非怀疑数据。

### 1.3 文档与生态

官方文档地址为 `https://element-plus.org/zh-CN/`。文档每个组件页都包含三部分：可交互示例、属性/事件/插槽表格、以及示例源码。遇到具体问题时，**优先查属性表而非搜索博客**——后者常对应旧版本，参数名可能已变。

文档中的示例代码可直接复制运行，是上手最快的方式。但要注意示例通常只展示组件本身，不包含数据来源与请求逻辑，接入真实项目时需要自行补齐。

---

## 二、安装与引入

**本章目录**

- [[#2.1 前置条件]]
- [[#2.2 安装组件库]]
- [[#2.3 完整引入]]
- [[#2.4 按需引入]]
- [[#2.5 中文化配置]]
- [[#2.6 验证安装结果]]

### 2.1 前置条件

Element Plus 依赖 Vue 3，因此必须先有一个 Vue 3 工程。用 create-vue 创建即可（创建流程见 [[一、Vue工程化#2.3 用 create-vue 创建项目]]）。

安装前先确认框架版本：

```bash
# 检查 vue 的版本，输出应为 3.x
npm ls vue
```

若 `package.json` 中 `vue` 为 `^2.x`，需要先升级框架——组件库与框架大版本必须对应。

### 2.2 安装组件库

在**项目根目录**（含 `package.json` 的目录）执行：

```bash
npm install element-plus
```

新版 npm 默认将依赖写入 `dependencies`，无需再加 `--save`。安装完成后 `package.json` 会多出一行 `"element-plus": "^2.x.x"`。

> [!note] 安装与引入是两件事
> `npm install` 只是把代码下载到 `node_modules`，浏览器并不会自动加载它。必须再在 `main.js` 中**引入并注册**（或配置按需引入插件），组件才可用。只装不引，页面会渲染出未识别的自定义标签。

### 2.3 完整引入

最简方式是在入口一次性注册全部组件与样式：

```javascript
import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'  // 样式必须单独引入
import App from './App.vue'

const app = createApp(App)
app.use(ElementPlus)                  // 全局注册所有组件
app.mount('#app')
```

三行代码的职责：引入组件库主模块、引入样式表、挂载到应用实例。注册后任意组件内可直接写 `<el-button>`，无需再 import。

优点是零配置；代价是**全量打包**——即使整个项目只用一个按钮，构建产物也会包含全部组件与样式，直接拉高首屏体积。

### 2.4 按需引入

生产项目通常改用按需引入：由构建插件在编译期识别模板中用到的组件，自动补上对应的 import 语句，只打包真正用到的部分。

先安装两个开发依赖：

```bash
npm install -D unplugin-vue-components unplugin-auto-import
```

再修改 `vite.config.js`：

```javascript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

export default defineConfig({
  plugins: [
    vue(),
    // 自动导入 ref、computed 等 API
    AutoImport({ resolvers: [ElementPlusResolver()] }),
    // 自动导入模板中用到的 el- 组件及其样式
    Components({ resolvers: [ElementPlusResolver()] })
  ]
})
```

配置完成后，删除 `main.js` 中的 `app.use(ElementPlus)` 与样式引入，模板里照常写 `<el-button>` 即可。插件会生成 `auto-imports.d.ts` 与 `components.d.ts` 两个类型声明文件，用于编辑器提示。

两种方式的选择依据：

| 对比项 | 完整引入 | 按需引入 |
| --- | --- | --- |
| 配置成本 | 三行代码 | 装两个插件并改构建配置 |
| 打包体积 | 全量，约数百 KB 起 | 仅实际使用部分 |
| 组件可用性 | 全局注册，模板直接写 | 插件自动注册，同样直接写 |
| 适用场景 | 学习、原型、组件使用率极高 | 正式上线的生产项目 |

> [!tip] 决策建议
> 初学阶段用完整引入，把注意力放在组件用法上；项目进入性能优化阶段再切按需引入。切换成本很低——改一处配置，业务代码一行不动。

### 2.5 中文化配置

Element Plus 默认使用英文文案（分页的「Go to」、日期选择器的月份名、表单校验的默认提示等）。改为中文需要引入语言包。

完整引入时，作为插件选项传入：

```javascript
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'

app.use(ElementPlus, { locale: zhCn })
```

按需引入时没有 `app.use` 这一步，改用配置组件包裹根组件：

```vue
<script setup>
import zhCn from 'element-plus/es/locale/lang/zh-cn'
</script>

<template>
  <el-config-provider :locale="zhCn">
    <App />
  </el-config-provider>
</template>
```

### 2.6 验证安装结果

在 `App.vue` 中放一个按钮，作为最小验证：

```vue
<template>
  <el-button type="primary">测试按钮</el-button>
</template>
```

根据渲染结果可反推问题所在：

| 页面现象 | 根因 | 处理 |
| --- | --- | --- |
| 显示带蓝色背景的按钮 | 安装成功 | 无需处理 |
| 直接显示 `<el-button>` 文字 | 组件未注册 | 检查 `app.use(ElementPlus)` 或按需插件配置 |
| 按钮结构正确但无样式 | CSS 未引入 | 检查 `element-plus/dist/index.css` |
| 控制台提示未知自定义元素 | 同「组件未注册」 | 同上 |

> [!warning] 按需引入下样式仍缺失
> 使用了 `ElMessage`、`ElMessageBox` 这类**函数式调用**的组件时，插件可能识别不到样式依赖。此时需手动补充引入对应样式文件，或在 `AutoImport` 配置中显式声明。

---

## 三、表格组件

**本章目录**

- [[#3.1 最小可用示例]]
- [[#3.2 常用属性]]
- [[#3.3 自定义列内容]]
- [[#3.4 常见易错点]]

### 3.1 最小可用示例

表格由 `el-table` 与若干 `el-table-column` 组合而成：外层绑定数据源，内层逐列声明字段映射。

```vue
<script setup>
import { ref } from 'vue'

const tableData = ref([
  { id: 1, name: '张三', age: 18, address: '北京市朝阳区' },
  { id: 2, name: '李四', age: 24, address: '上海市浦东新区' }
])
</script>

<template>
  <el-table :data="tableData" border stripe style="width: 100%">
    <el-table-column prop="id" label="编号" width="80" />
    <el-table-column prop="name" label="姓名" width="120" />
    <el-table-column prop="age" label="年龄" width="80" />
    <el-table-column prop="address" label="地址" />
  </el-table>
</template>
```

关键点在于 `prop` 与数据对象的**字段名严格对应**。表格不做任何字段推断，`prop` 写错即该列为空，且不报错。

### 3.2 常用属性

表格整体属性控制外观与行为，列属性控制单列呈现。

`el-table` 的主要属性：

| 属性 | 类型 | 作用 |
| --- | --- | --- |
| `data` | Array | 数据源，必须为响应式数组 |
| `border` | Boolean | 显示纵向边框 |
| `stripe` | Boolean | 斑马纹 |
| `height` | Number / String | 固定高度，表头固定、表体滚动 |
| `max-height` | Number / String | 最大高度，超出后表体滚动 |
| `row-key` | String / Function | 行唯一标识，配合展开行与树形数据 |
| `highlight-current-row` | Boolean | 点击行高亮 |
| `empty-text` | String | 空数据提示文案 |

`el-table-column` 的主要属性：

| 属性 | 作用 |
| --- | --- |
| `prop` | 对应数据对象的字段名 |
| `label` | 表头文字 |
| `width` | 固定列宽 |
| `min-width` | 最小列宽，剩余空间按比例分配 |
| `fixed` | 固定列（`left` / `right`），横向滚动时不动 |
| `align` | 对齐方式（`left` / `center` / `right`） |
| `sortable` | 是否可排序 |
| `type` | 特殊列：`selection`（多选）、`index`（序号）、`expand`（展开） |
| `formatter` | 单元格内容格式化函数 |

列宽的取舍有实际经验：**纯展示列用 `min-width`，操作列与状态列用 `width`**。全部写死 `width` 时，宽屏下表格右侧会留下空白；全部用 `min-width` 时，内容长的列会挤压其他列。

### 3.3 自定义列内容

`prop` 只能渲染纯文本。需要按钮、标签、状态映射时，用作用域插槽接管单元格渲染：

```vue
<el-table :data="tableData" border>
  <el-table-column prop="name" label="姓名" />

  <!-- 状态列：把数值映射为标签 -->
  <el-table-column label="状态" width="100">
    <template #default="scope">
      <el-tag :type="scope.row.age >= 18 ? 'success' : 'info'">
        {{ scope.row.age >= 18 ? '成年' : '未成年' }}
      </el-tag>
    </template>
  </el-table-column>

  <!-- 操作列：传入当前行数据 -->
  <el-table-column label="操作" width="160" fixed="right">
    <template #default="scope">
      <el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
      <el-button size="small" type="danger" @click="handleDelete(scope.$index)">
        删除
      </el-button>
    </template>
  </el-table-column>
</el-table>
```

插槽参数 `scope` 提供两个常用字段：`scope.row` 是当前行数据对象，`scope.$index` 是当前行索引。**操作列务必传 `scope.row` 而非索引**——分页或排序后索引会变，按索引定位会改错数据。

### 3.4 常见易错点

| 现象 | 根因 | 处理 |
| --- | --- | --- |
| 数据变了表格不变 | 数据源非响应式，或整体替换了普通变量 | 用 `ref` 并改 `.value` |
| 某列始终为空 | `prop` 与字段名不一致 | 核对大小写与拼写 |
| 加了 `border` 后错位 | 列宽之和超出容器 | 用 `min-width` 替代部分 `width` |
| 删除后行错乱 | 未设 `row-key` | 指定唯一字段 |
| 上千行卡顿 | 一次性渲染全部行 | 分页，或改用虚拟滚动表格 |

> [!note] 表格的渲染代价
> `el-table` 会为每个单元格创建真实 DOM。行数与列数相乘后节点数迅速上升，数千行级别会出现明显卡顿。这不是配置问题，而是实现方式的固有代价——**分页是首选解法**，虚拟滚动（`el-table-v2`）适用于必须一次展示大量数据的场景，但它的 API 与 `el-table` 不兼容，需重写。

---

## 四、分页组件

**本章目录**

- [[#4.1 最小可用示例]]
- [[#4.2 常用属性与事件]]
- [[#4.3 与表格联动]]
- [[#4.4 常见易错点]]

### 4.1 最小可用示例

```vue
<script setup>
import { ref } from 'vue'

const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
</script>

<template>
  <el-pagination
    v-model:current-page="currentPage"
    v-model:page-size="pageSize"
    :page-sizes="[10, 20, 50, 100]"
    :total="total"
    layout="total, sizes, prev, pager, next, jumper"
    background
    @size-change="handleSizeChange"
    @current-change="handleCurrentChange"
  />
</template>
```

`layout` 决定显示哪些部件，用逗号分隔。常用取值：`total`（总条数）、`sizes`（每页条数选择器）、`prev`（上一页）、`pager`（页码）、`next`（下一页）、`jumper`（跳转输入框）。

### 4.2 常用属性与事件

| 属性 / 事件 | 类型 | 作用 |
| --- | --- | --- |
| `v-model:current-page` | Number | 当前页码，双向绑定 |
| `v-model:page-size` | Number | 每页条数，双向绑定 |
| `page-sizes` | Array | 可选每页条数列表 |
| `total` | Number | 总条目数，用于计算总页数 |
| `layout` | String | 显示部件及顺序 |
| `background` | Boolean | 页码按钮带背景色 |
| `hide-on-single-page` | Boolean | 仅一页时隐藏 |
| `@current-change` | 事件 | 页码变化，参数为新页码 |
| `@size-change` | 事件 | 每页条数变化，参数为新条数 |

`total` 是唯一**必须提供**的属性。不传时组件无法算出总页数，页码区会显示异常——即便数据本身正确。

### 4.3 与表格联动

分页与表格的配合有两种模式，选择依据是数据量：

| 模式 | 数据来源 | 适用 | 代价 |
| --- | --- | --- | --- |
| 前端分页 | 一次请求全部数据，本地切片 | 数据量小（数百条内） | 首屏传输量大 |
| 后端分页 | 每次翻页重新请求，服务端返回当前页 | 数据量大 | 每次翻页一次网络往返 |

**前端分页**用计算属性切片，无需额外请求：

```javascript
import { computed, ref } from 'vue'

const allData = ref([])
const currentPage = ref(1)
const pageSize = ref(10)

// 只渲染当前页的切片
const pageData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return allData.value.slice(start, start + pageSize.value)
})

const total = computed(() => allData.value.length)
```

**后端分页**在页码或条数变化时重新拉取：

```javascript
async function fetchList() {
  const res = await axios.get('/api/users', {
    params: { page: currentPage.value, size: pageSize.value }
  })
  tableData.value = res.data.records
  total.value = res.data.total
}

function handleCurrentChange(page) {
  currentPage.value = page
  fetchList()
}

function handleSizeChange(size) {
  pageSize.value = size
  currentPage.value = 1   // 条数变化后回到第一页
  fetchList()
}
```

`handleSizeChange` 中重置页码这一步不能省：选择更大的条数后，原页码可能已超出新的总页数，导致请求返回空列表。

### 4.4 常见易错点

| 现象 | 根因 |
| --- | --- |
| 点击页码无反应 | 写成 `:current-page` 而非 `v-model:current-page`，只读不写 |
| 总页数始终为 1 | 未传 `total`，或 `total` 是普通变量而非响应式 |
| 切换条数后列表为空 | 未重置 `current-page`，页码越界 |
| 页码变了但表格没变 | 只改了页码，未触发数据请求或未更新 `tableData` |

> [!tip] 分页的单一数据源原则
> `total`、`currentPage`、`pageSize` 三个状态应集中在同一处管理。若父组件与子组件各持一份，会出现「页码显示第 3 页、实际数据是第 1 页」这类难以定位的错位。

---

## 五、对话框组件

**本章目录**

- [[#5.1 最小可用示例]]
- [[#5.2 显隐控制方式]]
- [[#5.3 常用属性]]
- [[#5.4 与表格联动的完整流程]]

### 5.1 最小可用示例

```vue
<script setup>
import { ref } from 'vue'

const dialogVisible = ref(false)
</script>

<template>
  <el-button type="primary" @click="dialogVisible = true">打开</el-button>

  <el-dialog v-model="dialogVisible" title="新增用户" width="500">
    <p>这里是对话框内容</p>

    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="dialogVisible = false">确定</el-button>
    </template>
  </el-dialog>
</template>
```

`el-dialog` 的显隐完全由 `v-model` 绑定的布尔值驱动：代码改值 → 弹窗开合；点击遮罩或关闭按钮 → 布尔值被改回。因此**不要用 `v-if` 配合另一个变量控制弹窗**，两套状态必然打架。

### 5.2 显隐控制方式

三种常见控制手段，按复杂度递增：

- **`v-model` 双向绑定**：默认方式，满足绝大多数需求
- **`before-close` 拦截**：接收 `done` 回调，用于「有未保存内容，确认关闭」场景
- **手动调用方法**：通过模板引用拿到组件实例，调用内部方法（较少用，优先选前两者）

`before-close` 的典型写法：

```javascript
function handleBeforeClose(done) {
  if (!hasUnsavedChanges.value) {
    done()          // 直接关闭
    return
  }
  ElMessageBox.confirm('内容未保存，确定关闭？', '提示', {
    type: 'warning'
  }).then(() => done()).catch(() => {})   // 取消则什么都不做
}
```

### 5.3 常用属性

| 属性 | 类型 | 作用 |
| --- | --- | --- |
| `v-model` | Boolean | 显隐状态，必需 |
| `title` | String | 标题文字 |
| `width` | String / Number | 宽度，默认 50% |
| `top` | String | 距顶部距离，默认 15vh |
| `fullscreen` | Boolean | 全屏显示 |
| `close-on-click-modal` | Boolean | 点击遮罩是否关闭，默认 true |
| `close-on-press-escape` | Boolean | 按 Esc 是否关闭，默认 true |
| `show-close` | Boolean | 是否显示右上角关闭按钮 |
| `destroy-on-close` | Boolean | 关闭时是否销毁内容，默认 false |
| `draggable` | Boolean | 是否可拖拽移动 |

配套事件按触发时机分为两组：`open` / `opened` 对应打开中与打开完成，`close` / `closed` 对应关闭中与关闭完成。需要在弹窗动画结束后做操作（如聚焦输入框），用 `opened`。

> [!warning] destroy-on-close 默认是 false
> 关闭弹窗只是隐藏，**内容组件并未销毁**。表单里上一次输入的值、校验的红字提示都还留着，再次打开会看到旧数据。这是弹窗表单最高频的问题。
> 两种解法：给弹窗加 `destroy-on-close`，或在 `@closed` 时手动调用 `formRef.value.resetFields()`。后者更可控，因为它能保留组件的其他状态。

### 5.4 与表格联动的完整流程

「点击行内编辑 → 弹窗回填 → 修改 → 提交 → 刷新列表」是后台系统最典型的交互。整条链路的时序如下：

```mermaid
sequenceDiagram
    participant U as 用户
    participant T as 表格
    participant D as 对话框
    participant F as 表单
    U->>T: 点击行内"编辑"
    T->>D: 置 dialogVisible 为 true
    T->>F: 用 scope.row 回填 form
    U->>F: 修改字段
    F-->>F: v-model 同步到 form 对象
    U->>D: 点击"确定"
    D->>F: 调用 validate()
    F-->>D: 校验通过
    D->>T: 提交请求并刷新列表
    D->>D: 置 dialogVisible 为 false
```

对应实现要点有三处：

1. **回填要用拷贝**，不能直接 `form.value = scope.row`，否则表单修改会实时污染表格行数据，取消后也无法还原
2. **校验前置**，点「确定」先 `validate()`，通过后才发请求
3. **关闭后清理**，提交成功再关闭，并重置表单状态

```javascript
const form = ref({})
const isEdit = ref(false)

function handleEdit(row) {
  // 浅拷贝即可，字段均为基本类型
  form.value = { ...row }
  isEdit.value = true
  dialogVisible.value = true
}

async function handleSubmit() {
  await formRef.value.validate()          // 校验失败会抛出，后续不执行
  await axios.post('/api/users', form.value)
  dialogVisible.value = false
  fetchList()
}
```

> [!note] 为什么必须拷贝
> `scope.row` 是表格数据数组中的**同一个对象引用**。直接赋值给 `form` 后，输入框的每次输入都通过 `v-model` 写回该对象，表格会同步变化——用户在弹窗里改到一半点取消，表格里的数据已经被改掉了。

---

## 六、表单组件

**本章目录**

- [[#6.1 基本结构]]
- [[#6.2 数据采集与双向绑定]]
- [[#6.3 校验规则配置]]
- [[#6.4 数据提交]]
- [[#6.5 常见易错点]]

### 6.1 基本结构

表单是三层嵌套：`el-form` 提供数据与规则上下文，`el-form-item` 承载单个字段的标签与校验，内部放具体控件。

```vue
<template>
  <el-form :model="form" :rules="rules" label-width="100px">
    <el-form-item label="用户名" prop="username">
      <el-input v-model="form.username" placeholder="请输入用户名" />
    </el-form-item>

    <el-form-item label="密码" prop="password">
      <el-input v-model="form.password" type="password" show-password />
    </el-form-item>

    <el-form-item label="性别" prop="gender">
      <el-radio-group v-model="form.gender">
        <el-radio value="male">男</el-radio>
        <el-radio value="female">女</el-radio>
      </el-radio-group>
    </el-form-item>

    <el-form-item>
      <el-button type="primary" @click="submit">提交</el-button>
      <el-button @click="reset">重置</el-button>
    </el-form-item>
  </el-form>
</template>
```

三个绑定缺一不可：`el-form` 上的 `:model` 提供数据、`:rules` 提供规则，`el-form-item` 上的 `prop` 把字段与规则**关联**起来。少任何一个，该字段的校验都不生效。

> [!note] 单选与多选框的属性名已变更
> 上例中 `el-radio` 用 `value` 指定选中值。Element Plus 2.6 之前的版本写作 `label`，旧教程与旧代码普遍是后者。若照抄后出现「选项显示正常但选中值不对」，先检查该属性名——`label` 现在只负责显示文字。

### 6.2 数据采集与双向绑定

数据采集靠 `v-model`：控件与 `form` 对象的字段双向同步，用户输入即写入 `form`，代码改 `form` 即回显到控件。

```javascript
import { reactive } from 'vue'

const form = reactive({
  username: '',
  password: '',
  gender: 'male'
})
```

两种状态声明方式都可用，差异只体现在访问写法上：

| 方式 | 声明 | 访问 | 适用 |
| --- | --- | --- | --- |
| `reactive` | `reactive({ ... })` | `form.username` | 表单字段固定、不整体替换 |
| `ref` | `ref({ ... })` | `form.value.username` | 需要整体重置或替换 |

表单场景更常用 `reactive`：字段通过 `v-model="form.username"` 绑定，模板里不必写 `.value`，可读性更好。

> [!note] 表单字段必须在初始对象中声明
> 只写 `v-model="form.nickname"` 而在初始对象里没有 `nickname`，Vue 3 虽然能追踪新属性，但校验规则与 `resetFields` 的行为会不可预期。**先把所有字段在初始值里列全**，是避免这类问题的唯一可靠做法。

### 6.3 校验规则配置

`rules` 是一个普通对象，键为字段名，值为规则数组。数组内多条规则会依次执行。

```javascript
const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 10, message: '长度为 3 到 10 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { pattern: /^\d{6,}$/, message: '至少 6 位数字', trigger: 'blur' }
  ],
  gender: [
    { required: true, message: '请选择性别', trigger: 'change' }
  ]
}
```

常用规则类型：

| 配置项 | 作用 | 适用控件 |
| --- | --- | --- |
| `required` | 必填校验 | 全部 |
| `min` / `max` | 长度或数值范围 | `input` / `input-number` |
| `type` | 类型校验（`email`、`number`、`url`、`array`） | 视类型而定 |
| `pattern` | 正则校验 | `input` |
| `validator` | 自定义校验函数 | 全部（处理业务逻辑） |

`trigger` 决定触发时机，两者常配合使用：输入框用 `blur`（失焦时校验，避免边打字边报错），选择类控件用 `change`（选中即校验）。需要两种都触发时写数组 `['blur', 'change']`。

自定义校验用于规则表达不了的场景，例如「确认密码必须与密码一致」：

```javascript
const validateConfirm = (rule, value, callback) => {
  if (value !== form.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()   // 必须调用，否则校验流程挂起
  }
}
```

### 6.4 数据提交

提交流程分三步：拦截默认行为、执行校验、通过后发请求。

```mermaid
flowchart LR
    A["点击提交"] --> B["validate()"]
    B --> C{"校验通过"}
    C -->|否| D["显示错误提示<br/>流程终止"]
    C -->|是| E["组装数据发请求"]
    E --> F["提示成功并关闭弹窗"]
```

`validate()` 返回 Promise，推荐用 `async` / `await` 书写，失败时抛异常即可中断后续逻辑：

```javascript
const formRef = ref()

async function submit() {
  try {
    await formRef.value.validate()
  } catch (err) {
    // 校验失败，err 为各字段的错误信息对象
    return
  }
  await axios.post('/api/users', form)
  ElMessage.success('提交成功')
}
```

若表单在原生 `form` 标签内，需用 `@submit.prevent` 阻止默认提交，避免页面刷新：

```vue
<el-form :model="form" :rules="rules" @submit.prevent="submit">
```

重置用 `resetFields()`，它会将字段恢复为**初始值**并清除校验提示：

```javascript
function reset() {
  formRef.value.resetFields()
}
```

> [!warning] resetFields 不是清空
> `resetFields()` 恢复的是 `el-form-item` 首次渲染时记录的初始值，而非空字符串。若初始值里 `gender` 是 `'male'`，重置后仍是 `'male'`。想真正清空，需手动逐字段赋空值，或用 `clearValidate()` 只清提示不清数据。

### 6.5 常见易错点

| 现象 | 根因 | 处理 |
| --- | --- | --- |
| 校验完全不触发 | `el-form` 未绑定 `:model` | 补上 `:model="form"` |
| 某个字段不校验 | `el-form-item` 漏写 `prop` 或与字段名不一致 | 核对 `prop` 与 `rules` 的键 |
| 输入框打不进字 | `v-model` 绑定到未声明字段，或表单被禁用 | 补全初始字段、检查 `disabled` |
| 重置后数据没变 | 未设 `prop`，或初始值在挂载后被改过 | 补 `prop`，初始值只定义一次 |
| 提交拿到旧值 | 组合式中读了 `form` 而非 `form.value` | 检查 `.value` |
| 自定义校验一直不结束 | `validator` 内某分支未调用 `callback` | 确保所有分支都回调 |

> [!tip] 排查校验问题的顺序
> 按「`:model` 是否绑定 → `prop` 是否写了 → `prop` 与规则键是否一致 → `trigger` 是否匹配控件类型」四步检查，可覆盖绝大多数校验失效的情况。这四步是链式的，前一步不成立，后一步必然失效。

---

## 七、布局容器

**本章目录**

- [[#7.1 Container 布局容器]]
- [[#7.2 Layout 栅格布局]]
- [[#7.3 响应式断点]]
- [[#7.4 两种布局的取舍]]

### 7.1 Container 布局容器

`el-container` 系列用于搭建页面的**整体骨架**，包含四个部件：`el-header`、`el-aside`、`el-main`、`el-footer`。

```vue
<template>
  <el-container style="height: 100vh">
    <el-aside width="200px">侧边栏</el-aside>

    <el-container>
      <el-header height="60px">顶部栏</el-header>
      <el-main>主内容区</el-main>
      <el-footer height="40px">底部</el-footer>
    </el-container>
  </el-container>
</template>
```

排列方向由**子元素**决定，这是该组件唯一需要记住的规则：

```mermaid
flowchart TD
    A["el-container"] --> B{"直接子元素中<br/>是否含 el-header 或 el-footer"}
    B -->|是| C["垂直排列<br/>子元素纵向堆叠"]
    B -->|否| D["水平排列<br/>子元素横向并排"]
```

因此「侧边栏 + 主内容」这种左右结构，外层 `el-container` 不含 header/footer，默认水平排列；内层需要纵向堆叠，就显式放入 `el-header`。若结构不符预期，先检查子元素构成，而不是去调 CSS。

常用属性只有两个：`el-aside` 的 `width`（默认 300px，通常需显式设置）与 `el-header` / `el-footer` 的 `height`（默认 60px）。

### 7.2 Layout 栅格布局

`el-row` 与 `el-col` 用于**内容区内部**的行列划分，采用 24 栅格制：一行总宽 24 份，`span` 指定每列占几份。

```vue
<template>
  <!-- gutter 控制列间距，单位 px -->
  <el-row :gutter="20">
    <el-col :span="8"><div class="box">8 份</div></el-col>
    <el-col :span="8"><div class="box">8 份</div></el-col>
    <el-col :span="8"><div class="box">8 份</div></el-col>
  </el-row>

  <!-- offset 控制左侧偏移 -->
  <el-row :gutter="20">
    <el-col :span="6" :offset="6"><div class="box">偏移 6 份</div></el-col>
    <el-col :span="6"><div class="box">紧接其后</div></el-col>
  </el-row>
</template>
```

核心约束只有一条：**同一行内 `span` 之和超过 24 会换行**。想让三列等分就都用 8，四列等分就都用 6。出现意外换行时，先算一遍 `span` 之和。

`gutter` 的实现方式是在列上加减内边距与负外边距，因此**列内的直接子元素需要是块级元素**，否则间距表现会不正常。

### 7.3 响应式断点

`el-col` 支持按屏幕宽度指定不同的 `span`，实现响应式布局。断点定义如下：

| 断点 | 尺寸条件 | 典型设备 |
| --- | --- | --- |
| `xs` | 小于 768px | 手机 |
| `sm` | 大于等于 768px | 平板竖屏 |
| `md` | 大于等于 992px | 平板横屏 / 小笔记本 |
| `lg` | 大于等于 1200px | 常规桌面显示器 |
| `xl` | 大于等于 1920px | 大屏 |

写法是同时声明多个断点的 `span`，浏览器宽度落在哪个区间就用哪一档：

```vue
<el-row :gutter="20">
  <!-- 手机满宽、平板两列、桌面四列 -->
  <el-col :xs="24" :sm="12" :md="12" :lg="6">
    <div class="box">卡片</div>
  </el-col>
</el-row>
```

未声明的断点会**向上继承**较小断点的取值。只写 `:xs="24" :lg="6"` 时，`sm` 与 `md` 会沿用 `xs` 的 24，而不是 `lg` 的 6。

### 7.4 两种布局的取舍

两套布局解决不同层次的问题，不是替代关系：

| 对比项 | Container 布局 | Layout 栅格 |
| --- | --- | --- |
| 解决的问题 | 页面整体框架分区 | 内容区内的行列划分 |
| 布局模型 | Flex 容器，方向由子元素决定 | 24 栅格，按份数分配宽度 |
| 响应式能力 | 无内置断点 | 内置五档断点 |
| 典型位置 | 页面最外层 | 页面内部任意内容块 |

实际项目中两者组合使用：外层用 `el-container` 搭出侧边栏与主体的框架，主体内的表单区、卡片区再用 `el-row` / `el-col` 划分。

> [!tip] 何时不该用栅格
> 单个元素居中、等间距列表、纵向排列这类简单需求，直接用 CSS Flex 更直接。栅格的价值在于**多列按比例分配且需要响应式切换**，为两个元素套一层 `el-row` 反而增加理解成本。

---

## 八、速查表与自测

**本章目录**

- [[#8.1 速查表]]
- [[#8.2 自测问题]]

### 8.1 速查表

**安装与配置**

| 目标 | 操作 |
| --- | --- |
| 安装组件库 | `npm install element-plus` |
| 安装按需插件 | `npm install -D unplugin-vue-components unplugin-auto-import` |
| 完整引入 | `app.use(ElementPlus)` + 引入 `index.css` |
| 中文化 | `app.use(ElementPlus, { locale: zhCn })` |

**核心组件关键绑定**

| 组件 | 必须绑定的属性 | 核心事件 |
| --- | --- | --- |
| `el-table` | `:data` | `@selection-change`、`@row-click` |
| `el-table-column` | `prop` + `label` | — |
| `el-pagination` | `v-model:current-page`、`:total` | `@current-change`、`@size-change` |
| `el-dialog` | `v-model` | `@open` / `@opened` / `@closed` |
| `el-form` | `:model` + `:rules` | — |
| `el-form-item` | `prop`（与字段名、规则键一致） | — |

**高频易错点速览**

| 易错点 | 正确做法 |
| --- | --- |
| 弹窗重开数据残留 | 加 `destroy-on-close` 或 `@closed` 时 `resetFields()` |
| 表单校验不生效 | 检查 `:model`、`prop`、规则键三者是否对应 |
| 分页点击无反应 | 用 `v-model:current-page`，不是 `:current-page` |
| 编辑弹窗污染表格 | 回填时用 `{ ...row }` 拷贝 |
| 表格数据不刷新 | 数据源必须是 `ref` 并改 `.value` |
| 栅格意外换行 | 同行 `span` 之和不超过 24 |

### 8.2 自测问题

1. Element Plus 与 Element UI 在 Vue 版本、双向绑定写法、插槽写法上各有什么差异？
2. `npm install element-plus` 之后为什么页面仍显示未识别的标签？
3. 完整引入与按需引入的取舍依据是什么？按需引入需要配置哪两个插件？
4. 按需引入模式下，如何把组件语言改为中文？
5. `el-table` 的 `prop` 与数据字段名不一致时会出现什么现象？是否报错？
6. 为什么操作列应传 `scope.row` 而不是 `scope.$index`？
7. `el-pagination` 不传 `total` 会发生什么？为什么切换每页条数后要重置页码？
8. `destroy-on-close` 的默认值是什么？不开启会导致什么问题？有哪两种解法？
9. 编辑弹窗回填时，为什么必须对 `scope.row` 做拷贝？
10. `el-form` 上的 `:model`、`:rules` 与 `el-form-item` 上的 `prop` 三者是什么关系？缺一个会怎样？
11. `resetFields()` 是清空数据还是恢复初始值？两者有何区别？
12. `el-container` 的排列方向由什么决定？「侧边栏 + 主内容」结构该如何嵌套？
