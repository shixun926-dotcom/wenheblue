## 目录

- [[#一、速览]]
- [[#二、引入数据库依赖]]
    - [[#1. 驱动依赖（必需）]]
    - [[#2. 连接池依赖（推荐）]]
    - [[#3. MyBatis 依赖（后续使用）]]
- [[#三、什么是 JDBC]]
- [[#四、JDBC 核心 API]]
- [[#五、JDBC 操作数据库的固定六步]]
    - [[#常见 URL 参数]]
- [[#六、JDBC 查询数据]]
- [[#七、ResultSet 详解]]
    - [[#1. 本质]]
    - [[#2. 常用方法]]
    - [[#3. 类型映射]]
    - [[#4. 可滚动、可更新的结果集]]
- [[#八、JDBC 执行 DML 与 DQL]]
    - [[#1. 三种执行方法]]
    - [[#2. DML 示例]]
    - [[#3. 事务控制]]
    - [[#4. 批处理]]
- [[#九、预编译 SQL（PreparedStatement）]]
    - [[#1. 为什么用]]
    - [[#2. 预编译性能更高的原因]]
    - [[#3. 如何执行 SQL]]
- [[#十、工具类与连接池]]
    - [[#1. 封装 JdbcUtils]]
    - [[#2. 为什么用连接池]]
- [[#十一、MyBatis]]
    - [[#1. 定位]]
    - [[#2. 核心对象]]
    - [[#3. 配置要点]]
- [[#十三、面试速记]]

---

## 一、速览

| 主题 | 一句话记住 |
|---|---|
| JDBC 是什么 | Java 访问关系型数据库的**标准 API**，是一组接口，由各数据库厂商提供驱动实现 |
| 核心流程 | 注册驱动 → 获取连接 → 创建执行对象 → 设置参数 → 执行并处理结果 → 关闭资源 |
| 查询用什么 | `executeQuery()` → `ResultSet` |
| 增删改用什么 | `executeUpdate()` → 返回影响行数 |
| 一定用哪种 | `PreparedStatement`（预编译，防注入） |

---

## 二、引入数据库依赖

### 1. 驱动依赖（必需）

```xml
<!-- MySQL 8.x 驱动，新坐标 -->
<dependency>
    <groupId>com.mysql</groupId>
    <artifactId>mysql-connector-j</artifactId>
    <version>8.3.0</version>
</dependency>
```

> [!note]
> 旧版本坐标是 `mysql:mysql-connector-java`，5.x 驱动类为 `com.mysql.jdbc.Driver`，8.x 为 `com.mysql.cj.jdbc.Driver`。

### 2. 连接池依赖（推荐）

```xml
<dependency>
    <groupId>com.alibaba</groupId>
    <artifactId>druid</artifactId>
    <version>1.2.23</version>
</dependency>
```

### 3. MyBatis 依赖（后续使用）

```xml
<dependency>
    <groupId>org.mybatis</groupId>
    <artifactId>mybatis</artifactId>
    <version>3.5.16</version>
</dependency>
```

---

## 三、什么是 JDBC

**JDBC（Java Database Connectivity）** 是 Java 官方提供的一套**操作数据库的规范**，位于 `java.sql` 包中。

- 它本身是**接口**（`Connection`、`Statement`、`ResultSet`…），不含实现；
- 真正的实现由数据库厂商提供的**驱动（Driver）**完成；
- 好处：换数据库时，Java 代码基本不用改，只换驱动和 URL。

```
Java 程序 → JDBC 接口 → 数据库驱动 → 数据库
```

---

## 四、JDBC 核心 API

| 接口 / 类 | 作用 |
|---|---|
| `DriverManager` | 管理驱动、获取连接 |
| `Driver` | 驱动接口，由厂商实现 |
| `Connection` | 一个数据库连接，也是事务的单位 |
| `Statement` | 执行静态 SQL，有拼接注入风险 |
| `PreparedStatement` | 预编译 SQL，`Statement` 的子接口，**实际开发首选** |
| `CallableStatement` | 调用存储过程 |
| `ResultSet` | 查询结果集，本质是游标 |
| `DataSource` | 数据源 / 连接池接口（推荐取代 `DriverManager`） |

---

## 五、JDBC 操作数据库的固定六步

| 步骤 | 操作 | 关键 API |
|---|---|---|
| 1 | 注册驱动 | `Class.forName(...)`，JDBC 4.0 后可依赖 SPI 自动加载 |
| 2 | 获取连接 | `DriverManager.getConnection(url, user, pwd)` |
| 3 | 创建执行对象 | `conn.prepareStatement(sql)` |
| 4 | 设置参数 | `ps.setInt / setString ...`（索引从 **1** 开始） |
| 5 | 执行并处理结果 | `executeQuery()` / `executeUpdate()` |
| 6 | 释放资源 | `close()`，**先开后关**：ResultSet → Statement → Connection |

```java
String url = "jdbc:mysql://localhost:3306/demo"
           + "?useSSL=false&serverTimezone=Asia/Shanghai&characterEncoding=utf8";

try (Connection conn = DriverManager.getConnection(url, "root", "123456");
     PreparedStatement ps = conn.prepareStatement("select id, name, age from user where age > ?")) {

    ps.setInt(1, 18);
    try (ResultSet rs = ps.executeQuery()) {
        while (rs.next()) {
            System.out.println(rs.getInt("id") + " " + rs.getString("name"));
        }
    }
} // try-with-resources 自动关闭，顺序与声明相反
```

### 常见 URL 参数

| 参数 | 说明 |
|---|---|
| `serverTimezone=Asia/Shanghai` | 时区，8.x 驱动建议显式指定 |
| `characterEncoding=utf8` | 字符编码 |
| `useSSL=false` | 本地开发关闭 SSL 警告 |
| `allowPublicKeyRetrieval=true` | 8.x 本地连接常见报错时加 |
| `rewriteBatchedStatements=true` | 提升批处理性能 |

---

## 六、JDBC 查询数据

```java
String sql = "select id, name, age, create_time from user where name like ?";
try (PreparedStatement ps = conn.prepareStatement(sql)) {
    ps.setString(1, "%张%");
    try (ResultSet rs = ps.executeQuery()) {
        List<User> list = new ArrayList<>();
        while (rs.next()) {
            User u = new User();
            u.setId(rs.getInt("id"));
            u.setName(rs.getString("name"));
            u.setAge(rs.getObject("age", Integer.class));   // 可为 null
            u.setCreateTime(rs.getTimestamp("create_time"));
            list.add(u);
        }
    }
}
```

> [!warning]
> 用 `getInt()` 取可能为 `NULL` 的列会返回 `0`，无法区分「0」和「NULL」。可空字段用 `getObject(列名, 类型.class)` 或配合 `rs.wasNull()` 判断。

---

## 七、ResultSet 详解

### 1. 本质

`ResultSet` 是一个**指向结果集表格的游标**，初始位置在**第一行之前**，必须调用 `next()` 才能读取数据。

```java
while (rs.next()) {   // 有下一行返回 true，并把游标下移
    // 读取当前行
}
```

### 2. 常用方法

| 方法 | 说明 |
|---|---|
| `next()` | 下移一行，有数据返回 true |
| `previous()` / `first()` / `last()` / `absolute(n)` | 需可滚动结果集 |
| `getInt(int)` / `getInt(String)` | 按**列索引（从 1 开始）**或列名获取 |
| `getString(...)` | 最通用，很多类型都能转字符串 |
| `getObject(...)` | 通用获取，配合类型更安全 |
| `getObject("age", Integer.class)` | JDBC 4.1+，推荐用于可空字段 |
| `wasNull()` | 判断上一个 get 值是否为 SQL NULL |
| `getMetaData()` | 获取列名、列数、类型等信息 |

### 3. 类型映射

| SQL 类型 | 推荐 getter | Java 类型 |
|---|---|---|
| INT | `getInt` | int / Integer |
| BIGINT | `getLong` | long / Long |
| VARCHAR / CHAR / TEXT | `getString` | String |
| DECIMAL / NUMERIC | `getBigDecimal` | BigDecimal |
| DATE | `getDate` | java.sql.Date |
| TIME | `getTime` | java.sql.Time |
| DATETIME / TIMESTAMP | `getTimestamp` | java.sql.Timestamp |
| TINYINT(1) / BOOLEAN | `getBoolean` | boolean / Boolean |
| BLOB | `getBytes` / `getBinaryStream` | byte[] / InputStream |

> [!tip]
> `java.sql.Date/Time/Timestamp` 都是 `java.util.Date` 的子类，存入实体时通常再 `new java.util.Date(ts.getTime())`。

### 4. 可滚动、可更新的结果集

```java
Statement st = conn.createStatement(
        ResultSet.TYPE_SCROLL_INSENSITIVE,   // 可滚动
        ResultSet.CONCUR_UPDATABLE);         // 可更新
```

日常开发几乎不用，了解即可。

---

## 八、JDBC 执行 DML 与 DQL

### 1. 三种执行方法

| 方法 | 返回值 | 适用语句 |
|---|---|---|
| `executeQuery(String sql)` | `ResultSet` | **DQL**（SELECT） |
| `executeUpdate(String sql)` | `int` 影响行数 | **DML**（INSERT / UPDATE / DELETE）、DDL |
| `execute(String sql)` | `boolean`，true 表示有结果集 | 不确定语句类型时 |

### 2. DML 示例

```java
String sql = "update user set age = ? where id = ?";
try (PreparedStatement ps = conn.prepareStatement(sql)) {
    ps.setInt(1, 20);
    ps.setInt(2, 1);
    int rows = ps.executeUpdate();
    System.out.println("影响行数：" + rows);
}
```

### 3. 事务控制

JDBC 默认**自动提交**，每条 SQL 独立成事务。多条语句要么全成功要么全失败时必须手动控制：

```java
conn.setAutoCommit(false);
try {
    // 多条 DML
    conn.commit();
} catch (Exception e) {
    conn.rollback();
    throw e;
} finally {
    conn.setAutoCommit(true);
}
```

### 4. 批处理

```java
String sql = "insert into user(name, age) values(?, ?)";
try (PreparedStatement ps = conn.prepareStatement(sql)) {
    for (User u : list) {
        ps.setString(1, u.getName());
        ps.setInt(2, u.getAge());
        ps.addBatch();
    }
    ps.executeBatch();     // 或 executeLargeBatch()
}
```

> 配合 URL 参数 `rewriteBatchedStatements=true`，MySQL 才会真正合并成多值插入。

---

## 九、预编译 SQL（PreparedStatement）

### 1. 为什么用

```java
// ❌ 字符串拼接：SQL 注入
String sql = "select * from user where username = '" + name + "' and password = '" + pwd + "'";
// 输入 pwd = ' or '1'='1 即可绕过登录
```

```java
// ✅ 预编译：参数只当值，不参与 SQL 语法解析
String sql = "select * from user where username = ? and password = ?";
```

### 2. 预编译性能更高的原因

| 原因 | 说明 |
|---|---|
| 编译一次，多次执行 | SQL 结构固定，数据库只需解析、编译、生成执行计划一次 |
| 执行计划可复用 | 后续执行只传入参数值，省去重复解析开销 |
| 网络传输更少 | 重复执行时只传参数，不传整条 SQL |
| 类型明确 | 参数类型由 `setXxx` 指定，减少隐式转换 |

> [!warning]
> MySQL 驱动默认 `useServerPrepStmts=false`，此时是**客户端预编译**（本地把 `?` 替换成转义后的值），性能收益有限，但**防注入能力依然成立**。要获得服务端预编译的性能收益，需显式开启 `useServerPrepStmts=true`。

### 3. 如何执行 SQL

| 场景 | 写法 |
|---|---|
| 固定 SQL + 可变参数 | `prepareStatement(sql)` + `setXxx` + `executeQuery/Update` |
| 无参数 | `createStatement()` + `executeQuery(sql)` |
| SQL 结构可变（表名、排序列） | 无法用 `?` 占位，只能拼接，**必须做白名单校验** |

```java
// 占位符不能用于表名、列名、关键字
// ❌ "select * from ? "
// ✅ "select * from " + safeTableName
```

---

## 十、工具类与连接池

### 1. 封装 JdbcUtils

```java
public class JdbcUtils {
    private static final DataSource DS;

    static {
        DruidDataSource ds = new DruidDataSource();
        ds.setUrl("jdbc:mysql://localhost:3306/demo?useSSL=false&serverTimezone=Asia/Shanghai");
        ds.setUsername("root");
        ds.setPassword("123456");
        ds.setInitialSize(5);
        ds.setMaxActive(20);
        ds.setMaxWait(3000);
        DS = ds;
    }

    public static Connection getConnection() throws SQLException {
        return DS.getConnection();
    }
}
```

### 2. 为什么用连接池

| 对比 | DriverManager | DataSource / 连接池 |
|---|---|---|
| 连接创建 | 每次新建，代价高 | 预先创建、复用 |
| 性能 | 差 | 好 |
| 管理 | 手动 | 可配置最大连接、超时、监控 |
| 常用实现 | — | Druid、HikariCP、DBCP |

典型配置项：`initialSize`、`maxActive`、`minIdle`、`maxWait`、`validationQuery`。

---

## 十一、MyBatis

JDBC 写多了会发现大量重复代码：取连接、设参数、遍历 ResultSet、封装对象。MyBatis 就是来解决这些的。

### 1. 定位

| 对比项 | JDBC | MyBatis | Hibernate / JPA |
|---|---|---|---|
| SQL 控制 | 手写 | 手写 | 框架生成 |
| 结果映射 | 手动 | 自动 / resultMap | 自动 |
| 类型 | 底层 API | **半自动 ORM** | 全自动 ORM |
| 适用 | 学习、简单场景 | 企业主流 | 业务模型稳定、少复杂 SQL |

### 2. 核心对象

| 对象 | 作用 | 生命周期 |
|---|---|---|
| `SqlSessionFactoryBuilder` | 读取配置，构建工厂 | 方法内临时 |
| `SqlSessionFactory` | 生产 `SqlSession`，**全局唯一** | 应用级 |
| `SqlSession` | 一次会话，执行 SQL、管理事务 | 请求 / 方法级 |
| Mapper 接口代理 | 把接口方法映射到 SQL | 随 SqlSession |

```java
InputStream in = Resources.getResourceAsStream("mybatis-config.xml");
SqlSessionFactory factory = new SqlSessionFactoryBuilder().build(in);

try (SqlSession session = factory.openSession(true)) {   // true = 自动提交
    UserMapper mapper = session.getMapper(UserMapper.class);
    User user = mapper.selectById(1);
}
```

### 3. 配置要点

| 配置项 | 说明 |
|---|---|
| `mapUnderscoreToCamelCase=true` | `create_time` 自动映射到 `createTime` |
| `typeAliases` | 简化 `resultType` 书写 |
| `environments` | 数据源与事务管理器 |
| `mappers` | 注册 XML 或接口 |


---

## 十三、面试速记

1. **JDBC 六步**：注册驱动 → 获取连接 → 创建 Statement → 设参 → 执行处理结果 → 关闭资源。
2. **Statement vs PreparedStatement**：后者预编译、参数化、防注入、可复用执行计划；前者拼接 SQL，适合无参数静态 SQL。
3. **`executeQuery` / `executeUpdate` / `execute`** 的区别与返回值。
4. **ResultSet 是游标**，初始在第一行之前，`next()` 下移；列索引从 1 开始。
5. **预编译为什么快**：SQL 一次编译、执行计划缓存、只传参数、减少网络传输；同时参数与语法分离，天然防注入。
6. **`#{}` vs `${}`**：前者占位符预编译，后者字符串拼接。
7. **`java.sql.Date` 与 `java.util.Date`** 是子类关系。
8. **MyBatis 是半自动 ORM**，SQL 手写、映射自动，比 Hibernate 更可控。

---

