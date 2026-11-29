## 目录

- [[#一、绑定/配置类（启动或第一次调用就报）]]
- [[#二、连接类（最常见，且最需要关注）]]
- [[#三、SQL 语法/结构类]]
- [[#四、数据约束类]]
- [[#五、事务与映射类]]
- [[#排查顺序建议]]

---

## 一、绑定/配置类（启动或第一次调用就报）

| 日志关键词 | 原因 | 解决 |
|---|---|---|
| `BindingException: Invalid bound statement (not found)` | `namespace` 不是接口全限定名、`id` 与方法名不一致、XML 没被扫描到 | 三者逐一核对；检查 `mapper-locations` |
| `Mapped Statements collection does not contain value` | 同上，或 `@MapperScan` 包路径写错 | 检查包扫描 |
| `No typehandler found for property xxx` | 参数类型没有对应 TypeHandler | 指定 `jdbcType` 或自定义 TypeHandler |
| `Could not resolve type alias 'User'` | `type-aliases-package` 未配置或包名错 | 补配置或写全限定名 |
| `Error parsing Mapper XML` | XML 里 `&`、`<`、`>` 没转义 | 用 `&amp;` `&lt;` `&gt;` |

## 二、连接类（最常见，且最需要关注）

| 日志关键词 | 原因 | 解决 |
|---|---|---|
| `Communications link failure` | 数据库不可达、连接被防火墙/超时断开 | 查网络、配 `maxLifetime`/`keepAlive` |
| `Access denied for user 'xxx'@'xxx'` | 账号密码错、无远程权限 | 核对凭据、`GRANT` |
| `Unknown database 'demo'` | 库名写错或未建库 | 检查 URL |
| `The server time zone value 'xxx' is unrecognized` | MySQL 时区未设 | URL 加 `serverTimezone=Asia/Shanghai` |
| `Public Key Retrieval is not allowed` | MySQL 8 认证方式 | 加 `allowPublicKeyRetrieval=true` |
| `No suitable driver found for ...` | 驱动 jar 缺失或 URL 前缀错 | 检查依赖与 `jdbc:mysql://` |
| `Too many connections` | 连接数超过数据库上限，或连接泄漏 | 调小 `maxActive`、排查泄漏 |
| `Connection is not available, request timed out`（Hikari） | 池满 | 看 `leak-detection-threshold` |
| `wait millis 3000, active 20, maxActive 20`（Druid） | 池被打满、连接未归还 | 查 `SqlSession` 是否 `close` |

> 这一类的共同特征是：**堆栈里几乎不出现自己的业务代码**，全是 `DataSource`、`DriverManager`、`HikariPool` 之类，看到就知道 SQL 根本没有执行。

## 三、SQL 语法/结构类

| 日志关键词 | 原因 |
|---|---|
| `SQLSyntaxErrorException: You have an error in your SQL syntax` | SQL 写错，多半是动态 SQL 拼出来的 |
| `Table 'demo.user' doesn't exist` | 表名错、库选错 |
| `Unknown column 'xxx' in 'field list'` | 列名错，或 `resultMap` 里的 column 写错 |
| `BadSqlGrammarException` | Spring 包装后的同上异常 |

> 动态 SQL 出问题，先看 `logImpl` 打印出来的**最终 SQL**，比读代码快得多。

## 四、数据约束类

| 日志关键词 | 原因 | 解决 |
|---|---|---|
| `Duplicate entry '1' for key 'PRIMARY'` | 主键冲突 | 改自增/先查后插/`ON DUPLICATE KEY` |
| `Column 'name' cannot be null` | 非空字段传了 null | 校验参数或给默认值 |
| `Data too long for column 'name'` | 超长 | 校验或改字段长度 |
| `Incorrect string value: '\xE5\xBC\xA0...'` | 编码不一致（UTF-8 写入 latin1 表） | 统一 utf8mb4 |
| `Incorrect date value` | 日期格式不匹配 | 用 `Date` 类型 + `jdbcType` |
| `Lock wait timeout exceeded` / `Deadlock found` | 并发事务锁冲突 | 缩短事务、统一加锁顺序 |

## 五、事务与映射类

| 日志关键词 | 原因 |
|---|---|
| `Transaction rolled back because it has been marked as rollback-only` | 内层事务已标记回滚，外层又提交 |
| `No qualifying bean of type '...Mapper'` | Mapper 未注册 |
| `Could not set property 'xxx'` | 结果映射类型不匹配 |
| `NumberFormatException` / `ClassCastException` | 参数类型与字段类型对不上 |

## 排查顺序建议

- **看异常第一行**：`BindingException` → 配置问题；`SQLException` 带 `Communications` → 网络/连接；`SQLSyntax` → SQL 本身。
- **看最终 SQL**：`logImpl=STDOUT_LOGGING` 打印的 SQL 可直接粘到客户端跑一遍。
- **看 `Caused by`**：Spring 的 `DataAccessException` 只是包装，真正的 MySQL 报文在 `Caused by` 里。
- **看连接池指标**：`active` 长期等于 `maxActive`、`waitThreadCount > 0`，说明是池的问题而非 SQL 的问题。
