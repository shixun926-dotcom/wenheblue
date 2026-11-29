## 目录

- [[#一、什么是"非自定义 Bean"]]
- [[#二、配置 Druid 数据源交给 Spring 管理]]
    - [[#1. 直接写死配置]]
    - [[#2. 读取 properties 文件（推荐）]]
    - [[#3. 通过工厂类创建（Druid 提供了工厂）]]
- [[#三、配置 Connection 交给 Spring 管理]]
- [[#四、配置日期对象交给 Spring 管理]]
    - [[#1. 构造方法注入]]
    - [[#2. 静态工厂方法注入]]
- [[#五、配置 MyBatis 的 SqlSessionFactory 交给 Spring 管理]]
    - [[#1. 用 SqlSessionFactoryBean（推荐）]]
    - [[#2. 用 SqlSessionFactoryBuilder 静态工厂方法]]
- [[#六、四种创建方式对照表（重点）]]
- [[#七、小结]]

---

**核心目的**是：第三方类**没法在源码上加 `@Component` 注解**，所以只能通过 XML 的 **构造器 / setter / 工厂方法 / FactoryBean** 来交给 Spring 管理。


## 一、什么是"非自定义 Bean"

|类型|例子|怎么交给 Spring|
|---|---|---|
|**自定义 Bean**|`UserDaoImpl`、`UserServiceImpl`|自己的类，可加 `@Component` / `@Service`，扫描即可|
|**非自定义 Bean**|`DruidDataSource`、`Connection`、`Date`、`SqlSessionFactory`|第三方类，**改不了源码**，只能用 XML / `@Bean` 配置|

非自定义 Bean 通常无法用无参构造直接 `new`，需要靠 **构造方法注入、setter 注入、工厂方法、FactoryBean** 来完成。

> 一句话：**非自定义 Bean = 别人的类，我只能靠"配置"来创建它。**

---

## 二、配置 Druid 数据源交给 Spring 管理

`DruidDataSource` 类有大量 setter 方法，最适合用 **setter 注入（`<property>`）**。

### 1. 直接写死配置

```xml
<bean id="dataSource" class="com.alibaba.druid.pool.DruidDataSource">
    <property name="driverClassName" value="com.mysql.cj.jdbc.Driver"/>
    <property name="url" value="jdbc:mysql://localhost:3306/db"/>
    <property name="username" value="root"/>
    <property name="password" value="123456"/>
    <property name="initialSize" value="5"/>
    <property name="maxActive" value="10"/>
    <property name="maxWait" value="3000"/>
</bean>
```

### 2. 读取 properties 文件（推荐）

**jdbc.properties：**

```properties
jdbc.driver=com.mysql.cj.jdbc.Driver
jdbc.url=jdbc:mysql://localhost:3306/db
jdbc.username=root
jdbc.password=123456
```

**applicationContext.xml：**

```xml
<!-- 引入 context 命名空间 -->
<context:property-placeholder location="classpath:jdbc.properties"/>

<bean id="dataSource" class="com.alibaba.druid.pool.DruidDataSource">
    <property name="driverClassName" value="${jdbc.driver}"/>
    <property name="url" value="${jdbc.url}"/>
    <property name="username" value="${jdbc.username}"/>
    <property name="password" value="${jdbc.password}"/>
</bean>
```

### 3. 通过工厂类创建（Druid 提供了工厂）

```xml
<bean id="dataSource"
      class="com.alibaba.druid.pool.DruidDataSourceFactory"
      factory-method="createDataSource">
    <constructor-arg ref="properties"/>
</bean>
```

> 一般用**第 2 种**即可，配置清晰、易维护。

---

## 三、配置 Connection 交给 Spring 管理

`Connection` 是 **接口**，不能直接 `new`，只能从 `DataSource` 拿。这里用 **实例工厂方法**（调用已存在 Bean 的实例方法）：

```xml
<!-- 1. 先由 Spring 管理 DataSource -->
<bean id="dataSource" class="com.alibaba.druid.pool.DruidDataSource">
    <property name="driverClassName" value="com.mysql.cj.jdbc.Driver"/>
    <property name="url" value="jdbc:mysql://localhost:3306/db"/>
    <property name="username" value="root"/>
    <property name="password" value="123456"/>
</bean>

<!-- 2. 通过 dataSource 的 getConnection() 创建 Connection -->
<bean id="connection"
      factory-bean="dataSource"
      factory-method="getConnection"/>
```

- `factory-bean`：指定**哪个 Bean 作为工厂**。
- `factory-method`：指定调用的**实例方法名**。

> 说明：真实项目中一般**不把 Connection 交给 Spring 管理**（连接应由连接池统一管理），这里只是演示"实例工厂方法"的用法。

---

## 四、配置日期对象交给 Spring 管理

`java.util.Date` 需要传时间戳，用 **构造方法注入（`<constructor-arg>`）**。

### 1. 构造方法注入

```xml
<bean id="date" class="java.util.Date">
    <!-- 时间戳（毫秒） -->
    <constructor-arg value="1694707200000"/>
</bean>
```

### 2. 静态工厂方法注入

`Date.from(Instant)` 是静态方法，可以这样配：

```xml
<!-- 先用静态工厂方法创建 Instant -->
<bean id="instant" class="java.time.Instant" factory-method="now"/>

<!-- 再用 Date.from 静态工厂方法创建 Date -->
<bean id="date" class="java.util.Date" factory-method="from">
    <constructor-arg ref="instant"/>
</bean>
```

> 对比：第 1 种用**构造器**，第 2 种用**静态工厂方法**，都能创建非自定义对象。

---

## 五、配置 MyBatis 的 SqlSessionFactory 交给 Spring 管理

`SqlSessionFactory` 也是接口，通常用 `SqlSessionFactoryBean`（MyBatis 与 Spring 整合的类）来创建。

### 1. 用 SqlSessionFactoryBean（推荐）

```xml
<bean id="sqlSessionFactory" class="org.mybatis.spring.SqlSessionFactoryBean">
    <!-- 数据源 -->
    <property name="dataSource" ref="dataSource"/>
    <!-- 实体类别名包 -->
    <property name="typeAliasesPackage" value="com.wenhe.domain"/>
    <!-- Mapper 映射文件位置 -->
    <property name="mapperLocations" value="classpath:mapper/*.xml"/>
</bean>
```

> `SqlSessionFactoryBean` 本身实现了 `FactoryBean<SqlSessionFactory>`，所以 `getBean("sqlSessionFactory")` 拿到的其实是 `getObject()` 返回的 `SqlSessionFactory`。

### 2. 用 SqlSessionFactoryBuilder 静态工厂方法

```xml
<bean id="sqlSessionFactory"
      class="org.apache.ibatis.session.SqlSessionFactoryBuilder"
      factory-method="build">
    <constructor-arg ref="inputStream"/>
</bean>

<bean id="inputStream" class="java.io.FileInputStream">
    <constructor-arg value="mybatis-config.xml"/>
</bean>
```

- `SqlSessionFactoryBuilder.build()` 是**实例方法**，但也可以配合静态调用的写法；
- 更常见的是直接用 `SqlSessionFactoryBean`（第 1 种）。

---

## 六、四种创建方式对照表（重点）

|非自定义 Bean|创建方式|关键配置|
|---|---|---|
|Druid 数据源|**setter 注入**|`<property>`|
|Connection|**实例工厂方法**|`factory-bean` + `factory-method`|
|Date|**构造方法注入**|`<constructor-arg>`|
|SqlSessionFactory|**FactoryBean / 静态工厂**|`SqlSessionFactoryBean` 或 `factory-method`|

> 记忆：**属性多就 setter，要参数就 constructor，接口/复杂对象就工厂，封装复杂逻辑就 FactoryBean。**

---

## 七、小结

- **非自定义 Bean** 指第三方类，加不了注解，只能在 XML（或 `@Bean`）里配置。
- 四种手段：
    - **构造方法注入**（`<constructor-arg>`）——适合有参构造的对象（如 `Date`）。
    - **setter 注入**（`<property>`）——适合属性多、有默认构造的对象（如 `DruidDataSource`）。
    - **静态 / 实例工厂方法**（`factory-method`）——适合接口或需封装创建逻辑的对象（如 `Connection`）。
    - **FactoryBean**——由类自身决定返回对象（如 `SqlSessionFactoryBean`）。
- 常量配置（数据库账号密码等）尽量抽到 `properties`，用 `<context:property-placeholder>` + `${}` 引用。