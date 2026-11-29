## 目录

- [[#一、同步和异步]]
    - [[#1. 基本概念]]
    - [[#2. 区别对比]]
- [[#二、引入 Axios 的 JS 文件]]
    - [[#1. CDN 引入]]
    - [[#2. 基本使用]]
- [[#三、async / await]]
    - [[#1. 作用]]
    - [[#2. 基础语法]]
    - [[#3. 异常处理]]
- [[#四、学习建议]]

---

## 一、同步和异步

### 1. 基本概念

- **同步（Synchronous）**：代码按顺序依次执行，前一个任务完成后才能执行下一个任务。若某个任务耗时（如网络请求），后面的代码会被**阻塞**等待。
- **异步（Asynchronous）**：发起任务后**不等待结果**，直接继续执行后续代码，待结果返回后再通过**回调函数 / Promise** 处理。

```javascript
// 同步：必须等 console.log 执行完，才执行下一行
console.log('1');
console.log('2');

// 异步：先输出 3、4，稍后才输出异步结果
console.log('3');
setTimeout(() => {
    console.log('异步结果');
}, 1000);
console.log('4');
```

### 2. 区别对比

| 对比项 | 同步 | 异步 |
| --- | --- | --- |
| 执行方式 | 顺序执行，前一个完成才执行下一个 | 不等待，继续执行后续代码 |
| 是否阻塞 | 阻塞 | 不阻塞 |
| 结果获取 | 直接获取 | 通过回调 / Promise / async-await |
| 典型场景 | 简单计算、变量赋值 | 网络请求、文件读取、定时器 |

> **AJAX 默认是异步的**：发送请求后不会阻塞页面，用户体验更好。

---

## 二、引入 Axios 的 JS 文件

**Axios** 是一个基于 Promise 的 HTTP 客户端，用于在浏览器中发送异步请求。

### 1. CDN 引入

```html
<!-- 方式一：unpkg -->
<script src="https://unpkg.com/axios/dist/axios.min.js"></script>

<!-- 方式二：jsDelivr -->
<script src="https://cdn.jsdelivr.net/npm/axios/dist/axios.min.js"></script>
```

引入后全局即可使用 `axios` 对象。

### 2. 基本使用

```javascript
// GET 请求
axios.get('/api/users')
    .then(response => {
        console.log(response.data);
    })
    .catch(error => {
        console.error(error);
    });

// POST 请求
axios.post('/api/users', {
    name: '张三',
    age: 18
}).then(response => {
    console.log(response.data);
});
```

**常用请求方法**

| 方法 | 说明 |
| --- | --- |
| `axios.get(url, config)` | 发送 GET 请求 |
| `axios.post(url, data, config)` | 发送 POST 请求 |
| `axios.put(url, data, config)` | 发送 PUT 请求 |
| `axios.delete(url, config)` | 发送 DELETE 请求 |

---

## 三、async / await

### 1. 作用

- **`async`**：修饰函数，使该函数返回一个 **Promise** 对象。
- **`await`**：等待一个 Promise 完成并返回其结果，**只能在 `async` 函数内使用**。
- 二者配合可以让异步代码写起来像同步代码，避免 `.then()` 的层层嵌套。

### 2. 基础语法

```javascript
async function fetchData() {
    const response = await axios.get('/api/users');
    console.log(response.data);
}
fetchData();
```

### 3. 异常处理

使用 `try...catch` 捕获异步错误：

```javascript
async function fetchData() {
    try {
        const response = await axios.get('/api/users');
        console.log(response.data);
    } catch (error) {
        console.error('请求失败：', error);
    }
}
```

> **对比**：`.then()` 链式调用 vs `async/await`——后者逻辑更清晰、可读性更强，推荐使用。

---


## 四、学习建议

- **优先掌握**：同步/异步的区别、Axios 的基本用法、`mounted` 钩子发请求，这三点是前后端交互的核心。
- **重点理解**：`async/await` 如何简化异步代码，建议对比 `.then()` 写法加深理解。
- **注意细节**：Vue 3 与 Vue 2 生命周期钩子命名差异；`await` 只能在 `async` 函数内使用。