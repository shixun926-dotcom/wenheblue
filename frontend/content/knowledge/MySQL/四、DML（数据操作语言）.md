### 目录

- [[#1. 添加数据 INSERT]]
- [[#2. 修改数据 UPDATE]]
- [[#3. 删除数据 DELETE]]

---

### 1. 添加数据 INSERT

```sql
-- 给指定字段添加数据
INSERT INTO 表名 (字段名1, 字段名2) VALUES (值1, 值2);

-- 给全部字段添加数据
INSERT INTO 表名 VALUES (值1, 值2, 值3);

-- 批量添加数据
INSERT INTO 表名 (字段名1, 字段名2) VALUES (值1, 值2), (值1, 值2);
```

### 2. 修改数据 UPDATE

```sql
UPDATE 表名 SET 字段1 = 值1, 字段2 = 值2 [WHERE 条件];
```

### 3. 删除数据 DELETE

```sql
DELETE FROM 表名 [WHERE 条件];
```