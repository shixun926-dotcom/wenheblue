## 目录

- [[#加粗展示]]
- [[#设置行高]]
- [[#设置空格、<、>]]
- [[#修改页面布局步骤]]
- [[#CSS 盒子模型：div 与 span 特点]]
    - [[#盒子模型]]
    - [[#div 与 span 特点]]
- [[#Flex 弹性布局]]
    - [[#基本概念]]
    - [[#主轴排列：justify-content]]
    - [[#交叉轴排列：align-items]]
    - [[#其他常用属性]]
    - [[#小结]]
- [[#Grid 网格布局]]
    - [[#划分行列]]
    - [[#fr 单位与 repeat()]]
    - [[#间距 gap]]
    - [[#对齐：justify-items / align-items]]
    - [[#项目定位]]
    - [[#命名区域 grid-template-areas]]
    - [[#Flex 与 Grid 对比]]
- [[#表单标签与表格标签]]
- [[#表单标签]]
    - [[#两种提交方式]]
- [[#表单项]]
    - [[#input]]
    - [[#select]]
    - [[#textarea]]
    - [[#label]]
- [[#表格标签]]

---

## 加粗展示

HTML 中加粗有两种标签：

| 标签 | 含义 | 特点 |
| --- | --- | --- |
| `<b>` | 视觉加粗 | 无语义，仅让文字变粗 |
| `<strong>` | 强调重要内容 | 语义化，浏览器默认加粗，利于 SEO 与屏幕阅读器 |

CSS 写法（推荐用于纯样式控制）：

```css
p {
  font-weight: bold;   /* 关键字 */
  font-weight: 700;    /* 数值 100~900 */
}
```

`font-weight` 常用值：`normal`(400) / `bold`(700) / `bolder` / `lighter` / 100~900（100 的倍数）。

> 建议：正文强调用 `<strong>`，单纯视觉加粗用 CSS。

## 设置行高

CSS 属性 `line-height`，控制行与行之间的距离。

| 取值 | 示例 | 说明 |
| --- | --- | --- |
| normal | `line-height: normal;` | 默认，约为 font-size 的 1.2 倍 |
| 数字 | `line-height: 1.5;` | 推荐，倍数，随字号自动缩放 |
| px | `line-height: 24px;` | 固定行高 |
| em | `line-height: 1.5em;` | 相对当前字号 |
| % | `line-height: 150%;` | 百分比 |

技巧：

- 单行文字垂直居中：让 `line-height` 等于容器的 `height`。
- 推荐使用**无单位数字**，子元素继承时按自身 `font-size` 重新计算，避免混乱。

## 设置空格、<、>

HTML 会把多个连续空格/换行合并成一个；而 `<`、`>` 是标签符号，不能直接书写，需用**字符实体（Character Entity）**。

| 显示效果 | 实体写法 | 说明 |
| --- | --- | --- |
| 空格 | `&nbsp;` | 不换行空格，最常用 |
| `<` | `&lt;` | less than |
| `>` | `&gt;` | greater than |
| `&` | `&amp;` | 和号 |
| `"` | `&quot;` | 双引号 |
| © | `&copy;` | 版权符号 |
| × | `&times;` | 乘号 |
| ¥ | `&yen;` | 人民币符号 |
| ® | `&reg;` | 注册商标 |

注意：实体必须以 `&` 开头、以 `;` 结尾。

## 修改页面布局步骤

1. 观察页面，划分区块（header / nav / banner / content / footer）。
2. 用 `<div>` 为每个区块搭建结构（HTML 骨架）。
3. 分析每个盒子的尺寸：`width` / `height`。
4. 确定盒子间距：`margin`（外边距，盒子之间）、`padding`（内边距，内容与边框之间）。
5. 设置边框 `border`。
6. 确定排列方式：`float`、`position` 或 `flex`。
7. 调试：临时加背景色查看区块范围，用浏览器 F12 检查调整。
8. 反复微调，直到与设计稿一致。

## CSS 盒子模型：div 与 span 特点

### 盒子模型

每个元素都可看作一个矩形盒子，由内到外依次为：

内容 content → 内边距 padding → 边框 border → 外边距 margin

```css
.box {
  width: 100px;
  height: 100px;
  padding: 10px;
  border: 1px solid #f00;
  margin: 20px;
}
```

两种盒模型：

| 属性值 | 说明 | 实际宽度 |
| --- | --- | --- |
| content-box（默认） | 标准盒模型 | width + padding + border |
| border-box | IE 盒模型（推荐） | 设置的 width 已包含 padding 与 border |

设置 `box-sizing: border-box;` 后宽高更好计算。

### div 与 span 特点

| 对比项 | div | span |
| --- | --- | --- |
| 元素类型 | 块级元素 block | 行内元素 inline |
| 是否独占一行 | 独占一行 | 不独占，与文字同行 |
| 默认宽度 | 100%（父容器） | 内容宽度 |
| 能否设置 width/height | 可以 | 不可以（设置无效） |
| 上下 margin/padding | 生效 | 上下方向通常不撑开布局 |
| 常见用途 | 页面布局分块 | 局部文字样式 |

补充：行内元素可通过 `display: inline-block` / `block` 转换，从而支持设置宽高。


## Flex 弹性布局

### 基本概念

给父元素设置 `display: flex;` 后，父元素成为**弹性容器**，其直接子元素成为**弹性项目（flex item）**。

```css
.container {
  display: flex;   /* 开启弹性布局 */
}
```

- **主轴（main axis）**：项目排列的方向，由 `flex-direction` 决定。
- **交叉轴（cross axis）**：与主轴垂直的方向。
- 项目默认沿主轴从左到右排列，且会挤在一行内。

### 主轴排列：justify-content

`justify-content` 控制项目在**主轴**上的对齐与分布方式。

|需求|属性值|说明|
|---|---|---|
|头排列|`flex-start`|全部靠主轴起点（默认）|
|尾排列|`flex-end`|全部靠主轴终点|
|居中|`center`|整体居中|
|平分|`space-around`|每个项目两侧间距相等（项目之间是两倍）|
|两端对齐平分|`space-between`|首尾贴边，其余项目之间**平分**剩余空间|
|完全平分|`space-evenly`|所有间距（含首尾）都完全相等|

```css
.container {
  display: flex;
  justify-content: flex-start;     /* 头排列 */
  justify-content: flex-end;       /* 尾排列 */
  justify-content: center;         /* 居中 */
  justify-content: space-around;   /* 平分：项目两侧等距 */
  justify-content: space-between;  /* 先贴两边再平分 */
  justify-content: space-evenly;   /* 完全平分 */
}
```

> 记忆口诀：
> 
> - **先贴两边再平分** → `space-between`（最常用，如导航栏左右分开）。
> - **每个项目两侧都占一份** → `space-around`。
> - **所有缝隙一模一样** → `space-evenly`。

### 交叉轴排列：align-items

`align-items` 控制项目在**交叉轴**（默认垂直方向）上的对齐。

|属性值|说明|
|---|---|
|`stretch`|默认，未设高度时拉伸填满容器|
|`flex-start`|靠交叉轴起点（顶）|
|`flex-end`|靠交叉轴终点（底）|
|`center`|交叉轴居中（配合 `justify-content: center` 可实现水平垂直居中）|

**水平垂直居中经典写法：**

```css
.container {
  display: flex;
  justify-content: center;  /* 主轴（水平）居中 */
  align-items: center;      /* 交叉轴（垂直）居中 */
}
```

### 其他常用属性

|属性|作用|常用值|
|---|---|---|
|`flex-direction`|设置主轴方向|`row`（默认）/ `row-reverse` / `column` / `column-reverse`|
|`flex-wrap`|是否换行|`nowrap`（默认）/ `wrap` / `wrap-reverse`|
|`align-content`|多行时交叉轴对齐|与 `justify-content` 取值类似|

**子项目常用属性：**

```css
.item {
  flex: 1;          /* 平分剩余空间，等比伸缩（最常用） */
  flex-grow: 1;     /* 放大比例 */
  flex-shrink: 0;   /* 不缩小，防止被挤压 */
  flex-basis: 200px;/* 主轴初始尺寸 */
  align-self: center;/* 单独覆盖 align-items */
}
```

### 小结

- 一维布局优先用 Flex，二维网格布局用 Grid。
- 主轴用 `justify-content`，交叉轴用 `align-items`。
- `flex: 1` 让多个项目等比平分空间，是做自适应布局的关键。

## Grid 网格布局

### 基本概念

给父元素设置 `display: grid;` 后，父元素成为**网格容器**，子元素成为**网格项目**。与 Flex 一维布局不同，Grid 是**二维布局**，可同时控制行和列。

```css
.container {
  display: grid;             /* 开启网格布局 */
  grid-template-columns: 100px 100px 100px;  /* 三列 */
  grid-template-rows: 100px 100px;           /* 两行 */
}
```

- **网格线（grid line）**：划分网格的线，从 1 开始编号。
- **网格轨道（track）**：行或列。
- **网格单元（cell）**：最小格子。
- **网格区域（area）**：由多个单元组成的矩形区域。

### 划分行列

|属性|作用|示例|
|---|---|---|
|`grid-template-columns`|定义列宽|`100px 1fr 1fr`|
|`grid-template-rows`|定义行高|`50px auto 50px`|
|`grid-auto-rows`|未定义时自动行高|`grid-auto-rows: 100px;`|
|`grid-template-areas`|用名称划分区域|见下方示例|

### fr 单位与 repeat()

- **fr（fraction）**：一份剩余空间的份数，专用于 Grid。
- **repeat()**：简化重复写法。

```css
.container {
  /* 三等分，每列占一份 */
  grid-template-columns: repeat(3, 1fr);
  /* 等同于 1fr 1fr 1fr */

  /* 首列 200px，其余自动平分 */
  grid-template-columns: 200px repeat(auto-fill, 1fr);
}
```

> 常见自适应写法：`grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));` —— 每列最小 200px，空间足够时自动增列。

### 间距 gap

```css
.container {
  gap: 20px;          /* 行、列间距都是 20px */
  row-gap: 10px;      /* 行间距 */
  column-gap: 20px;   /* 列间距 */
}
```

### 对齐：justify-items / align-items

|属性|作用（容器上）|常用值|
|---|---|---|
|`justify-items`|项目在**单元格内水平**对齐|`start` / `end` / `center` / `stretch`（默认）|
|`align-items`|项目在**单元格内垂直**对齐|同上|
|`justify-content`|**整个网格**在容器内水平分布|`start` / `center` / `space-between` 等|
|`align-content`|**整个网格**在容器内垂直分布|同上|

单元内水平垂直居中：

```css
.container {
  display: grid;
  place-items: center;   /* justify-items + align-items 的简写 */
}
```

### 项目定位

用网格线编号或 `span` 跨行跨列：

```css
.item {
  grid-column: 1 / 3;    /* 从第 1 条竖线到第 3 条竖线（跨 2 列） */
  grid-column: 1 / span 2; /* 从第 1 条线起，跨 2 列 */
  grid-row: 2 / 4;       /* 跨第 2、3 行 */
}
```

### 命名区域 grid-template-areas

用名字直接布局，适合整页排版：

```css
.container {
  display: grid;
  grid-template-columns: 200px 1fr;
  grid-template-rows: 60px 1fr 60px;
  grid-template-areas:
    "header header"
    "aside  main"
    "footer footer";
}
.header { grid-area: header; }
.aside  { grid-area: aside; }
.main   { grid-area: main; }
.footer { grid-area: footer; }
```

### Flex 与 Grid 对比

|对比项|Flex|Grid|
|---|---|---|
|维度|一维（主轴 + 交叉轴）|二维（行 + 列）|
|适用场景|导航栏、按钮组、单行/单列布局|整页布局、卡片网格、相册|
|布局方式|内容驱动，项目决定大小|布局驱动，容器先划格|
|关键属性|`justify-content` / `align-items`|`grid-template-*` / `grid-area`|

### 小结

- 只需要一行或一列排布 → 用 **Flex**。
- 需要行列同时控制、规整网格 → 用 **Grid**。
- `repeat(3, 1fr)` + `gap` 是 Grid 最常用的组合。
- `place-items: center` 是最省事的居中写法。


# 表单标签与表格标签

## 表单标签

表单用于**收集用户输入**并提交给服务器。`<form>` 是表单的容器，所有表单项都写在它内部。

```html
<form action="/login" method="post">
  <!-- 表单项 -->
</form>
```

`<form>` 常用属性：

|属性|说明|
|---|---|
|`action`|表单提交的目标地址（后端接口 URL）|
|`method`|提交方式，`get`（默认）或 `post`|
|`name`|表单名称|
|`target`|在哪打开，如 `_blank`|
|`enctype`|编码方式，文件上传需设为 `multipart/form-data`|

### 两种提交方式

|对比项|GET|POST|
|---|---|---|
|参数位置|拼接在 URL 后面（`?key=value&...`）|放在**请求体**中|
|安全性|低，参数直接暴露在地址栏、历史记录|较高，参数不可见|
|数据大小|有限制（受 URL 长度约束，约 2KB~8KB）|理论上无限制，适合大数据量|
|缓存/收藏|可被缓存、可收藏为书签|不会被缓存、不能收藏|
|幂等性|幂等，适合查询|非幂等，适合增删改|
|常见用途|搜索、分页查询|注册、登录、文件上传|

> **注意**：表单项想要能够被采集数据，**必须设置 `name` 属性**。提交时 `name` 作为键（key），用户填写的值作为值（value），二者组成键值对发送给服务器。

## 表单项

### input

`<input>` 是最常用的表单项，通过 **`type` 属性**控制输入形式。

|取值|描述|形式|
|---|---|---|
|`text`|单行文本（默认）|文本框|
|`password`|密码|掩码文本框（显示为圆点）|
|`radio`|单选|圆形按钮，**同组需 `name` 相同**|
|`checkbox`|多选|方形复选框|
|`submit`|提交按钮|按钮，触发表单提交|
|`reset`|重置按钮|按钮，恢复默认值|
|`button`|普通按钮|按钮，无默认行为|
|`file`|文件上传|文件选择框|
|`hidden`|隐藏域|不可见，用于传默认参数|
|`image`|图像提交按钮|用图片代替按钮|
|`email` / `number` / `date`|邮箱 / 数字 / 日期|HTML5 新类型|
|`color` / `range` / `search`|颜色 / 滑块 / 搜索|HTML5 新类型|

常用附加属性：

|属性|说明|
|---|---|
|`name`|键名，**采集数据的必要条件**|
|`value`|默认值 / 提交值|
|`placeholder`|提示文字（占位符）|
|`checked`|单选、多选默认选中|
|`disabled`|禁用，不会提交|
|`readonly`|只读，可提交|
|`maxlength`|最大输入长度|
|`required`|必填校验（HTML5）|

```html
<input type="text" name="username" placeholder="请输入用户名">
<input type="password" name="pwd">
<input type="radio" name="gender" value="1" checked>男
<input type="radio" name="gender" value="2">女
```

### select

`<select>` 定义下拉列表，`<option>` 定义列表项。`multiple` 属性可多选。

```html
<select name="city">
  <option value="bj">北京</option>
  <option value="sh" selected>上海</option>
  <option value="gz">广州</option>
</select>
```

### textarea

`<textarea>` 定义多行文本域，用于较长文本，如备注、简介。

```html
<textarea name="desc" rows="5" cols="30">默认文本</textarea>
```

- `rows` / `cols`：行数 / 列数（控制初始大小）。
- 标签之间的内容即为默认文本。

### label

`<label>` 用于绑定表单项，点击文字即可聚焦对应输入框，提升可点击区域与体验。

```html
<!-- 方式一：for 指向表单元素的 id -->
<label for="username">用户名：</label>
<input type="text" id="username" name="username">

<!-- 方式二：直接包裹表单元素 -->
<label><input type="checkbox" name="hobby" value="basketball">篮球</label>
```

> 要点：`for` 的值必须等于目标表单元素的 `id`。

## 表格标签

|标签|说明|
|---|---|
|`<table>`|表格容器|
|`<caption>`|表格标题（表格上方居中）|
|`<thead>` / `<tbody>` / `<tfoot>`|表头 / 主体 / 页脚（利于结构与样式）|
|`<tr>`|一行 table row|
|`<th>`|表头单元格，加粗且水平居中|
|`<td>`|普通单元格 table data|

```html
<table border="1" cellspacing="0" cellpadding="8" width="400">
  <caption>成绩表</caption>
  <thead>
    <tr>
      <th>姓名</th>
      <th>语文</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>张三</td>
      <td>90</td>
    </tr>
  </tbody>
</table>
```

常用属性：

|属性|说明|
|---|---|
|`border`|边框宽度|
|`cellspacing`|单元格之间的间距|
|`cellpadding`|单元格内容与边框的间距|
|`width` / `height`|表格宽高|
|`align`|水平对齐|
|`colspan`|**跨列**合并，如 `colspan="2"`|
|`rowspan`|**跨行**合并，如 `rowspan="2"`|

跨行跨列示例：

```html
<tr>
  <td colspan="2">合并两列</td>
</tr>
<tr>
  <td rowspan="2">合并两行</td>
  <td>A</td>
</tr>
<tr>
  <td>B</td>
</tr>
```

**推荐做法**：结构与样式分离，`border`、`width` 等表现属性尽量改用 CSS。

```css
table {
  border-collapse: collapse;  /* 合并相邻边框，去掉 cellspacing */
  width: 100%;
}
td, th {
  border: 1px solid #ccc;
  padding: 8px;
}
```




### 小结

- 表单：`<form>` 用 `action` 定提交地址、`method` 定提交方式；**每个表单项都要有 `name` 才能被采集**。
- 选型：短文本用 `input`，长文本用 `textarea`，固定选项用 `select`，提升体验用 `label`。
- 表格：用 `<table>` + `<tr>` + `<td>` 搭建，表头用 `<th>`，合并单元格用 `colspan` / `rowspan`，样式交给 CSS。




