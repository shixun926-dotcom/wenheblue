## 目录

- [[#一、整体流程概览]]
- [[#二、核心概念详解]]
    - [[#1. BeanDefinition（Bean 定义）]]
    - [[#2. beanDefinitionMap（Bean 定义注册表）]]
    - [[#3. 反射（创建实例）]]
    - [[#4. 单例池（singletonObjects）]]
- [[#三、完整流程分步]]
- [[#四、核心类 / 接口速查]]
- [[#五、易混淆点提醒]]

---

Spring 容器启动时，并不会直接创建 Bean 对象，而是先「登记」再「创建」，最后「缓存」。



## 一、整体流程概览

```mermaid
graph TD
    A[加载 xml 配置文件] --> B[解析 <bean> 标签]
    B --> C[封装为 BeanDefinition 对象]
    C --> D[注册到 beanDefinitionMap]
    D --> E[遍历 beanDefinitionMap]
    E --> F[反射创建 Bean 实例]
    F --> G[存入 singletonObjects 单例池]
    G --> H[getBean 时从单例池取出返回]
```

Spring 容器在进行初始化时，会将 xml 配置的 `<bean>` 信息封装成一个 **BeanDefinition 对象**，所有的 BeanDefinition 存储到一个名为 **beanDefinitionMap** 的集合中。Spring 框架再对该 Map 进行遍历，使用**反射**创建 Bean 实例对象，创建好的 Bean 对象存储到一个名为 **singletonObjects** 的集合中。当调用 `getBean` 方法时，则最终从该 Map 中取出 Bean 实例对象返回。

## 二、核心概念详解

### 1. BeanDefinition（Bean 定义）

- **本质**：封装 xml 中 `<bean>` 标签的所有配置信息，是 Spring 对「Bean 是什么样」的抽象描述，**并不是 Bean 实例本身**。
- **接口/实现类**：`BeanDefinition` 接口，常用实现有 `GenericBeanDefinition`、`RootBeanDefinition`。
- **常见属性**：

| 属性 | 含义 |
| --- | --- |
| beanClassName | Bean 的全限定类名 |
| scope | 作用域（singleton / prototype） |
| lazyInit | 是否延迟加载 |
| initMethodName | 初始化方法名 |
| destroyMethodName | 销毁方法名 |
| propertyValues | 属性注入值（依赖） |
| dependsOn | 依赖的其它 Bean |

### 2. beanDefinitionMap（Bean 定义注册表）

- **位置**：`DefaultListableBeanFactory` 中的 `Map<String, BeanDefinition> beanDefinitionMap`。
- **结构**：key 为 Bean 的 id / name，value 为对应的 BeanDefinition。
- **注册**：由 `BeanDefinitionRegistry` 负责把解析好的 BeanDefinition 注册进 Map。
- **作用**：容器「知道有哪些 Bean 要创建」，但不等于已经创建。

### 3. 反射（创建实例）

- **作用**：根据 BeanDefinition 中的 `beanClassName`，加载对应的 Class 并调用**构造器**创建对象。
- **流程**：
  1. 获取全限定类名 → `Class.forName()` / 类加载器加载 Class
  2. 获取构造器 `Constructor`
  3. 调用 `constructor.newInstance()` 创建实例
- **补充**：Spring 底层并非直接用 `Class.newInstance()`，而是通过 `BeanUtils.instantiateClass()` → `Constructor.newInstance()`，以便支持带参构造。
- **注意**：此阶段只完成**实例化（instantiate）**，对象属性（依赖注入）尚未填充，初始化方法也未执行。

### 4. 单例池（singletonObjects）

- **位置**：`DefaultSingletonBeanRegistry` 中的 `Map<String, Object> singletonObjects`。
- **别名**：也称「一级缓存」，存放**完整初始化好**的单例 Bean。
- **特点**：
  - 只有 `scope="singleton"` 的 Bean 才会放入此池；
  - `scope="prototype"` 的 Bean **不入池**，每次 `getBean` 都会重新创建；
  - 它是单例的保证——同一 id 多次 `getBean` 返回的是池中同一个对象。

## 三、完整流程分步

| 步骤 | 动作 | 结果 |
| --- | --- | --- |
| 1 | 加载并解析 xml | 得到 `<bean>` 配置 |
| 2 | 封装配置信息 | 生成 BeanDefinition |
| 3 | 注册 BeanDefinition | 存入 beanDefinitionMap |
| 4 | 遍历 beanDefinitionMap | 逐个处理每个定义 |
| 5 | 反射创建实例 | 得到原始 Bean 对象 |
| 6 | 依赖注入 / 初始化 | 完成属性填充与初始化 |
| 7 | 存入 singletonObjects | 单例池缓存 |
| 8 | 调用 getBean | 从单例池取出返回 |

## 四、核心类 / 接口速查

| 名称 | 类型 | 职责 |
| --- | --- | --- |
| BeanDefinition | 接口 | 描述 Bean 的配置信息 |
| beanDefinitionMap | Map 集合 | 存储所有 BeanDefinition |
| singletonObjects | Map 集合 | 单例池，缓存单例 Bean |
| DefaultListableBeanFactory | 类 | 容器核心，持有上述两个 Map |
| DefaultSingletonBeanRegistry | 类 | 提供单例对象注册与获取能力 |
| BeanDefinitionRegistry | 接口 | BeanDefinition 的注册中心 |

## 五、易混淆点提醒

- **BeanDefinition ≠ Bean**：前者是「说明书」，后者是「产品」。
- **实例化 ≠ 初始化**：实例化只是 `new` 出对象；初始化还包括依赖注入、`init-method`、AOP 代理等。
- **单例池 ≠ 所有 Bean 的存放地**：只存单例，多例 Bean 不缓存。
- **beanDefinitionMap 与 singletonObjects 是两个不同的 Map**：前者存「定义」，后者存「成品」。
