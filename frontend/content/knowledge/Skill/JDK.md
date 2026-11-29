## 目录

- [[#一、一条主线先记住]]
- [[#二、什么是 LTS（长期支持版本）]]
- [[#三、JDK 8 以前：传统 Java]]
    - [[#JDK 5：一次很大的语言升级]]
- [[#四、JDK 7：开始变得更好用]]
    - [[#1. Diamond（菱形）操作符]]
    - [[#2. switch 支持 String]]
    - [[#3. try-with-resources（对后端非常重要）]]
- [[#五、JDK 8：现代 Java 的分水岭 ⭐]]
    - [[#1. Lambda 表达式]]
    - [[#2. Stream 流]]
    - [[#3. 函数式接口]]
    - [[#4. Optional]]
    - [[#5. 新日期时间 API]]
    - [[#6. 接口可以有 default 方法]]
- [[#六、JDK 9：模块化 + 半年一版]]
- [[#七、JDK 10：var]]
- [[#八、JDK 11：又一个 LTS ⭐]]
    - [[#1. String 新方法]]
    - [[#2. 标准 HttpClient]]
- [[#九、JDK 12～16：过渡时期]]
    - [[#JDK 14：Switch Expression]]
    - [[#JDK 15：Text Blocks（文本块）]]
- [[#十、JDK 16：Record ⭐]]
- [[#十一、JDK 17：现代企业 Java 的核心 ⭐]]
    - [[#1. Sealed Class（密封类）]]
    - [[#2. Pattern Matching（模式匹配）]]
- [[#十二、JDK 18～20：为 JDK 21 铺路]]
- [[#十三、JDK 21：又一个巨大版本 ⭐]]
    - [[#1. 虚拟线程 Virtual Threads]]
    - [[#2. Record Pattern]]
    - [[#3. Pattern Matching for switch]]
- [[#十四、JDK 22～24：继续演进]]
- [[#十五、JDK 25：最新一代 LTS]]
- [[#十六、最重要的一张表]]
- [[#十七、Java 后端应该怎么学]]
    - [[#学习优先级]]

---

## 一、一条主线先记住

> **JDK 8**：现代 Java 的起点 → **JDK 9**：模块化 → **JDK 11**：新 LTS → **JDK 17**：现代企业 Java 主力 → **JDK 21**：虚拟线程 → **JDK 25**：当前新一代 LTS

不用背每个小版本，记住这条**演进路线**就够了。

---

## 二、什么是 LTS（长期支持版本）

- **LTS = Long Term Support（长期支持版本）**，企业项目优先选用，能长期获得安全更新和补丁。
- 目前属于 LTS 的版本：**JDK 8、11、17、21、25**。
- 从 JDK 9 起，Java 改为**半年一个 feature release**（每年 3 月和 9 月）；从 JDK 17 起，**约每 2 年出一个 LTS**（17 → 21 → 25）。

|LTS|发布年份|主推人群|
|---|---|---|
|JDK 8|2014|老项目、存量系统仍大量使用|
|JDK 11|2018|企业过渡版本|
|JDK 17|2021|现代 Spring Boot 项目主力|
|JDK 21|2023|追求高并发 / 虚拟线程|
|JDK 25|2025|最新一代 LTS|

> 非 LTS 的版本（9、10、12～16、18～20、22～24）主要是"试验田"，新特性先在这里 preview，成熟后才进入 LTS。

---

## 三、JDK 8 以前：传统 Java

大致演进：`Java 1.0 → 1.2 → 1.4 → 5 → 6 → 7 → 8`

这个阶段主要是在不断完善 Java 语言和标准库。其中最重要的节点是 **JDK 5**。

### JDK 5：一次很大的语言升级

加入了：

- 泛型 `<T>`
- 增强 for（for-each）
- 自动装箱 / 拆箱
- 枚举 `enum`
- 可变参数 `...`
- 注解 `@Override`
- `java.util.concurrent` 并发工具包

**以前：**

```java
List list = new ArrayList();
list.add("张三");

String name = (String) list.get(0); // 需要强转
```

**JDK 5 之后：**

```java
List<String> list = new ArrayList<>();
list.add("张三");

String name = list.get(0); // 不用强转
```

> 你现在天天写的 `List<String>`、`Map<String, Integer>`，本质上就是 **JDK 5 时代留下来的**。

---

## 四、JDK 7：开始变得更好用

主要是语法层面的改进。

### 1. Diamond（菱形）操作符

```java
// 以前
List<String> list = new ArrayList<String>();

// JDK 7
List<String> list = new ArrayList<>();
```

### 2. switch 支持 String

```java
String type = "admin";

switch (type) {
    case "admin":
        break;
    case "user":
        break;
}
```

### 3. try-with-resources（对后端非常重要）

```java
// 以前：手动关闭
InputStream in = null;
try {
    in = new FileInputStream("a.txt");
} finally {
    if (in != null) {
        in.close();
    }
}

// JDK 7：自动关闭
try (InputStream in = new FileInputStream("a.txt")) {
    // 使用 in
}
```

---

## 五、JDK 8：现代 Java 的分水岭 ⭐

JDK 8 是 2014 年发布的 LTS，也是大量老项目仍在使用的版本。

一句话概括：**Java 从"传统面向对象语言"开始向"函数式 + Stream + Lambda"的现代 Java 转变。**

### 1. Lambda 表达式

```java
// 以前：匿名内部类
list.sort(new Comparator<User>() {
    @Override
    public int compare(User a, User b) {
        return a.getAge() - b.getAge();
    }
});

// JDK 8：Lambda
list.sort((a, b) -> a.getAge() - b.getAge());
```

### 2. Stream 流

```java
List<String> result = users.stream()
        .filter(user -> user.getAge() >= 18)
        .map(User::getName)
        .toList();
```

> **Stream = 对集合进行流水线式处理。**

### 3. 函数式接口

```java
Predicate<User>       // 判断
Function<User, String> // 转换
Consumer<User>        // 消费
Supplier<User>        // 供给
```

### 4. Optional

```java
// 以前
if (user != null) {
    // ...
}

// JDK 8
Optional<User> opt = Optional.ofNullable(user);
opt.ifPresent(u -> System.out.println(u.getName()));
```

### 5. 新日期时间 API

```java
LocalDate date = LocalDate.now();
LocalDateTime now = LocalDateTime.now();
Instant instant = Instant.now();
Duration duration = Duration.ofMinutes(30);
```

> Spring Boot 项目里非常常见。

### 6. 接口可以有 default 方法

```java
interface A {
    default void test() {
        System.out.println("hello");
    }
}
```

> **JDK 8 速记**：Lambda + Stream + Optional + 新日期 API + 函数式编程。

---

## 六、JDK 9：模块化 + 半年一版

最大的变化不是语法，而是**模块系统 JPMS（Java Platform Module System）**。

```java
// module-info.java
module com.example.demo {
    requires java.sql;
    exports com.example.service;
}
```

- 对现在学 Spring Boot 后端来说，**知道它存在即可**，不用专门钻研。
- JDK 9 之后，Java 改成**大约半年一个 feature release**。

---

## 七、JDK 10：var

```java
var name = "张三";
var age = 18;
var list = new ArrayList<String>();
```

> 注意：`var` **不是**让 Java 变成动态类型语言，编译器仍会推断出具体类型，只是你少写了一次类型。

---

## 八、JDK 11：又一个 LTS ⭐

可以理解为 **JDK 8 的下一代长期支持版本**。它没有 JDK 8 那种"语言革命"，而是大量优化标准库、JVM 和开发体验。

### 1. String 新方法

```java
String str = " hello ";

str.isBlank();  // 是否空白
str.lines();    // 按行切分成流
str.strip();    // 去除首尾空白（支持 Unicode）
```

### 2. 标准 HttpClient

```java
HttpClient client = HttpClient.newHttpClient();
HttpRequest request = HttpRequest.newBuilder()
        .uri(URI.create("https://example.com"))
        .build();
HttpResponse<String> response =
        client.send(request, HttpResponse.BodyHandlers.ofString());
```

---

## 九、JDK 12～16：过渡时期

这几个版本不用重点背，更像是不断试验和完善新特性的版本。但其中出现了几个后来非常重要的东西。

### JDK 14：Switch Expression

```java
// 以前
int result;
switch (type) {
    case 1:
        result = 100;
        break;
    case 2:
        result = 200;
        break;
    default:
        result = 0;
}

// JDK 14
int result = switch (type) {
    case 1 -> 100;
    case 2 -> 200;
    default -> 0;
};
```

### JDK 15：Text Blocks（文本块）

```java
// 以前
String json = "{\n" +
              "  \"name\": \"Tom\"\n" +
              "}";

// JDK 15
String json = """
        {
            "name": "Tom"
        }
        """;
```

---

## 十、JDK 16：Record ⭐

**非常值得记。** 以前创建一个简单 DTO：

```java
public class User {

    private String name;
    private Integer age;

    // getter / setter
    // equals / hashCode / toString
}
```

**JDK 16：**

```java
public record User(String name, Integer age) { }
```

> 含义：**"我只是需要一个携带数据的对象。"** 编译后自动生成 `getter`、`equals`、`hashCode`、`toString`。
> 
> 同时 JDK 16 正式加入 **instanceof 模式匹配**。

---

## 十一、JDK 17：现代企业 Java 的核心 ⭐

JDK 17 是 LTS，很多现代 Spring Boot 项目直接使用，部分新项目甚至直接上 Java 21。

### 1. Sealed Class（密封类）

```java
public sealed class Animal permits Dog, Cat { }
```

含义：**Animal 只允许 Dog、Cat 继承**，更严格地控制继承关系。

### 2. Pattern Matching（模式匹配）

```java
// 以前
if (obj instanceof String) {
    String str = (String) obj;
    System.out.println(str.length());
}

// JDK 17
if (obj instanceof String str) {
    System.out.println(str.length());
}
```

> 少了强制类型转换这一步。

---

## 十二、JDK 18～20：为 JDK 21 铺路

同样不用重点背，但这里出现了最终会在 JDK 21 正式落地的重量级特性：**Virtual Threads（虚拟线程）**。

---

## 十三、JDK 21：又一个巨大版本 ⭐

JDK 21 是 LTS，做 Java 后端非常值得学习。

### 1. 虚拟线程 Virtual Threads

传统模型：**一个请求 → 一个线程**，线程数量不能无限增加。

```java
Thread.startVirtualThread(() -> {
    System.out.println("Hello");
});
```

> 可以简单理解成：**Java 终于可以非常轻量地创建大量线程**，对 Web 后端、IO 密集型应用非常有意义。

### 2. Record Pattern

```java
record User(String name, int age) { }

if (obj instanceof User(String name, int age)) {
    System.out.println(name + " " + age);
}
```

### 3. Pattern Matching for switch

```java
switch (obj) {
    case String s -> System.out.println(s);
    case Integer i -> System.out.println(i);
    default -> System.out.println("other");
}
```

---

## 十四、JDK 22～24：继续演进

不用重点研究，主要是继续完善：

- Pattern Matching
- 虚拟线程
- 并发
- GC / JVM / 性能
- Foreign Function & Memory API
- Stream Gatherers 等

> 很多新功能会先作为 **Preview Feature** 出现，迭代几个版本后才正式确定。

---

## 十五、JDK 25：最新一代 LTS

截至现在，JDK 25 是最新的 LTS。它不是"重新发明 Java"，而是沿着 `JDK 8 → 11 → 17 → 21 → 25` 这条线继续完善。

JDK 25 在语言层面包括：

- Module Import Declarations
- Compact Source Files / Instance main methods
- Flexible Constructor Bodies

> 对你现在的学习路线：**JDK 25 可以知道，但暂时不用追着学。**

---

## 十六、最重要的一张表

|JDK|定位|最值得记的东西|
|---|---|---|
|JDK 5|传统 Java 大升级|泛型、增强 for、枚举、注解、自动装箱|
|JDK 7|语法 / IO 改进|Diamond、String switch、try-with-resources|
|⭐ JDK 8|现代 Java 起点|Lambda、Stream、Optional、新日期 API|
|JDK 9|架构变化|模块化 JPMS|
|JDK 10|语法|var|
|⭐ JDK 11|LTS|标准库 / JVM / HTTP Client 改进|
|JDK 12～15|过渡|Switch Expression、Text Blocks 等|
|JDK 16|语言升级|Record、instanceof 模式匹配|
|⭐ JDK 17|现代企业 Java 核心 LTS|Sealed Class、Pattern Matching|
|JDK 18～20|过渡|为新并发模型铺路|
|⭐ JDK 21|现代 Java 大升级|虚拟线程、Record Pattern、Pattern Matching switch|
|JDK 22～24|继续演进|JVM、并发、语言特性持续完善|
|⭐ JDK 25|最新 LTS|新语言特性 + JVM/GC/性能持续升级|

---

## 十七、Java 后端应该怎么学

这个其实比"每个版本有什么"更重要，脑子里建立下面这条线即可：

```text
传统 Java
   │
   ├── JDK 5
   │    泛型 / 集合 / 注解 / 枚举
   │
   ↓
⭐ JDK 8
   │
   ├── Lambda
   ├── Stream
   ├── Optional
   └── 新日期 API
   │
   ↓
JDK 9~16
   │
   ├── 模块化
   ├── var
   ├── switch expression
   ├── Text Block
   └── Record
   │
   ↓
⭐ JDK 17
   │
   ├── Sealed Class
   └── Pattern Matching
   │
   ↓
⭐ JDK 21
   │
   ├── Virtual Thread
   ├── Record Pattern
   └── Pattern Matching switch
   │
   ↓
JDK 25
   │
   └── 新一代 LTS
```

### 学习优先级
**第一梯队：必须熟 ⭐⭐⭐⭐⭐**

```text
JDK 8
├── Lambda
├── Stream
├── Optional
├── Functional Interface
└── LocalDateTime
```

**第二梯队：后端开发应该理解 ⭐⭐⭐**

- JDK 11
- JDK 17
    - Record
    - Sealed Class
    - Pattern Matching

**第三梯队：以后做高并发 / 深入 JVM 再学 ⭐⭐**

- JDK 21
    - Virtual Thread

**第四梯队：了解即可 ⭐**

- JDK 22、23、24、25