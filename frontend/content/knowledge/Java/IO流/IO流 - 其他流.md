## 目录

- [[#一、转换流]]
    - [[#1. 转换流分类]]
    - [[#2. 常用构造方法]]
    - [[#3. 转换流的作用]]
    - [[#4. 示例：利用转换流按照指定编码读取]]
    - [[#5. 示例：字节流想要使用字符流中的方法]]
- [[#二、序列化流]]
    - [[#1. 概述]]
    - [[#2. ObjectOutputStream]]
    - [[#3. ObjectInputStream]]
    - [[#4. 使用细节]]
    - [[#5. serialVersionUID 注意事项]]
    - [[#6. transient 使用示例]]
- [[#三、打印流]]
    - [[#1. 分类]]
    - [[#2. 特点]]
    - [[#3. 常用构造方法]]
    - [[#4. 成员方法]]
    - [[#5. 输出语句和打印流的区别]]
    - [[#6. 常见占位符总结]]
- [[#四、压缩流/解压缩流]]
    - [[#3. 常用成员方法]]
    - [[#4. 压缩示例]]
    - [[#5. 解压缩示例]]
- [[#五、Commons-io 工具包]]
    - [[#2. 常用工具类]]
- [[#六、Hutool 工具包]]
    - [[#3. 使用示例]]
    - [[#4. Commons-io 与 Hutool 对比]]

---

## 一、转换流

### 1. 转换流分类

|分类|对应类|说明|
|---|---|---|
|字符转换输入流|`InputStreamReader`|将字节输入流转换为字符输入流|
|字符转换输出流|`OutputStreamWriter`|将字节输出流转换为字符输出流|

### 2. 常用构造方法

|类|构造方法|说明|
|---|---|---|
|`InputStreamReader`|`InputStreamReader(InputStream in)`|使用默认字符集|
|`InputStreamReader`|`InputStreamReader(InputStream in, Charset cs)`|指定字符集|
|`InputStreamReader`|`InputStreamReader(InputStream in, String charsetName)`|指定字符集名称|
|`OutputStreamWriter`|`OutputStreamWriter(OutputStream out)`|使用默认字符集|
|`OutputStreamWriter`|`OutputStreamWriter(OutputStream out, Charset cs)`|指定字符集|
|`OutputStreamWriter`|`OutputStreamWriter(OutputStream out, String charsetName)`|指定字符集名称|

### 3. 转换流的作用

- 指定字符集读写数据。
- 当字节流想要使用字符流中的方法时，可以通过转换流进行包装。

> 注意：JDK 11 之后，`FileReader` / `FileWriter` 也支持直接指定 `Charset`，因此转换流的部分应用场景减少，但并没有完全淘汰。

### 4. 示例：利用转换流按照指定编码读取

```java
InputStreamReader isr = new InputStreamReader(new FileInputStream("a.txt"), "GBK");

char[] chars = new char[1024];
int len;
while ((len = isr.read(chars)) != -1) {
    System.out.print(new String(chars, 0, len));
}

isr.close();
```

### 5. 示例：字节流想要使用字符流中的方法

```java
BufferedReader br = new BufferedReader(new InputStreamReader(new FileInputStream("a.txt"), "UTF-8"));

String line;
while ((line = br.readLine()) != null) {
    System.out.println(line);
}

br.close();
```

---

## 二、序列化流

### 1. 概述

|分类|对应类|作用|
|---|---|---|
|序列化流（对象操作输出流）|`ObjectOutputStream`|把 Java 对象写到本地文件中|
|反序列化流（对象操作输入流）|`ObjectInputStream`|把本地文件中的对象读取到 Java 程序中|

### 2. ObjectOutputStream

|项目|内容|
|---|---|
|构造方法|`ObjectOutputStream(OutputStream out)`|
|成员方法|`void writeObject(Object obj)`|

示例：序列化一个对象到本地文件

```java
ObjectOutputStream oos = new ObjectOutputStream(new FileOutputStream("person.txt"));
oos.writeObject(new Person("张三", 18));
oos.close();
```

### 3. ObjectInputStream

|项目|内容|
|---|---|
|构造方法|`ObjectInputStream(InputStream in)`|
|成员方法|`Object readObject()`|

示例：反序列化读取对象

```java
ObjectInputStream ois = new ObjectInputStream(new FileInputStream("person.txt"));
Person p = (Person) ois.readObject();
ois.close();
```

### 4. 使用细节

|细节|说明|
|---|---|
|实现 `Serializable` 接口|类必须实现 `java.io.Serializable`，否则会抛出 `NotSerializableException`|
|标记型接口|`Serializable` 接口中没有任何抽象方法，只表示当前类可以被序列化|
|`serialVersionUID` 版本号|建议手动指定，防止类结构修改后反序列化失败|
|`transient` 瞬态关键字|被 `transient` 修饰的成员变量不会被序列化到本地文件中|

### 5. serialVersionUID 注意事项

- 如果没有手动指定，JVM 会根据类结构自动生成一个版本号。
- 当类结构发生修改后，自动生成的版本号会改变，导致反序列化失败。
- 建议显式声明版本号：

```java
private static final long serialVersionUID = 1L;
```

### 6. transient 使用示例

```java
public class Person implements Serializable {
    private static final long serialVersionUID = 1L;

    private String name;
    private transient int age; // 该字段不会被序列化
}
```

---

## 三、打印流

### 1. 分类

|分类|对应类|说明|
|---|---|---|
|字节打印流|`PrintStream`|以字节形式输出|
|字符打印流|`PrintWriter`|以字符形式输出，支持指定字符集|

### 2. 特点

- 只负责输出，不负责读取。
- 永远不会抛出 `IOException`。
- 可以自动刷新（`autoFlush`）。
- 可以输出任意类型的数据。

### 3. 常用构造方法

|类|构造方法|说明|
|---|---|---|
|`PrintStream`|`PrintStream(OutputStream out)`||
|`PrintStream`|`PrintStream(File file)`||
|`PrintStream`|`PrintStream(String fileName)`||
|`PrintWriter`|`PrintWriter(Writer out)`||
|`PrintWriter`|`PrintWriter(OutputStream out)`||
|`PrintWriter`|`PrintWriter(File file)`||
|`PrintWriter`|`PrintWriter(String fileName)`||
|`PrintWriter`|`PrintWriter(OutputStream out, boolean autoFlush)`|可指定是否自动刷新|

### 4. 成员方法

|类型|方法|说明|
|---|---|---|
|常规方法|`print(任意类型)`|不换行输出|
|常规方法|`println(任意类型)`|输出并换行|
|常规方法|`write(字符数组/字节数组)`|直接写出字符或字节|
|特殊方法|`printf(String format, Object... args)`|格式化输出|

### 5. 输出语句和打印流的区别

- `System.out` 本身就属于 `PrintStream`。
- `System.out.println()` 本质就是在调用打印流的 `println()` 方法。
- `System.out` 默认输出到控制台；打印流还可以输出到文件。

### 6. 常见占位符总结

|占位符|说明|
|---|---|
|`%s`|字符串|
|`%d`|整数|
|`%f`|浮点数|
|`%c`|字符|
|`%b`|布尔值|
|`%n`|换行符|
|`%%`|百分号|

示例：

```java
PrintWriter pw = new PrintWriter(new FileWriter("a.txt"));
pw.printf("姓名：%s，年龄：%d，分数：%.1f%n", "张三", 20, 95.5);
pw.close();
```

---

## 四、压缩流/解压缩流

### 1. 概述

|分类|对应类|说明|
|---|---|---|
|压缩流|`ZipOutputStream`|将数据压缩成 ZIP 格式|
|解压缩流|`ZipInputStream`|读取 ZIP 格式的压缩数据|
|压缩条目|`ZipEntry`|表示压缩包中的一个文件或文件夹|

### 2. 常用构造方法

|类|构造方法|
|---|---|
|`ZipOutputStream`|`ZipOutputStream(OutputStream out)`|
|`ZipInputStream`|`ZipInputStream(InputStream in)`|
|`ZipEntry`|`ZipEntry(String name)`|

### 3. 常用成员方法

|类|方法|说明|
|---|---|---|
|`ZipOutputStream`|`putNextEntry(ZipEntry e)`|开始写入一个新的压缩条目|
|`ZipOutputStream`|`closeEntry()`|结束当前压缩条目|
|`ZipInputStream`|`getNextEntry()`|获取下一个压缩条目，没有则返回 `null`|
|`ZipInputStream`|`closeEntry()`|关闭当前压缩条目|

### 4. 压缩示例

```java
ZipOutputStream zos = new ZipOutputStream(new FileOutputStream("test.zip"));

ZipEntry entry = new ZipEntry("a.txt");
zos.putNextEntry(entry);

FileInputStream fis = new FileInputStream("a.txt");
byte[] bytes = new byte[1024];
int len;
while ((len = fis.read(bytes)) != -1) {
    zos.write(bytes, 0, len);
}

fis.close();
zos.closeEntry();
zos.close();
```

### 5. 解压缩示例

```java
ZipInputStream zis = new ZipInputStream(new FileInputStream("test.zip"));

ZipEntry entry;
while ((entry = zis.getNextEntry()) != null) {
    FileOutputStream fos = new FileOutputStream(entry.getName());

    byte[] bytes = new byte[1024];
    int len;
    while ((len = zis.read(bytes)) != -1) {
        fos.write(bytes, 0, len);
    }

    fos.close();
    zis.closeEntry();
}

zis.close();
```

---

## 五、Commons-io 工具包

### 1. 概述

- 由 Apache 提供的第三方 IO 工具包，简化文件与数据流的操作。

### 2. 常用工具类

|工具类|作用|
|---|---|
|`IOUtils`|数据流操作：拷贝、转换、读写|
|`FileUtils`|文件/文件夹操作：复制、移动、删除、读取|
|`FilenameUtils`|文件名/路径操作：拼接、解析、转换分隔符|

详细方法见前文笔记。

---

## 六、Hutool 工具包

### 1. 概述

- 国产开源 Java 工具类库，封装了大量常用操作。
- 涵盖 IO、文件、字符串、集合、日期、加密、HTTP 等模块。

### 2. 常用工具类

|工具类|作用|常用方法|
|---|---|---|
|`IoUtil`|IO 流操作|`IoUtil.readUtf8(InputStream)`、`IoUtil.write(OutputStream, Charset, Object)`|
|`FileUtil`|文件操作|`FileUtil.readUtf8String(File)`、`FileUtil.writeUtf8String(String, File)`、`FileUtil.copy(...)`、`FileUtil.move(...)`|
|`FileTypeUtil`|文件类型判断|`FileTypeUtil.getType(File)`|
|`ZipUtil`|压缩/解压|`ZipUtil.zip(File)`、`ZipUtil.unzip(File, File)`|

### 3. 使用示例

```java
// 读取文件内容
String content = FileUtil.readUtf8String("a.txt");

// 写入文件
FileUtil.writeUtf8String("Hello Hutool", "b.txt");

// 压缩
ZipUtil.zip("folder");
```

### 4. Commons-io 与 Hutool 对比

|对比项|Commons-io|Hutool|
|---|---|---|
|来源|Apache 开源|国产开源|
|更新频率|稳定、更新较慢|更新较快|
|功能范围|偏重 IO / 文件操作|涵盖 IO、字符串、集合、日期、HTTP 等|
|学习成本|API 需要记忆较多|API 更简洁，易上手|