## 目录

- [[#字符类（只匹配一个字符）]]
- [[#预定义字符（只匹配一个字符）]]
- [[#数量词]]
- [[#常用方法]]
- [[#忽略大小写的书写方式]]
- [[#爬虫]]
    - [[#Matcher（文本匹配器）]]
    - [[#Pattern]]
    - [[#爬取文本]]
    - [[#网络爬取]]
- [[#带条件的爬取]]
- [[#贪婪与非贪婪]]
- [[#识别正则方法]]
- [[#分组]]
    - [[#组号规则]]
    - [[#分组的使用（捕获分组）]]
    - [[#非捕获分组]]

---

## 字符类（只匹配一个字符）

- `[abc]`：只能是 a、b 或 c
- `[^abc]`：除了 a、b、c 之外的字符
- `[a-zA-Z]`：a 到 z，A 到 Z，包括范围
- `[a-d[m-p]]`：a 到 d，或 m 到 p
- `[a-z&&[def]]`：a-z 和 def 的交集，为 d、e、f
- `[a-z&&[^bc]]`：a-z 和非 bc 的交集，等同于 `[a-z-[bc]]`
- `[a-z&&[^m-p]]`：等同于 `[a-l[q-z]]`

## 预定义字符（只匹配一个字符）

- `.`：任何字符
- `\d`：一个数字 `[0-9]`
- `\D`：非数字 `[^0-9]`
- `\s`：一个空白字符 `[\t\n\x0B\f\r]`
- `\S`：非空白字符 `[^\s]`
- `\w`：`[a-zA-Z_0-9]` 这其中的一种
- `\W`：`[^\w]`

## 数量词

- `X?`：X，一次或 0 次
- `X*`：X，0 次或多次
- `X+`：X，一次或多次
- `X{n}`：X，正好 n 次
- `X{n,}`：X，至少 n 次
- `X{n,m}`：X，至少 n 但不超过 m 次

## 常用方法

- `"abc".matches("[abc]{4}")`

## 忽略大小写的书写方式

- `(?i)abc`

## 爬虫

### Matcher（文本匹配器）

- 按照正则表达式的规则去读取字符串，从头开始读取
- 在大串中找到符合匹配规则的子串

### Pattern

- 表示正则表达式

### 爬取文本

1. 获取正则表达式的对象：`Pattern p = Pattern.compile(规则);`
2. 获取文本匹配器的对象：`Matcher m = p.matcher(str);`
3. 使用匹配器从头开始读取，`boolean b = m.find();` 查看是否有满足规则的子串
    - 如果没有返回 false，如果有返回 true，并在底层记录子串的起始索引和结束索引 +1
4. `String s1 = m.group();` 根据 find 记录的索引进行字符串截取，底层使用 `substring(起始索引, 结束索引)`，包头不包尾

示例：

```java
Pattern p = Pattern.compile("规则");
Matcher m = p.matcher(str);
while (m.find()) {
    String s1 = m.group();
    System.out.println(s1);
}
```

### 网络爬取

- 创建一个 URL 对象
- 连接上这个网址
- 创建一个对象去读取网络中的数据
- 获取正则表达式的对象
- 在读取时每次读一行

代码示例：

```java
// 创建一个 URL 对象
URL url = new URL("网址");

// 连接上这个网址
URLConnection conn = url.openConnection();

// 创建一个对象去读取网络中的数据
BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream()));
String line;

// 获取正则表达式的对象
String regex = "...";
Pattern pattern = Pattern.compile(regex);

// 在读取时每次读一行
while ((line = br.readLine()) != null) {
    Matcher matcher = pattern.matcher(line);
    while (matcher.find()) {
        System.out.println(matcher.group());
    }
}
```

## 带条件的爬取

- `?=`：表示前面的数据，`=` 表示后面跟随的数据，但在获取时只获取前半部分
    - 例：`Java(?=8|11)`
- `?:`：获取整体所有东西
- `?!`：去除该条件的

## 贪婪与非贪婪

- 贪婪：默认就是贪婪爬取
- 非贪婪：如果在数量词 `+` 或 `*` 后面加上 `?`，那就是非贪婪爬取

## 识别正则方法

- `replaceAll`
    - 方法在底层和之前一样创建文本解析器的对象，然后从头开始读取字符串中的内容，只要有满足的，就用第二个参数去替换

## 分组

### 组号规则

- 每组都有组号，即序号
- 在正则表达式内部用 `\\1`，在正则表达式外部用 `$1`
- 组号从 1 开始，连续不断
- 以左括号为基准，最左边的是第一组，其次是第二组，以此类推

### 分组的使用（捕获分组）

- 判断字符串开始字符和结束字符是否一致

```java
String regex1 = "(.).+\\1";
System.out.println("abca".matches(regex1)); // 符合为 true，不符合为 false
```

- `\\1` 表示把第一组的数据拿出来再用一次
- 例如：`aaa123aaa` 可以用 `"((.)\\2*).+\\1"`
- 去除相邻重复字符：

```java
String str = "我要学学编编编程程程程";
String result = str.replaceAll("(.)\\1+", "$1");
```

### 非捕获分组

- `(?:)`：不占用组号
- `?=`
- `?!`