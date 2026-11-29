## 目录

- [[#Arrays 类]]
- [[#compareTo() 与 equals()]]
- [[#Lambda]]

---

## Arrays 类

**常用方法**

|方法|说明|示例|
|---|---|---|
|`toString(数组)`|把数组拼接成字符串|`Arrays.toString(arr)`|
|`binarySearch(数组, key)`|二分查找元素；找到返回真实索引，找不到返回 `-插入点-1`|`Arrays.binarySearch(arr, 5)`|
|`copyOf(原数组, 新长度)`|拷贝数组；新长度短则截取，长则补默认值|`Arrays.copyOf(arr, 10)`|
|`copyOfRange(原数组, from, to)`|拷贝指定范围（左闭右开）|`Arrays.copyOfRange(arr, 1, 4)`|
|`fill(数组, value)`|用指定值覆盖数组所有元素|`Arrays.fill(arr, 0)`|
|`sort(数组)`|按默认规则升序排序|`Arrays.sort(arr)`|
|`sort(数组, Comparator)`|按指定规则排序|`Arrays.sort(arr, (o1, o2) -> o1 - o2)`|

**注意点**

- `binarySearch` 使用前提：数组必须已排序
- `copyOf` 补默认值：`int` → 0，`boolean` → false，`String` → null
- `sort` 底层：
    - 基本类型：双轴快速排序
    - 引用类型：TimSort（归并排序 + 插入排序）

**自定义排序规则**

- `o1 - o2`：升序排列
- `o2 - o1`：降序排列
- 更安全推荐：`Integer.compare(o1, o2)`，避免负数相减溢出

**其他常用方法**

- `Arrays.asList(数组)`：数组转 List
- `Arrays.equals(数组1, 数组2)`：比较两个数组内容是否相等
- `Arrays.stream(数组)`：数组转 Stream 流

---

## compareTo() 与 equals()

**compareTo()**

- 用于比较字符串大小
- 按 ASCII / Unicode 从左到右逐字符比较
- 如果前面都一样，较短的字符串更小
- 返回值：
    - 负数：调用者 < 参数（如 `"a".compareTo("b")` 返回负数）
    - 正数：调用者 > 参数
    - 0：相等

**equals()**

- 判断两个字符串内容是否完全相等
- 返回 `true` / `false`

**区别**

|方法|作用|返回值|
|---|---|---|
|`equals()`|判断是否相等|`boolean`|
|`compareTo()`|判断大小关系|`int`|

---

## Lambda

**概述**

- JDK8 开始的新语法形式，用于简化函数式接口的匿名内部类
- 只能简化**函数式接口**
    - 函数式接口：有且仅有一个抽象方法的接口
    - 可以在接口上方加 `@FunctionalInterface` 注解进行校验
- 函数式编程思想：忽略面向对象的复杂语法，强调“做什么”而不是“谁去做”
- 一段可以传递的代码，使代码更简洁、更灵活

**对比示例**

```java
// 匿名内部类写法
method(new Swim() {
    @Override
    public void swimming() {
        System.out.println("游泳");
    }
});

// Lambda 简化写法
method(() -> {
    System.out.println("游泳");
});
```

**可推导、可省略**

- 参数类型可以省略不写
- 如果只有一个参数，参数类型和 `()` 都可以省略
- 如果 Lambda 体只有一行，大括号、分号、`return` 可以同时省略

```java
// 完整写法
(a, b) -> {
    return a + b;
}

// 一行省略写法
(a, b) -> a + b
```

**适用场景**

- `Comparator` 自定义排序
- `Runnable` 创建线程
- 自定义函数式接口，如 `Swim`、`Show` 等