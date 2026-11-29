## 目录

- [[#String]]
- [[#StringBuilder]]
- [[#StringJoiner]]
- [[#三者对比与应用场景]]

---

## String

**特性**

- 不可变性：字符串一旦创建，内容不可改变
- 字符串常量池：直接赋值时复用常量池中的对象

**创建方式**

- 直接赋值：`String s = "abc";`
- 构造方法：`new String("abc")`

**常用方法**

|方法|说明|
|---|---|
|`equals(Object obj)`|比较字符串内容|
|`length()`|返回字符个数|
|`charAt(int index)`|获取指定索引处的字符|
|`substring(int beginIndex, int endIndex)`|截取子串|
|`toCharArray()`|将字符串转为字符数组|
|`split(String regex)`|按正则表达式分割|
|`replace(CharSequence target, CharSequence replacement)`|替换内容|
|`indexOf(String str)`|查找指定内容首次出现的索引|
|`trim()`|去除首尾空格|
|`toLowerCase()` / `toUpperCase()`|大小写转换|
|`String.valueOf(任意类型)`|将其他类型转为字符串|

---

## StringBuilder

**概述**

- 可以看作是一个容器，创建之后的内容是可以改变的

**构造方法**

|构造方法|说明|
|---|---|
|`StringBuilder()`|创建一个空白可变字符串对象，不含任何内容|
|`StringBuilder(String str)`|根据字符串内容，来创建可变字符串的对象|

示例：`StringBuilder sb = new StringBuilder("abc");`

**常用方法**

|方法|说明|
|---|---|
|`append(任意类型)`|添加数据，并返回对象本身（支持链式调用）。例如：`sb.append(1.2).append("hello");`|
|`reverse()`|反转容器内的内容|
|`length()`|返回字符个数（长度）|
|`toString()`|把 StringBuilder 转换为 String。例如：`String str = sb.toString();`|
|`capacity()`|返回当前容量（初始容量为 16，超出后自动扩容）|
|`delete(int start, int end)`|删除指定范围的字符|
|`insert(int offset, 任意类型)`|在指定位置插入数据|
|`setLength(int newLength)`|设置字符序列的长度|

**特点**

- 打印对象时输出的不是地址值，而是容器内的属性值（内容）
- 常用于字符串的拼接、字符串的反转等场景
- 线程不安全，但效率高

---

## StringJoiner

**导入**

- `import java.util.StringJoiner;`

**构造方法**

|构造方法|说明|示例|
|---|---|---|
|`StringJoiner("间隔符")`|指定间隔符|`new StringJoiner("---")`|
|`StringJoiner("间隔符", "开始符", "结束符")`|指定间隔符、开始符、结束符|`new StringJoiner(", ", "[", "]")` → 输出 `[a, b, c]`|

**常用方法**

|方法|说明|
|---|---|
|`add(CharSequence newElement)`|添加数据，并返回对象本身。注意：只接受 String 类型，不接受 `char`；如果是 `char`，需先转换：`String.valueOf('a')`。示例：`sj.add("aaa").add("bbb");`|
|`length()`|返回拼接后字符串的字符个数（包含间隔符、开始符、结束符）|
|`toString()`|返回拼接之后的结果字符串|
|`setEmptyValue(CharSequence emptyValue)`|当没有添加任何数据时，设置默认显示的字符串|

**特点**

- 专门用于拼接字符串，自动添加间隔符
- 代码更简洁，适合构造“a-b-c”或“[a, b, c]”这类格式

---

## 三者对比与应用场景

|类型|是否可变|拼接效率|适用场景|
|---|---|---|---|
|String|不可变|低（每次拼接产生新对象）|简单少量拼接|
|StringBuilder|可变|高|大量拼接、反转、循环操作|
|StringJoiner|可变|高|需要自动加分隔符或前后缀的拼接|