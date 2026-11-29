## 目录

- [[#一、核心三阶段速查]]
- [[#二、Bean 的实例化阶段]]
- [[#三、Bean 的初始化阶段（重点）]]
    - [[#3.1 Bean 实例的属性填充（依赖注入）]]
    - [[#3.2 单向对象注入]]
    - [[#3.3 循环依赖概念及其解决方法]]
    - [[#3.4 三级缓存]]
    - [[#3.5 Aware 接口属性注入]]
    - [[#3.6 BeanPostProcessor 的 before() 方法回调]]
    - [[#3.7 InitializingBean 接口的初始化方法回调]]
    - [[#3.8 自定义初始化方法 init 回调]]
    - [[#3.9 BeanPostProcessor 的 after() 方法回调]]
- [[#四、Bean 的完成阶段]]
- [[#五、整体流程图（文字版）]]
- [[#六、面试速记]]

---

> [!info] 定义
> Spring Bean 的生命周期，是指**从 Bean 实例化之后（即通过反射创建对象之后），到 Bean 成为一个完整对象，最终存储到单例池中**的整个过程。
> 大体上分为三个阶段：**实例化 → 初始化（重点）→ 完成**。

## 一、核心三阶段速查

| 阶段 | 核心动作 | 说明 | 是否重点 |
| --- | --- | --- | --- |
| 实例化阶段 | 通过反射创建 Bean 对象 | 此时对象只是"空壳"，属性尚未赋值 | 一般 |
| 初始化阶段 | 属性填充、Aware 回调、BeanPostProcessor 前后置、初始化方法 | 生命周期的**核心** | ✅ 重点 |
| 完成阶段 | 将完整对象存入单例池 | 供后续 `getBean` 复用 | 一般 |

- 三大阶段的关系：
    - 实例化 = 创建对象（`new` 出来）
    - 初始化 = 给对象"装配"成完整可用的对象
    - 完成 = 放入单例池，正式"交付"

---

## 二、Bean 的实例化阶段

- 通过**反射**调用构造方法创建 Bean 对象（如 `clazz.newInstance()` / `constructor.newInstance()`）。
- 如果是单例 Bean，且开启了提前暴露，会把对象工厂放入**三级缓存**（详见下文循环依赖）。
- 此时对象内的属性都还是默认值，**尚未完成依赖注入**。

---

## 三、Bean 的初始化阶段（重点）

初始化阶段是整条生命周期中最为复杂、也是面试与源码分析的核心，顺序如下：

1. Bean 实例的属性填充（依赖注入）
2. Aware 接口属性注入
3. `BeanPostProcessor` 的 `before()` 方法回调
4. `InitializingBean` 接口的初始化方法回调
5. 自定义初始化方法 `init` 回调
6. `BeanPostProcessor` 的 `after()` 方法回调

### 3.1 Bean 实例的属性填充（依赖注入）

- 对 Bean 中标注了 `@Autowired`、`@Resource`、`@Value` 等注解，或在 XML 中配置了 `<property>` 的属性进行赋值。
- 属性填充本质上是在**解决 Bean 之间的依赖关系**。

### 3.2 单向对象注入

- **单向注入**：A 依赖 B，B 不依赖 A，注入过程单向推进，不会形成闭环。
- 这种依赖是**安全的**，Spring 只需按依赖顺序依次创建即可。

```
A ──依赖──> B ──依赖──> C
```

- 特点：注入方向单一，不会出现"你等我、我等你"的情况。

### 3.3 循环依赖概念及其解决方法

> [!warning] 循环依赖
> **循环依赖**：两个或多个 Bean 相互依赖，形成闭环，例如 A 依赖 B，B 又依赖 A。

```
A ──依赖──> B
^           │
└───依赖─────┘
```

- **产生原因**：属性填充（依赖注入）阶段，创建 A 时需要 B，创建 B 时又需要 A，若不做特殊处理会陷入死循环。
- **Spring 的解决思路**：**提前暴露"半成品"Bean**，配合**三级缓存**打破闭环。

> [!tip] 关于循环依赖的结论
> - Spring 通过**三级缓存**可以解决**单例 Bean 的 setter 注入 / 字段注入**产生的循环依赖。
> - **构造器注入**的循环依赖**无法解决**（因为对象还没创建出来，无法提前暴露）。

### 3.4 三级缓存

Spring 中用于解决循环依赖的三级缓存（本质是三个 `Map`，位于 `DefaultSingletonBeanRegistry`）：

| 名称 | 字段 | 存放内容 | 作用 |
| --- | --- | --- | --- |
| 一级缓存 | `singletonObjects` | 完整的单例 Bean | 最终成品，直接对外提供 |
| 二级缓存 | `earlySingletonObjects` | 提前暴露的半成品 Bean | 加快获取，避免重复生成代理 |
| 三级缓存 | `singletonFactories` | 对象工厂 `ObjectFactory` | 延迟生成 Bean（含代理） |

- 获取顺序：**一级 → 二级 → 三级**。
- 关键点：
    - 三级缓存存的是 **`ObjectFactory`（Lambda/工厂）**，是为了在需要时才生成对象，并保证 **AOP 代理**的正确创建。
    - 只有**单例** Bean 才有三级缓存；**原型（prototype）** Bean 不缓存，因此原型 Bean 的循环依赖**无法解决**。

> [!note] 从三级到二级的流程（简化）
> 1. 创建 A，实例化后把 A 的 `ObjectFactory` 放进**三级缓存**。
> 2. A 填充属性时发现依赖 B，转而去创建 B。
> 3. B 填充属性时发现依赖 A，从**三级缓存**拿到工厂，生成 A 的早期引用，放入**二级缓存**，并移除三级缓存中的 A。
> 4. B 拿到 A 的早期引用后完成创建，放入**一级缓存**。
> 5. A 继续填充属性得到 B，完成创建，放入**一级缓存**。

### 3.5 Aware 接口属性注入

- 在属性填充之后，Spring 会回调一系列 **Aware 接口**，让 Bean 能"感知"到容器相关资源。
- 常见 Aware 接口：

| Aware 接口 | 注入内容 |
| --- | --- |
| `BeanNameAware` | Bean 的名称 |
| `BeanFactoryAware` | 当前 `BeanFactory` |
| `ApplicationContextAware` | 当前 `ApplicationContext` |
| `BeanClassLoaderAware` | 类加载器 |

- 作用：为 Bean 提供访问容器的能力（但会**与 Spring 容器耦合**，非必要不推荐使用）。

### 3.6 BeanPostProcessor 的 before() 方法回调

- `BeanPostProcessor` 是 Spring 提供的**扩展点**，可在初始化前后对 Bean 进行加工。
- `postProcessBeforeInitialization()`：在**初始化方法执行之前**调用。
- 典型应用：AOP 代理的创建时机、`@PostConstruct` 的处理等。

### 3.7 InitializingBean 接口的初始化方法回调

- 实现 `InitializingBean` 接口，回调 `afterPropertiesSet()` 方法。
- 执行时机：**属性填充完成之后**。
- 用于在 Bean 属性都就绪后，执行自定义的初始化逻辑。

```java
public class MyBean implements InitializingBean {
    @Override
    public void afterPropertiesSet() throws Exception {
        // 初始化逻辑
    }
}
```

### 3.8 自定义初始化方法 init 回调

- 通过以下方式指定自定义初始化方法：
    - XML：`<bean init-method="init"/>`
    - 注解：`@Bean(initMethod = "init")`
    - 注解：`@PostConstruct`
- 执行顺序（同一个 Bean 同时存在多者时）：
    `@PostConstruct` → `afterPropertiesSet()`（`InitializingBean`） → 自定义 `init-method`

### 3.9 BeanPostProcessor 的 after() 方法回调

- `postProcessAfterInitialization()`：在**初始化方法执行之后**调用。
- 典型应用：**AOP 代理对象的生成**（`AbstractAutoProxyCreator` 在这一步把目标对象包装成代理对象）。
- 至此，Bean 已完成"装配 + 加工"，成为一个可用对象。

> [!tip] 初始化阶段的完整排序记忆口诀
> **属性填充 → Aware → BPP.before → InitializingBean → init-method → BPP.after**

---

## 四、Bean 的完成阶段

- 经过初始化阶段后，Bean 已成为完整对象。
- 对于**单例 Bean**：将对象存入**单例池（一级缓存 `singletonObjects`）**，后续 `getBean` 直接复用。
- 对于**原型 Bean**：不放入单例池，每次 `getBean` 都重新创建。

---

## 五、整体流程图（文字版）

```
反射实例化对象
        │
        ▼
   属性填充（依赖注入）  ──┐
        │                │ 循环依赖 → 三级缓存解决
        ▼                │
   Aware 接口注入   ─────┘
        │
        ▼
BPP.postProcessBeforeInitialization()
        │
        ▼
InitializingBean.afterPropertiesSet()
        │
        ▼
自定义 init-method / @PostConstruct
        │
        ▼
BPP.postProcessAfterInitialization()  ← AOP 代理在此生成
        │
        ▼
  存入单例池（完成）
```

---

## 六、面试速记

- 生命周期三阶段：**实例化 → 初始化（重点）→ 完成**。
- 初始化阶段六步顺序：**属性填充 → Aware → BPP前 → InitializingBean → init → BPP后**。
- 循环依赖：**单例 + setter/字段注入**可解，**构造器注入**不可解，**原型 Bean** 不可解。
- 三级缓存：`singletonObjects`、`earlySingletonObjects`、`singletonFactories`，核心是为 **AOP 代理**与**提前暴露**服务。
- AOP 代理生成时机：**`BeanPostProcessor.postProcessAfterInitialization()`**。
