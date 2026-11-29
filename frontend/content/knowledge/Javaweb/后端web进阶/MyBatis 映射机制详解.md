## 目录

- [[#一、什么是映射（Mapping）？]]
    - [[#1.1 基本含义]]
    - [[#1.2 映射要回答的四个问题]]
    - [[#1.3 映射发生在什么时候]]
- [[#二、MyBatis 中常见的映射类型]]
    - [[#2.1 Mapper 映射]]
    - [[#2.2 参数映射]]
    - [[#2.3 结果映射]]
    - [[#2.4 关联映射]]
- [[#三、resultType 和 resultMap 的区别]]
    - [[#3.1 resultType 示例]]
    - [[#3.2 resultMap 示例]]
    - [[#3.3 一个常被忽略的事实]]
- [[#四、下划线转驼峰映射]]
    - [[#4.1 配置方式]]
    - [[#4.2 两个容易踩的点]]
- [[#五、映射机制总结与常见问题]]
    - [[#5.1 四类映射总览]]
    - [[#5.2 核心知识点速记]]
    - [[#5.3 常见故障对照表]]
    - [[#5.4 最后理解]]

---

> **MyBatis 的一切设计都围绕一件事：在 Java 对象与数据库之间建立对应关系。**
> 本文按「Mapper 映射 → 参数映射 → 结果映射 → 关联映射」四层展开，最后对比 `resultType` 与 `resultMap`，并说明自动映射（下划线转驼峰）的边界。

---

## 一、什么是映射（Mapping）？

### 1.1 基本含义

映射（Mapping），简单来说就是：**建立两个不同事物之间的对应关系。**

在 MyBatis 中，映射主要用于建立 **Java 程序**与**数据库**之间的对应关系。

例如，数据库中存在一张 `user` 表：

| id | username | password |
|---|---|---|
| 1 | 张三 | 123456 |
| 2 | 李四 | 654321 |

Java 中存在一个 `User` 实体类：

```java
public class User {
    private Long id;
    private String username;
    private String password;

    // getter、setter
}
```

数据库中的数据存储在表中，而 Java 程序通过对象操作数据。两边的"形状"并不天然一致：

- 表是**二维的**（行 × 列），对象是**结构化的**（属性 + 类型）；
- 表用**下划线**命名，Java 用**小驼峰**命名；
- 表之间靠**外键**关联，对象之间靠**引用**关联。

### 1.2 映射要回答的四个问题

MyBatis 必须知道：

1. 数据库的 `id` 列，对应 Java 对象的哪个属性？
2. 查询出来的一行数据，应该封装成什么 Java 对象？
3. Java 方法传入的参数，对应 SQL 中的哪个占位符？
4. Java 方法调用，对应哪一条 SQL 语句？

这四个问题，分别由**结果映射、结果映射、参数映射、Mapper 映射**回答——这就是 MyBatis 映射机制的全部内容。

### 1.3 映射发生在什么时候

映射不是"编译期生成代码"，而是**运行期查表 + 反射赋值**。一次 `userMapper.findById(1L)` 的完整链路：

```mermaid
flowchart TD
    A["userMapper.findById(1L)"] --> B["MapperProxy<br/>（JDK 动态代理）"]
    B --> C["SqlSession.selectOne(statementId, param)"]
    C --> D["Configuration.mappedStatements<br/>key = namespace + '.' + 方法名"]
    D --> E["MappedStatement<br/>（SQL 文本、参数映射、结果映射）"]
    E --> F["BoundSql：占位符解析为 ?"]
    F --> G["PreparedStatement 执行"]
    G --> H["ResultSet"]
    H --> I["ResultSetHandler<br/>按 ResultMap 把列写入属性"]
    I --> J["User 对象返回"]
```

两个关键结论：

- **接口没有实现类**：`UserMapper` 是接口，运行时由 `MapperProxy` 动态代理实现，代理对象从 `Configuration` 中按 `namespace + id` 取出对应的 `MappedStatement`；
- **映射规则是"配置数据"**：XML 在启动时被解析成 `MappedStatement` 存入 `Configuration`，运行时只是"查表执行"。

> **核心理解：MyBatis 的映射机制，就是在 Java 对象与数据库数据之间建立对应关系，实现参数传递、SQL 执行和查询结果封装。**

---

## 二、MyBatis 中常见的映射类型

### 2.1 Mapper 映射

#### 接口声明与 XML 实现

Mapper 映射建立 **Java Mapper 接口**与 **XML SQL 语句**之间的对应关系。

创建一个 `UserMapper` 接口：

```java
@Mapper
public interface UserMapper {

    User findById(Long id);

    int insert(User user);
}
```

接口中只有方法声明，没有 SQL 实现。对应的 `UserMapper.xml`：

```xml
<?xml version="1.0" encoding="UTF-8" ?>
<!DOCTYPE mapper
        PUBLIC "-//mybatis.org//DTD Mapper 3.0//EN"
        "https://mybatis.org/dtd/mybatis-3-mapper.dtd">

<mapper namespace="com.example.mapper.UserMapper">

    <select id="findById" resultType="com.example.entity.User">
        SELECT id, username, password
        FROM user
        WHERE id = #{id}
    </select>

    <insert id="insert">
        INSERT INTO user (username, password)
        VALUES (#{username}, #{password})
    </insert>

</mapper>
```

#### 对应关系

| XML 配置 | 对应内容 |
|---|---|
| `namespace` | Mapper 接口的全限定名 |
| `id` | Mapper 接口中的方法名 |
| `select` | 查询 SQL |
| `insert` | 插入 SQL |
| `update` | 更新 SQL |
| `delete` | 删除 SQL |
| `resultType` | 查询结果封装的 Java 类型 |

```java
User user = userMapper.findById(1L);
```

MyBatis 根据接口全限定名（namespace）与方法名（id），拼出 `com.example.mapper.UserMapper.findById`，从 `Configuration` 中找到对应 SQL 并执行。

#### 接口与 XML 如何绑定的三种方式

| 方式 | 做法 | 说明 |
|---|---|---|
| **同包同名（推荐）** | 接口与 XML 放在同一包下、同名（`UserMapper.java` / `UserMapper.xml`） | Maven 需配置 `resources` 打包规则把 XML 一并复制 |
| **`mapper-locations` 指定** | `mybatis.mapper-locations: classpath:mapper/*.xml` | XML 集中放在 `resources/mapper` 下，工程结构更清爽 |
| **注解 SQL** | 方法上直接写 `@Select` / `@Insert` | 无 XML，适合简单语句；复杂动态 SQL 不适用 |

```yaml
mybatis:
  mapper-locations: classpath:mapper/*.xml
  type-aliases-package: com.example.entity
```

#### 三条硬性约束

1. **namespace 必须等于接口全限定名**——否则启动时报 `BindingException: Invalid bound statement (not found)`；
2. **id 必须与方法名完全一致**——所以 **Mapper 接口不允许方法重载**（两个同名方法会导致 id 冲突，解析阶段即报错）；
3. **XML 必须被扫描到**——最常见故障是 XML 未打包进 `target/classes`，本地 IDE 正常、打包后报 `Invalid bound statement`。

#### 本质：方法与 SQL 的绑定

> **核心理解：Mapper 映射就是建立 Java 方法与 SQL 语句之间的对应关系（`namespace + id` 唯一确定一条 `MappedStatement`）。**

### 2.2 参数映射

参数映射建立 **Java 方法参数**与 **SQL 参数**之间的对应关系。

```java
User findById(Long id);
```

```xml
<select id="findById" resultType="com.example.entity.User">
    SELECT *
    FROM user
    WHERE id = #{id}
</select>
```

这里的 `#{id}` 就是 SQL 参数占位符。调用 `userMapper.findById(1L)` 时，MyBatis 将 `1L` 绑定到该占位符。

#### 单参数

单参数（且未加 `@Param`）时，占位符名称**可以任意写**，因为只有一个值可以绑定：

```java
User findById(Long id);
```

```xml
<!-- 下面三种写法等价，均可正确取值 -->
WHERE id = #{id}
WHERE id = #{value}
WHERE id = #{anything}
```

> 虽然合法，但**应保持名称语义一致**，否则后续改成多参数时容易出错。

#### 多参数 @Param

方法有多个参数时，必须用 `@Param` 指定名称：

```java
User findByNameAndAge(
    @Param("username") String username,
    @Param("age") Integer age
);
```

```xml
<select id="findByNameAndAge" resultType="com.example.entity.User">
    SELECT *
    FROM user
    WHERE username = #{username}
    AND age = #{age}
</select>
```

| Java 参数 | XML 参数 |
|---|---|
| `username` | `#{username}` |
| `age` | `#{age}` |

**不加 `@Param` 会怎样？** MyBatis 会把参数封装为 `ParamMap`，可用 `arg0`/`arg1` 或 `param1`/`param2` 取值：

```xml
WHERE username = #{arg0} AND age = #{arg1}
<!-- 或 -->
WHERE username = #{param1} AND age = #{param2}
```

> MyBatis 3.4.1+ 在编译保留参数名（`-parameters`，Spring Boot 的 Maven 插件默认开启）时，也支持直接用 `#{username}`。但这依赖编译配置，**跨团队协作时不可靠**——多参数一律显式加 `@Param`。

#### POJO 与 Map 参数

传入实体对象时，直接引用其属性（通过 getter 反射取值）：

```java
int insert(User user);
```

```xml
<insert id="insert" useGeneratedKeys="true" keyProperty="id">
    INSERT INTO user (username, password)
    VALUES (#{username}, #{password})
</insert>
```

传入 `Map` 时，键名即为占位符名：

```java
List<User> search(Map<String, Object> params);
```

```xml
<select id="search" resultType="com.example.entity.User">
    SELECT * FROM user
    WHERE username LIKE CONCAT('%', #{keyword}, '%')
      AND age &gt;= #{minAge}
</select>
```

#### `#{}` 与 `${}` 的本质差异

| 维度 | `#{}` | `${}` |
|---|---|---|
| 处理方式 | **预编译占位符**，编译为 `?`，由 `PreparedStatement` 设值 | **字符串直接拼接**进 SQL 文本 |
| SQL 注入 | 免疫 | **存在注入风险** |
| 类型处理 | 自动按 JDBC 类型转换（日期、枚举等） | 无类型处理，需自行保证格式 |
| 可用位置 | 参数值位置 | 表名、列名、`ORDER BY`、`LIMIT` 等 SQL 结构位置 |
| 性能 | 可复用执行计划 | 每次生成新 SQL，无法复用 |

```sql
-- 正确：参数值用 #{}
WHERE id = #{id}

-- 正确：结构部分必须用 ${}，但需白名单校验
ORDER BY ${sortColumn} ${sortDirection}
```

> **判断标准**：值用 `#{}`，结构用 `${}`。凡是 `${}` 出现在用户可控的位置，**必须做白名单校验**，否则即为注入漏洞。

#### 本质：参数绑定

> **核心理解：参数映射就是把 Java 方法传入的参数，按名称绑定到 SQL 语句的占位符上。**

### 2.3 结果映射

结果映射建立 **数据库查询结果**与 **Java 对象属性**之间的对应关系。

#### 问题场景：列名与属性名不一致

```sql
CREATE TABLE user (
    id        BIGINT,
    user_name VARCHAR(50),
    user_age  INT
);
```

```java
public class User {
    private Long id;
    private String username;
    private Integer age;

    // getter、setter
}
```

对比两边：

| 数据库列 | Java 属性 | 是否一致 |
|---|---|---|
| `id` | `id` | ✅ |
| `user_name` | `username` | ❌ 多一个下划线 |
| `user_age` | `age` | ❌ 多一个前缀 |

若直接查询：

```xml
<select id="findAll" resultType="com.example.entity.User">
    SELECT * FROM user
</select>
```

MyBatis 默认按**列名与属性名同名匹配**，名称不一致的列会被**静默丢弃**（不报错，值为 `null`），这是最典型的结果映射故障。

有三种常见解决方案。

#### 方式一：SQL 别名

```xml
<select id="findAll" resultType="com.example.entity.User">
    SELECT
        id,
        user_name AS username,
        user_age  AS age
    FROM user
</select>
```

通过别名使查询结果列名与 Java 属性名一致，最轻量。

#### 方式二：ResultMap

ResultMap 是 MyBatis 中自定义查询结果映射规则的核心机制：

```xml
<resultMap id="UserResultMap" type="com.example.entity.User">
    <id     column="id"        property="id"/>
    <result column="user_name" property="username"/>
    <result column="user_age"  property="age"/>
</resultMap>

<select id="findAll" resultMap="UserResultMap">
    SELECT * FROM user
</select>
```

重要属性：

| 配置 | 含义 |
|---|---|
| `resultMap` | 定义一套结果映射规则（`id` 供引用，`type` 指定目标类型） |
| `<id>` | 映射**主键**字段，同时用于标识对象唯一性 |
| `<result>` | 映射**普通**字段 |
| `column` | 数据库查询结果中的列名（或别名） |
| `property` | Java 对象中的属性名 |
| `type` | 最终封装的 Java 类型 |

```xml
<result column="user_name" property="username"/>
```

表示：**将结果集中 `user_name` 列的值，通过 setter 写入 Java 对象的 `username` 属性。**

#### `<id>` 不只是"主键"

`<id>` 与 `<result>` 的差别不在"谁重要"，而在**对象识别**：

- 嵌套映射（`association` / `collection`）时，MyBatis 依据 `<id>` 判断"这行数据是否属于同一个对象"，相同则复用对象、追加集合元素，不同则新建对象；
- **未配置 `<id>` 会导致一对多结果被拆成多个重复的主对象**，或集合元素重复；
- `<id>` 列缺失时，MyBatis 官方建议：即使表中无主键，也应指定能唯一确定一行的列组合。

#### 方式三：自动映射（下划线转驼峰）

见第四节，此处不展开。

#### 自动映射的三个档位

`resultMap` 中未被显式声明的列，是否自动映射由 `autoMappingBehavior` 决定：

| 取值 | 行为 | 适用 |
|---|---|---|
| `NONE` | 关闭自动映射，只映射显式声明部分 | 严格模式，字段必须全写明 |
| `PARTIAL`（**默认**） | 自动映射**不含嵌套结果映射**的列 | 绝大多数场景 |
| `FULL` | 自动映射所有列，包括嵌套结果 | 慎用，易与嵌套规则冲突 |

```yaml
mybatis:
  configuration:
    auto-mapping-behavior: partial
```

单个 `resultMap` 可局部关闭：

```xml
<resultMap id="UserResultMap" type="com.example.entity.User" autoMapping="false">
```

> 自动映射是"便利"，不是"契约"。接口字段一旦依赖隐式匹配，改列名时不会有任何编译期提示，只会在运行期拿到 `null`。

#### ResultMap 的复用能力

| 能力 | 写法 | 用途 |
|---|---|---|
| **继承** | `<resultMap id="UserExtMap" type="..." extends="UserResultMap">` | 复用公共字段，只追加差异 |
| **构造器映射** | `<constructor><idArg .../><arg .../></constructor>` | 映射不可变对象（无 setter，全参构造） |
| **列清单复用** | `<sql id="Base_Column_List">id, user_name</sql>` + `<include refid="Base_Column_List"/>` | 避免 `SELECT *` 与逐处维护列名 |

```xml
<sql id="Base_Column_List">
    id, user_name, user_age
</sql>

<select id="findAll" resultMap="UserResultMap">
    SELECT <include refid="Base_Column_List"/> FROM user
</select>
```

#### 本质：列到属性的赋值

> **核心理解：ResultMap 就是告诉 MyBatis，查询结果中的每一列应该放到 Java 对象的哪个属性中。**

### 2.4 关联映射

关联映射处理**多表关系**及其在 Java 对象中的表现。

有两张表：

`user` 用户表：

| id | username |
|---|---|
| 1 | 张三 |

`order` 订单表：

| id | user_id | amount |
|---|---|---|
| 101 | 1 | 99.9 |
| 102 | 1 | 199.9 |

一个用户可拥有多个订单，属于**一对多**关系。

```java
public class User {
    private Long id;
    private String username;
    private List<Order> orders;   // 一对多
    // getter、setter
}

public class Order {
    private Long id;
    private BigDecimal amount;
    // getter、setter
}
```

#### collection：一对多

```xml
<resultMap id="UserOrderMap" type="com.example.entity.User">
    <id     column="id"       property="id"/>
    <result column="username" property="username"/>

    <collection property="orders" ofType="com.example.entity.Order">
        <id     column="order_id" property="id"/>
        <result column="amount"   property="amount"/>
    </collection>
</resultMap>
```

| 属性 | 含义 |
|---|---|
| `collection` | 映射**一对多**关系 |
| `property` | Java 对象中集合属性的名称 |
| `ofType` | 集合中**元素**的 Java 类型（注意不是 `javaType`） |

实际查询必须写关联 SQL，并为**重复列名设置别名**，否则 `id` 会被后出现的列覆盖：

```xml
<select id="findUserWithOrders" resultMap="UserOrderMap">
    SELECT
        u.id,
        u.username,
        o.id     AS order_id,
        o.amount
    FROM user u
    LEFT JOIN `order` o ON o.user_id = u.id
    WHERE u.id = #{id}
</select>
```

#### collection 的另一种写法：嵌套查询

上面的写法叫**嵌套结果**（一次 JOIN 查完）。另一种是**嵌套查询**（先查主表，再按需查子表）：

```xml
<resultMap id="UserOrderMap2" type="com.example.entity.User">
    <id     column="id"       property="id"/>
    <result column="username" property="username"/>

    <collection property="orders"
                column="id"
                ofType="com.example.entity.Order"
                select="com.example.mapper.OrderMapper.findByUserId"/>
</resultMap>
```

| 写法 | SQL 次数 | 优点 | 缺点 |
|---|---|---|---|
| **嵌套结果**（JOIN） | 1 次 | 无 N+1、一次网络往返 | SQL 列名需起别名；分页会截断集合 |
| **嵌套查询**（`select`） | 1 + N 次 | SQL 简单、可复用、**分页正确** | 存在 **N+1** 问题，需配延迟加载 |

**N+1 问题**：查 100 个用户会执行 1 次主查询 + 100 次子查询。缓解手段：

```yaml
mybatis:
  configuration:
    lazy-loading-enabled: true        # 开启延迟加载
    aggressive-lazy-loading: false    # 按需加载，不提前触发全部属性
```

也可在单个节点上覆盖：`fetchType="lazy"` 或 `fetchType="eager"`。

> **分页与一对多**：`LIMIT 10` 作用于 JOIN 后的**行数**，若一个用户有 3 个订单，返回 10 行实际只对应 4 个用户，集合数据会残缺。一对多 + 分页应使用**嵌套查询**（先分页查主表，再按 id 批量查子表）。

#### association：一对一 / 多对一

例如一个订单属于一个用户。`Order` 实体：

```java
public class Order {
    private Long id;
    private BigDecimal amount;
    private User user;    // 多对一
    // getter、setter
}
```

```xml
<resultMap id="OrderUserMap" type="com.example.entity.Order">
    <id     column="order_id" property="id"/>
    <result column="amount"   property="amount"/>

    <association property="user" javaType="com.example.entity.User">
        <id     column="user_id"  property="id"/>
        <result column="username" property="username"/>
    </association>
</resultMap>
```

`association` 映射**单个关联对象**，`javaType` 指定该对象的类型（对比 `collection` 用 `ofType`）。

对应的嵌套查询写法：

```xml
<association property="user"
             column="user_id"
             javaType="com.example.entity.User"
             select="com.example.mapper.UserMapper.findById"/>
```

#### 本质：对象到对象的嵌套

> **核心理解：**
> `collection` —— 一个对象关联**多个**对象，用于一对多；
> `association` —— 一个对象关联**一个**对象，用于一对一或多对一。

---

## 三、resultType 和 resultMap 的区别

这两个配置在 MyBatis 中非常常见，也是最容易混淆的知识点。

| 对比维度 | `resultType` | `resultMap` |
|---|---|---|
| 作用 | 指定结果封装类型 | 自定义结果映射规则 |
| 使用难度 | 简单 | 相对复杂 |
| 字段名称一致 | 可直接自动映射 | 也可自动映射 |
| 字段名称不一致 | 需配合 SQL 别名 | 直接配置 `column → property` |
| 复杂对象关联 | 不支持关联映射 | 支持 `association` / `collection` |
| 复用性 | 无法复用 | 可定义一次、多处引用、可继承 |
| 适用场景 | 简单查询、DTO 投影 | 命名不一致、多表关联、需精细控制 |

### 3.1 resultType 示例

```xml
<select id="findById" resultType="com.example.entity.User">
    SELECT id, username, password
    FROM user
    WHERE id = #{id}
</select>
```

适合字段名能自动匹配、结构简单的查询。

### 3.2 resultMap 示例

```xml
<resultMap id="UserResultMap" type="com.example.entity.User">
    <id     column="id"        property="id"/>
    <result column="user_name" property="username"/>
</resultMap>

<select id="findById" resultMap="UserResultMap">
    SELECT id, user_name
    FROM user
    WHERE id = #{id}
</select>
```

适合字段名不一致、需要特殊映射规则或存在复杂关联的查询。

### 3.3 一个常被忽略的事实

`resultType` **不是** `resultMap` 的替代品，而是它的**简化书写**：MyBatis 在解析 `resultType` 时会自动生成一个隐式 `ResultMap`，规则为"同名映射 + 自动映射"。

正因为如此：

- 只写 `resultType` 时，`map-underscore-to-camel-case` 依然生效（它作用于自动映射阶段）；
- 只写 `resultType` 时，`autoMappingBehavior` 依然生效；
- 两者**不能同时指定**，否则 XML 解析阶段即报错，应用启动失败。

> 选择判据：**能用 `resultType` 就不写 `resultMap`**；一旦出现"列名对不上""需要嵌套对象""同一套映射要被多处复用"三者之一，改用 `resultMap`。

---

## 四、下划线转驼峰映射

实际开发中，数据库通常用下划线命名，Java 通常用小驼峰。

| 数据库字段 | Java 属性 |
|---|---|
| `user_name` | `userName` |
| `create_time` | `createTime` |
| `update_time` | `updateTime` |
| `order_amount` | `orderAmount` |

### 4.1 配置方式

原生 MyBatis（`mybatis-spring-boot-starter`）：

```yaml
mybatis:
  configuration:
    map-underscore-to-camel-case: true
```

MyBatis-Plus：

```yaml
mybatis-plus:
  configuration:
    map-underscore-to-camel-case: true
```

开启后自动转换：

```text
user_name    → userName
create_time  → createTime
order_amount → orderAmount
```

### 4.2 两个容易踩的点

1. **默认值不同**：原生 MyBatis 该选项**默认 `false`**，必须显式开启；MyBatis-Plus **默认 `true`**。从 MP 换到原生 MyBatis 时，最容易出现"大量字段为 `null`"。
2. **可用性低于 ResultMap**：自动转换只会做"去掉下划线 + 首字母大写"，因此以下情况**不生效**，仍需别名或 `resultMap`：
   - 前缀式命名：`t_user_name` → 无法得到 `userName`；
   - 缩写不一致：`user_id_card` 与 `idCard`；
   - 需要类型转换的列（如 `status` 存数字、Java 用枚举）。

> **配置不是万能的**：`map-underscore-to-camel-case` 解决的是"机械命名差异"，解决不了"语义差异"。语义差异必须用 `resultMap` 显式声明，否则出错时没有任何提示。

---

## 五、映射机制总结与常见问题

### 5.1 四类映射总览

| 映射类型 | 建立的对应关系 | 主要配置 |
|---|---|---|
| Mapper 映射 | Java 方法与 SQL 语句 | `namespace`、`id` |
| 参数映射 | Java 参数与 SQL 参数 | `#{}`、`@Param` |
| 结果映射 | 数据库列与 Java 属性 | `resultType`、`resultMap` |
| 关联映射 | 对象之间的关联关系 | `association`、`collection` |

### 5.2 核心知识点速记

1. **Mapper**：`namespace + id` 唯一确定一条 SQL，接口与 XML 的绑定靠这两者；
2. **`#{}`**：预编译占位符，防注入，用于**值**；
3. **`${}`**：字符串拼接，用于**表名/列名/排序**，必须白名单校验；
4. **`@Param`**：多参数时指定名称，避免依赖 `arg0`/`param1`；
5. **`resultType`**：指定查询结果封装成什么类型（本质是隐式 ResultMap）；
6. **`resultMap`**：自定义"列 → 属性"的映射规则，可复用、可继承；
7. **`<id>`**：映射主键，并承担**嵌套映射时的对象识别**职责；
8. **`<result>`**：映射普通字段；
9. **`<association>`**：映射单个关联对象（一对一 / 多对一）；
10. **`<collection>`**：映射关联对象集合（一对多）；
11. **`map-underscore-to-camel-case`**：开启下划线转驼峰自动映射，原生 MyBatis 默认关闭。

### 5.3 常见故障对照表

| 现象 | 根因 | 排查方向 |
|---|---|---|
| `Invalid bound statement (not found)` | 接口与 XML 未绑定 | `namespace` 是否等于接口全限定名；XML 是否被打包进 `classes`；`mapper-locations` 是否正确 |
| 查询结果对象为 `null`（SQL 有数据） | 列名与属性名不匹配，自动映射失败 | 开启驼峰映射、加别名、或写 `resultMap` |
| 部分字段恒为 `null` | 同上，仅个别列不一致 | 用 `resultMap` 显式声明差异列 |
| 一对多集合元素重复 | 缺少 `<id>`，无法识别同一对象 | 在 `resultMap` 与 `collection` 中都配置 `<id>` |
| 集合数据缺失（分页时） | JOIN + `LIMIT` 截断了行 | 改用嵌套查询分页 |
| 多参数提示找不到属性 | 未加 `@Param`，或名为 `arg0` | 显式加 `@Param` |
| 启动报"resultType 与 resultMap 同时存在" | 两个属性写在同一语句 | 二选一 |
| 插入后拿不到自增主键 | 未配置回填 | `useGeneratedKeys="true" keyProperty="id"` |
| `${}` 拼接后 SQL 语法错误 | 字符串未加引号或类型不符 | 结构用 `${}`、值用 `#{}` |

### 5.4 最后理解

MyBatis 的映射机制，本质上是让 Java 世界中的**方法、参数、对象**，与数据库世界中的 **SQL、字段、表数据**建立对应关系。

四层映射分别对应调用链上的四个环节：**方法 → SQL**（Mapper）、**参数 → 占位符**（参数映射）、**结果列 → 属性**（结果映射）、**对象 → 对象**（关联映射）。

理解了这套机制，`Mapper` 接口、`Mapper.xml`、`ResultMap`、`association`、`collection` 这些概念就不再是零散的配置项，而是同一个问题的不同侧面。
