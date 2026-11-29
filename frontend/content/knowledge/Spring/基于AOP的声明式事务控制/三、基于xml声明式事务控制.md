## 目录

- [[#入门操作]]
    - [[#1. 核心三步]]
    - [[#2. 完整配置（applicationContext.xml）]]
- [[#详解]]
    - [[#1. `<tx:advice>`|1. <tx:advice>]]
    - [[#2. `<tx:method>` 事务属性详解|2. <tx:method> 事务属性详解]]
    - [[#3. `<aop:advisor>`|3. <aop:advisor>]]
    - [[#4. 与注解方式的对比]]
- [[#原理刨析]]
    - [[#1. 本质：AOP 环绕通知]]
    - [[#2. 核心类协作关系]]
    - [[#3. 底层三大接口的回调]]
    - [[#4. 事务资源如何绑定线程]]
    - [[#5. 为什么只对 RuntimeException 回滚]]
- [[#学习速记]]

---

声明式事务的本质是 **AOP 环绕通知**，XML 方式是最经典的配置方式 —— 通过 `<tx:advice>` 声明事务增强，再借助 `<aop:config>` 把它织入切点，全程无需修改业务代码。

---

## 入门操作

### 1. 核心三步

| 步骤 | 内容 |
| --- | --- |
| ① 配置事务管理器 | `DataSourceTransactionManager`（注入数据源） |
| ② 配置事务通知 | `<tx:advice>`，声明方法的事务属性 |
| ③ 配置 AOP 织入 | `<aop:config>` + `<aop:advisor>`，把通知织入切点 |

### 2. 完整配置（applicationContext.xml）

```xml
<?xml version="1.0" encoding="UTF-8"?>
<beans xmlns="http://www.springframework.org/schema/beans"
       xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xmlns:tx="http://www.springframework.org/schema/tx"
       xmlns:aop="http://www.springframework.org/schema/aop"
       xsi:schemaLocation="
           http://www.springframework.org/schema/beans
           http://www.springframework.org/schema/beans/spring-beans.xsd
           http://www.springframework.org/schema/tx
           http://www.springframework.org/schema/tx/spring-tx.xsd
           http://www.springframework.org/schema/aop
           http://www.springframework.org/schema/aop/spring-aop.xsd">

    <!-- ① 事务管理器：注入数据源 -->
    <bean id="transactionManager"
          class="org.springframework.jdbc.datasource.DataSourceTransactionManager">
        <property name="dataSource" ref="dataSource"/>
    </bean>

    <!-- ② 事务通知：声明事务属性 -->
    <tx:advice id="txAdvice" transaction-manager="transactionManager">
        <tx:attributes>
            <!-- 指定方法的事务属性 -->
            <tx:method name="transfer" propagation="REQUIRED"
                       isolation="REPEATABLE_READ" read-only="false"/>
            <!-- 通配符匹配，一般用于查询方法 -->
            <tx:method name="query*" read-only="true"/>
            <tx:method name="*"/>
        </tx:attributes>
    </tx:advice>

    <!-- ③ AOP 织入：把通知织入切点 -->
    <aop:config>
        <aop:pointcut id="txPointcut"
                      expression="execution(* com.example.service.*.*(..))"/>
        <aop:advisor advice-ref="txAdvice" pointcut-ref="txPointcut"/>
    </aop:config>

</beans>
```

> **关键点**：`<tx:advice>` 只负责「声明规则」，`<aop:advisor>` 负责「织入规则」，二者配合完成声明式事务。

---

## 详解

### 1. `<tx:advice>`

事务通知的载体，对应 `TransactionInterceptor`，属性：

| 属性 | 说明 |
| --- | --- |
| `id` | 通知的唯一标识，供 `advisor` 引用 |
| `transaction-manager` | 指定事务管理器，默认为 `transactionManager` |

内部通过 `<tx:attributes>` 定义**多条** `<tx:method>` 规则，从上到下匹配，命中即止。

### 2. `<tx:method>` 事务属性详解

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `name` | 方法名，支持 `*` 通配（如 `query*`、`*`） | 必填 |
| `propagation` | 传播行为 | `REQUIRED` |
| `isolation` | 隔离级别 | `DEFAULT`（跟随数据库） |
| `timeout` | 超时时间（秒），-1 表示不超时 | `-1` |
| `read-only` | 是否只读，查询可设 `true` 优化 | `false` |
| `rollback-for` | 指定触发回滚的异常类型 | 运行时异常 |
| `no-rollback-for` | 指定不触发回滚的异常类型 | 无 |

**传播行为（propagation）常用值**

| 值 | 含义 |
| --- | --- |
| `REQUIRED` | 有事务则加入，无则新建（默认） |
| `REQUIRES_NEW` | 总是新建事务，挂起当前事务 |
| `SUPPORTS` | 有则加入，无则以非事务方式运行 |
| `NOT_SUPPORTED` | 以非事务方式运行，挂起当前事务 |
| `MANDATORY` | 必须在已有事务中，否则报错 |
| `NEVER` | 必须无事务，否则报错 |
| `NESTED` | 嵌套事务（保存点） |

**隔离级别（isolation）**

| 值 | 含义 |
| --- | --- |
| `DEFAULT` | 使用数据库默认 |
| `READ_UNCOMMITTED` | 读未提交 |
| `READ_COMMITTED` | 读已提交 |
| `REPEATABLE_READ` | 可重复读（MySQL 默认） |
| `SERIALIZABLE` | 串行化 |

### 3. `<aop:advisor>`

`advisor` 是 AOP 中「**通知 + 切点**」的组合，Spring 事务专门使用 `BeanFactoryTransactionAttributeSourceAdvisor`。

```xml
<aop:config>
    <!-- 切点：哪些方法需要事务 -->
    <aop:pointcut id="txPointcut"
                  expression="execution(* com.example.service.*.*(..))"/>
    <!-- 通知器：把事务通知织入切点 -->
    <aop:advisor advice-ref="txAdvice" pointcut-ref="txPointcut"/>
</aop:config>
```

> 也可用 `<aop:aspect>`，但事务推荐用 `<aop:advisor>`，因为它专门适配声明式事务。

### 4. 与注解方式的对比

| 对比项 | XML 方式 | 注解方式 |
| --- | --- | --- |
| 配置位置 | 集中在一个 XML 文件 | 分散在各方法/类上 `@Transactional` |
| 开启方式 | `<tx:advice>` + `<aop:config>` | `<tx:annotation-driven/>` |
| 优点 | 规则集中，便于统一管理 | 简洁直观 |
| 缺点 | 配置繁琐，切点难维护 | 分散，不便于全局调整 |
| 适用 | 老项目、需要统一事务规则 | 新项目主流 |

---

## 原理刨析

### 1. 本质：AOP 环绕通知

XML 声明式事务的执行链路：

```
调用 Service 方法
   ↓
AOP 代理对象（Proxy）
   ↓
TransactionInterceptor.invoke()  ← 事务拦截器（环绕通知）
   ↓
1. 获取事务属性（TransactionAttributeSource）
2. 开启事务（PlatformTransactionManager.getTransaction）
3. 执行目标方法（try）
4. 正常 → commit；异常 → rollback
   ↓
返回结果
```

### 2. 核心类协作关系

| 组件（XML 标签） | 对应底层类 | 职责 |
| --- | --- | --- |
| `<tx:advice>` | `TransactionInterceptor` | 事务环绕通知，控制开启/提交/回滚 |
| `<tx:attributes>` | `AnnotationTransactionAttributeSource` / `MatchAlwaysTransactionAttributeSource` | 解析方法匹配到的事务属性 |
| `<aop:advisor>` | `BeanFactoryTransactionAttributeSourceAdvisor` | 通知器，把拦截器织入切点 |
| `<tx:method>` | `TransactionAttribute` | 封装单条事务规则 |
| 事务管理器 | `PlatformTransactionManager` | 真正执行事务 |

### 3. 底层三大接口的回调

`TransactionInterceptor` 内部实际是调用我们前两章学过的三大接口：

```java
// 简化版伪代码
TransactionStatus status = txManager.getTransaction(definition); // 开启
try {
    Object result = invocation.proceed(); // 执行目标方法
    txManager.commit(status);             // 提交
    return result;
} catch (Throwable ex) {
    txManager.rollback(status);           // 回滚
    throw ex;
}
```

### 4. 事务资源如何绑定线程

- `TransactionSynchronizationManager` 负责把 `Connection` 等资源**绑定到当前线程**（`ThreadLocal`）。
- 同一个线程内多次 Mapper 调用才能共用同一个连接，从而处于同一事务。
- 这也是为什么声明式事务默认只能作用于**单线程**、**RuntimeException 才回滚**。

### 5. 为什么只对 RuntimeException 回滚

- 默认 `rollback-for` 为空，Spring 仅在遇到 **`RuntimeException` 或 `Error`** 时回滚，**受检异常（`Exception`）不回滚**。
- 若需受检异常也回滚，须显式配置：

```xml
<tx:method name="*" rollback-for="java.lang.Exception"/>
```

---

## 学习速记

- **三步走**：事务管理器 → `<tx:advice>` 声明规则 → `<aop:advisor>` 织入。
- `<tx:advice>` = 事务拦截器 `TransactionInterceptor`，`<aop:advisor>` = 通知器。
- 本质是 **AOP 环绕通知** 自动调用 `PlatformTransactionManager` 的开启/提交/回滚。
- **回滚规则**：默认只回滚 `RuntimeException` / `Error`；受检异常需 `rollback-for` 显式指定。
- **资源绑定**：靠 `TransactionSynchronizationManager` + `ThreadLocal` 实现线程内连接复用。

> 下一步可整理：`<tx:annotation-driven>` 注解方式、事务失效场景（自调用、非 public、异常被吞等）。
