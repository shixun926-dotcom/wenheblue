## 目录

- [[#一、整体流程总览]]
- [[#二、阶段一：加载与注册 BeanDefinition（画图纸）]]
    - [[#2.1 加载配置]]
    - [[#2.2 解析为 BeanDefinition]]
    - [[#2.3 注册到 BeanDefinitionRegistry]]
- [[#三、阶段二：容器刷新 refresh()（备料、装机器）]]
- [[#四、阶段三：Bean 实例化 getBean() → doCreateBean()（造对象）]]
    - [[#4.1 doCreateBean 的核心三步]]
    - [[#4.2 与生命周期的衔接]]
    - [[#4.3 属性填充中的循环依赖]]
- [[#五、完整流程图（合并版）]]
- [[#六、核心组件速查]]
- [[#七、面试速记]]

---

> [!info] 一句话概括
> Spring IOC 的整体流程 = **容器启动（加载并注册 BeanDefinition）→ 容器刷新（refresh）→ Bean 实例化（getBean / doCreateBean）**。
> 前两步是"建工厂 + 画图纸"，最后一步才是"按图纸造对象"。

---

## 一、整体流程总览

```
① 加载配置（XML / 注解 / 配置类）
        │
        ▼
② 解析为 BeanDefinition（图纸）
        │
        ▼
③ 注册到 BeanDefinitionRegistry
        │
        ▼
④ new ApplicationContext → refresh() （刷新容器）
        │
        ▼
⑤ finishBeanFactoryInitialization()
        │
        ▼
⑥ getBean() → doCreateBean() → 得到完整 Bean
        │
        ▼
⑦ 存入单例池，容器就绪
```

- **核心思路**：先把"图纸（BeanDefinition）"全部收集好，再统一"造对象"。
- 这样做的意义：**实例化与配置解耦**，便于 AOP、循环依赖处理、延迟初始化等能力的实现。

---

## 二、阶段一：加载与注册 BeanDefinition（画图纸）

### 2.1 加载配置

- 读取配置来源：
    - XML 配置文件（`ClassPathXmlApplicationContext`）
    - 注解 + 配置类（`AnnotationConfigApplicationContext`）
    - `@Component` / `@Configuration` / `@Bean` 等

### 2.2 解析为 BeanDefinition

- 由 `BeanDefinitionReader`（如 `XmlBeanDefinitionReader`）读取配置。
- 交由 `BeanDefinitionParser` / `BeanDefinitionDocumentReader` 解析成 **`BeanDefinition`**。
- `BeanDefinition` 描述了 Bean 的"元信息"（图纸）：

| 属性 | 含义 |
| --- | --- |
| `beanClassName` | 全限定类名 |
| `scope` | 作用域（singleton / prototype） |
| `lazyInit` | 是否懒加载 |
| `propertyValues` | 属性值（依赖注入信息） |
| `initMethodName` / `destroyMethodName` | 初始化 / 销毁方法 |
| `factoryBeanName` / `factoryMethodName` | 工厂信息 |

### 2.3 注册到 BeanDefinitionRegistry

- 将 `BeanDefinition` 以 `beanName → BeanDefinition` 的形式存入 **`BeanDefinitionRegistry`**（本质是一个 `Map`）。
- 此时**只是登记图纸，并未创建真正的 Bean 对象**。

> [!tip] 记忆点
> 阶段一的关键词：**读取 → 解析 → 注册**，产物是 `BeanDefinition`，存在 `DefaultListableBeanFactory` 的 `beanDefinitionMap` 中。

---

## 三、阶段二：容器刷新 refresh()（备料、装机器）

`refresh()` 是 `AbstractApplicationContext` 的核心方法，是 Spring IOC 的"总入口"，其关键步骤如下：

| 步骤 | 方法 | 作用 |
| --- | --- | --- |
| 1 | `prepareRefresh()` | 刷新前准备，记录启动时间、标记状态 |
| 2 | `obtainFreshBeanFactory()` | 获取/创建 `BeanFactory`（若已有则销毁旧的） |
| 3 | `prepareBeanFactory()` | 设置类加载器、后置处理器、忽略依赖接口等 |
| 4 | `postProcessBeanFactory()` | 子类扩展，供容器刷新的后置处理 |
| 5 | `invokeBeanFactoryPostProcessors()` | 执行 `BeanFactoryPostProcessor`（★重要） |
| 6 | `registerBeanPostProcessors()` | 注册 `BeanPostProcessor`（★重要） |
| 7 | `initMessageSource()` | 初始化国际化资源 |
| 8 | `initApplicationEventMulticaster()` | 初始化事件广播器 |
| 9 | `onRefresh()` | 子类扩展（如 SpringBoot、Tomcat 初始化） |
| 10 | `registerListeners()` | 注册监听器 |
| 11 | `finishBeanFactoryInitialization()` | **实例化所有非懒加载单例 Bean（★核心）** |
| 12 | `finishRefresh()` | 完成刷新，发布事件、启动生命周期处理器 |

> [!important] 两个最关键的扩展点
> - **`BeanFactoryPostProcessor`**：在 Bean 实例化**之前**，用于修改/增强 `BeanDefinition`（如 `PropertySourcesPlaceholderConfigurer`、`ConfigurationClassPostProcessor`）。
> - **`BeanPostProcessor`**：在 Bean 初始化**前后**，用于加工 Bean 对象（如 AOP 代理）。
> - 记忆：**BFPP 改图纸，BPP 改对象**。

---

## 四、阶段三：Bean 实例化 getBean() → doCreateBean()（造对象）

第 11 步 `finishBeanFactoryInitialization()` 会遍历所有**非懒加载的单例**，调用 `getBean()`（内部为 `doGetBean()`），进而走到核心方法 **`doCreateBean()`**。

### 4.1 doCreateBean 的核心三步

```
doCreateBean()
   │
   ├─ 1. createBeanInstance()      反射实例化对象
   │
   ├─ 2. populateBean()           属性填充（依赖注入）
   │
   └─ 3. initializeBean()         初始化（Aware + BPP + init）
```

| 方法 | 作用 |
| --- | --- |
| `createBeanInstance()` | 通过反射/工厂方法创建 Bean 实例 |
| `populateBean()` | 属性填充，完成依赖注入（含循环依赖处理） |
| `initializeBean()` | Aware 注入、BPP 前后置、初始化方法回调 |

### 4.2 与生命周期的衔接

- `doCreateBean()` 的这三步，正是 [[六、Spring Bean 的生命周期]] 中描述的流程：
    - 实例化阶段 → `createBeanInstance()`
    - 初始化阶段 → `populateBean()` + `initializeBean()`
    - 完成阶段 → 放入单例池

### 4.3 属性填充中的循环依赖

- 依赖注入时若出现循环依赖，Spring 通过 **三级缓存**提前暴露半成品 Bean 来解决。
- 详细机制见：[[六、Spring Bean 的生命周期]]

---

## 五、完整流程图（合并版）

```
┌──────────────────────────────────────────────────────────┐
│                    阶段一：加载与注册                       │
│  XML/注解 ──读取──> 解析 ──> BeanDefinition ──注册──> 注册表 │
└──────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────┐
│                  阶段二：refresh() 刷新                    │
│  prepareRefresh → getBeanFactory → prepareBeanFactory      │
│  → invokeBeanFactoryPostProcessors （改图纸 BFPP）          │
│  → registerBeanPostProcessors      （装 BPP）             │
│  → initMessageSource / EventMulticaster / Listeners        │
│  → finishBeanFactoryInitialization （★实例化单例）          │
│  → finishRefresh                                           │
└──────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────┐
│             阶段三：getBean() → doCreateBean()             │
│  createBeanInstance()  反射实例化                          │
│        │                                                   │
│        ▼                                                   │
│  populateBean()        属性填充（循环依赖 → 三级缓存）      │
│        │                                                   │
│        ▼                                                   │
│  initializeBean()      Aware → BPP.before → init → BPP.after│
│        │                                                   │
│        ▼                                                   │
│  存入单例池 singletonObjects                                │
└──────────────────────────────────────────────────────────┘
```

---

## 六、核心组件速查

| 组件 | 职责 | 时机 |
| --- | --- | --- |
| `BeanDefinition` | Bean 的"图纸" | 配置解析后 |
| `BeanDefinitionRegistry` | 存放图纸的注册表 | 注册阶段 |
| `BeanFactory` | Bean 工厂（基础容器） | refresh 时创建 |
| `BeanFactoryPostProcessor` | 修改 BeanDefinition | Bean 实例化**前** |
| `BeanPostProcessor` | 加工 Bean 对象 | Bean 初始化**前后** |
| `ApplicationContext` | 高级容器（含 BeanFactory 能力 + 事件、国际化等） | 全程 |

---

## 七、面试速记

- IOC 整体三大阶段：**加载注册 BeanDefinition → refresh() 刷新 → getBean/doCreateBean 实例化**。
- `refresh()` 中最关键的两步：**`invokeBeanFactoryPostProcessors()`** 和 **`finishBeanFactoryInitialization()`**。
- `doCreateBean()` 三步：**`createBeanInstance` → `populateBean` → `initializeBean`**。
- 两个后置处理器区别：**BFPP 改图纸（BeanDefinition）**，**BPP 改对象（Bean 实例）**。
- 容器启动时实例化的是 **非懒加载的单例 Bean**；懒加载 Bean 在首次 `getBean` 时才创建。