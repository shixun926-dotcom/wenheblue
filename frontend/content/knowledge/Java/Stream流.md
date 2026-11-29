## 目录

- [[#一、Stream 流概述]]
- [[#二、获取 Stream 流的三种方式]]
    - [[#1. 单列集合]]
    - [[#2. 双列集合]]
    - [[#3. 数组]]
- [[#三、Stream.of() 静态方法]]
- [[#四、常用的中间操作（返回 Stream，可链式调用）]]
    - [[#1. 筛选与切片]]
    - [[#2. 映射]]
    - [[#3. 排序]]
    - [[#4. 调试]]
- [[#五、常用的终端操作（触发执行，流消费后不可再用）]]
    - [[#1. 匹配与查找]]
    - [[#2. 聚合]]
    - [[#3. 收集]]
    - [[#4. 归约]]
    - [[#5. 遍历]]
- [[#六、Stream 流使用注意事项]]
- [[#七、典型示例]]

---

## 一、Stream 流概述

- Stream 是 JDK8 引入的一套**流式编程 API**，用于简化集合和数组的操作
- 特点：
    - **流水线式**：通过中间操作（返回 Stream）和终端操作（返回结果）组合完成复杂逻辑
    - **惰性求值**：中间操作不会立即执行，直到遇到终端操作才真正执行
    - **不改变源数据**：Stream 操作不会修改原始集合或数组
    - **只能消费一次**：流被终端操作消费后不能再次使用

---

## 二、获取 Stream 流的三种方式

### 1. 单列集合

- Collection 接口提供了默认方法 `stream()`
- 所有单列集合（List、Set）都可以直接获取 Stream

```java
List<String> list = new ArrayList<>();
list.add("a");
list.add("b");

Stream<String> stream = list.stream();
stream.forEach(System.out::println);
```

### 2. 双列集合

- **双列集合不能直接使用 stream()**
- 需要先通过 `keySet()`、`values()`、`entrySet()` 转成单列集合，再获取流

```java
HashMap<String, Integer> map = new HashMap<>();
map.put("aaa", 111);
map.put("bbb", 222);
map.put("ccc", 333);

// 方式一：按照键（Key）获取流
map.keySet().stream().forEach(s -> System.out.println(s));

// 方式二：按照键值对（Entry）获取流
map.entrySet().stream().forEach(System.out::println);

// 方式三：按照值（Value）获取流
map.values().stream().forEach(System.out::println);
```

### 3. 数组

- 通过 `Arrays` 工具类中的静态方法 `stream()` 获取流

```java
int[] arr = {1, 2, 3, 4, 5, 6};

// 获取流并遍历
Arrays.stream(arr).forEach(s -> System.out.print(s + " "));
```

---

## 三、Stream.of() 静态方法

- `Stream.of(...)`：可以传递一堆**零散数据**，也可以传递**数组**
- 要求数据必须是同一种数据类型

```java
Stream.of(1, 2, 3, 4, 5).forEach(System.out::println);
Stream.of("a", "b", "c").forEach(System.out::println);
```

**重要细节**

- `of()` 的形参是一个**可变参数**
- 如果传递的是**引用类型数组**（如 `String[]`），会自动拆开为多个元素
- 如果传递的是**基本类型数组**（如 `int[]`），**不会自动装箱**，而是把整个数组当作一个元素放进流中，输出的是数组地址值

```java
int[] arr = {1, 2, 3};
Stream.of(arr).forEach(System.out::println); // 输出：[I@776ec8df（地址值）

String[] strArr = {"a", "b"};
Stream.of(strArr).forEach(System.out::println); // 输出 a b
```

- 如果要对基本类型数组取流，应使用 `Arrays.stream(arr)`

```java
int[] arr = {1, 2, 3};
Arrays.stream(arr).forEach(System.out::println); // 输出 1 2 3
```

---

## 四、常用的中间操作（返回 Stream，可链式调用）

### 1. 筛选与切片

|方法|作用|示例|
|---|---|---|
|`filter(Predicate)`|过滤符合条件的元素|`stream.filter(s -> s.length() > 3)`|
|`distinct()`|去重，依赖 equals()|`stream.distinct()`|
|`limit(long n)`|取前 n 个元素|`stream.limit(3)`|
|`skip(long n)`|跳过前 n 个元素|`stream.skip(2)`|

### 2. 映射

|方法|作用|示例|
|---|---|---|
|`map(Function)`|元素一对一转换|`stream.map(String::toUpperCase)`|
|`flatMap(Function)`|元素一对多转换并展平|`stream.flatMap(Collection::stream)`|

**map 示例**

```java
List<String> list = Arrays.asList("a", "bb", "c");
list.stream()
    .map(s -> "[" + s + "]")
    .forEach(System.out::println); // [a] [bb] [c]
```

**flatMap 示例**

```java
List<List<String>> list = new ArrayList<>();
list.add(Arrays.asList("a", "b"));
list.add(Arrays.asList("c", "d"));

list.stream()
    .flatMap(Collection::stream)
    .forEach(System.out::println); // a b c d
```

### 3. 排序

|方法|作用|示例|
|---|---|---|
|`sorted()`|按自然顺序排序|`stream.sorted()`|
|`sorted(Comparator)`|按自定义比较器排序|`stream.sorted((a, b) -> b - a)`|

### 4. 调试

|方法|作用|示例|
|---|---|---|
|`peek(Consumer)`|查看每个元素，不改变元素，常用于调试|`stream.peek(System.out::println)`|

---

## 五、常用的终端操作（触发执行，流消费后不可再用）

### 1. 匹配与查找

|方法|作用|示例|
|---|---|---|
|`allMatch(Predicate)`|是否所有元素都匹配|`stream.allMatch(n -> n > 0)`|
|`anyMatch(Predicate)`|是否至少有一个元素匹配|`stream.anyMatch(n -> n > 5)`|
|`noneMatch(Predicate)`|是否全部都不匹配|`stream.noneMatch(n -> n < 0)`|
|`findFirst()`|返回第一个元素|`stream.findFirst()`|
|`findAny()`|返回任意一个元素（并行流下常用）|`stream.findAny()`|

### 2. 聚合

|方法|作用|示例|
|---|---|---|
|`count()`|统计元素个数|`long count = stream.count()`|
|`max(Comparator)`|求最大值|`stream.max(Integer::compareTo)`|
|`min(Comparator)`|求最小值|`stream.min(Integer::compareTo)`|

### 3. 收集

|方法|作用|示例|
|---|---|---|
|`collect(Collector)`|将流元素收集到集合中|`stream.collect(Collectors.toList())`|
|`toList()`|JDK16+，直接转换为 List|`stream.toList()`|
|`toArray()`|将流元素转为数组|`stream.toArray()`|

**常见收集器**

```java
// 收集为 List
List<String> list = stream.collect(Collectors.toList());

// 收集为 Set
Set<String> set = stream.collect(Collectors.toSet());

// 收集为 Map
Map<Integer, String> map = stream.collect(Collectors.toMap(
    String::length,      // 键：字符串长度
    Function.identity()  // 值：字符串本身
));

// 拼接字符串
String str = stream.collect(Collectors.joining(", "));
```

### 4. 归约

|方法|作用|示例|
|---|---|---|
|`reduce(BinaryOperator)`|将元素两两合并，返回 Optional|`stream.reduce((a, b) -> a + b)`|
|`reduce(identity, BinaryOperator)`|带初始值的归约|`stream.reduce(0, Integer::sum)`|

**示例**

```java
List<Integer> list = Arrays.asList(1, 2, 3, 4, 5);

// 不带初始值
Optional<Integer> sum1 = list.stream().reduce((a, b) -> a + b);
// 输出：15

// 带初始值 0
Integer sum2 = list.stream().reduce(0, Integer::sum);
// 输出：15
```

### 5. 遍历

|方法|作用|示例|
|---|---|---|
|`forEach(Consumer)`|遍历每一个元素|`stream.forEach(System.out::println)`|

---

## 六、Stream 流使用注意事项

1. **流是一次性用品**：终端操作执行完后，流不能再使用
2. **中间操作是惰性的**：没有终端操作时，中间操作不会执行
3. **不修改源数据**：Stream 操作不会改变原始集合或数组内容
4. **并行流**：可以通过 `parallelStream()` 或 `stream.parallel()` 使用多线程并行处理，注意线程安全
5. **原始类型流**：Java 还提供了 `IntStream`、`LongStream`、`DoubleStream`，可以用 `mapToInt`、`mapToDouble` 等转换
6. **`peek` 是中间操作**，主要用于调试；如果仅需要遍历，应使用 `forEach`

---

## 七、典型示例

```java
public class StreamDemo {
    public static void main(String[] args) {
        List<String> list = Arrays.asList("java", "python", "c++", "rust", "go");

        // 筛选长度大于 2 的字符串，转为大写，排序后输出
        list.stream()
            .filter(s -> s.length() > 2)
            .map(String::toUpperCase)
            .sorted()
            .forEach(System.out::println);

        // 统计所有元素个数
        long count = list.stream().count();
        System.out.println(count);
    }
}
```