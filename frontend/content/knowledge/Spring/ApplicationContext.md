## 目录

- [[#一、ApplicationContext 简介]]
    - [[#1. 什么是 ApplicationContext]]
    - [[#2. 相比 BeanFactory 增强的功能]]
    - [[#3. 常用实现类]]
- [[#二、BeanFactory 与 ApplicationContext 的关系]]
    - [[#1. 继承关系图]]
    - [[#2. 核心区别]]
    - [[#3. 加载时机差异（重点）]]
- [[#三、ApplicationContext 使用示例]]
    - [[#1. 配置文件命名约定]]
    - [[#2. applicationContext.xml 示例]]
    - [[#3. 测试代码]]
- [[#四、一句话总结]]

---

## 一、ApplicationContext 简介

### 1. 什么是 ApplicationContext

**ApplicationContext** 是 Spring 框架中 **面向应用的高级 IOC 容器接口**（`org.springframework.context.ApplicationContext`），它**继承自 BeanFactory**，可以看作 BeanFactory 的「增强版」。

一句话概括：**ApplicationContext 是 Spring 容器的完整实现，内部封装了 BeanFactory 的能力，并在此基础上扩展了大量企业级功能。**

```java
public interface ApplicationContext extends EnvironmentCapable,
        ListableBeanFactory, HierarchicalBeanFactory,
        MessageSource, ApplicationEventPublisher, ResourcePatternResolver {
    // ...
}
```

### 2. 相比 BeanFactory 增强的功能

|增强功能|说明|
|---|---|
|**国际化（i18n）**|实现 `MessageSource`，支持多语言消息|
|**事件发布**|实现 `ApplicationEventPublisher`，支持事件监听机制|
|**资源访问**|实现 `ResourcePatternResolver`，统一加载文件、类路径、URL 资源|
|**环境抽象**|实现 `EnvironmentCapable`，支持 Profile 与属性配置|
|**AOP 集成**|与 Spring AOP 深度整合，支持声明式事务等|
|**自动装配**|支持 `@Autowired`、`@Resource` 等自动注入|

### 3. 常用实现类

|实现类|说明|配置方式|
|---|---|---|
|**ClassPathXmlApplicationContext**|从类路径加载 XML|`new ClassPathXmlApplicationContext("applicationContext.xml")`|
|**FileSystemXmlApplicationContext**|从文件系统加载 XML|需写绝对路径|
|**AnnotationConfigApplicationContext**|基于注解配置类|传入 `@Configuration` 类|
|**WebApplicationContext**|Web 环境专用，随 ServletContext 启动|由 web.xml / 监听器加载|

---

## 二、BeanFactory 与 ApplicationContext 的关系

### 1. 继承关系图

```
                    BeanFactory（顶层接口，最基础）
                         ▲
                         │ 继承
              ApplicationContext（子接口，功能更强）
                         ▲
        ┌────────────────┼────────────────┐
 ClassPathXml    FileSystemXml     AnnotationConfig
 ApplicationContext  ApplicationContext  ApplicationContext
```

> 记忆点：**ApplicationContext 是 BeanFactory 的「增强版」**，二者本质都是 IOC 容器，前者功能更全、启动即加载。

### 2. 核心区别

|对比项|BeanFactory|ApplicationContext|
|---|---|---|
|**定位**|基础容器，顶层接口|高级容器，继承自 BeanFactory|
|**Bean 加载时机**|**懒加载**（用到才创建）|**预加载**（容器启动即创建所有单例 Bean）|
|**功能范围**|仅 Bean 管理|额外支持国际化、事件、资源加载、AOP 等|
|**实现方式**|一般由子类实现|本身是接口，通过实现类使用|
|**使用场景**|资源敏感、轻量场景|实际开发中**几乎都用它**|

### 3. 加载时机差异（重点）

- **BeanFactory**：调用 `getBean()` 时才创建对象 —— **懒加载**，节省内存、启动快，但运行时才暴露问题。
- **ApplicationContext**：容器**启动时**就创建所有单例 Bean —— **预加载**，启动稍慢但能提前发现问题。

```java
// BeanFactory：用到才创建
BeanFactory factory = new XmlBeanFactory(new ClassPathResource("applicationContext.xml"));
UserService service = (UserService) factory.getBean("userService"); // 此刻才创建

// ApplicationContext：启动即创建
ApplicationContext ctx = new ClassPathXmlApplicationContext("applicationContext.xml");
UserService service = (UserService) ctx.getBean("userService"); // 早已创建完毕
```

---

## 三、ApplicationContext 使用示例

### 1. 配置文件命名约定

用 ApplicationContext 进行开发时，**XML 配置文件的名称习惯写成 `applicationContext.xml`**，这是 Spring 社区的一种约定，便于识别容器配置。

### 2. applicationContext.xml 示例

```xml
<?xml version="1.0" encoding="UTF-8"?>
<beans xmlns="http://www.springframework.org/schema/beans"
       xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:schemaLocation="http://www.springframework.org/schema/beans
        http://www.springframework.org/schema/beans/spring-beans.xsd">

    <!-- 配置 UserDao -->
    <bean id="userDao" class="com.itheima.dao.UserDaoImpl"/>

    <!-- 配置 UserService，并注入 userDao（DI） -->
    <bean id="userService" class="com.itheima.service.UserServiceImpl">
        <property name="userDao" ref="userDao"/>
    </bean>

</beans>
```

### 3. 测试代码

```java
package com.itheima;

import com.itheima.service.UserService;
import org.springframework.context.ApplicationContext;
import org.springframework.context.support.ClassPathXmlApplicationContext;

public class UserTest {
    public static void main(String[] args) {
        // 1. 加载配置文件，创建 Spring 容器
        ApplicationContext ctx =
                new ClassPathXmlApplicationContext("applicationContext.xml");

        // 2. 从容器中获取 Bean
        UserService userService = (UserService) ctx.getBean("userService");

        // 3. 调用（userDao 已由容器自动注入）
        userService.save();
    }
}
```

> 对比手写 BeanFactory：这里**无需手动调用 setUserDao**，Spring 通过 `<property>` 自动完成了 DI。

---

## 四、一句话总结

- **BeanFactory** 是 IOC 容器的**顶层接口**，最基础，懒加载。
- **ApplicationContext** 是**高级容器接口**，内部封装了 BeanFactory，功能更强大，启动即加载。
- 开发中**优先使用 ApplicationContext**（如 `ClassPathXmlApplicationContext`），配置文件惯用 `applicationContext.xml`。