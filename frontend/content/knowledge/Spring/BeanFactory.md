## 目录

- [[#一、BeanFactory 简介]]
    - [[#1. 什么是 BeanFactory]]
    - [[#2. 核心作用]]
    - [[#3. 关键术语]]
    - [[#4. BeanFactory 与 ApplicationContext 的关系]]
- [[#二、核心思想]]
- [[#三、项目结构]]
- [[#四、分步实现]]
    - [[#1. 定义 UserDao 接口及其实现类]]
    - [[#2. 定义 UserService 接口及其实现类（预留注入入口）]]
    - [[#3. 编写配置文件，描述「接口 → 实现类」的映射]]
    - [[#4. 编写 BeanFactory（IOC 容器核心）]]
    - [[#5. 编写测试代码（含 DI 注入）]]
- [[#五、简易版 vs 真实 Spring 对比]]
- [[#六、当前手写实现的不足（后续可优化方向）]]

---

## 一、BeanFactory 简介

### 1. 什么是 BeanFactory

**BeanFactory** 是 Spring 框架中 **IOC 容器的顶层接口**（`org.springframework.beans.factory.BeanFactory`），它定义了容器最基本的行为——**管理 Bean、提供 Bean**。

简单说：**BeanFactory 就是一个「生产和管理对象的工厂」**。你不再自己 `new` 对象，而是告诉它「我要哪个对象」，它负责创建、保存并返回给你。

```java
public interface BeanFactory {
    // 最核心的方法：根据名称获取 Bean
    Object getBean(String name) throws BeansException;
    // ... 其他重载方法
}
```

### 2. 核心作用

|作用|说明|
|---|---|
|**控制反转（IOC）**|对象的创建权交给容器，程序员不再手动 `new`|
|**依赖注入（DI）**|容器创建对象时，把其依赖的其他 Bean 注入进去|
|**Bean 管理**|负责 Bean 的创建、存储、获取、销毁的整个生命周期|
|**配置解耦**|通过配置文件/注解描述 Bean，换实现不改代码|

### 3. 关键术语

- **Bean**：由 IOC 容器管理的对象，统称为 Bean。
- **容器**：负责创建和管理 Bean 的组件，`BeanFactory` 就是容器的抽象。
- **单例池**：容器内部用 Map 缓存 Bean，默认同一 id 返回同一个实例。

### 4. BeanFactory 与 ApplicationContext 的关系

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

|对比项|BeanFactory|ApplicationContext|
|---|---|---|
|定位|基础容器，顶层接口|高级容器，继承自 BeanFactory|
|Bean 加载|**懒加载**（用到才创建）|**预加载**（启动时创建所有单例）|
|功能|仅 Bean 管理|额外支持国际化、事件发布、AOP、资源加载等|
|使用场景|资源敏感、轻量场景|实际开发中**几乎都用它**|

> 记忆点：**ApplicationContext 是 BeanFactory 的「增强版」**，二者本质都是 IOC 容器，前者功能更全、启动即创建。

---

## 二、核心思想

|概念|含义|本项目中的体现|
|---|---|---|
|**IOC（控制反转）**|对象的创建权、管理权由程序员转移到容器|对象不再由 `new` 创建，而由 `BeanFactory` 统一创建|
|**DI（依赖注入）**|容器在创建对象时，把对象所依赖的属性注入进去|`BeanFactory` 调用 `setUserDao()` 把 `UserDaoImpl` 注入 `UserServiceImpl`|

> 核心目的：**解耦**。`UserServiceImpl` 不再直接依赖 `UserDaoImpl` 这个具体实现，只依赖 `UserDao` 接口。

---

## 三、项目结构

```
src/
├── com/itheima/dao/
│   ├── UserDao.java
│   └── UserDaoImpl.java
├── com/itheima/service/
│   ├── UserService.java
│   └── UserServiceImpl.java
├── com/itheima/factory/
│   └── BeanFactory.java
├── com/itheima/context/
│   └── ClassPathXmlApplicationContext.java（可选，进阶）
├── beans.properties（配置文件）
└── UserTest.java（测试类）
```

---

## 四、分步实现

### 1. 定义 UserDao 接口及其实现类

**UserDao.java**

```java
package com.itheima.dao;

public interface UserDao {
    void save();
}
```

**UserDaoImpl.java**

```java
package com.itheima.dao;

public class UserDaoImpl implements UserDao {
    @Override
    public void save() {
        System.out.println("UserDao save...");
    }
}
```

---

### 2. 定义 UserService 接口及其实现类（预留注入入口）

> 注意：原笔记第 3 步写的是「定义 UserDao 接口及其 UserDaoImpl」，实际这里应该是 **UserService 相关**，属于笔误，已在下文修正。

**UserService.java**

```java
package com.itheima.service;

public interface UserService {
    void save();
}
```

**UserServiceImpl.java**

```java
package com.itheima.service;

import com.itheima.dao.UserDao;

public class UserServiceImpl implements UserService {

    // 只依赖接口，不依赖具体实现
    private UserDao userDao;

    // 提供 setter，供容器注入
    public void setUserDao(UserDao userDao) {
        this.userDao = userDao;
    }

    @Override
    public void save() {
        userDao.save();
    }
}
```

---

### 3. 编写配置文件，描述「接口 → 实现类」的映射

**beans.properties**（放在 `src` 下，会被编译到 `classes` 根目录）

```properties
userDao=com.itheima.dao.UserDaoImpl
userService=com.itheima.service.UserServiceImpl
```

> 配置文件的作用：把「要创建哪个类」从代码中抽离出来，将来换实现只改配置、不改代码，这正是 IOC 解耦的关键。

---

### 4. 编写 BeanFactory（IOC 容器核心）

**BeanFactory.java**

```java
package com.itheima.factory;

import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;
import java.util.Properties;

public class BeanFactory {

    // 1. 定义一个存放 Bean 实例的容器（单例池）
    private static final Map<String, Object> beanMap = new HashMap<>();

    // 2. 静态代码块：类加载时读取配置文件，并创建所有对象
    static {
        try {
            // 读取 beans.properties
            InputStream in = BeanFactory.class
                    .getClassLoader()
                    .getResourceAsStream("beans.properties");

            Properties prop = new Properties();
            prop.load(in);

            // 遍历配置，反射创建实例
            for (String id : prop.stringPropertyNames()) {
                String className = prop.getProperty(id);
                Object bean = Class.forName(className).newInstance();
                beanMap.put(id, bean);
            }
        } catch (Exception e) {
            throw new ExceptionInInitializerError(e);
        }
    }

    // 3. 对外提供获取 Bean 的方法
    public static Object getBean(String id) {
        return beanMap.get(id);
    }
}
```

**关键点：**

- `beanMap` 充当**单例池**，同一个 id 拿到的是同一个对象。
- 静态代码块保证容器在类加载时**只初始化一次**。
- 反射 `Class.forName(className).newInstance()` 完成**对象的创建**，即 IOC。

---

### 5. 编写测试代码（含 DI 注入）

**UserTest.java**

```java
package com.itheima;

import com.itheima.dao.UserDao;
import com.itheima.factory.BeanFactory;
import com.itheima.service.UserServiceImpl;

public class UserTest {
    public static void main(String[] args) {
        // 1. 从容器中获取 UserService
        UserServiceImpl userService =
                (UserServiceImpl) BeanFactory.getBean("userService");

        // 2. 从容器中获取 UserDao
        UserDao userDao = (UserDao) BeanFactory.getBean("userDao");

        // 3. 手动注入依赖（DI）
        userService.setUserDao(userDao);

        // 4. 调用
        userService.save();
    }
}
```

> 注：与真实 Spring 相比，真实 Spring 是**自动**完成 `setUserDao` 注入的（通过 `<property name="userDao" ref="userDao"/>` 或 `@Autowired`）。用 BeanFactory 手写实现时，需要手动调用 setter，这正是理解 DI 原理的关键一步。

---

## 五、简易版 vs 真实 Spring 对比

|对比项|手写 BeanFactory|Spring 的 BeanFactory / ApplicationContext|
|---|---|---|
|配置文件|`properties`|`xml` / 注解 / Java Config|
|对象创建|反射 `newInstance()`|反射 + 工厂方法 + 构造器|
|依赖注入|手动调用 setter|容器自动注入（setter / 构造器 / 字段）|
|单例管理|简单的 `HashMap`|一级/二级/三级缓存，支持循环依赖|
|生命周期|无|`BeanPostProcessor`、`InitializingBean` 等|

---

## 六、当前手写实现的不足（后续可优化方向）

- **不能自动注入**：每次都要手动 `setUserDao`。
- **只支持单例**：无法区分多例。
- **反射创建方式过时**：`newInstance()` 已被 `getDeclaredConstructor().newInstance()` 取代。
- **没有生命周期回调**：无法在初始化/销毁时执行额外逻辑。
- **强耦合反射工具**：可引入 `ClassPathXmlApplicationContext`、XML 解析、注解扫描等逐步靠近 Spring。

---

