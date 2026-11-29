### 目录

- [[#1 线程基础]]
    - [[#线程和进程的区别]]
    - [[#synchronized（3 种用法）]]
    - [[#volatile 的作用]]
    - [[#CAS（Compare And Swap）]]
- [[#2 锁]]
    - [[#synchronized vs ReentrantLock]]
    - [[#AQS（AbstractQueuedSynchronizer）]]
    - [[#读写锁]]
    - [[#公平锁/非公平锁]]
- [[#3 线程池]]
    - [[#ThreadPoolExecutor 核心参数]]
    - [[#四种拒绝策略]]
    - [[#Executors 工具类创建的线程池]]
- [[#4 并发容器]]

---

### 1 线程基础

#### 线程和进程的区别

|对比项|进程|线程|
|---|---|---|
|定义|系统资源分配的基本单位|CPU 调度的基本单位|
|内存|拥有独立地址空间|共享进程内存空间|
|通信|IPC 机制（管道、消息队列等）|更方便，通过共享变量|
|开销|创建/销毁开销大|创建/销毁开销小|
|稳定性|进程挂掉不影响其他进程|线程崩溃可能导致进程崩溃|

#### synchronized（3 种用法）

- 修饰实例方法：锁当前对象实例
- 修饰静态方法：锁当前类的 Class 对象
- 修饰代码块：指定锁对象

#### volatile 的作用

- 保证**可见性**：修改后立即写回主内存
- 禁止**指令重排序**
- 不保证原子性
- 适用场景：状态标志、单例双重检查锁模式

#### CAS（Compare And Swap）

- 比较并交换，乐观锁机制
- 三个操作数：内存地址、期望值、新值
- 优点：无锁，性能高
- 缺点：ABA 问题、自旋开销、只能保证单个变量原子性

### 2 锁

#### synchronized vs ReentrantLock

|对比项|synchronized|ReentrantLock|
|---|---|---|
|机制|JVM 层面实现|JDK 层面实现（AQS）|
|是否可中断|否|是（lockInterruptibly）|
|公平锁|非公平|支持公平/非公平|
|条件变量|借助 wait/notify|支持多个 Condition|
|获取锁超时|不支持|支持 tryLock(timeout)|
|自动释放|自动释放|需手动 unlock|

#### AQS（AbstractQueuedSynchronizer）

- 并发锁和同步器的基石
- 核心思想：volatile int state + CLH 变体队列
- 独占模式：ReentrantLock
- 共享模式：Semaphore、CountDownLatch

#### 读写锁

- `ReentrantReadWriteLock`：读读共享、写写互斥、读写互斥
- 适用于读多写少场景

#### 公平锁/非公平锁

|对比项|公平锁|非公平锁|
|---|---|---|
|获取顺序|按线程请求顺序|插队抢占|
|性能|较差（上下文切换多）|较好|
|避免饥饿|是|可能造成饥饿|
|典型实现|new ReentrantLock(true)|new ReentrantLock(false)|

### 3 线程池

#### ThreadPoolExecutor 核心参数

|参数|作用|
|---|---|
|`corePoolSize`|核心线程数|
|`maximumPoolSize`|最大线程数|
|`keepAliveTime`|非核心线程空闲存活时间|
|`unit`|存活时间单位|
|`workQueue`|工作阻塞队列|
|`threadFactory`|线程工厂|
|`handler`|拒绝策略|

#### 四种拒绝策略

|策略|行为|
|---|---|
|`AbortPolicy`|直接抛出异常（默认）|
|`CallerRunsPolicy`|由调用者线程执行任务|
|`DiscardPolicy`|直接丢弃任务|
|`DiscardOldestPolicy`|丢弃队列中最早的任务，再提交当前任务|

#### Executors 工具类创建的线程池

|方法|特点|风险|
|---|---|---|
|`newFixedThreadPool`|固定线程数，无限队列|队列可能堆积大量任务，OOM|
|`newCachedThreadPool`|可缓存线程池，SynchronousQueue|线程数无上限，OOM|
|`newSingleThreadExecutor`|单线程，无限队列|队列堆积，OOM|
|`newScheduledThreadPool`|定时任务|无限线程数，OOM|

面试建议：**不要使用 Executors 创建线程池**，推荐直接使用 `ThreadPoolExecutor` 显式配置参数。

### 4 并发容器

- **ConcurrentHashMap**：线程安全的 HashMap，CAS + synchronized 保证并发安全
- **CopyOnWriteArrayList**：写时复制容器，读多写少场景
    - 写操作：先复制新数组，修改后替换原数组引用
    - 读操作：直接读原数组，不加锁
    - 缺点：内存占用高、数据弱一致性