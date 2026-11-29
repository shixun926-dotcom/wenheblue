## 目录

- [[#一、`<bean>` 常用属性速查表|一、<bean> 常用属性速查表]]
- [[#二、Bean 的基础配置]]
    - [[#1. id + class（最常用）]]
    - [[#2. 不配置 id]]
    - [[#3. id 与 name 的优先级（重要）]]
- [[#三、别名 name]]
- [[#四、Bean 的范围配置 scope]]
    - [[#1. 基础 Spring 环境：2 种]]
    - [[#2. Web 环境（SpringMVC）：再加 4 种]]
    - [[#3. singleton vs prototype]]
- [[#五、Bean 的延迟加载 lazy-init]]
- [[#六、Bean 的初始化与销毁方法]]
    - [[#要点]]
    - [[#初始化有多种方式（面试常问）]]
- [[#七、Bean 的实例化配置]]
    - [[#1. 构造方法实例化（默认）]]
    - [[#2. 工厂方式实例化]]
- [[#八、Bean 的依赖注入配置]]
    - [[#1. 两种注入方式]]
    - [[#2. ref 是什么]]
    - [[#3. 依赖注入的三种数据类型]]
    - [[#4. 自动装配 autowire（了解）]]
- [[#注入集合数据类型（补充）]]
    - [[#1. 集合类型与标签对应表]]
    - [[#2. 各类型写法]]
    - [[#3. 集合里放"值"还是"引用"]]
    - [[#4. 空值 `<null/>`|4. 空值 <null/>]]
    - [[#5. 提取公共集合（util 命名空间，进阶）]]
- [[#自动装配（补充）]]
    - [[#1. 四种模式（`autowire`）|1. 四种模式（autowire）]]
    - [[#2. 示例]]
    - [[#3. 注意事项与优缺点]]
- [[#九、Spring 的其他配置标签]]
    - [[#1. `<beans>` 内部常用标签|1. <beans> 内部常用标签]]
    - [[#2. 命名空间的种类]]
    - [[#3. 命名空间怎么声明]]
    - [[#4. 常用命名空间详解]]
- [[#九、小结（面试速记）]]

---

## 一、`<bean>` 常用属性速查表

|属性|功能描述|常用值|
|---|---|---|
|`id`|Bean 的唯一标识（beanName）|不能重复，不能含特殊字符|
|`class`|Bean 的全限定类名|包名 + 类名|
|`name`|Bean 的别名，可写多个|用逗号或空格分隔|
|`scope`|Bean 的作用范围|`singleton`、`prototype` 等|
|`lazy-init`|是否延迟加载|`true` / `false`（默认）|
|`init-method`|初始化方法名|类中已存在的方法名|
|`destroy-method`|销毁方法名|类中已存在的方法名|
|`autowire`|自动装配方式|`byType`、`byName`、`constructor`、`no`|
|`factory-bean`|实例工厂的 Bean id|一个已配置的工厂 Bean|
|`factory-method`|工厂方法名|静态或实例方法名（**实例工厂需配合 factory-bean**）|
|`constructor-arg`|构造器注入参数|子标签，见第五节|
|`property`|setter 注入属性|子标签，见第五节|

> 记忆：`id` 认人，`class` 认类型，`name` 起别名，`scope` 定范围，`lazy-init` 推迟生，`init/destroy` 管生死。

---

## 二、Bean 的基础配置

### 1. id + class（最常用）

把 `UserDaoImpl` 交给 Spring 容器管理：

```xml
<bean id="userDao" class="com.wenhe.dao.impl.UserDaoImpl"/>
```

- `id`：唯一标识，用于 `getBean("userDao")` 获取。
- `class`：**必须是全限定类名**，Spring 通过反射创建实例。

### 2. 不配置 id

```xml
<bean class="com.wenhe.dao.impl.UserDaoImpl"/>
```

- Spring 会**自动生成默认 beanName**，格式为：`全类名#序号`，例如 `com.wenhe.dao.impl.UserDaoImpl#0`。
- 可以用这个默认名获取，也可以**按类型获取**：

```java
ApplicationContext ctx = new ClassPathXmlApplicationContext("applicationContext.xml");

// 按类型获取（推荐，因为默认名不好记）
UserDao userDao = ctx.getBean(UserDaoImpl.class);
```

### 3. id 与 name 的优先级（重要）

- `id` 就是 **beanName**；
- 如果**只配了 name 没配 id**，那么 name 中的**第一个值**会作为 beanName；
- 如果**两个都没配**，beanName 就是 Spring 生成的「全类名#序号」。

---

## 三、别名 name

```xml
<bean id="userDao" name="aaa,bbb,ccc" class="com.wenhe.dao.impl.UserDaoImpl"/>
```

- 一个 Bean 可以有**多个别名**，用**逗号或空格**分隔。
- `userDao`、`aaa`、`bbb`、`ccc` 指向的是**同一个对象**：

```java
UserDao d1 = (UserDao) ctx.getBean("userDao");
UserDao d2 = (UserDao) ctx.getBean("aaa");
System.out.println(d1 == d2); // true
```

> 用途：给旧名字兼容、给不同模块提供更语义化的名称。

---

## 四、Bean 的范围配置 scope

### 1. 基础 Spring 环境：2 种

|scope|说明|对象创建时机|
|---|---|---|
|`singleton`|**默认**，单例。整个容器只有一个实例|容器启动时创建（除非 `lazy-init`）|
|`prototype`|多例。每次 `getBean()` 都创建一个新对象|每次获取时创建|

```xml
<!-- 单例（默认，可不写） -->
<bean id="userDao" class="com.wenhe.dao.impl.UserDaoImpl" scope="singleton"/>

<!-- 多例 -->
<bean id="userDao2" class="com.wenhe.dao.impl.UserDaoImpl" scope="prototype"/>
```

```java
// 验证
UserDao a1 = (UserDao) ctx.getBean("userDao");
UserDao a2 = (UserDao) ctx.getBean("userDao");
System.out.println(a1 == a2); // true

UserDao b1 = (UserDao) ctx.getBean("userDao2");
UserDao b2 = (UserDao) ctx.getBean("userDao2");
System.out.println(b1 == b2); // false
```

### 2. Web 环境（SpringMVC）：再加 4 种

|scope|说明|
|---|---|
|`request`|每个 HTTP 请求一个实例|
|`session`|每个 HTTP Session 一个实例|
|`application`|每个 ServletContext 一个实例|
|`websocket`|每个 WebSocket 会话一个实例|

### 3. singleton vs prototype

|对比项|singleton|prototype|
|---|---|---|
|实例数量|容器内只有 1 个|每次获取新建|
|创建时机|容器启动时（默认）|getBean 时|
|容器是否管理销毁|管理|**不管理**|
|线程安全|需注意共享可变状态|天然隔离|
|典型场景|Service、DAO、工具类|有状态的实体、命令对象|

---

## 五、Bean 的延迟加载 lazy-init

```xml
<bean id="userDao" class="com.wenhe.dao.impl.UserDaoImpl" lazy-init="true"/>
```

- 默认 `false`：容器启动时**立即创建**单例 Bean。
- 设为 `true`：容器启动时**不创建**，第一次获取时才创建，并放入**单例池**，后续直接从单例池取。

> 关键点：**延迟加载本质上还是单例**，只是推迟了创建时机。
> 
> `lazy-init` **只对 `singleton` 有意义**，`prototype` 本来就是用到才创建。

---

## 六、Bean 的初始化与销毁方法

```xml
<bean id="userDao"
      class="com.wenhe.dao.impl.UserDaoImpl"
      init-method="init"
      destroy-method="destroy"/>
```

```java
public class UserDaoImpl implements UserDao {
    public void init() {
        System.out.println("初始化...");
    }
    public void destroy() {
        System.out.println("销毁...");
    }
}
```

### 要点

- `init-method`：**属性注入完成后**执行，用于初始化资源（如打开连接、加载配置）。
- `destroy-method`：Bean **销毁前**执行，用于释放资源（如关闭连接）。
- `destroy-method` **只对单例 Bean 生效**，且容器必须正常关闭（调用 `ctx.close()`）；`prototype` 的销毁 Spring 不负责。

### 初始化有多种方式（面试常问）

|方式|写法|
|---|---|
|1. XML 配置|`init-method="init"`|
|2. 实现接口|实现 `InitializingBean`，重写 `afterPropertiesSet()`|
|3. 注解|`@PostConstruct`（Java 规范，Spring 支持）|

**对应的销毁方式：**

|方式|写法|
|---|---|
|1. XML 配置|`destroy-method="destroy"`|
|2. 实现接口|实现 `DisposableBean`，重写 `destroy()`|
|3. 注解|`@PreDestroy`|

> 执行顺序：`构造方法` → `属性注入` → `@PostConstruct / afterPropertiesSet / init-method`。

---

## 七、Bean 的实例化配置

Spring 实例化 Bean 主要有两种方式：**构造方法实例化**和**工厂方式实例化**。

### 1. 构造方法实例化（默认）

底层通过**构造方法**创建对象，要求类有可访问的构造方法。

**无参构造（最常用）：**

```xml
<bean id="userDao" class="com.wenhe.dao.impl.UserDaoImpl"/>
```

**有参构造：使用 `constructor-arg`**

```xml
<bean id="user" class="com.wenhe.domain.User">
    <constructor-arg name="name" value="张三"/>
    <constructor-arg name="age" value="18"/>
</bean>
```

> `constructor-arg` 三种定位方式：`name`（参数名）、`index`（索引，从 0 开始）、`type`（类型），一般用 `name` 最清晰。

### 2. 工厂方式实例化

#### （1）静态工厂方法

工厂方法为 `static`，`class` 指向**工厂类**：

```java
public class UserDaoFactory {
    public static UserDao getUserDao() {
        return new UserDaoImpl();
    }
}
```

```xml
<bean id="userDao"
      class="com.wenhe.factory.UserDaoFactory"
      factory-method="getUserDao"/>
```

#### （2）实例工厂方法

工厂方法为**实例方法**，需要先配置工厂 Bean，再用 `factory-bean` + `factory-method`：

```java
public class UserDaoFactory {
    public UserDao getUserDao() {
        return new UserDaoImpl();
    }
}
```

```xml
<!-- 先配置工厂 Bean -->
<bean id="userDaoFactory" class="com.wenhe.factory.UserDaoFactory"/>

<!-- 再通过工厂 Bean 的方法创建目标 Bean -->
<bean id="userDao"
      factory-bean="userDaoFactory"
      factory-method="getUserDao"/>
```

#### （3）FactoryBean 规范

实现 `FactoryBean<T>` 接口，`getBean()` 返回的是 `getObject()` 的结果：

```java
public class UserDaoFactoryBean implements FactoryBean<UserDao> {
    @Override
    public UserDao getObject() throws Exception {
        return new UserDaoImpl();
    }

    @Override
    public Class<?> getObjectType() {
        return UserDao.class;
    }
}
```

```xml
<bean id="userDao" class="com.wenhe.factory.UserDaoFactoryBean"/>
```

```java
UserDao userDao = (UserDao) ctx.getBean("userDao");     // 返回 UserDaoImpl
FactoryBean fb = (FactoryBean) ctx.getBean("&userDao"); // 加 & 才是 FactoryBean 本身
```

#### 三种工厂方式对比

|方式|关键配置|是否需工厂 Bean|返回对象|
|---|---|---|---|
|静态工厂|`class` + `factory-method`|否|`factory-method` 的返回|
|实例工厂|`factory-bean` + `factory-method`|是|`factory-method` 的返回|
|FactoryBean|`class` 实现 `FactoryBean`|否（本身就是）|`getObject()` 的返回|

---

## 八、Bean 的依赖注入配置

### 1. 两种注入方式

#### （1）setter 方法注入（最常用）

要求类中提供 **setter 方法**，用 `<property>` 配置：

```java
public class UserServiceImpl implements UserService {
    private UserDao userDao;

    public void setUserDao(UserDao userDao) {
        this.userDao = userDao;
    }
}
```

```xml
<bean id="userDao" class="com.wenhe.dao.impl.UserDaoImpl"/>

<bean id="userService" class="com.wenhe.service.impl.UserServiceImpl">
    <property name="userDao" ref="userDao"/>
</bean>
```

#### （2）构造方法注入

用 `<constructor-arg>` 配置：

```java
public class UserServiceImpl implements UserService {
    private UserDao userDao;

    public UserServiceImpl(UserDao userDao) {
        this.userDao = userDao;
    }
}
```

```xml
<bean id="userService" class="com.wenhe.service.impl.UserServiceImpl">
    <constructor-arg name="userDao" ref="userDao"/>
</bean>
```

### 2. ref 是什么

- `ref`：**引用**另一个 Bean，值为**目标 Bean 的 id**（引用类型）。
- `value`：直接赋**普通值**（基本类型、字符串）。

```xml
<!-- 引用类型：用 ref -->
<property name="userDao" ref="userDao"/>

<!-- 普通类型：用 value -->
<property name="name" value="张三"/>
```

### 3. 依赖注入的三种数据类型

#### （1）普通数据类型 —— 用 `value`

```xml
<bean id="user" class="com.wenhe.domain.User">
    <property name="name" value="张三"/>
    <property name="age" value="18"/>
</bean>
```

#### （2）引用数据类型 —— 用 `ref`

```xml
<bean id="userService" class="com.wenhe.service.impl.UserServiceImpl">
    <property name="userDao" ref="userDao"/>
</bean>
```

#### （3）集合数据类型 —— 用对应子标签

```xml
<bean id="user" class="com.wenhe.domain.User">

    <!-- List / 数组 -->
    <property name="list">
        <list>
            <value>a</value>
            <value>b</value>
        </list>
    </property>

    <!-- Set -->
    <property name="set">
        <set>
            <value>x</value>
            <value>y</value>
        </set>
    </property>

    <!-- Map -->
    <property name="map">
        <map>
            <entry key="k1" value="v1"/>
            <entry key="k2" ref="userDao"/>
        </map>
    </property>

    <!-- Properties -->
    <property name="props">
        <props>
            <prop key="driver">com.mysql.cj.jdbc.Driver</prop>
            <prop key="url">jdbc:mysql://localhost:3306/db</prop>
        </props>
    </property>

</bean>
```

> 集合中若要存引用对象，把 `<value>` 换成 `<ref bean="..."/>` 即可。

### 4. 自动装配 autowire（了解）

|值|说明|
|---|---|
|`no`|默认，不自动装配|
|`byName`|按属性名匹配 Bean 的 id|
|`byType`|按属性类型匹配 Bean（同类型多个会报错）|
|`constructor`|按构造器参数类型装配|

```xml
<bean id="userService"
      class="com.wenhe.service.impl.UserServiceImpl"
      autowire="byType"/>
```

> 实际开发中多用注解 `@Autowired`，XML 的 `autowire` 现在较少使用。

---


## 注入集合数据类型（补充）

### 1. 集合类型与标签对应表

|Java 类型|标签|说明|
|---|---|---|
|`List` / 数组|`<list>`|有序、可重复|
|`Set`|`<set>`|无序、去重|
|`Map`|`<map>`|键值对|
|`Properties`|`<props>`|键值都是 String|
|数组（专用）|`<array>`|效果同 `<list>`|

### 2. 各类型写法

**List / 数组**

```xml
<property name="list">
    <list>
        <value>a</value>
        <value>b</value>
    </list>
</property>

<property name="arr">
    <array>
        <value>1</value>
        <value>2</value>
    </array>
</property>
```

**Set**

```xml
<property name="set">
    <set>
        <value>x</value>
        <value>y</value>
    </set>
</property>
```

**Map**

```xml
<property name="map">
    <map>
        <entry key="k1" value="v1"/>
        <entry key="k2" value-ref="userDao"/>
        <entry key-ref="someKey" value="v3"/>
    </map>
</property>
```

**Properties**

```xml
<property name="props">
    <props>
        <prop key="driver">com.mysql.cj.jdbc.Driver</prop>
        <prop key="url">jdbc:mysql://localhost:3306/db</prop>
    </props>
</property>
```

### 3. 集合里放"值"还是"引用"

- 放**普通值**：`<value>` 或 `value=`；
- 放**引用对象**：`<ref bean="beanId"/>` 或 `value-ref=` / `key-ref=`。

```xml
<property name="userList">
    <list>
        <value>张三</value>
        <ref bean="userDao"/>
    </list>
</property>
```

### 4. 空值 `<null/>`

```xml
<property name="name">
    <null/>
</property>
```

### 5. 提取公共集合（util 命名空间，进阶）

如果多个 Bean 要用同一个集合，可以抽出来，避免重复配置：

```xml
<util:list id="userList">
    <value>a</value>
    <value>b</value>
</util:list>

<bean id="user1" class="com.wenhe.domain.User">
    <property name="list" ref="userList"/>
</bean>
```

> 使用前需要在 XML 头部声明 `util` 命名空间（见第九节）。

---

## 自动装配（补充）

**自动装配**：由 Spring 自动把依赖的 Bean 注入到目标 Bean 的属性中，不用手写 `<property>`。

### 1. 四种模式（`autowire`）

|值|说明|匹配依据|
|---|---|---|
|`no`|默认，不自动装配|——|
|`byName`|按**属性名**匹配 Bean 的 id|属性名 == beanName|
|`byType`|按**属性类型**匹配容器中的 Bean|类型一致|
|`constructor`|对构造器参数按**类型**装配|构造参数类型|

### 2. 示例

```java
public class UserServiceImpl implements UserService {
    private UserDao userDao;

    public void setUserDao(UserDao userDao) {
        this.userDao = userDao;
    }
}
```

**byName：**要求存在一个 id 叫 `userDao` 的 Bean

```xml
<bean id="userDao" class="com.wenhe.dao.impl.UserDaoImpl"/>

<bean id="userService"
      class="com.wenhe.service.impl.UserServiceImpl"
      autowire="byName"/>
```

**byType：**只要容器中**只有一个** `UserDao` 类型的 Bean 即可

```xml
<bean id="userService"
      class="com.wenhe.service.impl.UserServiceImpl"
      autowire="byType"/>
```

### 3. 注意事项与优缺点

|优点|缺点|
|---|---|
|减少 `<property>` 配置量|依赖关系不直观，看配置看不出注入了谁|
|不容易漏写|`byType` 有多个同类型 Bean 时**报错**|
|简单场景方便|无法注入普通值、集合等|

> 实际开发中**几乎都用注解**（`@Autowired`、`@Resource`），XML 的 `autowire` 现在了解即可。

---

## 九、Spring 的其他配置标签

### 1. `<beans>` 内部常用标签

|标签|作用|
|---|---|
|`<bean>`|定义一个由容器管理的对象|
|`<alias>`|给 Bean 起别名（等价于 `<bean name="...">`）|
|`<import>`|导入其它 XML 配置文件，便于拆分|
|`<description>`|给配置加说明，可读性|
|`<property>`|setter 注入|
|`<constructor-arg>`|构造器注入|
|`<list>` / `<set>` / `<map>` / `<props>` / `<array>`|注入集合|

**`<alias>` 示例**

```xml
<bean id="userDao" class="com.wenhe.dao.impl.UserDaoImpl"/>
<alias name="userDao" alias="aaa"/>
<alias name="userDao" alias="bbb"/>
```

**`<import>` 示例**（把配置拆成多个文件，主配置导入）

```xml
<import resource="applicationContext-dao.xml"/>
<import resource="applicationContext-service.xml"/>
```

---

### 2. 命名空间的种类

Spring XML 里的"命名空间"（namespace）就是给不同标签加**前缀**，每个前缀对应一套标签。常用的有：

|命名空间|前缀|作用|常见标签|
|---|---|---|---|
|默认|无|Bean 定义|`<bean>`、`<alias>`、`<import>`|
|context|`context`|注解、扫描、属性占位符|`<context:component-scan>`、`<context:annotation-config>`、`<context:property-placeholder>`|
|util|`util`|工具标签，定义公共集合|`<util:list>`、`<util:set>`、`<util:map>`、`<util:properties>`|
|aop|`aop`|切面配置|`<aop:config>`、`<aop:aspect>`|
|tx|`tx`|事务管理|`<tx:advice>`、`<tx:annotation-driven>`|
|mvc|`mvc`|Spring MVC|`<mvc:annotation-driven>`、`<mvc:view-controller>`|
|task|`task`|任务调度|`<task:executor>`、`<task:scheduler>`|
|cache|`cache`|缓存|`<cache:annotation-driven>`|
|p|`p`|**简化 setter 注入**|`p:属性名=` / `p:属性名-ref=`|
|c|`c`|**简化构造器注入**|`c:参数名-ref=`|

### 3. 命名空间怎么声明

命名空间通过在 `<beans>` 标签上用 `xmlns:前缀` 声明，并在 `xsi:schemaLocation` 里给出对应的 `.xsd` 约束文件：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<beans xmlns="http://www.springframework.org/schema/beans"
       xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xmlns:context="http://www.springframework.org/schema/context"
       xmlns:util="http://www.springframework.org/schema/util"
       xsi:schemaLocation="
           http://www.springframework.org/schema/beans
           http://www.springframework.org/schema/beans/spring-beans.xsd
           http://www.springframework.org/schema/context
           http://www.springframework.org/schema/context/spring-context.xsd
           http://www.springframework.org/schema/util
           http://www.springframework.org/schema/util/spring-util.xsd">

</beans>
```

- `xmlns="..."`：**默认**命名空间（不带前缀的标签，如 `<bean>`）。
- `xmlns:context="..."`：带 `context:` 前缀的标签。
- `xsi:schemaLocation`：`命名空间 URI` 与 `xsd 文件` 成对出现，用来校验标签合法性。

> IDEA 里输入 `<context:` 会自动提示，就是靠这套 xsd。加命名空间时**IDEA 一般会帮你自动补全**。

### 4. 常用命名空间详解

#### （1）context：扫描与注解

```xml
<!-- 开启组件扫描：扫描指定包下带 @Component/@Service/@Repository/@Controller 的类 -->
<context:component-scan base-package="com.wenhe"/>

<!-- 开启注解驱动（@Autowired 等） -->
<context:annotation-config/>

<!-- 加载 properties 文件，用 ${} 取值 -->
<context:property-placeholder location="classpath:jdbc.properties"/>
```

#### （2）util：定义公共集合

```xml
<util:list id="userList">
    <value>a</value>
    <value>b</value>
</util:list>

<util:map id="configMap">
    <entry key="a" value="1"/>
    <entry key="b" value="2"/>
</util:map>
```

#### （3）tx：事务

```xml
<!-- 开启基于注解的事务管理 -->
<tx:annotation-driven transaction-manager="transactionManager"/>
```

#### （4）aop：切面（了解）

```xml
<aop:config>
    <aop:aspect ref="logAspect">
        <aop:around method="around" pointcut="execution(* com.wenhe.service.*.*(..))"/>
    </aop:aspect>
</aop:config>
```

#### （5）p / c：简化标签（很实用）

**p 命名空间：简化 `<property>`**

```xml
<bean id="userService"
      class="com.wenhe.service.impl.UserServiceImpl"
      p:userDao-ref="userDao"
      p:name="张三"/>
```

**c 命名空间：简化 `<constructor-arg>`**

```xml
<bean id="userService"
      class="com.wenhe.service.impl.UserServiceImpl"
      c:userDao-ref="userDao"/>
```

> `p:` 和 `c:` 是**特殊的简化命名空间**，只声明 `xmlns:p` / `xmlns:c` 即可，不需要 `schemaLocation`。

---


## 九、小结（面试速记）

- **`<bean>` 基础**：`id` 唯一标识，`class` 全限定类名，`name` 是别名。
- **scope**：默认 `singleton`；Web 环境另有 `request`、`session` 等。
- **lazy-init**：只对单例有意义，推迟创建时机但不改变单例本质。
- **init/destroy**：初始化有 3 种方式（XML / 接口 / 注解），销毁同理；销毁只对单例生效。
- **实例化**：构造方法、静态工厂、实例工厂、FactoryBean 四种。
- **依赖注入**：setter（`property`）和构造器（`constructor-arg`）两种方式；`value` 注普通值、`ref` 注引用、集合用 `<list>/<set>/<map>/<props>`。
- **集合注入**：`<list>`、`<set>`、`<map>`、`<props>`、`<array>`；`value` 注普通值、`ref` 注引用；空值用 `<null/>`。
- **自动装配**：`no`、`byName`、`byType`、`constructor`；`byType` 有多个同类型会报错，实际多用注解读替。
- **其他标签**：`<alias>` 起别名，`<import>` 拆分配置文件。
- **命名空间**：靠 `xmlns:前缀` + `xsi:schemaLocation` 声明；常用 `context`（扫描）、`util`（集合）、`tx`（事务）、`aop`（切面）、`mvc`（Web），以及简化的 `p`、`c`。



