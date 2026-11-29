## 目录

- [[#一、概述]]
    - [[#作用]]
    - [[#分类]]
    - [[#IO 流体系]]
- [[#二、字节输出流 FileOutputStream]]
    - [[#1. 使用流程]]
    - [[#2. 创建对象细节]]
    - [[#3. 写数据的 3 种方式]]
    - [[#4. 换行]]
    - [[#5. 续写]]
    - [[#6. 释放资源]]
- [[#三、字节输入流 FileInputStream]]
    - [[#1. 创建对象]]
    - [[#2. 读数据（一次读一个字节）]]
    - [[#3. 一次读多个字节]]
    - [[#4. 释放资源]]
- [[#四、文件拷贝完整示例]]
- [[#五、异常处理]]
    - [[#1. try-catch-finally]]
    - [[#2. try-with-resources（JDK7 方案）]]
    - [[#3. JDK9 方案]]
- [[#六、面试考点补充]]

---

## 一、概述

### 作用

- 存储和读取数据的解决方案
- 用于读写数据（本地文件、网络等）

### 分类

- 按流的方向：
    - **输入流**：读取数据
    - **输出流**：写出数据
- 按操作的文件类型：
    - **字节流**：可以操作所有类型的文件（图片、视频、音频、文本等）
    - **字符流**：只能操作纯文本文件（用 Windows 自带记事本打开能读懂的）

### IO 流体系

|类型|抽象父类|说明|
|---|---|---|
|字节输入流|`InputStream`|读取字节数据|
|字节输出流|`OutputStream`|写出字节数据|
|字符输入流|`Reader`|读取字符数据|
|字符输出流|`Writer`|写出字符数据|

- 以上四个都是**抽象类**，不能直接创建对象
- 常用实现类：
    - `FileInputStream` / `FileOutputStream`
    - `FileReader` / `FileWriter`
    - `BufferedInputStream` / `BufferedOutputStream`（缓冲流）
    - `BufferedReader` / `BufferedWriter`

---

## 二、字节输出流 FileOutputStream

- 作用：把程序中的数据写到本地文件上
- 是字节流的基本流

### 1. 使用流程

1. **创建字节输出流对象**
2. **写数据**
3. **释放资源**

### 2. 创建对象细节

|细节|说明|
|---|---|
|参数类型|可以是字符串路径，也可以是 File 对象|
|文件不存在|会自动创建一个新文件（但必须保证父级路径存在）|
|文件已存在|会**清空文件**内容后再写入|

```java
FileOutputStream fos = new FileOutputStream("a.txt");
// 或者
FileOutputStream fos = new FileOutputStream(new File("a.txt"));
```

### 3. 写数据的 3 种方式

|方法|说明|
|---|---|
|`void write(int b)`|一次写一个字节数据|
|`void write(byte[] b)`|一次写一个字节数组数据|
|`void write(byte[] b, int off, int len)`|一次写字节数组的部分数据（off 起始索引，len 个数）|

- 注意：`write(int b)` 的参数虽然是整数，但写到文件中的是它在 ASCII 表上对应的字符

```java
fos.write(97); // 写入 'a'
fos.write("hello".getBytes());
fos.write("hello".getBytes(), 0, 3); // 写入 "hel"
```

### 4. 换行

|系统|换行符|
|---|---|
|Windows|`\r\n`|
|Linux|`\n`|
|Mac|`\r`|

```java
fos.write("\r\n".getBytes());
```

### 5. 续写

- 默认情况下，创建对象时会**清空文件**
- 打开续写开关：创建对象的**第二个参数**
    - 默认 `false`：关闭续写（清空文件）
    - 手动传递 `true`：开启续写（在文件末尾追加）

```java
FileOutputStream fos = new FileOutputStream("a.txt", true);
```

### 6. 释放资源

- 每次使用完流之后都要释放资源
- `fos.close();`

---

## 三、字节输入流 FileInputStream

- 作用：操作本地文件的字节输入流

### 1. 创建对象

```java
FileInputStream fis = new FileInputStream("a.txt");
```

- 注意：**如果文件不存在，直接报错**

### 2. 读数据（一次读一个字节）

- 使用 `read()` 读取，返回 `int` 类型
- 读出来的是数据在 ASCII 上对应的数字
- 读到文件末尾时，`read()` 返回 `-1`
- `read()` 每读取一个数据，指针就会向后移动一次

```java
int b = fis.read();
System.out.println((char) b);

// 循环读取
int b;
while ((b = fis.read()) != -1) {
    System.out.println((char) b);
}
```

### 3. 一次读多个字节

```java
byte[] bytes = new byte[2];
int len = fis.read(bytes); // 返回本次实际读取到的字节个数
System.out.println(new String(bytes, 0, len));
```

```java
// 循环读取
byte[] bytes = new byte[1024 * 8];
int len;
while ((len = fis.read(bytes)) != -1) {
    System.out.println(new String(bytes, 0, len));
}
```

### 4. 释放资源

```java
fis.close();
```

---

## 四、文件拷贝完整示例

1. 创建对象
2. 拷贝
3. 释放资源（**先开启的后释放**）

```java
public class CopyFile {
    public static void main(String[] args) throws IOException {
        long start = System.currentTimeMillis();

        // 1. 创建对象
        FileInputStream fis = new FileInputStream("原文件位置");
        FileOutputStream fos = new FileOutputStream("目标拷贝存放位置");

        // 2. 拷贝
        int len;
        byte[] bytes = new byte[1024 * 1024 * 5]; // 5MB 缓冲区
        while ((len = fis.read(bytes)) != -1) {
            fos.write(bytes, 0, len);
        }

        // 3. 释放资源，先开启的后释放
        fos.close();
        fis.close();

        long end = System.currentTimeMillis();
        System.out.println("拷贝耗时：" + (end - start) + "ms");
    }
}
```

---

## 五、异常处理

### 1. try-catch-finally

```java
try {
    // 可能出现异常的代码
} catch (IOException e) {
    e.printStackTrace();
} finally {
    // 此区域代码一定执行，除非虚拟机退出
    // 通常用于释放资源
}
```

### 2. try-with-resources（JDK7 方案）

- 自动关闭资源，无需手动 close()
- 只有实现了 `AutoCloseable` 接口的类才能写在括号里

```java
try (FileInputStream fis = new FileInputStream("a.txt");
     FileOutputStream fos = new FileOutputStream("b.txt")) {
    int len;
    byte[] bytes = new byte[1024];
    while ((len = fis.read(bytes)) != -1) {
        fos.write(bytes, 0, len);
    }
} catch (IOException e) {
    e.printStackTrace();
}
```

### 3. JDK9 方案

- 在 try 外创建流对象，try 括号内直接引用变量

```java
FileInputStream fis = new FileInputStream("a.txt");
FileOutputStream fos = new FileOutputStream("b.txt");
try (fis; fos) {
    int len;
    byte[] bytes = new byte[1024];
    while ((len = fis.read(bytes)) != -1) {
        fos.write(bytes, 0, len);
    }
} catch (IOException e) {
    e.printStackTrace();
}
```

---

## 六、面试考点补充

- **IO 流的本质**：数据传输通道，程序与数据源之间的桥梁
- **字节流 vs 字符流**：字节流万能，字符流更适合处理中文文本（避免乱码）
- **为什么 read() 返回 int 而不是 byte？**：因为需要返回 `-1` 来表示文件末尾，而 byte 无法表示 -1（-1 已经超出了 byte 的范围）
- **缓冲区的意义**：`byte[]` 缓冲区可以减少系统调用次数，大幅提升读写效率
- **关闭资源的顺序**：先关闭输出流，再关闭输入流（先开启的后释放）
- **try-with-resources 本质**：JDK7 引入，自动调用 `close()`，代码更简洁安全
- **File 只负责路径，IO 流负责内容读写**：File 不能直接操作文件内容