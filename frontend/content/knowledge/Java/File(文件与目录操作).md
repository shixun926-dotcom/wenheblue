### 目录

- [[#1. File 表示什么？]]
- [[#2. 路径]]
- [[#3. 三种构造方法]]
- [[#4. 常见成员方法]]
    - [[#4.1 判断与获取]]
    - [[#4.2 创建与删除]]
    - [[#4.3 获取与遍历]]
- [[#5. 面试考点]]

---

### 1. File 表示什么？

- File 表示路径，可以是**文件**也可以是**文件夹**，可以**存在**也可以**不存在**
- File 对象只是对路径的抽象，**不直接操作文件内容**（内容的读取/写入需要使用 IO 流）

### 2. 路径

- **绝对路径**：带盘符，如 `C:\Users\Administrator\Desktop\a.txt`
- **相对路径**：不带盘符，默认从当前项目目录下查找
- 跨平台建议使用 `File.separator` 作为路径分隔符，避免 Windows 和 Linux 差异

### 3. 三种构造方法

|构造方法|说明|示例|
|---|---|---|
|`new File(String pathname)`|把字符串路径直接变成 File 对象|`new File("C:\\Users\\a.txt")`|
|`new File(String parent, String child)`|拼接父级路径和子级路径|`new File("C:\\Users", "a.txt")`|
|`new File(File parent, String child)`|父路径为 File 对象，再拼接子路径|`new File(new File("C:\\Users"), "a.txt")`|


```java
// 方式一：直接传路径
String str = "C:\\Users\\Administrator\\Desktop\\a.txt";
File file1 = new File(str);

// 方式二：父路径 + 子路径
String parent1 = "C:\\Users\\Administrator\\Desktop";
String child1 = "a.txt";
File file2 = new File(parent1, child1);

// 方式三：父级 File 对象 + 子路径
File parent2 = new File("C:\\Users\\Administrator\\Desktop");
String child2 = "b.txt";
File file3 = new File(parent2, child2);
```

### 4. 常见成员方法

#### 4.1 判断与获取

|方法|作用|补充说明|
|---|---|---|
|`isDirectory()`|是否为文件夹|路径不存在时返回 false|
|`isFile()`|是否为文件|路径不存在时返回 false|
|`exists()`|路径是否存在|-|
|`length()`|返回文件大小（字节）|如果操作的是文件夹，返回值可能为 0 或无意义|
|`getAbsolutePath()`|返回绝对路径|-|
|`getPath()`|返回定义文件时使用的路径|构造时传什么就返回什么|
|`getName()`|返回文件或文件夹名称（带后缀）|-|
|`lastModified()`|返回最后修改时间（毫秒）|可配合 `SimpleDateFormat` 格式化|

#### 4.2 创建与删除

|方法|作用|细节|
|---|---|---|
|`createNewFile()`|创建新文件|创建的是一个**文件**，不是文件夹；当前路径不存在时创建成功返回 true，已存在返回 false；如果父级路径不存在，会抛出 `IOException`；不写后缀名也能创建|
|`mkdir()`|创建单级文件夹|只能创建单级；如果当前路径已存在，返回 false；父级路径不存在时创建失败|
|`mkdirs()`|创建多级文件夹|既可以创建单级，也可以创建多级；父级目录会自动创建|
|`delete()`|删除文件或空文件夹|不走回收站；如果文件夹里有内容，删除失败并返回 false|

```java
File file = new File("test.txt");
file.createNewFile();          // 创建文件，注意处理 IOException

File dir = new File("a/b/c");
dir.mkdirs();                  // 一次性创建多级目录

file.delete();                 // 直接删除，不进回收站
```


#### 4.3 获取与遍历

|方法|返回值|说明|
|---|---|---|
|`listFiles()`|`File[]`|返回当前路径下所有文件与文件夹的 File 数组|
|`list()`|`String[]`|返回当前路径下所有文件与文件夹的名称数组|
|`listFiles(FilenameFilter)`|`File[]`|按文件名规则过滤|
|`listFiles(FileFilter)`|`File[]`|按文件属性（如是否为文件、是否可读）过滤|

`listFiles()` 注意事项：

- 路径不存在，返回 `null`
- 路径是文件，返回 `null`
- 空文件夹，返回长度为 0 的数组
- 有内容的文件夹，返回内部所有文件和文件夹的 File 数组
- 有隐藏文件，也会返回
- 需要权限访问，返回 `null`

### 5. 面试考点

- File 只能操作文件/目录本身，**不能读写文件内容**，内容读写需要配合 `FileInputStream`、`FileOutputStream`、`FileReader`、`FileWriter` 等
- File 构造方法创建的是**内存对象**，不会在磁盘上真实创建文件
- 遍历目录时，如果返回 `null`，直接使用增强 for 循环会出现空指针异常，需要先判空
- `mkdir()`