## 目录

- [[#一、两种方式对比]]
- [[#二、方式一：不需要自定义命名空间]]
    - [[#2.1 适用场景]]
    - [[#2.2 MyBatis 解析原理]]
    - [[#2.3 MyBatis 整合 Spring 实现]]
- [[#三、方式二：需要引入第三方命名空间]]
    - [[#3.1 适用场景]]
    - [[#3.2 自定义命名空间解析原理]]
    - [[#3.3 自定义命名空间总结与案例需求]]
    - [[#3.4 代码实现]]
- [[#四、两种方式流程对照]]
- [[#五、面试速记]]

---

> [!info] 核心思路
> Spring 整合第三方框架的本质，就是把第三方框架的**核心对象交给 Spring 管理**。
> 根据"是否需要把框架自身配置写进 Spring 配置文件"，分为**两种方式**。

## 一、两种方式对比

| 对比项 | 方式一：不需要自定义命名空间 | 方式二：需要引入命名空间 |
| --- | --- | --- |
| 是否需要自定义命名空间 | ❌ 不需要 | ✅ 需要 |
| 框架配置写在哪 | 框架自己的配置文件（如 MyBatis 的 `mybatis-config.xml`） | Spring 配置文件中（自定义标签） |
| 典型代表 | MyBatis、Druid | Dubbo、Shiro、自定义标签 |
| 实现难度 | 较低 | 较高（需写 XSD、Handler、Parser） |
| 灵活性 | 一般 | 高（标签语义清晰） |

- 记忆口诀：
    - **方式一**：框架自己管配置，Spring 只负责"借壳"整合核心对象。
    - **方式二**：把框架配置**搬进 Spring 配置文件**，用**自定义标签**描述。

---

## 二、方式一：不需要自定义命名空间

### 2.1 适用场景

- 第三方框架有**自己的配置文件**（如 MyBatis 的 `mybatis-config.xml`）。
- 不需要在 Spring 配置文件中配置框架本身内容，只需把框架的**核心对象**交给 Spring 管理。

### 2.2 MyBatis 解析原理

MyBatis 整合 Spring 时，利用了两个关键的 Spring 机制：

- **`FactoryBean`**：用于生成复杂对象（如 Mapper 代理对象）。
- **`BeanDefinitionRegistryPostProcessor`**：在容器启动阶段动态注册 BeanDefinition。

核心流程图：

```
MapperScannerConfigurer（BeanDefinitionRegistryPostProcessor）
        │
        ▼
  扫描指定包下的 Mapper 接口
        │
        ▼
  为每个 Mapper 接口注册一个 BeanDefinition
  （类型为 MapperFactoryBean）
        │
        ▼
  MapperFactoryBean（FactoryBean）
        │
        ▼
  getObject() → 通过 SqlSession 生成 Mapper 的动态代理对象
        │
        ▼
  存入 Spring 容器（单例池）
```

- 关键类说明：

| 类 | 类型 | 作用 |
| --- | --- | --- |
| `MapperScannerConfigurer` | `BeanDefinitionRegistryPostProcessor` | 扫描 Mapper 包，注册 BeanDefinition |
| `MapperFactoryBean` | `FactoryBean<T>` | 生成 Mapper 接口的代理对象 |
| `SqlSessionFactoryBean` | `FactoryBean<SqlSessionFactory>` | 生成 `SqlSessionFactory` |
| `SqlSessionTemplate` | — | 线程安全的 `SqlSession` 模板 |

> [!tip] 为什么用 FactoryBean？
> Mapper 是**接口**，无法直接 new，必须由 MyBatis 生成**动态代理对象**。
> `FactoryBean` 正好用于"对象创建过程复杂、需要额外逻辑"的场景。

### 2.3 MyBatis 整合 Spring 实现

**Step 1：引入依赖**

```xml
<dependency>
    <groupId>org.mybatis</groupId>
    <artifactId>mybatis-spring</artifactId>
    <version>2.0.7</version>
</dependency>
<dependency>
    <groupId>org.mybatis</groupId>
    <artifactId>mybatis</artifactId>
    <version>3.5.9</version>
</dependency>
```

**Step 2：Spring 配置文件**

```xml
<!-- 数据源 -->
<bean id="dataSource" class="com.alibaba.druid.pool.DruidDataSource">
    <property name="driverClassName" value="com.mysql.cj.jdbc.Driver"/>
    <property name="url" value="jdbc:mysql://localhost:3306/test"/>
    <property name="username" value="root"/>
    <property name="password" value="123456"/>
</bean>

<!-- SqlSessionFactory：由 SqlSessionFactoryBean 生成 -->
<bean id="sqlSessionFactory" class="org.mybatis.spring.SqlSessionFactoryBean">
    <property name="dataSource" ref="dataSource"/>
    <!-- 可选：指定 MyBatis 自己的配置文件 -->
    <property name="configLocation" value="classpath:mybatis-config.xml"/>
    <!-- 可选：Mapper XML 位置 -->
    <property name="mapperLocations" value="classpath:mapper/*.xml"/>
</bean>

<!-- 扫描 Mapper 接口，批量注册到 Spring -->
<bean class="org.mybatis.spring.mapper.MapperScannerConfigurer">
    <property name="basePackage" value="com.example.mapper"/>
    <property name="sqlSessionFactoryBeanName" value="sqlSessionFactory"/>
</bean>
```

**Step 3：使用 Mapper**

```java
public interface UserMapper {
    User selectById(Integer id);
}
```

```java
// 直接注入即可，Spring 容器中已有代理对象
@Autowired
private UserMapper userMapper;
```

- 关键点：
    - `MapperScannerConfigurer` 会自动为 `com.example.mapper` 下的**每个接口**注册一个 `MapperFactoryBean`。
    - Mapper 对象的 `beanName` 默认为**接口名首字母小写**。

---

## 三、方式二：需要引入第三方命名空间

### 3.1 适用场景

- 需要在 **Spring 配置文件**中直接配置第三方框架本身内容。
- 通过**自定义标签**（命名空间）来提供更语义化的配置。

### 3.2 自定义命名空间解析原理

Spring 解析自定义标签的完整链路：

```
1. 读取 META-INF/spring.handlers
       ↓
   建立 命名空间URI → NamespaceHandler 的映射
       ↓
2. 解析 XML 时遇到自定义命名空间标签
       ↓
   根据 URI 找到对应的 NamespaceHandler
       ↓
3. NamespaceHandler.init() 注册 元素名 → BeanDefinitionParser
       ↓
4. 根据元素名找到对应的 BeanDefinitionParser
       ↓
5. BeanDefinitionParser.parse() 解析属性，注册 BeanDefinition
       ↓
6. 后续由 Spring 按普通 Bean 流程实例化
```

- **核心三件套**：

| 组件 | 作用 | 示例 |
| --- | --- | --- |
| `NamespaceHandler` | 命名空间处理器，注册各元素的 Parser | `UserNamespaceHandler` |
| `BeanDefinitionParser` | 解析单个标签，生成并注册 BeanDefinition | `UserBeanDefinitionParser` |
| `spring.handlers` / `spring.schemas` | 绑定 URI 与 Handler、XSD | `META-INF/` 下 |

### 3.3 自定义命名空间总结与案例需求

**总结（关键约定）**：

- 必须提供 **XSD** 文件（约束标签结构）。
- 必须提供 **`NamespaceHandler`**（在 `init()` 中注册 Parser）。
- 必须提供 **`BeanDefinitionParser`**（解析标签属性 → BeanDefinition）。
- 必须在 `META-INF/` 下提供 **`spring.handlers`** 和 **`spring.schemas`** 两个文件。

**案例需求**：

- 自定义一个命名空间 `http://www.example.com/schema/user`。
- 提供 `<user:user>` 标签，可通过属性 `id`、`name`、`age` 配置一个 `User` 对象。
- 目标：在 Spring 配置文件中直接写 `<user:user .../>` 即可创建 `User` Bean。

### 3.4 代码实现

**① 定义目标 JavaBean**

```java
public class User {
    private String name;
    private Integer age;
    // getter / setter / toString
}
```

**② 编写 XSD 文件（`META-INF/user.xsd`）**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xsd:schema xmlns="http://www.example.com/schema/user"
            xmlns:xsd="http://www.w3.org/2001/XMLSchema"
            targetNamespace="http://www.example.com/schema/user"
            elementFormDefault="qualified">

    <xsd:element name="user">
        <xsd:complexType>
            <xsd:attribute name="id" type="xsd:string"/>
            <xsd:attribute name="name" type="xsd:string"/>
            <xsd:attribute name="age" type="xsd:int"/>
        </xsd:complexType>
    </xsd:element>
</xsd:schema>
```

**③ 编写 BeanDefinitionParser**

```java
public class UserBeanDefinitionParser extends AbstractSingleBeanDefinitionParser {

    // 指定标签对应的 Java 类型
    @Override
    protected Class<?> getBeanClass(Element element) {
        return User.class;
    }

    // 解析标签属性，填充到 BeanDefinition
    @Override
    protected void doParse(Element element, BeanDefinitionBuilder builder) {
        String name = element.getAttribute("name");
        String age = element.getAttribute("age");
        if (StringUtils.hasText(name)) {
            builder.addPropertyValue("name", name);
        }
        if (StringUtils.hasText(age)) {
            builder.addPropertyValue("age", Integer.parseInt(age));
        }
    }
}
```

**④ 编写 NamespaceHandler**

```java
public class UserNamespaceHandler extends NamespaceHandlerSupport {
    @Override
    public void init() {
        // 元素名 "user" → 对应的 Parser
        registerBeanDefinitionParser("user", new UserBeanDefinitionParser());
    }
}
```

**⑤ 配置 `META-INF/spring.handlers`**

```
http\://www.example.com/schema/user=com.example.handler.UserNamespaceHandler
```

**⑥ 配置 `META-INF/spring.schemas`**

```
http\://www.example.com/schema/user.xsd=META-INF/user.xsd
```

**⑦ 在 Spring 配置文件中使用自定义标签**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<beans xmlns="http://www.springframework.org/schema/beans"
       xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xmlns:user="http://www.example.com/schema/user"
       xsi:schemaLocation="
           http://www.springframework.org/schema/beans
           http://www.springframework.org/schema/beans/spring-beans.xsd
           http://www.example.com/schema/user
           http://www.example.com/schema/user.xsd">

    <user:user id="user1" name="tom" age="18"/>
</beans>
```

**⑧ 测试**

```java
ApplicationContext ctx =
        new ClassPathXmlApplicationContext("applicationContext.xml");
User user = (User) ctx.getBean("user1");
System.out.println(user); // User{name='tom', age=18}
```

> [!warning] 常见踩坑点
> - `spring.handlers` / `spring.schemas` 中的 `:` 必须转义为 `\:`。
> - 两个配置文件必须放在 **`META-INF/`** 目录下。
> - XSD 的 `targetNamespace` 必须与 `spring.handlers` 中的 URI 完全一致。
> - Parser 的 `getBeanClass()` 返回类型决定了注册的 Bean 类型。

---

## 四、两种方式流程对照

```
┌────────────────────── 方式一 ──────────────────────┐
│ 框架自己的配置文件（mybatis-config.xml）           │
│        │                                           │
│        ▼                                           │
│ FactoryBean 负责创建框架核心对象                    │
│ （SqlSessionFactoryBean / MapperFactoryBean）      │
│        │                                           │
│        ▼                                           │
│ 交给 Spring 容器管理                                │
└────────────────────────────────────────────────────┘

┌────────────────────── 方式二 ──────────────────────┐
│ Spring 配置文件中的自定义标签 <user:user .../>      │
│        │                                           │
│        ▼                                           │
│ NamespaceHandler → BeanDefinitionParser            │
│        │                                           │
│        ▼                                           │
│ 注册 BeanDefinition → Spring 实例化                 │
└────────────────────────────────────────────────────┘
```

---

## 五、面试速记

- 整合第三方框架两种方式：**不用命名空间（框架自己管配置）** vs **用命名空间（配置进 Spring）**。
- 方式一两大法宝：**`FactoryBean`（造复杂对象）+ `BeanDefinitionRegistryPostProcessor`（动态注册）**。
- MyBatis 整合关键类：**`MapperScannerConfigurer`、`MapperFactoryBean`、`SqlSessionFactoryBean`**。
- 方式二自定义命名空间三件套：**XSD + NamespaceHandler + BeanDefinitionParser**，配套 **`spring.handlers` / `spring.schemas`**。
- 自定义标签解析链路：**spring.handlers → NamespaceHandler → BeanDefinitionParser → BeanDefinition**。