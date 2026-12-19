import notes from './noteQuestions.json' with {type:'json'}
import {questions} from './starData.ts'
const sources=[
 'Java/类与对象','Java/常见算法','Java/多线程','Java/编程基础','Java/方法引用和异常/异常','Java/封装、继承、多态/继承extends','Java/数据结构/数据结构 - 栈和队列',
 'MySQL/四、DML（数据操作语言）','MySQL/十二、索引','MySQL/十、事务','MySQL/五、DQL（数据查询语言）','MySQL/九、多表查询','MySQL/十四、视图',
 'Spring/BeanFactory','Spring/基于注解的Spring应用/二、Bean依赖注入注解开发','Spring/ApplicationContext','Spring/SpringAOP开发/一、AOP简介','Spring/基于xml的Spring应用/六、Spring Bean的生命周期',
 '面试/Redis篇-缓存-三大问题','面试/Redis篇-缓存-持久化','面试/Redis篇-缓存-过期与淘汰策略','面试/四、Redis篇-其他面试问题(一)'
]
export const prompts=[
 '0|调用实例方法通常需要什么？|对象引用|包名|注释|对象引用指定接收调用的实例。',
 '0|同名方法如何构成重载？|参数列表不同|只改返回值|只改形参名|参数类型、数量或顺序需要能区分签名。',
 '1|递归为什么需要终止条件？|停止继续调用|创建新线程|清空堆|到达基例后逐层返回。',
 '2|启动新 Java 线程调用哪个方法？|start()|直接调用 run()|sleep()|start 会安排新线程执行 run。',
 '3|JIT 把热点字节码编译为什么？|机器码|源文件|SQL|即时编译使热点代码可直接执行。',
 '4|捕获异常用哪个关键字？|catch|throw|return|catch 匹配 try 中抛出的异常。',
 '5|Java 类可以直接继承几个父类？|至多一个|两个|任意多个|Java 类是单继承。',
 '0|实例方法返回什么可继续在同一对象上链式调用？|this|void|null|this 指向当前实例。',
 '6|嵌套方法调用按什么顺序返回？|后进先出|先进先出|随机|最内层栈帧先弹出。',
 '0|Java record 解构模式拆出什么？|记录组件|包名|字节码|记录模式按组件匹配并绑定值。',
 '7|插入新记录使用？|INSERT|UPDATE|DELETE|INSERT INTO 指定目标表。',
 '8|普通 MySQL 索引主要用来加速什么？|查找|网络传输|加密|索引可缩小扫描范围。',
 '9|哪个隔离级别可以读到未提交的数据？|READ UNCOMMITTED|SERIALIZABLE|READ COMMITTED|读取未提交修改称为脏读。',
 '10|统计行数用什么？|COUNT(*)|SUM(1.5)|MAX(id)|COUNT(*) 统计符合条件的行。',
 '11|保留左表所有行使用？|LEFT JOIN|INNER JOIN|CROSS JOIN|右侧无匹配时以 NULL 填充。',
 '9|事务撤销未提交修改用？|ROLLBACK|COMMIT|START TRANSACTION|回滚撤销当前事务未提交的修改。',
 '9|InnoDB 崩溃后重做修改依靠？|redo log|慢查询日志|访问日志|重做日志帮助恢复已写入日志的修改。',
 '12|普通视图主要保存什么？|查询定义|完整表副本|连接密码|视图通过查询展示底层数据。',
 '9|一致性快照读主要依靠？|MVCC|DNS|分区表|多版本并发控制提供可见版本。',
 '7|批量插入多行时值组用什么分隔？|逗号|冒号|分号|VALUES 后可接多组逗号分隔的值。',
 '13|Spring 容器管理的对象称为什么？|Bean|Servlet 容器|JAR|Bean 由容器创建和管理。',
 '14|按类型自动注入常用注解是？|@Autowired|@Override|@RequestMapping|按类型查找候选依赖。',
 '15|哪个接口代表 Spring 应用上下文？|ApplicationContext|Runnable|Map|它扩展了基础容器功能。',
 '16|AOP 把横切逻辑封装为什么？|切面|字段|数据表|切面组合切点与通知。',
 '14|多个同类型候选中如何指定名称？|@Qualifier|@Test|@Entity|限定符可缩小候选范围。',
 '16|Spring AOP 通常基于什么？|动态代理|静态资源|表锁|代理拦截方法调用并执行通知。',
 '15|发布 Spring 事件常用方法？|publishEvent|sendRedirect|flush|上下文可将事件分派给监听器。',
 '17|Bean 初始化回调通常在何时执行？|依赖注入后|分配内存前|销毁后|先填充属性再初始化。',
 '15|类路径资源使用哪个前缀？|classpath:|https:|ftp:|classpath 从类路径加载资源。',
 '15|从上下文获取 Bean 用什么？|getBean|newThread|readLine|可按名称或类型获取对象。',
 '18|缓存预热通常何时进行？|高峰到来前|每个请求后清空|服务永久停止后|提前加载热点数据降低回源压力。',
 '18|热点键过期引发并发回源称为？|击穿|穿透|死锁|大量请求集中在单个热点键。',
 '20|设置秒级过期时间使用？|EXPIRE|GET|INCR|EXPIRE 为已有键设置有效期。',
 '19|Redis 数据快照格式？|RDB|AOF|CSV 日志|RDB 保存时间点数据。',
 '18|过滤不存在的键可用什么？|布隆过滤器|线程池|压缩图片|可提前排除一定不存在的键。',
 '21|Redis Pipeline 主要减少什么？|网络往返|键的数量|持久化文件数|批量发送命令减少等待。',
 '21|从列表左端移除元素使用？|LPOP|LPUSH|GET|LPOP 返回并删除左端元素。',
 '19|Redis 主从复制的主要方向？|主到从|从到主|只在客户端之间|副本接收主节点的更新。',
 '21|Redis Cluster 用什么分配键？|哈希槽|线程号|文件名|键根据哈希槽映射到节点。',
 '19|追加记录写命令的机制是？|AOF|RDB|TTL|AOF 可通过重放命令恢复数据。',
 '2|同一监视器同时能被几个线程持有？|一个|两个|任意多个|同一线程可重入，不同线程互斥。',
 '2|线程池主要复用什么？|工作线程|类加载器|文件描述符|工作线程可连续处理不同任务。',
 '2|统一加锁顺序可破坏哪个死锁条件？|循环等待|互斥|不可抢占|按同一全序申请锁避免环路。',
 '8|覆盖索引可以省去哪一步？|回表|解析 SQL|提交事务|目标字段已全部包含在索引内。',
 '8|B+ 树哪层通过链表支持范围遍历？|叶子层|根节点|所有内部节点|相邻叶页可顺序扫描。',
 '9|创建事务保存点用哪个关键字？|SAVEPOINT|COMMIT|BEGIN|之后可 ROLLBACK TO 回到该位置。',
 '15|声明事件监听方法常用什么注解？|@EventListener|@Bean|@Scope|匹配事件发布后调用监听方法。',
 '13|延迟初始化使用哪个注解？|@Lazy|@Primary|@Order|延迟到需要该 Bean 时初始化。',
 '13|Spring Bean 的默认作用域？|singleton|prototype|request|每个容器内每个定义默认共享一个实例。',
 '20|Redis TTL 返回的剩余时间单位？|秒|毫秒|分钟|PTTL 才是毫秒。',
 '21|ZSET 主要根据什么排序？|score 分数|插入时间|键长|分数相同时按成员的字典序排列。',
 '21|Redis 原子加一用什么命令？|INCR|GET|EXPIRE|INCR 将键的整数值加一。'
].map(line=>{const [source,...fields]=line.split('|');return [sources[Number(source)],...fields]})
export const firstCardQuestion=questions.length
questions.push(...prompts)

// Keep the original 68 slots stable for stored quizzes and wrong-answer lists.
export const firstNoteQuestion=questions.length
for(const row of notes)questions.push(row?.slice(0,6)??[])
export const available=questions.flatMap((q,i)=>q.length===6?[i]:[])
