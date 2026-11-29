### 目录

- [[#1. INSERT 优化]]
- [[#2. 主键优化]]
- [[#3. 排序 ORDER BY 优化]]
- [[#4. GROUP BY 优化]]
- [[#5. LIMIT 优化]]
- [[#6. COUNT 优化]]
- [[#7. UPDATE 优化]]

---

### 1. INSERT 优化

- 批量插入
- 手动提交事务
- 主键顺序插入
- 大批量插入使用 `LOAD`

```sql
SET GLOBAL local_infile = 1;
LOAD DATA LOCAL INFILE '/root/sql1.log' INTO TABLE 表名
FIELDS TERMINATED BY ',' LINES TERMINATED BY '\n';
```

### 2. 主键优化

- 尽量使用 `AUTO_INCREMENT` 自增主键
- 乱序插入会导致页分裂
- 降低主键长度
- 尽量不用 UUID 或身份证号做主键

### 3. 排序 ORDER BY 优化

|方式|说明|
|---|---|
|Using filesort|通过文件排序，性能较差|
|Using index|通过索引直接返回结果，性能较好|

### 4. GROUP BY 优化

建立适当索引，并满足最左前缀法则。

### 5. LIMIT 优化

通过覆盖索引加子查询：

```sql
SELECT * FROM tb_sku t,
(SELECT id FROM tb_sku ORDER BY id LIMIT m, n) a
WHERE t.id = a.id;
```

### 6. COUNT 优化

效率：`COUNT(字段) < COUNT(主键) < COUNT(1) ≈ COUNT(*)`

### 7. UPDATE 优化

- 更新条件尽量使用索引字段
- 避免索引失效导致行锁升级为表锁