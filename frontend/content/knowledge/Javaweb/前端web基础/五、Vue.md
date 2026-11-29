## 目录

- [[#一、Vue 快速入门]]
    - [[#1. 什么是 Vue]]
    - [[#2. 准备工作]]
    - [[#3. 数据驱动视图]]
- [[#二、Vue 常用指令]]
    - [[#1. v-for]]
    - [[#2. v-bind]]
    - [[#3. v-if & v-show]]
    - [[#4. v-model]]
    - [[#5. v-on]]
- [[#三、指令速查表]]
- [[#四、Vue 生命周期]]
    - [[#1. 生命周期钩子]]
    - [[#2. 典型应用]]
- [[#五、学习建议]]

---

## 一、Vue 快速入门

### 1. 什么是 Vue

- **Vue** 是一套用于构建用户界面的**渐进式 JavaScript 框架**。
- 所谓"渐进式"，是指 Vue 可以按需引入——既可以只在页面的某个局部使用，也可以配合路由、状态管理构建完整的大型应用。

**框架的优缺点**

| 维度 | 说明 |
| --- | --- |
| 优点 | 数据驱动视图，无需手动操作 DOM；组件化开发，复用性强；生态完善（Vue Router、Pinia 等）；上手门槛低，中文文档友好 |
| 缺点 | 双向绑定在超大数据量下有一定性能开销；生态相对 React 略小；深度定制能力不如 React 灵活 |

**Vue 的框架特点**

- **声明式渲染**：只关心"数据是什么"，不关心"如何渲染"。
- **响应式系统**：数据变化时，视图自动更新。
- **组件化**：页面被拆分为可复用的组件。
- **虚拟 DOM**：通过 diff 算法减少真实 DOM 操作，提升性能。

---

### 2. 准备工作

使用 Vue 的一般流程为三步：

1. **引入 Vue 模块**
2. **创建 Vue 的应用实例**
3. **定义元素 div，交给 Vue 控制**

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Vue 入门</title>
</head>
<body>
    <!-- 3. 定义元素 div，交给 Vue 控制 -->
    <div id="app">
        {{ message }}
    </div>

    <!-- 1. 引入 Vue 模块 -->
    <script type="module">
        import { createApp } from 'https://unpkg.com/vue@3/dist/vue.esm-browser.js'

        // 2. 创建 Vue 的应用实例
        createApp({
            data() {
                return {
                    message: 'Hello Vue!'
                }
            }
        }).mount('#app')
    </script>
</body>
</html>
```

> Vue 3 通过 ES Module 方式引入，`createApp()` 创建实例，`.mount('#app')` 将实例挂载到指定元素上。

---

### 3. 数据驱动视图

**核心思想**：数据改变 → 视图自动更新，开发者只需维护数据。

**使用步骤**

1. **准备数据**：在 `data()` 中定义数据。
2. **用插值表达式渲染**：在模板中使用 `{{ }}` 输出数据。

```html
<div id="app">
    <p>{{ message }}</p>
    <p>{{ user.name }}</p>
</div>

<script type="module">
    import { createApp } from 'https://unpkg.com/vue@3/dist/vue.esm-browser.js'

    createApp({
        data() {
            return {
                message: 'Hello Vue!',
                user: { name: '张三' }
            }
        }
    }).mount('#app')
</script>
```

**插值表达式 `{{ }}` 的使用限制**

- 必须定义在 **Vue 接管的区域中**（即 `mount()` 挂载的元素及其子元素内）。
- **不能出现在标签内部**（不能作为属性值使用）。

```html
<!-- ✅ 正确：作为标签内容 -->
<p>{{ message }}</p>

<!-- ❌ 错误：作为标签属性值 -->
<p title="{{ message }}"></p>
```

---

## 二、Vue 常用指令

> 指令是带有 `v-` 前缀的特殊属性，用于在模板中完成特定的渲染逻辑。

### 1. v-for

- **作用**：遍历数组、对象等数据，循环渲染元素。
- **语法**：`v-for="(item, index) in 数组"`（对象则为 `(value, key, index)`）。
- **加在哪个标签上**：加在**想要被重复渲染的那个标签**上。

```html
<ul>
    <li v-for="(item, index) in list" :key="index">
        {{ index }} - {{ item }}
    </li>
</ul>
```

**注意**：使用 `v-for` 时建议为每一项绑定唯一的 `:key`，以提升渲染性能、避免状态错乱。

---

### 2. v-bind

- **作用**：动态为 HTML 标签绑定属性值，如 `href`、`src`、`style` 等。
- **语法**：`v-bind:属性名="属性值"`
- **简化**：可以省略 `v-bind`，直接写作 `:属性名="属性值"`。

```html
<!-- 完整写法 -->
<a v-bind:href="url">链接</a>

<!-- 简化写法 -->
<a :href="url">链接</a>

<!-- 绑定 class / style -->
<div :class="{ active: isActive }"></div>
<div :style="{ color: textColor }"></div>
```

---

### 3. v-if & v-show

- **共同作用**：都用于控制元素的显示与隐藏。
- **区别**：

| 对比项 | v-if | v-show |
| --- | --- | --- |
| 实现原理 | 动态创建/销毁 DOM 元素 | 通过 `display: none` 控制 |
| 切换开销 | 较高（有创建销毁成本） | 较低（仅切换样式） |
| 初始渲染 | 条件为假时不渲染 | 始终渲染 |
| 适用场景 | 切换频率低、条件稳定 | 切换频率高 |

```html
<div v-if="flag">v-if 控制</div>
<div v-show="flag">v-show 控制</div>
```

> **口诀**：频繁切换用 `v-show`，条件很少改变用 `v-if`。

---

### 4. v-model

- **作用**：在表单元素上实现**双向数据绑定**（视图 ↔ 数据）。
- **常用标签**：`input`、`textarea`、`select`、`checkbox`、`radio` 等。

```html
<input type="text" v-model="username">
<p>{{ username }}</p>
```

**注意**：`v-model` 中绑定的变量，**必须在 `data` 中定义**，否则数据无法同步。

**v-model 修饰符**

| 修饰符 | 作用 |
| --- | --- |
| `.lazy` | 在 `change` 事件而非 `input` 时同步 |
| `.number` | 自动将输入转为数值类型 |
| `.trim` | 自动去除首尾空格 |

---

### 5. v-on

- **作用**：为 HTML 标签绑定事件（如点击、输入等）。
- **语法**：`v-on:事件名="方法名"`
- **简化**：`@事件名="方法名"`。

```html
<button v-on:click="handleClick">按钮</button>

<!-- 简化写法 -->
<button @click="handleClick">按钮</button>
<button @click="count++">加一</button>
```

**事件修饰符**

| 修饰符 | 作用 |
| --- | --- |
| `.stop` | 阻止事件冒泡 |
| `.prevent` | 阻止默认行为 |
| `.once` | 事件只触发一次 |
| `.self` | 仅当事件在元素自身触发时才执行 |

---

## 三、指令速查表

| 指令 | 作用 | 简写 |
| --- | --- | --- |
| `v-for` | 循环渲染列表 | — |
| `v-bind` | 动态绑定属性 | `:属性名` |
| `v-if` | 条件渲染（创建/销毁） | — |
| `v-show` | 条件渲染（display 切换） | — |
| `v-model` | 表单双向绑定 | — |
| `v-on` | 绑定事件 | `@事件名` |

---


## 四、Vue 生命周期

> 生命周期指 Vue 实例从**创建 → 挂载 → 更新 → 销毁**的整个过程，每个阶段都会触发对应的钩子函数。

### 1. 生命周期钩子

| 阶段 | Vue 3 钩子 | Vue 2 钩子 | 说明 |
| --- | --- | --- | --- |
| 创建 | `beforeCreate` | `beforeCreate` | 实例初始化，数据未代理 |
| 创建 | `created` | `created` | 数据已代理，可访问 `data`，但 DOM 未生成 |
| 挂载 | `beforeMount` | `beforeMount` | 挂载前，模板即将渲染 |
| 挂载 | `mounted` | `mounted` | **DOM 已渲染完成**，可操作 DOM、发请求 |
| 更新 | `beforeUpdate` | `beforeUpdate` | 数据更新，DOM 未重新渲染 |
| 更新 | `updated` | `updated` | DOM 已更新完成 |
| 销毁 | `beforeUnmount` | `beforeDestroy` | 卸载前，实例仍可用 |
| 销毁 | `unmounted` | `destroyed` | 实例已卸载，清理定时器等 |

> **注意**：Vue 3 中 `beforeDestroy` / `destroyed` 更名为 `beforeUnmount` / `unmounted`。

### 2. 典型应用

**（1）`mounted`：发送 Ajax 请求获取初始数据**

```javascript
createApp({
    data() {
        return {
            list: []
        }
    },
    mounted() {
        // DOM 已渲染，适合发起异步请求
        axios.get('/api/users').then(response => {
            this.list = response.data;
        });
    }
}).mount('#app');
```

**（2）`created`：初始化数据**

- 此时 DOM 还未渲染，适合做数据的初始化处理，不适合操作 DOM。

**（3）`beforeUnmount`：清理资源**

```javascript
beforeUnmount() {
    clearInterval(this.timer); // 清除定时器
}
```

> **同理**：生命周期钩子的核心思路是——**在合适的时机做合适的事**。需要 DOM 操作或请求数据用 `mounted`，需要清理资源用 `beforeUnmount`，需要监听数据变化用 `updated`。




## 五、学习建议

- **优先掌握**：插值表达式、`v-for`、`v-bind`、`v-model`、`v-on`，这五个是日常开发使用频率最高的。
- **理解原理**：重点体会"数据驱动视图"的思想，这是 Vue 区别于 jQuery 的核心。
- **注意细节**：`v-if` 与 `v-show` 的取舍、`v-for` 的 `key`、`v-model` 变量的定义位置。



