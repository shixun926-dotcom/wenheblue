## 目录

- [[#编程式事务控制：相关类]]
    - [[#核心对象]]
    - [[#常用平台事务管理器实现类]]
    - [[#编程式事务典型用法]]
- [[#声明式事务控制：相关类]]
    - [[#核心注解与开关]]
    - [[#核心处理类（AOP 织入过程）]]
    - [[#声明式事务典型用法]]
- [[#两种方式对比]]
- [[#学习速记]]

---

Spring 的事务控制分为两大方式：**编程式事务控制**（手动在代码中控制事务的开启、提交、回滚）和**声明式事务控制**（通过 AOP 在配置或注解中声明事务规则，代码无侵入）。

无论哪种方式，底层都依赖 Spring 事务的**三大核心接口**：

| 接口 | 说明 |
| --- | --- |
| `PlatformTransactionManager` | 平台事务管理器：事务的真正执行者，负责开启、提交、回滚事务 |
| `TransactionDefinition` | 事务定义信息：描述事务的隔离级别、传播行为、超时时间、是否只读 |
| `TransactionStatus` | 事务运行状态：记录当前事务在执行过程中的状态信息 |

---

## 编程式事务控制：相关类

编程式事务通过**手动调用 API** 控制事务，核心是 `PlatformTransactionManager`。

### 核心对象

- `PlatformTransactionManager` | 平台事务管理器接口
  - `getTransaction(TransactionDefinition)`：开启/获取事务，返回 `TransactionStatus`
  - `commit(TransactionStatus)`：提交事务
  - `rollback(TransactionStatus)`：回滚事务
- `TransactionDefinition` | 事务定义信息接口
  - 定义事务的隔离级别、传播行为、超时时间、是否只读
  - 常用实现类：`DefaultTransactionDefinition`
- `TransactionStatus` | 事务运行状态接口
  - 描述当前事务的状态，如是否为新事务、是否已完成、是否回滚标记等
  - 常用实现类：`DefaultTransactionStatus`

### 常用平台事务管理器实现类

| 实现类 | 适用场景 |
| --- | --- |
| `DataSourceTransactionManager` | 基于 JDBC / MyBatis，最常用 |
| `HibernateTransactionManager` | 基于 Hibernate |
| `JpaTransactionManager` | 基于 JPA |
| `JtaTransactionManager` | 分布式事务（多数据源、跨资源） |
| `RedisTransactionManager` | 基于 Redis 事务 |

### 编程式事务典型用法

```java
// 1. 注入事务管理器
@Autowired
private PlatformTransactionManager txManager;

public void transfer() {
    // 2. 定义事务属性（隔离级别、传播行为等）
    DefaultTransactionDefinition def = new DefaultTransactionDefinition();
    def.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRED);

    // 3. 开启事务
    TransactionStatus status = txManager.getTransaction(def);
    try {
        // 业务操作
        txManager.commit(status);
    } catch (Exception e) {
        // 4. 回滚事务
        txManager.rollback(status);
    }
}
```

> 也可使用 `TransactionTemplate` 简化编程式事务，避免手写 try-catch。

---

## 声明式事务控制：相关类

声明式事务基于 **AOP 环绕通知** 实现，代码无侵入。核心是 `@Transactional` 注解 + AOP 织入。

### 核心注解与开关

| 组件 | 说明 |
| --- | --- |
| `@Transactional` | 标注方法/类，声明事务属性（传播行为、隔离级别、回滚规则等） |
| `@EnableTransactionManagement` | 注解方式开启声明式事务（替代 XML 的 `<tx:annotation-driven/>`） |
| `<tx:annotation-driven/>` | XML 方式开启基于注解的声明式事务 |
| `<tx:advice/>` | XML 方式配置事务增强（通知） |

### 核心处理类（AOP 织入过程）

| 类 | 说明 |
| --- | --- |
| `TransactionInterceptor` | 事务拦截器，事务环绕通知的核心，负责开启、提交、回滚 |
| `TransactionAspectSupport` | 事务切面支持类，`TransactionInterceptor` 的父类，封装事务通用逻辑 |
| `BeanFactoryTransactionAttributeSourceAdvisor` | Spring 事务的 AOP 通知器，把事务拦截器织入切点 |
| `AnnotationTransactionAttributeSource` | 解析 `@Transactional` 注解，生成事务属性 |
| `TransactionAttributeSource` | 事务属性来源接口，负责读取事务定义 |
| `TransactionAttribute` | 事务属性对象，封装注解/配置中声明的事务规则 |
| `TransactionSynchronizationManager` | 事务同步管理器，维护当前线程中的事务资源（如 Connection） |
| `AbstractFallbackTransactionAttributeSource` | 事务属性解析抽象类，`AnnotationTransactionAttributeSource` 的父类 |

### 声明式事务典型用法

```java
@Service
public class AccountServiceImpl implements AccountService {

    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.REPEATABLE_READ)
    public void transfer() {
        // 业务操作，无需手动控制事务
    }
}
```

```xml
<!-- XML 方式开启声明式事务 -->
<tx:annotation-driven transaction-manager="transactionManager"/>

<bean id="transactionManager" class="org.springframework.jdbc.datasource.DataSourceTransactionManager">
    <property name="dataSource" ref="dataSource"/>
</bean>
```

---

## 两种方式对比

| 对比项 | 编程式事务 | 声明式事务 |
| --- | --- | --- |
| 控制方式 | 手动调用 API | AOP 自动织入 |
| 代码侵入 | 有 | 无（仅注解） |
| 粒度 | 代码块级别，灵活精细 | 方法/类级别，较粗 |
| 复杂度 | 高，需手写提交/回滚 | 低，配置后即可用 |
| 适用场景 | 需精确控制事务边界 | 常规业务方法，推荐使用 |
| 底层依赖 | `PlatformTransactionManager` | `TransactionInterceptor` + AOP |

---

## 学习速记

- 无论编程式还是声明式，**底层都是 `PlatformTransactionManager`**，三者关系为：`PlatformTransactionManager`（管理者）→ `TransactionDefinition`（规则）→ `TransactionStatus`（状态）。
- 编程式 = 手动调用三大接口；声明式 = AOP 自动调用三大接口。
- 声明式事务的**本质就是 AOP 环绕通知**，核心拦截器为 `TransactionInterceptor`。

> 下一步可继续整理事务的**传播行为**、**隔离级别**、**失效场景**等内容。