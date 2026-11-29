### 目录

- [[#一、基本流与高级流]]
- [[#二、缓冲流概述]]
- [[#三、字节缓冲流]]
    - [[#1. 构造方法]]
    - [[#2. 使用步骤]]
    - [[#3. 缓冲流通过数组一次读取多个字节]]
    - [[#4. 注意事项]]
- [[#四、字符缓冲流]]
    - [[#2. 两个特有方法]]
    - [[#3. 示例]]
- [[#五、四种缓冲流总结]]
- [[#六、缓冲流提高性能的原因]]

---

### 一、基本流与高级流

- **基本流**：`FileInputStream`、`FileOutputStream`、`FileReader`、`FileWriter` 等，直接操作文件，读写效率较低。
- **高级流**：在基本流的基础上增强功能，如提供缓冲区、转换编码、序列化等。缓冲流属于高级流的一种，本身不直接操作文件，底层仍然依赖基本流完成实际读写。

### 二、缓冲流概述

|分类|对应流|
|---|---|
|字节缓冲流|`BufferedInputStream`、`BufferedOutputStream`|
|字符缓冲流|`BufferedReader`、`BufferedWriter`|

**原理**：底层自带长度为 8192 的缓冲区，读写数据时先在缓冲区中进行，减少直接与磁盘交互的次数，从而提升性能。

### 三、字节缓冲流

#### 1. 构造方法

```java
BufferedInputStream(InputStream in)
BufferedOutputStream(OutputStream out)
```

需要传入一个基本流对象作为参数。

#### 2. 使用步骤

以复制文件为例：

```java
// 1. 创建缓冲流对象（传入基本流）
BufferedInputStream bis = new BufferedInputStream(new FileInputStream("a.txt"));
BufferedOutputStream bos = new BufferedOutputStream(new FileOutputStream("b.txt"));

// 2. 循环读取并写到目的地
int b;
while ((b = bis.read()) != -1) {
    bos.write(b);
}

// 3. 释放资源（只需关闭缓冲流，底层会自动释放基本流）
bos.close();
bis.close();
```

#### 3. 缓冲流通过数组一次读取多个字节

使用 `byte[]` 缓冲区可以进一步提高效率：

```java
byte[] bytes = new byte[1024];
int len;
while ((len = bis.read(bytes)) != -1) {
    bos.write(bytes, 0, len);
}
```

#### 4. 注意事项

- 释放资源时，只需要对缓冲流调用 `close()`，底层封装的基本流会被自动释放。
- 缓冲流的底层实际工作仍然是由基本流完成的，缓冲只是中间过渡层。

### 四、字符缓冲流

#### 1. 构造方法

```java
BufferedReader(Reader in)
BufferedWriter(Writer out)
```

#### 2. 两个特有方法

- `BufferedReader.readLine()`：一次读取一行文本，返回 `String`，读取到末尾时返回 `null`。
- `BufferedWriter.newLine()`：写入一个换行符，能够跨平台识别。

#### 3. 示例

```java
BufferedReader br = new BufferedReader(new FileReader("a.txt"));
BufferedWriter bw = new BufferedWriter(new FileWriter("b.txt"));

String line;
while ((line = br.readLine()) != null) {
    bw.write(line);
    bw.newLine();
}

bw.close();
br.close();
```

### 五、四种缓冲流总结

|名称|父类|作用|
|---|---|---|
|`BufferedInputStream`|`FilterInputStream`|为字节输入流提供缓冲|
|`BufferedOutputStream`|`FilterOutputStream`|为字节输出流提供缓冲|
|`BufferedReader`|`Reader`|为字符输入流提供缓冲，支持 `readLine()`|
|`BufferedWriter`|`Writer`|为字符输出流提供缓冲，支持 `newLine()`|

### 六、缓冲流提高性能的原因

1. **减少系统调用次数**：基本流每读写一个字节/字符都可能触发一次系统调用，而缓冲流会一次性读取或写入大量数据到内存缓冲区（默认 8192 字节），大大减少与磁盘的交互次数。
2. **读写效率更高**：程序在内存中读写数据的速度远高于直接操作磁盘，缓冲区起到了“中间仓库”的作用。
3. **字符缓冲流还提供行处理能力**：`readLine()` 和 `newLine()` 简化了按行读写文本的操作，进一步提升了开发效率。