## 目录

- [[#概念]]
- [[#组成]]
- [[#一、JS 核心语法]]
    - [[#1. 引入方式]]
    - [[#2. 结束符]]
- [[#二、基础语法]]
    - [[#1. 变量]]
    - [[#2. 常量]]
    - [[#3. 输出]]
    - [[#4. var 的缺点]]
- [[#三、数据类型]]
    - [[#1. NaN（Not a Number）]]
    - [[#2. 模板字符串]]
    - [[#3. typeof]]
- [[#四、函数]]
    - [[#介绍]]
    - [[#1. 具名函数]]
    - [[#2. 匿名函数]]
- [[#五、自定义对象]]
- [[#六、JSON]]
    - [[#JSON 与 JS 对象互转]]
- [[#七、DOM]]
    - [[#1. 概念]]
    - [[#2. 作用]]
    - [[#3. 获取 DOM 对象的两种方式]]
    - [[#4. 操作步骤]]
- [[#速记总结]]

---

## 概念

- **是什么**：JavaScript（简称 JS）是一门**跨平台、面向对象的脚本语言**，主要用于给网页添加交互行为。
- **运行环境**：浏览器（内置 JS 引擎，如 V8）或 Node.js。
- **特点**：弱类型、解释型（边解释边执行）、单线程 + 事件循环。

## 组成

| 组成部分 | 全称 | 作用 |
| --- | --- |
| ECMAScript | European Computer Manufacturers Association Script | 规定 JS 的**核心语法**（变量、数据类型、函数等），是标准 |
| DOM | Document Object Model | 文档对象模型，操作**页面元素**的接口 |
| BOM | Browser Object Model | 浏览器对象模型，操作**浏览器窗口**（如 `window`、`location`） |

---

## 一、JS 核心语法

### 1. 引入方式

#### 内部脚本

```html
<script>
    // 引入方式1
    alert('Hello JS');
</script>
```

- 可以定义在任意位置，**从上往下依次执行**。
- 推荐写在 `<body>` 元素末尾，避免 JS 获取不到未渲染的 DOM。

#### 外部脚本

```html
<script src="js/demo.js"></script>
```

- 优点：代码复用、便于维护、可被浏览器缓存。
- 注意：`<script src="...">` 标签内**不能再写 JS 代码**，写了也不会执行。

### 2. 结束符

- JS 中语句以 `;` 结尾，**分号可以省略**，但建议保留，避免解析歧义。
- 一行多条语句时，分号**不可省略**。

---

## 二、基础语法

### 1. 变量

- 使用 `let` 关键字声明变量（**弱类型语言**，变量可以存放不同类型的值）。
- 变量名遵循规则：
  - 只能由字母、数字、下划线 `_`、美元符号 `$` 组成，**数字不可开头**。
  - **严格区分大小写**。
  - 不能使用关键字（如 `let`、`const`、`var` 等）。

### 2. 常量

- 使用 `const` 关键字声明常量，**声明后不可重新赋值**。

```javascript
let a = 10;
a = '字符串';      // 允许：弱类型语言，变量可存放不同类型的值
alert(a);

const b = 20;
b = 30;            // 报错：常量不能重新赋值
alert(b);

let c = '报错后置';
alert(c);          // 报错之后的代码无法执行
```

> **关键结论**：JS 是解释型语言，**一旦某一行报错，之后的代码将不再执行**。

### 3. 输出

| 方式 | 说明 |
| --- | --- |
| `alert()` | 弹出警告框显示内容 |
| `console.log()` | 输出到浏览器控制台（F12 → Console），调试最常用 |
| `document.write()` | 直接输出到 `body` 区域（会覆盖/追加到页面） |

### 4. var 的缺点

| 对比项 | var | let |
| --- | --- | --- |
| 作用域 | 函数级作用域，**没有块级作用域** | 块级作用域 `{}` |
| 变量提升 | 会提升，可先使用后声明 | 不存在提升，必须先声明后使用 |
| 重复声明 | 允许，容易覆盖 | 不允许 |

> 结论：现代开发**推荐使用 `let` / `const`**，避免使用 `var`。

---

## 三、数据类型

| 类型 | 说明 | 示例 |
| --- | --- | --- |
| `number` | 数字（整数、小数、NaN） | `10`、`3.14`、`NaN` |
| `boolean` | 布尔值 | `true`、`false` |
| `null` | 空值，表示"**有值但为空**" | `let a = null;` |
| `undefined` | 未定义，变量声明未赋值 | `let a;` |
| `string` | 字符串，可用单引号、双引号、反引号 | `'abc'`、`` `abc` `` |
| `object` | 对象（含数组、函数等） | `{}`、`[]` |

### 1. NaN（Not a Number）

- 表示一个**非数字**的值，属于 `number` 类型。
- 特点：`NaN !== NaN`，判断需用 `isNaN()`。

```javascript
console.log(typeof NaN);   // "number"
console.log(isNaN(NaN));   // true
```

### 2. 模板字符串

- 使用**反引号** `` ` `` 包裹，支持 `${}` 拼接变量。

```javascript
let name = '张三';
let age = 18;
console.log(`我叫${name}，今年${age}岁`);  // 我叫张三，今年18岁
```

### 3. typeof

- 用于检测变量的数据类型，返回字符串。

```javascript
typeof 10;         // "number"
typeof 'abc';      // "string"
typeof true;       // "boolean"
typeof undefined;  // "undefined"
typeof null;       // "object"（历史遗留 bug）
typeof {};         // "object"
```

---

## 四、函数

### 介绍

函数是**可重复执行的代码块**，用于封装一段功能逻辑。

### 1. 具名函数

```javascript
function add(a, b) {
    return a + b;
}
console.log(add(1, 2));   // 3
```

### 2. 匿名函数

#### 函数表达式

```javascript
let add = function (a, b) {
    return a + b;
};
console.log(add(1, 2));   // 3
```

#### 箭头函数

```javascript
let add = (a, b) => {
    return a + b;
};

// 简写：只有一句 return 时可省略 return 和 {}
let add2 = (a, b) => a + b;
```

> **注意**：箭头函数没有自己的 `this`，`this` 指向**定义时所在作用域**（外层对象），而非调用它的对象。

---

## 五、自定义对象

```javascript
let user = {
    name: '张三',
    age: 18,
    // 普通函数：this 指向当前对象
    sayHi: function () {
        console.log(this.name);
    },
    // 箭头函数：this 不指向当前对象，而指向当前对象的父级
    sayHi2: () => {
        console.log(this.name);   // 无法获取 user.name
    }
};

user.sayHi();    // 张三
user.sayHi2();   // undefined
```

> **注意事项**：箭头函数中，`this` 并不指向当前对象，而是**当前对象的父级**（即定义时的外层作用域）。

---

## 六、JSON

- **JSON**（JavaScript Object Notation）是一种**轻量级的数据交换格式**。
- 语法要求：
  - 所有的 key 都必须用**双引号**包裹。
  - value 如果是**数字或 boolean**，则不需要引号。

```json
{
    "name": "张三",
    "age": 18,
    "isStudent": true
}
```

### JSON 与 JS 对象互转

| 方向 | 方法 | 说明 |
| --- | --- | --- |
| JS 对象 → JSON 字符串 | `JSON.stringify(obj)` | 序列化 |
| JSON 字符串 → JS 对象 | `JSON.parse(str)` | 反序列化 |

```javascript
let obj = { name: '张三', age: 18 };

let jsonStr = JSON.stringify(obj);
console.log(jsonStr);   // '{"name":"张三","age":18}'

let jsObj = JSON.parse(jsonStr);
console.log(jsObj.name);   // 张三
```

---

## 七、DOM

### 1. 概念

- **DOM**（Document Object Model）：文档对象模型。
- 将 HTML 文档抽象为**一棵由节点组成的树形结构**，每个标签都是树上的一个节点。

### 2. 作用

- 通过 JS **动态访问和操作网页元素**（内容、属性、样式、事件）。

![](app://39405af5d63ef033830ca9b0347f20e3b846/D:/ProjectTool/Obsidian/Project/java/%7BF3C764C7-1CC5-434A-BB99-BEB880003568%7D.png?1790245969091)

上图即 **DOM 树形结构**：`document` 为根节点，向下依次为 `html`，再分出 `head` 与 `body`，页面中每个标签都是树上对应的一个节点。


### 3. 获取 DOM 对象的两种方式

| 方式 | 语法 | 返回 |
| --- | --- | --- |
| 单个获取 | `document.querySelector('选择器')` | 匹配的**第一个**元素 |
| 获取多个 | `document.querySelectorAll('选择器')` | **伪数组**，封装所有匹配的 DOM 对象 |

```javascript
// 获取第一个匹配的 div
let div = document.querySelector('div');

// 获取所有匹配的 div（伪数组）
let divs = document.querySelectorAll('div');
```

> **注意**：`querySelectorAll` 得到的是一个**伪数组**（NodeList），封装得到的所有 DOM 对象。伪数组有 `length` 和下标，但不能直接调用数组方法，需转换：`Array.from(divs)`。

### 4. 操作步骤

1. **获取元素**：`document.querySelector(...)`
2. **调用 DOM 对象的属性或方法**：

```javascript
// 修改内容
div.innerHTML = '新内容';

// 修改样式
div.style.color = 'red';

// 修改属性
div.setAttribute('class', 'box');
```

---

## 速记总结

- 引入：内部 `<script>` / 外部 `src`，从上往下执行。
- 变量：`let`（可改）、`const`（不可改），**报错后代码不执行**。
- 数据类型：`number`、`boolean`、`null`、`undefined`、`string`、`object`。
- 函数：具名 / 匿名（表达式 + 箭头），**箭头函数 this 指向父级**。
- JSON：key 必须双引号，用 `JSON.stringify/parse` 互转。
- DOM：`querySelector`（单个）/ `querySelectorAll`（伪数组），先获取再操作。

> 建议在笔记中补上 `![[{F3C764C7-1CC5-434A-BB99-BEB880003568}]]` 这张 DOM 树形结构图，便于直观理解节点关系。