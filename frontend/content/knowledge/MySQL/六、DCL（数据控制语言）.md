### 目录

- [[#1. 用户管理]]
- [[#2. 权限控制]]

---

### 1. 用户管理

|操作|语法|
|---|---|
|查询用户|`USE mysql; SELECT * FROM user;`|
|创建用户|`CREATE USER '用户名'@'主机名' IDENTIFIED BY '密码';`|
|修改密码|`ALTER USER '用户名'@'主机名' IDENTIFIED WITH mysql_native_password BY '新密码';`|
|删除用户|`DROP USER '用户名'@'主机名';`|

- 主机名 `%` 表示通配；`localhost` 表示本机

### 2. 权限控制

|操作|语法|
|---|---|
|查询权限|`SHOW GRANTS FOR '用户名'@'主机名';`|
|授予权限|`GRANT 权限列表 ON 数据库名.表名 TO '用户名'@'主机名';`|
|撤销权限|`REVOKE 权限列表 ON 数据库名.表名 FROM '用户名'@'主机名';`|

> 多个权限用逗号分隔；`ALL` 表示所有权限。常用权限：`SELECT`、`INSERT`、`UPDATE`、`DELETE`、`CREATE`、`DROP`、`ALTER`。


|权限|作用|
|---|---|
|`SELECT`|允许查询（读取）表中的数据|
|`INSERT`|允许向表中插入新数据|
|`UPDATE`|允许修改表中已有的数据|
|`DELETE`|允许删除表中的数据|
|`CREATE`|允许创建新的数据库或表|
|`DROP`|允许删除数据库或表（连同表结构一起删除）|
|`ALTER`|允许修改表结构（如添加列、修改字段等）|

可以把这些权限归类记忆：

- **数据操作类**：`SELECT`（查）、`INSERT`（增）、`UPDATE`（改）、`DELETE`（删）—— 针对表中数据的增删改查。
- **结构管理类**：`CREATE`（建）、`DROP`（删表/库）、`ALTER`（改结构）—— 针对数据库和表本身的管理。