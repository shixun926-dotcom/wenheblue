## 目录

- [[#一、MyBatis 入门]]
    - [[#1. 是什么]]
    - [[#2. 解决 JDBC 的哪些痛点]]
    - [[#3. 核心对象]]
    - [[#4. 执行流程]]
    - [[#5. 快速上手]]
- [[#二、MyBatis 核心配置文件]]
    - [[#1. mybatis-config.xml 骨架]]
    - [[#2. properties]]
    - [[#3. settings 常用项]]
    - [[#4. typeAliases]]
    - [[#5. environments / transactionManager / dataSource]]
    - [[#6. mappers 注册方式]]
    - [[#7. Mapper XML 文件头与标签]]
- [[#三、数据库连接池]]
    - [[#1. 为什么需要连接池]]
    - [[#2. MyBatis 内置数据源的三种类型]]
    - [[#3. 主流第三方连接池对比]]
    - [[#4. 方式一：纯 MyBatis 接入 Druid]]
    - [[#5. 方式二：Spring Boot + MyBatis Starter]]
    - [[#6. 参数怎么调]]
    - [[#7. 连接泄漏排查]]
    - [[#8. 监控]]
    - [[#9. 常见坑]]
- [[#四、MyBatis 增删改查]]
    - [[#1. Mapper 接口]]
    - [[#2. 查询]]
    - [[#3. 新增与主键回填]]
    - [[#4. 批量插入]]
    - [[#5. 修改]]
    - [[#6. 删除]]
    - [[#7. 事务]]
    - [[#1. 依赖]]
    - [[#2. application.yml]]
    - [[#3. 注册 Mapper（二选一）]]
    - [[#4. Mapper 接口（Spring Boot 版）]]
    - [[#5. Service 层与事务（Spring Boot 写法）]]
    - [[#6. 纯 MyBatis 与 Spring Boot 对照]]
    - [[#7. 两个细节]]
- [[#五、Mapper 接口与 XML 的对应关系]]
- [六、参数传递与 #{} / ${}](#%E5%85%AD%E3%80%81%E5%8F%82%E6%95%B0%E4%BC%A0%E9%80%92%E4%B8%8E%20%60%23%7B%7D%60%20%2F%20%60%24%7B%7D%60)
    - [[#1. 参数传递规则]]
    - [2. #{} 与 ${}](#2.%20%60%23%7B%7D%60%20%E4%B8%8E%20%60%24%7B%7D%60)
    - [[#3. 特殊类型处理]]
- [[#七、结果映射]]
    - [[#1. resultType]]
    - [[#2. resultMap]]
    - [[#3. 一对一]]
    - [[#4. 一对多]]
    - [[#5. 嵌套查询与 N+1]]
- [[#八、动态 SQL]]
- [[#九、缓存]]
    - [[#1. 一级缓存失效条件]]
    - [[#2. 二级缓存]]
- [[#十、常见坑与最佳实践]]
- [[#十一、对比]]
    - [[#1. MyBatis vs JDBC vs Hibernate / JPA]]
    - [[#2. 连接池对比]]
    - [[#3. dataSource 三种类型]]
    - [4. #{} vs ${}](#4.%20%60%23%7B%7D%60%20vs%20%60%24%7B%7D%60)
    - [[#5. resultType vs resultMap]]
    - [[#6. 一级缓存 vs 二级缓存]]
    - [[#7. 动态 SQL 标签速查]]

---

## 一、MyBatis 入门

### 1. 是什么

MyBatis 是一个**持久层框架**，属于**半自动 ORM**：

- SQL 由开发者手写，放在 XML 或注解里；
- 参数设置、结果集映射、连接管理交给框架；
- 相比 JDBC，省去大量重复的 `setXxx`、`rs.getXxx`、资源关闭代码。

```
Java 方法 → Mapper 接口 → XML 中的 SQL → JDBC → 连接池 → 数据库
```

### 2. 解决 JDBC 的哪些痛点

| JDBC 的痛点 | MyBatis 的做法 |
|---|---|
| 取连接、关资源代码重复 | `SqlSession` 统一管理 |
| 参数设置繁琐 | `#{}` 自动映射参数 |
| 结果封装靠手写 | `resultType` / `resultMap` 自动映射 |
| SQL 散落在 Java 代码里 | SQL 集中在 XML，便于维护 |
| 动态条件拼接难 | `<if>`、`<where>` 等动态 SQL 标签 |

### 3. 核心对象

| 对象 | 作用 | 生命周期 |
|---|---|---|
| `SqlSessionFactoryBuilder` | 读取配置，构建工厂 | 方法内临时 |
| `SqlSessionFactory` | 生产 `SqlSession`，**全局唯一** | 应用级 |
| `SqlSession` | 一次会话，执行 SQL、管理事务 | 请求 / 方法级 |
| Mapper 接口代理 | 把接口方法映射到 SQL | 随 `SqlSession` |

### 4. 执行流程

```
mybatis-config.xml
      ↓ 解析
SqlSessionFactory
      ↓ openSession()
SqlSession
      ↓ getMapper()
Mapper 代理对象
      ↓ 方法名 → namespace + id
执行 SQL → 参数映射 → 结果映射 → 返回对象
```

### 5. 快速上手

```java
InputStream in = Resources.getResourceAsStream("mybatis-config.xml");
SqlSessionFactory factory = new SqlSessionFactoryBuilder().build(in);

try (SqlSession session = factory.openSession(true)) {   // true = 自动提交
    UserMapper mapper = session.getMapper(UserMapper.class);
    User user = mapper.selectById(1);
    System.out.println(user);
}
```

---

## 二、MyBatis 核心配置文件

### 1. mybatis-config.xml 骨架

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE configuration
        PUBLIC "-//mybatis.org//DTD Config 3.0//EN"
        "https://mybatis.org/dtd/mybatis-3-config.dtd">
<configuration>

    <!-- 1. 外部属性文件 -->
    <properties resource="db.properties"/>

    <!-- 2. 全局设置 -->
    <settings>
        <setting name="mapUnderscoreToCamelCase" value="true"/>
        <setting name="logImpl" value="STDOUT_LOGGING"/>
        <setting name="cacheEnabled" value="true"/>
        <setting name="lazyLoadingEnabled" value="true"/>
    </settings>

    <!-- 3. 类型别名 -->
    <typeAliases>
        <package name="com.example.entity"/>
    </typeAliases>

    <!-- 4. 环境：事务管理器 + 数据源 -->
    <environments default="dev">
        <environment id="dev">
            <transactionManager type="JDBC"/>
            <dataSource type="POOLED">
                <property name="driver" value="${jdbc.driver}"/>
                <property name="url" value="${jdbc.url}"/>
                <property name="username" value="${jdbc.username}"/>
                <property name="password" value="${jdbc.password}"/>
            </dataSource>
        </environment>
    </environments>

    <!-- 5. 注册 Mapper -->
    <mappers>
        <package name="com.example.mapper"/>
        <!-- 或 <mapper resource="mapper/UserMapper.xml"/> -->
    </mappers>

</configuration>
```

> [!warning]
> `<configuration>` 子标签**顺序不能乱**，必须按 DTD：
> `properties → settings → typeAliases → typeHandlers → objectFactory → plugins → environments → databaseIdProvider → mappers`。

### 2. properties

```properties
jdbc.driver=com.mysql.cj.jdbc.Driver
jdbc.url=jdbc:mysql://localhost:3306/demo?useSSL=false&serverTimezone=Asia/Shanghai
jdbc.username=root
jdbc.password=123456
```

| 引入方式 | 说明 |
|---|---|
| `resource="db.properties"` | 从 classpath 读 |
| `url="file:..."` | 从文件系统 / 网络读 |
| `<property name="..." value="..."/>` | 内联定义，优先级最低 |

### 3. settings 常用项

| 配置 | 默认 | 作用 |
|---|---|---|
| `mapUnderscoreToCamelCase` | false | `create_time` → `createTime` |
| `logImpl` | 自动 | 日志实现，`STDOUT_LOGGING` 直接打印 SQL |
| `cacheEnabled` | true | 二级缓存总开关 |
| `lazyLoadingEnabled` | false | 关联对象懒加载 |
| `aggressiveLazyLoading` | false | 是否立即加载全部懒加载属性 |
| `useGeneratedKeys` | false | 全局开启主键回填 |
| `defaultStatementTimeout` | 无 | SQL 超时秒数 |
| `jdbcTypeForNull` | OTHER | 传 null 时的 JDBC 类型，Oracle 需设 `NULL` |

### 4. typeAliases

| 写法 | 效果 |
|---|---|
| `<typeAlias type="com.example.User" alias="User"/>` | 指定别名 |
| `<package name="com.example.entity"/>` | 包下所有类，别名为类名首字母小写，且不区分大小写 |
| 内置别名 | `int`、`integer`、`string`、`list`、`map` 等 |

```xml
<select id="selectById" resultType="User">   <!-- 不用写全限定名 -->
```

### 5. environments / transactionManager / dataSource

| 节点 | 可选值 | 说明 |
|---|---|---|
| `transactionManager type` | `JDBC` | 使用 JDBC 的提交、回滚，**常用** |
| | `MANAGED` | 交给容器管理，如 Spring |
| `dataSource type` | `UNPOOLED` | 每次新建连接，仅适合学习 |
| | `POOLED` | MyBatis 内置连接池，**常用** |
| | `JNDI` | 从容器获取数据源 |

> 多个环境用 `default` 指定默认；一个 `SqlSessionFactory` 只绑定一个环境。

### 6. mappers 注册方式

| 方式 | 写法 | 适用 |
|---|---|---|
| 资源路径 | `<mapper resource="mapper/UserMapper.xml"/>` | XML 在 resources 下 |
| 全限定 URL | `<mapper url="file:///..."/>` | 绝对路径 |
| 接口类 | `<mapper class="com.example.mapper.UserMapper"/>` | 注解方式，或 XML 与接口同包同名 |
| 包扫描 | `<package name="com.example.mapper"/>` | **最常用** |

### 7. Mapper XML 文件头与标签

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE mapper
        PUBLIC "-//mybatis.org//DTD Mapper 3.0//EN"
        "https://mybatis.org/dtd/mybatis-3-mapper.dtd">
<mapper namespace="com.example.mapper.UserMapper">

    <!-- SQL 片段 -->
    <sql id="baseColumns">
        id, name, age, create_time
    </sql>

    <!-- 结果映射 -->
    <resultMap id="userMap" type="User">
        <id property="id" column="id"/>
        <result property="userName" column="name"/>
        <result property="createTime" column="create_time"/>
    </resultMap>

</mapper>
```

| 标签 | 作用 |
|---|---|
| `<select>` | 查询，必须指定 `resultType` 或 `resultMap` |
| `<insert>` | 插入，可回填主键 |
| `<update>` | 更新 |
| `<delete>` | 删除 |
| `<sql>` / `<include>` | SQL 片段定义与引用 |
| `<resultMap>` | 自定义结果映射 |
| `<cache>` / `<cache-ref>` | 二级缓存 |
| `<parameterMap>` | 已废弃，不要用 |

---

## 三、数据库连接池

### 1. 为什么需要连接池

一次数据库连接的建立，要经历 TCP 三次握手、身份认证、会话初始化、权限加载，耗时通常在**几十毫秒**量级。如果每次查询都新建连接，高并发下会把时间全花在建立连接上，还容易把数据库的 `max_connections` 打满。

连接池做的事：

| 能力 | 说明 |
|---|---|
| 复用 | 连接用完后归还，而不是关闭 |
| 限流 | 用 `maxActive` 控制最大并发连接数，保护数据库 |
| 预热 | `initialSize` 提前建好连接，避免首请求变慢 |
| 健康检查 | `validationQuery` 检测失效连接 |
| 回收 | 空闲超时、借用超时后回收或重建 |
| 监控 | 活跃数、等待数、慢 SQL 统计 |

### 2. MyBatis 内置数据源的三种类型

| type | 实现类 | 连接管理 | 性能 | 适用 |
|---|---|---|---|---|
| `UNPOOLED` | `UnpooledDataSource` | 每次新建、用完关闭 | 低 | 学习、单元测试 |
| `POOLED` | `PooledDataSource` | 内部维护空闲 / 活跃连接 | 中 | 单机项目，**默认推荐** |
| `JNDI` | `JndiDataSourceFactory` | 由容器提供 | 取决于容器 | Java EE / Tomcat 环境 |

#### POOLED 的配置

```xml
<dataSource type="POOLED">
    <property name="driver" value="${jdbc.driver}"/>
    <property name="url" value="${jdbc.url}"/>
    <property name="username" value="${jdbc.username}"/>
    <property name="password" value="${jdbc.password}"/>

    <!-- 连接池参数 -->
    <property name="poolMaximumActiveConnections" value="20"/>
    <property name="poolMaximumIdleConnections" value="5"/>
    <property name="poolMaximumCheckoutTime" value="20000"/>
    <property name="poolTimeToWait" value="20000"/>
    <property name="poolPingQuery" value="select 1"/>
    <property name="poolPingEnabled" value="true"/>
    <property name="poolPingConnectionsNotUsedFor" value="60000"/>
</dataSource>
```

| 参数 | 默认 | 说明 |
|---|---|---|
| `poolMaximumActiveConnections` | 10 | 最大活跃连接数 |
| `poolMaximumIdleConnections` | 5 | 最大空闲连接数 |
| `poolMaximumCheckoutTime` | 20000ms | 连接被借出的最长时间，超时会被强制回收 |
| `poolTimeToWait` | 20000ms | 池满时获取连接的等待时间，超时抛异常 |
| `poolPingQuery` | 无 | 健康检查 SQL，建议 `select 1` |
| `poolPingEnabled` | false | 是否开启健康检查 |
| `poolPingConnectionsNotUsedFor` | 0 | 空闲多久后触发一次 ping |

> [!warning]
> MyBatis 内置连接池**功能较弱**：没有连接泄漏检测、没有监控面板、空闲回收策略粗糙，生产环境建议换成 Druid 或 HikariCP。

#### PooledDataSource 内部结构（了解）

```
PoolState
 ├─ idleConnections   List<PooledConnection>   空闲连接
 └─ activeConnections List<PooledConnection>   活跃连接

getConnection()
 ├─ 有空闲 → 取出、ping 检查、标记为活跃
 ├─ 未达上限 → 新建
 └─ 已达上限 → 从最老的活跃连接中判断是否超时，超时则强制归还，否则等待
```

### 3. 主流第三方连接池对比

| 连接池 | 性能 | 监控能力 | 依赖体积 | 特点 |
|---|---|---|---|---|
| **HikariCP** | 最高 | 基础指标 | 小 | Spring Boot 2.x 默认，字节码优化，快 |
| **Druid** | 高 | 强，自带监控页 | 中 | 阿里开源，SQL 统计、防火墙、加密 |
| **DBCP2** | 中 | 弱 | 小 | Apache 老牌，稳定 |
| **C3P0** | 低 | 弱 | 中 | 老项目常见，逐渐淘汰 |
| **Tomcat JDBC** | 高 | 中 | 中 | 容器场景，功能接近 DBCP2 |

### 4. 方式一：纯 MyBatis 接入 Druid

MyBatis 允许通过 `dataSource type` 指定**自定义的 `DataSourceFactory`**，只要实现 `org.apache.ibatis.datasource.DataSourceFactory`。

```java
package com.example.config;

import com.alibaba.druid.pool.DruidDataSource;
import org.apache.ibatis.datasource.DataSourceFactory;

import javax.sql.DataSource;
import java.sql.SQLException;
import java.util.Properties;

public class DruidDataSourceFactory implements DataSourceFactory {

    private Properties props;

    @Override
    public void setProperties(Properties props) {
        this.props = props;
    }

    @Override
    public DataSource getDataSource() {
        DruidDataSource ds = new DruidDataSource();
        ds.setDriverClassName(props.getProperty("driverClassName"));
        ds.setUrl(props.getProperty("url"));
        ds.setUsername(props.getProperty("username"));
        ds.setPassword(props.getProperty("password"));

        ds.setInitialSize(Integer.parseInt(props.getProperty("initialSize", "5")));
        ds.setMinIdle(Integer.parseInt(props.getProperty("minIdle", "5")));
        ds.setMaxActive(Integer.parseInt(props.getProperty("maxActive", "20")));
        ds.setMaxWait(Long.parseLong(props.getProperty("maxWait", "3000")));
        ds.setValidationQuery(props.getProperty("validationQuery", "select 1"));
        ds.setTestWhileIdle(true);
        ds.setTestOnBorrow(false);
        ds.setTestOnReturn(false);

        try {
            ds.init();
        } catch (SQLException e) {
            throw new RuntimeException("Druid 初始化失败", e);
        }
        return ds;
    }
}
```

配置中引用：

```xml
<dataSource type="com.example.config.DruidDataSourceFactory">
    <property name="driverClassName" value="${jdbc.driver}"/>
    <property name="url" value="${jdbc.url}"/>
    <property name="username" value="${jdbc.username}"/>
    <property name="password" value="${jdbc.password}"/>
    <property name="initialSize" value="5"/>
    <property name="minIdle" value="5"/>
    <property name="maxActive" value="20"/>
    <property name="maxWait" value="3000"/>
    <property name="validationQuery" value="select 1"/>
</dataSource>
```

> [!note]
> 注意属性名是 Druid 的 `driverClassName`，而不是 MyBatis 内置池的 `driver`；如果照抄 `POOLED` 的配置，会拿不到驱动类。

#### 纯代码方式（不写 XML）

```java
DruidDataSource ds = new DruidDataSource();
ds.setUrl("jdbc:mysql://localhost:3306/demo?useSSL=false&serverTimezone=Asia/Shanghai");
ds.setUsername("root");
ds.setPassword("123456");
ds.setMaxActive(20);
ds.setInitialSize(5);

Environment env = new Environment("dev", new JdbcTransactionFactory(), ds);
Configuration cfg = new Configuration(env);
cfg.addMapper(UserMapper.class);
cfg.setMapUnderscoreToCamelCase(true);

SqlSessionFactory factory = new SqlSessionFactoryBuilder().build(cfg);
```

### 5. 方式二：Spring Boot + MyBatis Starter

这是实际项目中最常见的做法。引入：

```xml
<dependency>
    <groupId>org.mybatis.spring.boot</groupId>
    <artifactId>mybatis-spring-boot-starter</artifactId>
    <version>3.0.3</version>
</dependency>
<dependency>
    <groupId>com.alibaba</groupId>
    <artifactId>druid-spring-boot-3-starter</artifactId>
    <version>1.2.23</version>
</dependency>
```

#### Druid 配置

```yaml
spring:
  datasource:
    type: com.alibaba.druid.pool.DruidDataSource
    driver-class-name: com.mysql.cj.jdbc.Driver
    url: jdbc:mysql://localhost:3306/demo?useSSL=false&serverTimezone=Asia/Shanghai
    username: root
    password: 123456
    druid:
      initial-size: 5
      min-idle: 5
      max-active: 20
      max-wait: 3000
      validation-query: select 1
      test-while-idle: true
      test-on-borrow: false
      test-on-return: false
      time-between-eviction-runs-millis: 60000
      min-evictable-idle-time-millis: 300000
      keep-alive: true
      # 泄漏检测
      remove-abandoned: true
      remove-abandoned-timeout: 180
      log-abandoned: true

mybatis:
  mapper-locations: classpath:mapper/*.xml
  type-aliases-package: com.example.entity
  configuration:
    map-underscore-to-camel-case: true
```

#### HikariCP 配置（Spring Boot 默认）

```yaml
spring:
  datasource:
    type: com.zaxxer.hikari.HikariDataSource
    driver-class-name: com.mysql.cj.jdbc.Driver
    url: jdbc:mysql://localhost:3306/demo?useSSL=false&serverTimezone=Asia/Shanghai
    username: root
    password: 123456
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 3000
      idle-timeout: 600000
      max-lifetime: 1800000
      connection-test-query: select 1
      leak-detection-threshold: 60000
```

#### 两种池的参数对应关系

| 含义 | Druid | HikariCP |
|---|---|---|
| 最大连接数 | `max-active` | `maximum-pool-size` |
| 最小空闲 | `min-idle` | `minimum-idle` |
| 初始连接 | `initial-size` | 无（启动即建满 minimum-idle） |
| 获取连接超时 | `max-wait`（ms） | `connection-timeout`（ms，最小 250） |
| 空闲回收 | `min-evictable-idle-time-millis` | `idle-timeout` |
| 连接最大存活 | 无直接对应 | `max-lifetime` |
| 检测 SQL | `validation-query` | `connection-test-query` |
| 泄漏检测 | `remove-abandoned` | `leak-detection-threshold` |

### 6. 参数怎么调

| 参数 | 经验值 | 说明 |
|---|---|---|
| `initialSize` | 5 | 与 `minIdle` 保持一致 |
| `minIdle` | 5 | 常年保持的空闲连接 |
| `maxActive` | 20 ~ 50 | 不是越大越好 |
| `maxWait` | 3000ms | 超过说明池不够或连接未归还 |
| `validationQuery` | `select 1` | 极轻量 |
| `testWhileIdle` | true | 空闲检测，性能影响小 |
| `testOnBorrow` | false | 每次借用都检测会明显变慢 |

**最大连接数估算**：

```
连接数 ≈ (CPU 核数 × 2) + 有效磁盘数
```

或按并发量估算：

```
连接数 ≈ QPS × 平均 SQL 耗时(秒) × 冗余系数(1.5 ~ 2)
```

> [!tip]
> 连接数超过数据库 `max_connections` 会直接报 `Too many connections`；单实例一般 20 ~ 50 就够，瓶颈通常不在连接数。

### 7. 连接泄漏排查

连接借出后没归还，池里的活跃连接会逐渐耗尽，最终所有请求卡在 `getConnection()`。

| 池 | 排查手段 |
|---|---|
| Druid | `removeAbandoned=true`、`logAbandoned=true`，日志会打印借用堆栈 |
| HikariCP | `leak-detection-threshold=60000`，超时未归还会打警告 |
| MyBatis | 确保 `SqlSession` 被 `close()`，优先用 try-with-resources |

```java
// ✅ 一定放在 try-with-resources 里
try (SqlSession session = factory.openSession()) {
    ...
}

// ❌ 异常时不会关闭，连接泄漏
SqlSession session = factory.openSession();
session.getMapper(UserMapper.class).selectById(1);
session.close();
```

常见泄漏原因：

| 原因 | 表现 |
|---|---|
| `SqlSession` 未关闭 | 活跃连接数持续上涨 |
| 手动事务未 `commit` / `rollback` | 连接被事务占住 |
| 流式查询未消费完 `ResultSet` | 连接无法归还 |
| 在循环里 `openSession()` | 瞬间打满连接池 |

### 8. 监控

#### Druid 监控页

```java
@Configuration
public class DruidConfig {

    @Bean
    public ServletRegistrationBean<StatViewServlet> statViewServlet() {
        ServletRegistrationBean<StatViewServlet> bean =
                new ServletRegistrationBean<>(new StatViewServlet(), "/druid/*");
        bean.addInitParameter("loginUsername", "admin");
        bean.addInitParameter("loginPassword", "123456");
        bean.addInitParameter("allow", "127.0.0.1");
        return bean;
    }

    @Bean
    public FilterRegistrationBean<WebStatFilter> webStatFilter() {
        FilterRegistrationBean<WebStatFilter> bean =
                new FilterRegistrationBean<>(new WebStatFilter());
        bean.addUrlPatterns("/*");
        bean.addInitParameter("exclusions", "*.js,*.css,/druid/*");
        return bean;
    }
}
```

访问 `http://localhost:8080/druid/index.html`，可以查看：

| 面板 | 内容 |
|---|---|
| 数据源 | 活跃连接、池中连接、等待线程数 |
| SQL 监控 | 执行次数、耗时、慢 SQL、执行计划 |
| Web 监控 | URI 访问量、并发数 |
| 防火墙 | 拦截可疑 SQL |

> Spring Boot 3 使用 `jakarta.servlet`，要用 `com.alibaba.druid.support.jakarta.*`；Spring Boot 2 用 `javax.servlet` 对应的类。

#### 关键指标

| 指标 | 含义 | 异常信号 |
|---|---|---|
| `activeCount` | 当前活跃连接 | 长期等于 `maxActive` |
| `poolingCount` | 空闲连接 | 长期为 0 |
| `waitThreadCount` | 等待获取连接的线程 | 持续大于 0 |
| `maxWait` 超时次数 | 获取连接失败 | 频繁出现 |
| SQL 平均耗时 | 慢查询 | 突然上升 |

### 9. 常见坑

| 问题 | 原因 | 解决 |
|---|---|---|
| `driver` 属性取不到 | 用了 Druid 工厂却写 MyBatis 的属性名 | 改成 `driverClassName` |
| 启动报 `No suitable driver` | `type` 类路径写错 | 检查 `DataSourceFactory` 全限定名 |
| 双重数据源 | Spring Boot 自动配置 + 自定义 `DataSource` Bean 同时存在 | 只用一种方式，或加 `@Primary` |
| `maxWait` 单位搞错 | 有的池是毫秒，有的可写 `3s` | 统一用毫秒数值 |
| 连接被数据库断开 | 超过 `wait_timeout`（MySQL 默认 8 小时） | 配 `maxLifetime` / `keepAlive` |
| 监控页打不开 | 未注册 Servlet 或被拦截器挡住 | 检查注册与安全放行 |

---

## 四、MyBatis 增删改查

### 1. Mapper 接口

```java
public interface UserMapper {

    // 查
    User selectById(Integer id);
    List<User> selectAll();
    List<User> selectByCondition(@Param("name") String name,
                                 @Param("age") Integer age);

    // 增
    int insert(User user);
    int batchInsert(@Param("list") List<User> list);

    // 改
    int update(User user);

    // 删
    int deleteById(Integer id);
    int deleteByIds(@Param("ids") List<Integer> ids);
}
```

### 2. 查询

```xml
<!-- 单条 -->
<select id="selectById" parameterType="int" resultType="User">
    select <include refid="baseColumns"/>
    from user
    where id = #{id}
</select>

<!-- 列表 -->
<select id="selectAll" resultType="User">
    select <include refid="baseColumns"/> from user
</select>

<!-- 条件查询 -->
<select id="selectByCondition" resultType="User">
    select <include refid="baseColumns"/>
    from user
    <where>
        <if test="name != null and name != ''">
            and name like concat('%', #{name}, '%')
        </if>
        <if test="age != null">
            and age &gt; #{age}
        </if>
    </where>
</select>
```

| 返回形式 | 写法 |
|---|---|
| 单个对象 | `resultType="User"`，查不到返回 `null` |
| 单个值 | `resultType="int"` / `string` / `long` |
| 列表 | `resultType="User"`，方法返回 `List<User>` |
| Map | `resultType="map"`，方法返回 `Map<String,Object>` |
| 多行 Map | `@MapKey("id")` + `Map<Integer, User>` |

### 3. 新增与主键回填

```xml
<insert id="insert" useGeneratedKeys="true" keyProperty="id">
    insert into user(name, age, create_time)
    values(#{name}, #{age}, #{createTime})
</insert>
```

```java
User u = new User();
u.setName("张三");
u.setAge(20);
u.setCreateTime(new Date());
mapper.insert(u);
System.out.println(u.getId());   // 自增主键已回填到对象
```

| 主键策略 | 写法 |
|---|---|
| 自增主键 | `useGeneratedKeys="true" keyProperty="id"` |
| 序列 / 非自增 | `<selectKey order="BEFORE">select seq_user.nextval from dual</selectKey>` |
| 全局开启 | `<setting name="useGeneratedKeys" value="true"/>` |

### 4. 批量插入

```xml
<insert id="batchInsert">
    insert into user(name, age, create_time) values
    <foreach collection="list" item="u" separator=",">
        (#{u.name}, #{u.age}, #{u.createTime})
    </foreach>
</insert>
```

> 一次拼接过多值可能超过 `max_allowed_packet`，大批量建议分段执行。

### 5. 修改

```xml
<update id="update">
    update user
    <set>
        <if test="name != null and name != ''">
            name = #{name},
        </if>
        <if test="age != null">
            age = #{age},
        </if>
        <if test="createTime != null">
            create_time = #{createTime},
        </if>
    </set>
    where id = #{id}
</update>
```

`<set>` 会自动去掉最后多余的逗号；若所有条件都不成立，会生成 `update user where id = ?` 这种非法 SQL，接口层应先校验。

### 6. 删除

```xml
<!-- 单条 -->
<delete id="deleteById">
    delete from user where id = #{id}
</delete>

<!-- 批量 -->
<delete id="deleteByIds">
    delete from user where id in
    <foreach collection="ids" item="id" open="(" separator="," close=")">
        #{id}
    </foreach>
</delete>
```

### 7. 事务

```java
try (SqlSession session = factory.openSession(false)) {   // 手动提交
    UserMapper mapper = session.getMapper(UserMapper.class);
    try {
        mapper.insert(u1);
        mapper.insert(u2);
        session.commit();
    } catch (Exception e) {
        session.rollback();
        throw e;
    }
}
```

> 实际项目由 Spring 的 `@Transactional` 管理，`SqlSession` 交给 `SqlSessionTemplate`，无需手写 `commit`。

---

## 四、MyBatis 增删改查

### 1. 依赖

```xml
<!-- Spring Boot 3.x 用 3.0.x；Spring Boot 2.x 用 2.3.x -->
<dependency>
    <groupId>org.mybatis.spring.boot</groupId>
    <artifactId>mybatis-spring-boot-starter</artifactId>
    <version>3.0.3</version>
</dependency>
```

> 版本不能省，MyBatis 的 starter 不在 Spring Boot 的依赖管理里。

### 2. application.yml

```yaml
spring:
  datasource:
    driver-class-name: com.mysql.cj.jdbc.Driver
    url: jdbc:mysql://localhost:3306/demo?useSSL=false&serverTimezone=Asia/Shanghai
    username: root
    password: 123456

mybatis:
  # XML 位置（纯注解开发可省略）
  mapper-locations: classpath:mapper/*.xml
  # 实体别名包，XML 里 resultType 可直接写 User
  type-aliases-package: com.example.entity
  configuration:
    # 下划线转驼峰：create_time -> createTime
    map-underscore-to-camel-case: true
    # 控制台打印 SQL
    log-impl: org.apache.ibatis.logging.stdout.StdOutImpl
```

### 3. 注册 Mapper（二选一）

|方式|写法|适用|
|---|---|---|
|接口标注|每个 Mapper 接口加 `@Mapper`|接口少、想一眼看出是 Mapper|
|包扫描|启动类加 `@MapperScan("com.example.mapper")`|**推荐**，接口上不用再写 `@Mapper`|

```java
@SpringBootApplication
@MapperScan("com.example.mapper")   // org.mybatis.spring.annotation.MapperScan
public class DemoApplication {
    public static void main(String[] args) {
        SpringApplication.run(DemoApplication.class, args);
    }
}
```

> 两者可以同时存在，不会重复注册；如果用了 `@MapperScan`，接口上的 `@Mapper` 可以删掉。

### 4. Mapper 接口（Spring Boot 版）

```java
@Mapper   // 已用 @MapperScan 的话可以去掉
public interface UserMapper {

    /* ==================== 查 ==================== */

    // 根据 id 查单条；#{id} 是预编译占位符，防 SQL 注入
    @Select("select id, name, age, create_time from user where id = #{id}")
    User selectById(Integer id);

    // 查列表：返回类型由方法签名决定
    @Select("select id, name, age, create_time from user")
    List<User> selectAll();

    // 多参数必须用 @Param 命名，SQL 里才能写 #{name}、#{age}
    @Select("""
            select id, name, age, create_time
            from user
            where name like concat('%', #{name}, '%')
              and age > #{age}
            """)
    List<User> selectByCondition(@Param("name") String name,
                                 @Param("age") Integer age);

    // 返回单个值
    @Select("select count(*) from user")
    long count();

    /* ==================== 增 ==================== */

    // 新增：@Options 开启自增主键回填，插入后 user.getId() 就有值
    @Insert("insert into user(name, age, create_time) values(#{name}, #{age}, #{createTime})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insert(User user);

    // 批量新增：注解里写动态 SQL 必须用 <script> 包起来
    @Insert("""
            <script>
            insert into user(name, age, create_time) values
            <foreach collection="list" item="u" separator=",">
                (#{u.name}, #{u.age}, #{u.createTime})
            </foreach>
            </script>
            """)
    int batchInsert(@Param("list") List<User> list);

    /* ==================== 改 ==================== */

    // 动态更新：<set> 自动去掉最后一个逗号
    @Update("""
            <script>
            update user
            <set>
                <if test="name != null and name != ''">name = #{name},</if>
                <if test="age != null">age = #{age},</if>
                <if test="createTime != null">create_time = #{createTime},</if>
            </set>
            where id = #{id}
            </script>
            """)
    int update(User user);

    /* ==================== 删 ==================== */

    @Delete("delete from user where id = #{id}")
    int deleteById(Integer id);

    @Delete("""
            <script>
            delete from user where id in
            <foreach collection="ids" item="id" open="(" separator="," close=")">
                #{id}
            </foreach>
            </script>
            """)
    int deleteByIds(@Param("ids") List<Integer> ids);
}
```

非自增主键（Oracle 序列）仍然用 `@SelectKey`：

```java
@Insert("insert into user(id, name, age) values(#{id}, #{name}, #{age})")
@SelectKey(statement = "select seq_user.nextval from dual",
           keyProperty = "id", before = true, resultType = Integer.class)
int insertWithSeq(User user);
```


### 5. Service 层与事务（Spring Boot 写法）

Spring Boot 里**不再手写 `SqlSession`、`commit`、`rollback`**，Mapper 直接注入，事务交给 `@Transactional`：

```java
@Service
public class UserService {

    private final UserMapper userMapper;

    // 单构造器可省略 @Autowired，Spring Boot 推荐构造器注入
    public UserService(UserMapper userMapper) {
        this.userMapper = userMapper;
    }

    public User getById(Integer id) {
        return userMapper.selectById(id);
    }

    // 多条写操作：由 Spring 的 DataSourceTransactionManager 统一提交/回滚
    @Transactional(rollbackFor = Exception.class)
    public void registerBatch(List<User> users) {
        users.forEach(userMapper::insert);
    }
}
```

`@Transactional` 生效条件：

- 方法必须是 **public**，且通过 Spring 代理调用（同类内部 `this.xxx()` 调用不生效）；
- 默认只对 `RuntimeException` 回滚，受检异常要写 `rollbackFor = Exception.class`；
- Spring Boot 自动配置了 `DataSourceTransactionManager` 和 `SqlSessionTemplate`，无需自己 new。

### 6. 纯 MyBatis 与 Spring Boot 对照

|事项|纯 MyBatis|Spring Boot|
|---|---|---|
|依赖|`mybatis`|`mybatis-spring-boot-starter`|
|配置|`mybatis-config.xml`|`application.yml` 的 `mybatis.*`|
|数据源|`<environments>` 手写|`spring.datasource.*` 自动装配|
|工厂 / 会话|`SqlSessionFactoryBuilder` + `openSession()`|自动注入 `SqlSessionTemplate`，直接用 Mapper|
|Mapper 注册|`<mapper class="..."/>` / `addMapper()`|`@Mapper` 或 `@MapperScan`|
|事务|`session.commit()` / `rollback()`|`@Transactional`|
|驼峰映射|`<setting name="mapUnderscoreToCamelCase" value="true"/>`|`mybatis.configuration.map-underscore-to-camel-case: true`|
|SQL 日志|`<setting name="logImpl" value="STDOUT_LOGGING"/>`|`mybatis.configuration.log-impl: org.apache.ibatis.logging.stdout.StdOutImpl`|

### 7. 两个细节

- **文本块 `"""..."""` 需要 Java 15+**。Spring Boot 3.x 最低 Java 17，没问题；如果是 Spring Boot 2.x + JDK 8，要改成单行字符串拼接：
    
    ```java
    @Select("select id, name from user " +
            "where name like concat('%', #{name}, '%')")
    ```
    
- Spring Boot 的 `spring-boot-starter-parent` 默认开启 `-parameters` 编译参数，多参数不加 `@Param` 也能按形参名取，但**动态 SQL 的 `<if test="name != null">` 仍依赖参数名**，建议统一加 `@Param`，别省。

## 五、Mapper 接口与 XML 的对应关系

```xml
<mapper namespace="com.example.mapper.UserMapper">
    <select id="selectById" resultType="User">
        select * from user where id = #{id}
    </select>
</mapper>
```

| 规则 | 说明 |
|---|---|
| `namespace` | 必须是接口**全限定名** |
| `id` | 必须与方法名**完全一致** |
| `parameterType` | 可省略，MyBatis 能推断 |
| `resultType` | 查询必须指定（或 `resultMap`） |
| XML 位置 | 与接口同包同名（配合 `package` 扫描），或放 resources 下用 `resource` 注册 |

> 满足以上规则，MyBatis 才能用 **JDK 动态代理**生成接口实现，调用方法即执行对应 SQL。

---

## 六、参数传递与 `#{}` / `${}`

### 1. 参数传递规则

| 方法参数形式 | XML 中如何取 |
|---|---|
| 单个简单类型 | `#{任意名}` 都能取到 |
| 多个参数 | `#{arg0}`、`#{param1}`，或用 `@Param` 指定名 |
| 单个对象 | `#{属性名}` |
| Map | `#{key}` |
| List / 数组 | `<foreach collection="list" item="x">` |
| `@Param("ids") List` | `collection="ids"` |

```java
// 多参数必须用 @Param，否则可读性极差
List<User> selectByCondition(@Param("name") String name, @Param("age") Integer age);
```

> [!tip]
> 开启 `useActualParamName=true`（默认已开）后，可用 `#{参数名}` 代替 `#{arg0}`，但**编译时需保留参数名**（`-parameters`），更推荐显式 `@Param`。

### 2. `#{}` 与 `${}`

| 写法 | 处理方式 | 是否预编译 | 安全性 | 典型场景 |
|---|---|---|---|---|
| `#{ }` | 替换为 `?`，走 `PreparedStatement` | 是 | 防注入 | 参数值 |
| `${ }` | 直接字符串拼接 | 否 | 有注入风险 | 表名、列名、`order by` |

```xml
<!-- ✅ 参数值 -->
where name = #{name}

<!-- ⚠️ 动态排序，必须白名单 -->
order by ${sortColumn} ${sortOrder}
```

> [!danger]
> `${}` 只用于无法用占位符的位置，且值必须来自**白名单**，绝不能直接接收前端输入。

### 3. 特殊类型处理

| 场景 | 写法 |
|---|---|
| 传入 null 且数据库为 Oracle | `#{name, jdbcType=VARCHAR}` |
| 传入日期 | `#{createTime, jdbcType=TIMESTAMP}` |
| 单字符字符串比较 | `name != "x".toString()` 或改用 char |

---

## 七、结果映射

### 1. resultType

列名与属性名一致，或开启 `mapUnderscoreToCamelCase` 时自动映射。

```xml
<select id="selectById" resultType="User">
    select id, name, age, create_time from user where id = #{id}
</select>
```

### 2. resultMap

列名与属性名不一致、需要关联映射时使用。

```xml
<resultMap id="userMap" type="User">
    <id property="id" column="id"/>
    <result property="userName" column="name"/>
    <result property="createTime" column="create_time"/>
</resultMap>

<select id="selectById" resultMap="userMap">
    select id, name, create_time from user where id = #{id}
</select>
```

| 子标签 | 作用 |
|---|---|
| `<id>` | 主键列，影响缓存与嵌套映射 |
| `<result>` | 普通列 |
| `<association>` | 一对一 / 多对一 |
| `<collection>` | 一对多 |
| `<discriminator>` | 鉴别器，按列值选择映射 |

### 3. 一对一

```xml
<resultMap id="userWithDept" type="User">
    <id property="id" column="id"/>
    <result property="name" column="name"/>
    <association property="dept" javaType="Dept">
        <id property="id" column="dept_id"/>
        <result property="name" column="dept_name"/>
    </association>
</resultMap>
```

### 4. 一对多

```xml
<resultMap id="deptMap" type="Dept">
    <id property="id" column="dept_id"/>
    <result property="name" column="dept_name"/>
    <collection property="users" ofType="User">
        <id property="id" column="user_id"/>
        <result property="name" column="user_name"/>
    </collection>
</resultMap>

<select id="selectDeptWithUsers" resultMap="deptMap">
    select d.id dept_id, d.name dept_name,
           u.id user_id, u.name user_name
    from dept d
    left join user u on u.dept_id = d.id
    where d.id = #{id}
</select>
```

### 5. 嵌套查询与 N+1

```xml
<resultMap id="userWithDept" type="User">
    <association property="dept"
                 column="dept_id"
                 select="com.example.mapper.DeptMapper.selectById"
                 fetchType="lazy"/>
</resultMap>
```

| 方式 | 特点 |
|---|---|
| 嵌套结果（join） | 一条 SQL，性能好，配置稍复杂 |
| 嵌套查询（select） | 配置简单，但容易触发 **N+1** 查询 |

> [!warning]
> 一对多场景慎用嵌套查询，列表有 N 条就会多执行 N 条 SQL，建议用 join + `collection` 一次性映射。

---

## 八、动态 SQL

| 标签 | 作用 |
|---|---|
| `<if>` | 条件判断 |
| `<choose>` / `<when>` / `<otherwise>` | 多分支，等价于 switch |
| `<where>` | 自动去掉多余的 `and` / `or`，无内容时不加 `where` |
| `<set>` | 自动去掉多余的逗号 |
| `<trim>` | 自定义前后缀与去除规则 |
| `<foreach>` | 遍历集合 / 数组 |
| `<bind>` | 绑定变量，如模糊查询 |
| `<sql>` + `<include>` | SQL 片段复用 |

```xml
<!-- trim 等价于 where -->
<trim prefix="where" prefixOverrides="and |or ">
    <if test="name != null">and name = #{name}</if>
</trim>

<!-- bind -->
<select id="selectByName">
    <bind name="pattern" value="'%' + name + '%'"/>
    select * from user where name like #{pattern}
</select>

<!-- choose -->
<select id="selectByType" resultType="User">
    select * from user
    <where>
        <choose>
            <when test="type == 1">and age &lt; 18</when>
            <when test="type == 2">and age between 18 and 30</when>
            <otherwise>and age &gt; 30</otherwise>
        </choose>
    </where>
</select>
```

> [!tip]
> `<where>` 内的条件建议把 `and` 写在**前面**，由标签负责去除第一个连接词，可读性更好。`test` 使用 OGNL 表达式，判断非空要同时写 `!= null and != ''`。

---

## 九、缓存

| 级别 | 范围 | 默认 | 开关 |
|---|---|---|---|
| 一级缓存 | 同一个 `SqlSession` | 开启 | 无法关闭，只能失效 |
| 二级缓存 | 同一个 `namespace`，跨 Session | 关闭 | `<cache/>` + `cacheEnabled=true` |

### 1. 一级缓存失效条件

- 执行了 `insert` / `update` / `delete`；
- 手动 `session.commit()`；
- 手动 `session.clearCache()`；
- 两次查询参数不同。

> 可通过 `<setting name="localCacheScope" value="STATEMENT"/>` 关闭一级缓存。

### 2. 二级缓存

```xml
<mapper namespace="com.example.mapper.UserMapper">
    <cache eviction="LRU" flushInterval="60000" size="512" readOnly="true"/>
</mapper>
```

| 属性 | 说明 | 默认 |
|---|---|---|
| `eviction` | 淘汰策略：LRU / FIFO / SOFT / WEAK | LRU |
| `flushInterval` | 刷新间隔毫秒 | 不主动刷新 |
| `size` | 最多缓存对象数 | 1024 |
| `readOnly` | true 返回同一实例，false 返回副本（需可序列化） | false |

> [!warning]
> 二级缓存在多表关联查询时容易读到脏数据；分布式环境应换成 Redis 等集中式缓存。实际项目更常用 Spring Cache 或 Redis 在 Service 层做缓存。

---

## 十、常见坑与最佳实践

| 问题 | 原因 | 解决 |
|---|---|---|
| `Invalid bound statement` | `namespace` 或 `id` 与接口不匹配 | 检查全限定名与方法名 |
| 查询结果为 `null` 字段 | 列名与属性名不一致 | 开驼峰，或用 `resultMap` |
| 批量插入慢 | 逐条执行 | `foreach` 多值插入 + `rewriteBatchedStatements` |
| Oracle 插入 null 报错 | 未指定 jdbcType | `#{name, jdbcType=VARCHAR}` |
| `#{}` 写在表名位置报错 | 占位符不能用于标识符 | 改用 `${}` + 白名单 |
| 一对多结果条数变少 | `<id>` 未配置导致合并错误 | `resultMap` 中补 `<id>` |
| 懒加载不生效 | 未开 `lazyLoadingEnabled` | settings 中开启 |
| 连接池耗尽 | `SqlSession` 未关闭 | try-with-resources + 泄漏检测 |
| 定时任务报连接超时 | 连接被数据库 `wait_timeout` 断开 | 配 `maxLifetime` / `keepAlive` |

---

## 十一、对比

### 1. MyBatis vs JDBC vs Hibernate / JPA

| 对比项 | JDBC | MyBatis | Hibernate / JPA |
|---|---|---|---|
| 定位 | 底层 API | 半自动 ORM | 全自动 ORM |
| SQL 控制 | 完全手写 | 完全手写 | 框架生成 |
| 结果映射 | 手动封装 | `resultType` / `resultMap` | 自动 |
| 参数设置 | `ps.setXxx` | `#{}` | 命名参数 |
| 动态 SQL | 字符串拼接 | 标签 | Criteria / JPQL |
| 学习成本 | 低 | 中 | 高 |
| 性能调优 | 完全可控 | SQL 可控，调试方便 | 需理解生成 SQL |
| 数据库移植性 | 差 | 中 | 好 |
| 缓存 | 无 | 一级 / 二级 | 一级 / 二级 |
| 适用场景 | 学习、极简场景 | 企业主流、复杂 SQL | 领域模型稳定、少复杂查询 |

### 2. 连接池对比

| 对比项 | MyBatis POOLED | Druid | HikariCP |
|---|---|---|---|
| 来源 | MyBatis 内置 | 阿里 | Spring Boot 默认 |
| 性能 | 一般 | 高 | 最高 |
| 监控 | 无 | 自带页面、SQL 统计 | 指标为主 |
| 泄漏检测 | 无 | `removeAbandoned` | `leak-detection-threshold` |
| 健康检查 | `poolPingQuery` | `validation-query` | `connection-test-query` |
| 配置复杂度 | 低 | 中 | 低 |
| 推荐场景 | 学习、简单项目 | 需要 SQL 监控 | 追求性能、Spring Boot |

### 3. dataSource 三种类型

| 类型 | 连接管理 | 性能 | 适用 |
|---|---|---|---|
| `UNPOOLED` | 每次新建 | 低 | 学习、测试 |
| `POOLED` | 内置连接池复用 | 中 | 单机项目，**默认推荐** |
| `JNDI` | 容器提供 | 取决于容器 | Java EE / Tomcat 环境 |

### 4. `#{}` vs `${}`

| 对比项 | `#{}` | `${}` |
|---|---|---|
| 底层 | `PreparedStatement` 占位符 `?` | 字符串直接拼接 |
| 预编译 | 是 | 否 |
| SQL 注入 | 免疫 | 有风险 |
| 类型处理 | 自动加引号、转义 | 原样拼接 |
| 使用位置 | 参数值 | 表名、列名、`order by` |
| 建议 | **默认使用** | 白名单 + 严格校验 |

### 5. resultType vs resultMap

| 对比项 | resultType | resultMap |
|---|---|---|
| 配置量 | 少 | 多 |
| 适用 | 列名与属性名一致 | 不一致、关联、嵌套 |
| 自动映射 | 依赖驼峰设置 | 可精细控制 |
| 关联对象 | 不支持 | 支持 `association` / `collection` |
| 常见坑 | 同名列覆盖 | 嵌套查询 N+1、漏配 `<id>` |

### 6. 一级缓存 vs 二级缓存

| 对比项 | 一级缓存 | 二级缓存 |
|---|---|---|
| 范围 | 同一个 `SqlSession` | 同一个 `namespace` |
| 默认 | 开启 | 关闭 |
| 失效 | 增删改、commit、clearCache | 同一 namespace 增删改 |
| 跨 Session | 否 | 是 |
| 风险 | 低 | 多表关联易脏读 |
| 分布式 | 不适用 | 需换 Redis 等 |

### 7. 动态 SQL 标签速查

| 需求 | 标签 |
|---|---|
| 条件拼接 | `<if>` |
| 多选一 | `<choose>` + `<when>` + `<otherwise>` |
| 自动处理 where / and | `<where>` |
| 自动处理 set / 逗号 | `<set>` |
| 自定义前后缀 | `<trim>` |
| 遍历集合 | `<foreach>` |
| 变量绑定 | `<bind>` |
| 片段复用 | `<sql>` + `<include>` |

---
