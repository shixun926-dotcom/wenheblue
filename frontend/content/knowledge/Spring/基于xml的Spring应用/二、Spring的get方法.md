## 目录

- [[#一、概述]]
- [[#二、常用重载与签名]]
- [[#三、返回值的区别（重点）]]
    - [[#1. `getBean(String name)` → 返回 `Object`|1. getBean(String name) → 返回 Object]]
    - [[#2. `getBean(Class<T> requiredType)` → 返回 `T`|2. getBean(Class<T> requiredType) → 返回 T]]
    - [[#3. 两者对比]]
- [[#四、参数的说明]]
    - [[#1. `String name`（Bean 名称）|1. String name（Bean 名称）]]
    - [[#2. `Class<T> requiredType`（类型）|2. Class<T> requiredType（类型）]]
    - [[#3. `Object... args`（构造参数）|3. Object... args（构造参数）]]
- [[#五、常用示例]]
- [[#六、按类型获取的注意事项（异常）]]
- [[#七、扩展方法（ListableBeanFactory）]]
- [[#八、面试速记]]

---

聚焦 `getBean()` 的**返回值**和**参数**，并补充常用重载、异常和示例。
## 一、概述


`getBean()` 是 **IOC 容器（`BeanFactory` / `ApplicationContext`）对外获取 Bean 的核心方法**，定义在 `BeanFactory` 接口中。

一句话：**告诉容器「我要哪个 Bean」，它把创建好的对象返回给你。**

```java
public interface BeanFactory {
    Object getBean(String name) throws BeansException;
    <T> T getBean(String name, Class<T> requiredType) throws BeansException;
    <T> T getBean(Class<T> requiredType) throws BeansException;
    Object getBean(String name, Object... args) throws BeansException;
    // ...
}
```

---

## 二、常用重载与签名

|方法|参数|返回值|说明|
|---|---|---|---|
|`getBean(String name)`|Bean 名称|`Object`|**需要强转**|
|`getBean(String name, Class<T> requiredType)`|名称 + 类型|`T`|不需要强转，最稳妥|
|`getBean(Class<T> requiredType)`|类型|`T`|按类型获取，代码最简洁|
|`getBean(String name, Object... args)`|名称 + 构造参数|`Object`|用于 `prototype` 或有参构造|
|`getBean(Class<T> requiredType, Object... args)`|类型 + 构造参数|`T`|同上，按类型|

> 日常开发最常用的是 **`getBean(Class<T>)`** 和 **`getBean(String name)`** 两个。

---

## 三、返回值的区别（重点）

### 1. `getBean(String name)` → 返回 `Object`

因为不知道类型，返回的是**顶层类型**，需要**手动强转**：

```java
ApplicationContext ctx = new ClassPathXmlApplicationContext("applicationContext.xml");

UserDao userDao = (UserDao) ctx.getBean("userDao"); // 需要强转
```

### 2. `getBean(Class<T> requiredType)` → 返回 `T`

传入 `Class` 后，返回的就是**泛型类型**，`ClassCastException` 问题被提前到编译期：

```java
UserDao userDao = ctx.getBean(UserDao.class); // 不用强转，类型安全
```

### 3. 两者对比

|对比项|`getBean(String)`|`getBean(Class<T>)`|
|---|---|---|
|返回值类型|`Object`|`T`|
|是否强转|需要|不需要|
|类型安全|运行期才暴露问题|编译期即可检查|
|适用场景|明确知道 beanName|类型唯一时更简洁|

---

## 四、参数的说明

### 1. `String name`（Bean 名称）

- 可以是 **`<bean id="...">` 的 id**；
- 也可以是 **`name` 别名**；
- 还可以是 **Spring 自动生成的默认名**（如 `全类名#序号`）。

```java
ctx.getBean("userDao");  // 用 id
ctx.getBean("aaa");      // 用别名
```

### 2. `Class<T> requiredType`（类型）

- 要求容器中该类型的 Bean **有且仅有一个**；
- 若有**多个**同类型 Bean，会抛 `NoUniqueBeanDefinitionException`。

### 3. `Object... args`（构造参数）

- 用于**每次获取都重新创建**的 `prototype` Bean，或需要传参走**有参构造**的场景。

```java
// 传入构造参数创建 Bean
User user = (User) ctx.getBean("user", "张三", 18);
```

---

## 五、常用示例

```java
public class UserTest {
    public static void main(String[] args) {
        ApplicationContext ctx =
                new ClassPathXmlApplicationContext("applicationContext.xml");

        // 1. 按名称获取（需强转）
        UserDao userDao = (UserDao) ctx.getBean("userDao");

        // 2. 按类型获取（无需强转）
        UserDao userDao2 = ctx.getBean(UserDao.class);

        // 3. 名称 + 类型（最稳妥写法）
        UserDao userDao3 = ctx.getBean("userDao", UserDao.class);

        userDao.save();
    }
}
```

---

## 六、按类型获取的注意事项（异常）

|异常|触发场景|
|---|---|
|`NoSuchBeanDefinitionException`|按名称/类型找不到对应 Bean|
|`NoUniqueBeanDefinitionException`|按类型获取时有**多个**同类型 Bean|
|`BeanCreationException`|Bean 创建过程中出错（如构造异常）|
|`BeansException`|以上都是它的子类，捕获它可兜底|

**多个同类型 Bean 的解决办法：**

```java
// 方式一：加名称限定
UserDao userDao = ctx.getBean("userDao", UserDao.class);

// 方式二：加上 @Primary 标记首选 Bean
// 方式三：用 @Qualifier 指定名称
```

**FactoryBean 的特殊写法：**名字前加 `&`，拿到的才是 FactoryBean 本身。

```java
UserDao userDao = ctx.getBean("userDao", UserDao.class);     // getObject() 的结果
FactoryBean<?> fb = ctx.getBean("&userDao", FactoryBean.class); // FactoryBean 本体
```

---

## 七、扩展方法（ListableBeanFactory）

`ApplicationContext` 还提供了批量获取的方法：

|方法|作用|返回值|
|---|---|---|
|`getBeanNamesForType(Class)`|获取某类型所有 Bean 的**名称**|`String[]`|
|`getBeansOfType(Class)`|获取某类型所有 Bean|`Map<String, T>`|
|`getBeanProvider(Class)`|延迟/可选获取（Spring 5+）|`ObjectProvider<T>`|
|`containsBean(String)`|判断容器是否有该 Bean|`boolean`|
|`isSingleton(String)`|判断是否为单例|`boolean`|

```java
String[] names = ctx.getBeanNamesForType(UserDao.class);
Map<String, UserDao> map = ctx.getBeansOfType(UserDao.class);
boolean has = ctx.containsBean("userDao");
```

---

## 八、面试速记

- **`getBean()` 是干啥的？** IOC 容器对外获取 Bean 的方法。
- **按名称 vs 按类型的区别？** 按名称返回 `Object` 需强转；按类型返回 `T`，类型安全。
- **按类型获取有多个同类型 Bean 会怎样？** 抛 `NoUniqueBeanDefinitionException`，需用名称或 `@Primary` 解决。
- **找不到 Bean？** 抛 `NoSuchBeanDefinitionException`。
- **`Object... args` 有什么用？** 给 `prototype` 或有参构造的 Bean 传参。
- **FactoryBean 怎么拿本体？** 名称前加 `&`。