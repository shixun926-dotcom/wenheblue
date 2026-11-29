## 目录

- [[#一、事件监听语法]]
    - [[#两种绑定方式对比]]
- [[#二、常见事件]]
    - [[#1. 鼠标事件]]
    - [[#2. 键盘事件]]
    - [[#3. 焦点事件]]
    - [[#4. 表单事件]]
    - [[#事件对象 event]]
- [[#三、JavaScript 模块化]]
    - [[#1. 使用前提]]
    - [[#2. 导出 export]]
    - [[#3. 导入 import]]
    - [[#export 与 import 对照表]]

---

## 一、事件监听语法

**基本语法：**

```javascript
事件源.addEventListener('事件类型', 事件触发执行的函数)
```

**示例：**

```javascript
const btn = document.querySelector('button')

// 事件源：btn；事件类型：click；回调函数：匿名函数
btn.addEventListener('click', function () {
  console.log('按钮被点击了')
})

// 也可以使用箭头函数
btn.addEventListener('click', () => {
  console.log('按钮被点击了')
})
```

### 两种绑定方式对比

| 特性 | addEventListener（推荐） | onclick（早期写法） |
| --- | --- | --- |
| 语法 | `元素.addEventListener('click', fn)` | `元素.onclick = fn` |
| 多次绑定同一事件 | 都可以生效，按绑定顺序依次执行 | 只执行最后一个，前面的会被覆盖 |
| 是否支持事件捕获 | 支持（第三个参数 `true`） | 不支持 |
| 事件解绑 | `removeEventListener()` | `元素.onclick = null` |
| 适用场景 | 现代标准写法，优先使用 | 简单场景、老代码 |

> [!note] 补充
> `addEventListener` 的第三个参数可传入对象，如 `{ once: true }` 表示事件只触发一次后自动解绑；`{ capture: true }` 表示在捕获阶段触发。

---

## 二、常见事件

### 1. 鼠标事件

| 事件名 | 触发时机 |
| --- | --- |
| `click` | 鼠标点击（按下并抬起）时触发 |
| `mouseenter` | 鼠标移入元素时触发（不冒泡） |
| `mouseleave` | 鼠标移出元素时触发（不冒泡） |
| `mouseover` | 鼠标移入元素或子元素时触发（会冒泡） |
| `mouseout` | 鼠标移出元素或子元素时触发（会冒泡） |
| `mousedown` / `mouseup` | 鼠标按下 / 抬起时触发 |
| `mousemove` | 鼠标在元素内移动时持续触发 |

```javascript
box.addEventListener('mouseenter', () => {
  box.style.backgroundColor = 'skyblue'
})
box.addEventListener('mouseleave', () => {
  box.style.backgroundColor = ''
})
```

> [!tip] mouseenter 与 mouseover 的区别
> `mouseenter` 在移入元素本身时触发，移入其子元素不会重复触发；`mouseover` 会在经过子元素时反复触发。做悬停效果通常用 `mouseenter` / `mouseleave`。

### 2. 键盘事件

| 事件名 | 触发时机 |
| --- | --- |
| `keydown` | 键盘按键**按下**时触发（按住会持续触发） |
| `keyup` | 键盘按键**抬起**时触发 |
| `keypress` | 按下字符键时触发（已废弃，不推荐使用） |

```javascript
document.addEventListener('keydown', (e) => {
  console.log('按下的键：', e.key)   // 如 'a'、'Enter'
  console.log('键码：', e.keyCode)   // 如 65
})
```

### 3. 焦点事件

| 事件名 | 触发时机 |
| --- | --- |
| `focus` | 元素**获得焦点**时触发（不冒泡） |
| `blur` | 元素**失去焦点**时触发（不冒泡） |
| `focusin` | 获得焦点时触发（会冒泡） |
| `focusout` | 失去焦点时触发（会冒泡） |

```javascript
const input = document.querySelector('input')
input.addEventListener('focus', () => {
  input.style.borderColor = 'green'
})
input.addEventListener('blur', () => {
  input.style.borderColor = ''
})
```

### 4. 表单事件

| 事件名 | 触发时机 |
| --- | --- |
| `input` | 用户**输入**内容时实时触发 |
| `change` | 内容改变且失去焦点时触发（如 select、checkbox） |
| `submit` | 表单**提交**时触发 |
| `reset` | 表单被重置时触发 |

```javascript
// 输入实时触发
input.addEventListener('input', (e) => {
  console.log('当前输入：', e.target.value)
})

// 表单提交
form.addEventListener('submit', (e) => {
  e.preventDefault()   // 阻止表单默认提交（刷新页面）
  console.log('表单已提交')
})
```

> [!warning] 注意
> `submit` 事件要绑定在 `<form>` 标签上，而不是提交按钮上；若要阻止默认跳转，需调用 `e.preventDefault()`。

### 事件对象 event

回调函数的参数 `e`（或 `event`）是事件对象，常用属性：

| 属性 / 方法 | 说明 |
| --- | --- |
| `e.target` | 真正触发事件的元素 |
| `e.currentTarget` | 绑定事件的元素（等价于回调中的 `this`） |
| `e.type` | 事件类型，如 `'click'` |
| `e.key` | 键盘事件按下的键 |
| `e.preventDefault()` | 阻止默认行为 |
| `e.stopPropagation()` | 阻止事件冒泡 |

---

## 三、JavaScript 模块化

现代 JS 使用 ES Module 语法实现模块化，让代码拆分到不同文件、按需导入导出。

### 1. 使用前提

在 HTML 中引入模块化 JS 时，`<script>` 标签**必须声明 `type="module"`**：

```html
<script type="module" src="./main.js"></script>
```

> [!note] 说明
> - 声明为 module 后，脚本自动处于严格模式，且拥有独立的模块作用域。
> - 模块化 JS 需通过服务器访问（http/https），直接双击本地文件用 `file://` 打开会因跨域被拦截。

### 2. 导出 export

**方式一：命名导出（可导出多个）**

```javascript
// utils.js
export const PI = 3.14
export function add(a, b) {
  return a + b
}
```

**方式二：默认导出（一个模块只能有一个）**

```javascript
// math.js
export default function multiply(a, b) {
  return a * b
}
```

### 3. 导入 import

**导入命名导出**（名字必须一致，可用 `as` 重命名）：

```javascript
import { PI, add } from './utils.js'
console.log(add(1, 2))   // 3
```

**导入默认导出**（名字可自定义）：

```javascript
import multiply from './math.js'
console.log(multiply(2, 3))   // 6
```

**整体导入：**

```javascript
import * as utils from './utils.js'
console.log(utils.PI)      // 3.14
console.log(utils.add(1, 2))
```

### export 与 import 对照表

| 项 | 命名导出 | 默认导出 |
| --- | --- | --- |
| 导出语法 | `export const x = 1` | `export default xxx` |
| 数量限制 | 一个模块可有多个 | 一个模块只能有一个 |
| 导入语法 | `import { x } from './a.js'` | `import 任意名 from './a.js'` |
| 导入名称 | 必须与导出名一致（可用 `as` 改名） | 可任意命名 |
| 典型用途 | 工具函数集合 | 模块的主功能 |

> [!tip] 小结
> - `addEventListener` 是标准事件绑定方式，支持多次绑定和解绑，优先使用。
> - 常见事件分为：鼠标、键盘、焦点、表单四类，注意 `mouseenter/mouseover`、`focus/blur` 的差异。
> - 模块化 JS 需 `type="module"` 声明，通过 `export` 导出、`import` 导入，区分命名导出与默认导出。

