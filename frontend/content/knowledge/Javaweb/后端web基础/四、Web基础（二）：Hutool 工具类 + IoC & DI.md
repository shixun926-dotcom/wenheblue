## 目录

- [[#一、Hutool 工具类导入]]
    - [[#1. 什么是 Hutool]]
    - [[#2. Maven 坐标导入]]
    - [[#3. 常用模块速查]]
- [[#二、实战：将用户信息 txt 导入为 List]]
    - [[#需求描述]]
    - [[#1. 定义实体类]]
    - [[#2. 读取文件并解析]]
    - [[#3. 关键方法说明]]
- [[#三、@RestController 注解]]
- [[#四、分层解耦]]
    - [[#1. 三层架构]]
    - [[#2. 耦合与内聚]]
    - [[#3. Service 与 Controller 解耦]]
- [[#五、IoC、DI 与 Bean 对象]]
- [[#六、IoC & DI 入门]]
    - [[#1. @Component]]
    - [[#2. @Autowired]]
- [[#七、IoC 详解]]
    - [[#1. 声明 Bean 的注解]]
    - [[#2. Bean 名称规则]]
    - [[#3. 组件扫描 @ComponentScan]]
    - [[#4. 注意事项]]
- [[#八、DI 详解]]
    - [[#1. 依赖注入的三种方式]]
    - [[#2. 构造器注入的简化]]
    - [[#3. 注入规则与冲突]]
    - [[#4. 多个同类型 Bean 的解决方案]]
- [[#九、@Resource 与 @Autowired 区别]]
- [[#十、核心速记]]

---

## 一、Hutool 工具类导入

### 1. 什么是 Hutool

Hutool 是一个 Java 工具类库，封装了大量常用的工具方法（文件、日期、字符串、集合、加密等），可以极大减少重复代码。

### 2. Maven 坐标导入

```xml
<dependency>
    <groupId>cn.hutool</groupId>
    <artifactId>hutool-all</artifactId>
    <version>5.8.26</version>
</dependency>
```

> 导入后无需额外配置，直接使用 `cn.hutool.*` 下的工具类即可。

### 3. 常用模块速查

| 工具类 | 所在包 | 主要用途 |
| --- | --- | --- |
| FileUtil | cn.hutool.core.io | 文件读写、复制、创建 |
| StrUtil | cn.hutool.core.util | 字符串判空、截取、格式化 |
| DateUtil | cn.hutool.core.date | 日期格式化、计算、解析 |
| CollUtil / ListUtil | cn.hutool.core.collection | 集合判空、转换、分组 |
| JSONUtil | cn.hutool.json | JSON 与对象互转 |
| BeanUtil | cn.hutool.core.bean | 对象属性拷贝 |
| DigestUtil | cn.hutool.crypto | MD5、SHA 等摘要加密 |

---

## 二、实战：将用户信息 txt 导入为 List

### 需求描述

加载并读取 `user.txt` 文件 → 获取用户数据 → 解析用户信息，封装为 `User` 对象 → 存入 List 集合 → 返回数据。

### 1. 定义实体类

```java
public class User {
    private Integer id;
    private String name;
    private Integer age;
    // 省略 getter / setter / toString
}
```

### 2. 读取文件并解析

```java
public List<User> loadUsers() {
    // 1. 读取 txt 文件的所有行
    List<String> lines = FileUtil.readUtf8Lines(new File("user.txt"));

    // 2. 逐行解析，封装为 User 对象
    List<User> userList = new ArrayList<>();
    for (String line : lines) {
        // 假设每行格式：1,张三,18
        List<String> parts = StrUtil.split(line, ',');   // Hutool 字符串切割
        User user = new User();
        user.setId(Integer.parseInt(parts.get(0)));
        user.setName(parts.get(1));
        user.setAge(Integer.parseInt(parts.get(2)));
        userList.add(user);
    }

    // 3. 返回数据
    return userList;
}
```

### 3. 关键方法说明

- `FileUtil.readUtf8Lines(File)`：按 UTF-8 读取文件全部行，返回 `List<String>`。
- `StrUtil.split(String, char)`：按分隔符切割字符串，自动去除空元素。
- 若文件为 GBK 编码，可使用 `FileUtil.readLines(file, CharsetUtil.CHARSET_GBK)`。

---

## 三、@RestController 注解

`@RestController` 是 Spring Boot 提供的组合注解，等价于 `@Controller` + `@ResponseBody`。

| 注解 | 作用 |
| --- | --- |
| @Controller | 声明该类为控制器 Bean，接收请求 |
| @ResponseBody | 将方法返回值直接作为响应体（如 JSON）返回 |
| @RestController | 上述两者组合，适合前后端分离的接口开发 |

```java
@RestController
public class UserController {

    @GetMapping("/users")
    public List<User> list() {
        return userService.list();
    }
}
```

> 区别记忆：`@Controller` 默认返回视图（页面），`@RestController` 默认返回数据（JSON）。

---

## 四、分层解耦

### 1. 三层架构

| 层级 | 名称 | 职责 |
| --- | --- | --- |
| 1 | Controller（表现层） | 接收请求、响应数据 |
| 2 | Service（业务逻辑层） | 逻辑处理 |
| 3 | Dao（数据访问层） | 访问数据库 / 文件等数据源 |

调用方向：`Controller → Service → Dao`。

### 2. 耦合与内聚

- **耦合**：衡量软件中各个层 / 各个模块之间的依赖关联程度。耦合越低越好。
- **内聚**：衡量软件中各个功能模块内部的功能联系。内聚越高越好。
- **软件设计原则**：高内聚、低耦合。

### 3. Service 与 Controller 解耦

若在 Controller 中直接 `new ServiceImpl()`，则会强依赖具体实现，更换实现时需要改代码，耦合度高。

解耦思路：**将 Service 对象交给容器管理，Controller 使用时从容器中获取**。

- 传统方式：程序主动创建对象，控制权在程序员手中。
- 反转方式：对象的创建与管理交给外部容器，程序被动接收，称为**控制反转（IoC）**。

---

## 五、IoC、DI 与 Bean 对象

| 概念 | 全称 | 含义 |
| --- | --- | --- |
| IoC | Inversion of Control 控制反转 | 对象的创建、管理权交由容器（IOC 容器）负责 |
| DI | Dependency Injection 依赖注入 | 容器在运行时，自动将依赖的 Bean 对象注入到使用方 |
| Bean | Bean 对象 | 由 IoC 容器创建、管理的对象 |

> IoC 是一种思想，DI 是它的具体实现方式之一。

**分层解耦的整体思路**：
1. 使用注解把 `Dao`、`Service`、`Controller` 都声明为 Bean，交给 IoC 容器。
2. 在需要依赖的地方用 `@Autowired` 注入，由容器自动装配。
3. 各层只依赖接口，不依赖具体实现，实现真正解耦。

---

## 六、IoC & DI 入门

### 1. @Component

加上 `@Component` 注解，表明将该类交给 IoC 容器管理，由容器负责该对象的创建。

```java
@Component
public class UserServiceImpl implements UserService { }
```

### 2. @Autowired

加上 `@Autowired` 注解，表明程序在运行时，会自动从容器中找到该类型的 Bean 对象，并赋值给该成员变量。

```java
@Component
public class UserController {

    @Autowired
    private UserService userService;  // 容器自动注入
}
```

---

## 七、IoC 详解

### 1. 声明 Bean 的注解

| 注解 | 标识层级 / 用途 |
| --- | --- |
| @Component | 通用组件（如工具类），不属于三层架构时使用 |
| @Controller | 表现层（Controller） |
| @Service | 业务逻辑层（Service） |
| @Repository | 数据访问层（Dao） |

> 三个分层注解底层都包含 `@Component`，只是语义更明确，便于阅读和识别。

### 2. Bean 名称规则

- 不指定名称时，默认 Bean 名字为**类名首字母小写**（如 `UserServiceImpl` → `userServiceImpl`）。
- 也可手动指定：`@Service("userService")`。

### 3. 组件扫描 @ComponentScan

- 仅仅在类上声明了注解并不可用，必须被**组件扫描注解 `@ComponentScan`** 扫描到才会注册为 Bean。
- `@SpringBootApplication` 是启动类上的声明注解，它内部已经包含了 `@ComponentScan`。
- 默认扫描范围：**启动类所在包及其子包**。

```java
@SpringBootApplication  // 默认扫描当前包及子包
public class DemoApplication {
    public static void main(String[] args) {
        SpringApplication.run(DemoApplication.class, args);
    }
}
```

### 4. 注意事项

> 在 Spring Boot 集成 Web 开发中，声明**控制器 Bean 只能用 `@Controller`**（虽然 `@Component` 也能创建对象，但不具备控制器的语义处理能力）。

---

## 八、DI 详解

### 1. 依赖注入的三种方式

| 方式 | 写法 | 特点 |
| --- | --- | --- |
| 属性注入 | 直接在成员变量上加 @Autowired | 简洁，但无法注入 final，不利测试 |
| 构造器注入 | 在构造方法上加 @Autowired | 依赖不可变、可保证依赖非空，官方推荐 |
| setter 注入 | 在 setter 方法上加 @Autowired | 灵活，适合可选依赖 |

#### 属性注入

```java
@Autowired
private UserService userService;
```

#### 构造器注入

```java
private final UserService userService;

@Autowired
public UserController(UserService userService) {
    this.userService = userService;
}
```

#### setter 注入

```java
private UserService userService;

@Autowired
public void setUserService(UserService userService) {
    this.userService = userService;
}
```

### 2. 构造器注入的简化

> 如果当前类中只存在**一个构造函数**，`@Autowired` 可以省略。

```java
private final UserService userService;

public UserController(UserService userService) {
    this.userService = userService;
}
```

### 3. 注入规则与冲突

`@Autowired` 注解默认**按照类型（byType）进行注入**。

- 如果容器中**只存在一个**该类型的 Bean，直接注入成功。
- 如果存在**多个相同类型的 Bean**，将会报错（NoUniqueBeanDefinitionException）。

### 4. 多个同类型 Bean 的解决方案

| 方案 | 说明 | 优先级 |
| --- | --- | --- |
| @Primary | 设置该 Bean 为优先注入对象 | 高 |
| @Qualifier | 配合 @Autowired 按名称指定注入 | 中（更精确） |
| @Resource | 按名称注入，可替代 @Autowired | 按需使用 |

```java
// 方案一：@Primary
@Primary
@Service
public class UserServiceImpl implements UserService { }

// 方案二：@Qualifier
@Autowired
@Qualifier("userServiceImpl")
private UserService userService;

// 方案三：@Resource
@Resource(name = "userServiceImpl")
private UserService userService;
```

---

## 九、@Resource 与 @Autowired 区别

| 对比项 | @Autowired | @Resource |
| --- | --- | --- |
| 提供方 | Spring 提供（org.springframework） | JDK 提供（javax.annotation / jakarta.annotation） |
| 注入方式 | 默认按类型 byType | 默认按名称 byName |
| 匹配失败 | 类型不唯一时报错 | 名称找不到时按类型回退 |
| 搭配注解 | 可配合 @Qualifier | 可用 name 属性直接指定 |
| 适用性 | Spring 生态专用 | 标准 Java 注解，通用性更好 |

---

## 十、核心速记

- 三层架构：`Controller（接收响应）→ Service（逻辑处理）→ Dao（数据访问）`。
- 解耦核心：把对象交给 IoC 容器管理，用 DI 自动注入依赖。
- 声明 Bean：`@Component` / `@Controller` / `@Service` / `@Repository`。
- 注入依赖：`@Autowired`（按类型）或 `@Resource`（按名称）。
- 冲突处理：`@Primary` > `@Qualifier` / `@Resource(name=...)`。
- 默认 Bean 名：类名首字母小写；扫描范围：启动类所在包及子包。
