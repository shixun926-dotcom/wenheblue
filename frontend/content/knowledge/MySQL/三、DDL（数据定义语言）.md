### 目录

- [[#1. 数据库操作]]
- [[#2. 表操作]]
    - [[#查询表]]
    - [[#创建表]]
- [[#3. 数据类型]]
    - [[#数值类型]]
    - [[#字符串类型]]
    - [[#日期时间类型]]
- [[#4. 修改表结构]]
- [[#5. 删除表]]

---

### 1. 数据库操作

|操作|语法|
|---|---|
|查询所有数据库|`SHOW DATABASES;`|
|查询当前数据库|`SELECT DATABASE();`|
|创建数据库|`CREATE DATABASE [IF NOT EXISTS] 数据库名 [DEFAULT CHARSET 字符集] [COLLATE 排序规则];`|
|删除数据库|`DROP DATABASE [IF EXISTS] 数据库名;`|
|使用数据库|`USE 数据库名;`|

> 说明：`[]` 表示可选；`IF NOT EXISTS` 防止重复创建报错；常用字符集为 `utf8mb4`。

### 2. 表操作

#### 查询表

|操作|语法|
|---|---|
|查询当前数据库所有表|`SHOW TABLES;`|
|查询表结构|`DESC 表名;`|
|查询建表语句|`SHOW CREATE TABLE 表名;`|

#### 创建表

```sql
CREATE TABLE 表名 (
    字段1 字段1类型 [COMMENT '字段1注释'],
    字段2 字段2类型 [COMMENT '字段2注释'],
    字段3 字段3类型 [COMMENT '字段3注释']
) [COMMENT '表注释'];
```

### 3. 数据类型

#### 数值类型

|类型|大小（byte）|说明|
|---|---|---|
|`TINYINT`|1|小整数|
|`SMALLINT`|2|小整数|
|`MEDIUMINT`|3|中等整数|
|`INT / INTEGER`|4|整数|
|`BIGINT`|8|大整数|
|`FLOAT`|4|单精度浮点数|
|`DOUBLE`|8|双精度浮点数|
|`DECIMAL`|依赖精度/标度|精确小数，如 `DECIMAL(5,2)` 可存 `123.45`|

- 无符号：`age TINYINT UNSIGNED`
- 示例：`score DOUBLE(4,1)` 表示整体长度 4，小数位数 1

#### 字符串类型

|类型|大小|说明|
|---|---|---|
|`CHAR`|0 ~ 255 字符|定长字符串，未占用的字符用空格补位，性能高|
|`VARCHAR`|0 ~ 65535 字符|变长字符串，存多少占多少|
|`TINYTEXT`|0 ~ 255 字符|短文本|
|`TEXT`|0 ~ 65535 字符|长文本|
|`MEDIUMTEXT`|0 ~ 16,777,215 字符|中等长度文本|
|`LONGTEXT`|0 ~ 4,294,967,295 字符|极大文本|
|`TINYBLOB` / `BLOB` / `MEDIUMBLOB` / `LONGBLOB`|对应文本大小|二进制数据，适合存视频、音频、安装包|

#### 日期时间类型

|类型|大小（byte）|范围|格式|
|---|---|---|---|
|`DATE`|3|1000-01-01 ~ 9999-12-31|`YYYY-MM-DD`|
|`TIME`|3|-838:59:59 ~ 838:59:59|`HH:MM:SS`|
|`YEAR`|1|1901 ~ 2155|`YYYY`|
|`DATETIME`|8|1000-01-01 00:00:00 ~ 9999-12-31 23:59:59|`YYYY-MM-DD HH:MM:SS`|
|`TIMESTAMP`|4|1970-01-01 00:00:01 ~ 2038-01-19 03:14:07|`YYYY-MM-DD HH:MM:SS`|

> `NOW()` 获取当前日期时间，`CURDATE()` 获取当前日期。

### 4. 修改表结构

|操作|语法|
|---|---|
|添加字段|`ALTER TABLE 表名 ADD 字段名 类型(长度) [COMMENT '注释'] [约束];`|
|修改数据类型|`ALTER TABLE 表名 MODIFY 字段名 新数据类型(长度);`|
|修改字段名和类型|`ALTER TABLE 表名 CHANGE 旧字段名 新字段名 类型(长度) [COMMENT '注释'] [约束];`|
|删除字段|`ALTER TABLE 表名 DROP 字段名;`|
|修改表名|`ALTER TABLE 表名 RENAME TO 新表名;`|

### 5. 删除表

|操作|语法|
|---|---|
|删除表|`DROP TABLE [IF EXISTS] 表名;`|
|删除并重建表|`TRUNCATE TABLE 表名;`|
