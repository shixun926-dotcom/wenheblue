# Go 语言：从变量规则到 Fabric 链码

> 一句判断：Go 题一半考语法细节——命名、声明、`new` 返回指针、数组字面量个数；另一半考 Fabric 链码的固定接口——`Init`、`Invoke`、`GetStringArgs`、`PutState` 各就各位。

区块链试卷里的 Go 题有两个来源：基础语法题集中在变量命名、初始化语句、接口与结构体；链码题则围绕 `shim.ChaincodeStubInterface` 的 API 转，空填对了，代码就能编译。

## 一、命名、声明与可见性

Go 是静态类型、编译型语言，程序从 `package main` 的 `func main()` 开始执行；源文件以换行结束语句，编译器自动补分号，所以「行结束符」题库答**直接回车**（不是分号）。

变量与命名规则：

- 标识符由字母、数字、下划线组成，**首字符不能是数字**，不能是 Go 关键字（`if`、`struct`、`for`、`range` 等）；
- 区分大小写；**首字母大写表示导出（可见）**，小写只在包内可见（题库填「大写为可见」）；
- `var` 用来定义变量；函数内可用短声明 `:=` 同时声明并赋值；
- 合法写法：`var i, j int = 1, 2`、`var i, j = 1, 2`、`i, j := 1, 2`（函数内）；
- 非法写法：`i, j = 1, 2` 没有声明；`1Note` 数字开头；`Key-value` 含连字符；`peer.Response` 含点；`struct`、`if` 是关键字；
- 包级变量可用 `var`，函数内还可用 `:=`；`_` 是空白标识符，赋值后丢弃。

```go
var i, j int = 1, 2
var name, age = "Li", 18
count := 3                 // 仅函数内
_, err := strconv.Atoi(s)  // 忽略第一个返回值
```

## 二、结构体、接口与接收者

```go
type StudentInfo interface {
    report()
}

type HighschStudent struct {
    grade string
    name  string
    age   int
}

func (highschStu HighschStudent) report() {
    fmt.Println("I am a high student!")
    fmt.Printf("%+v\n", highschStu)
}

func main() {
    var stuGroup = [2]StudentInfo{
        HighschStudent{"高三", "李明", 17},
        CollegeStudent{"经济学", "于敏", 19},
    }
    for index, student := range stuGroup {
        fmt.Printf("NO.%d\n", index+1)
        student.report()
    }
}
```

- 接口是方法集合，类型**隐式实现**接口：只要实现了 `report()`，就可放进 `[2]StudentInfo`；
- 方法接收者写在函数名前的括号里：`(highschStu HighschStudent)` 是值接收者，`(t *MyContract)` 是指针接收者；
- `new(Student)` 返回 `*Student`，不能直接赋给 `Student` 变量——所以 `var stu1 Student = new(Student)` 是错的；
- 数组字面量 `[4]float32{a, b, c, d, e}` 元素个数超过长度 4，编译器报错；`[...]float32{...}` 让编译器推断长度；
- 切片 `[]int{1,2,3}`、数组 `[5]int{}`、映射 `map[string]int{}` 是三种不同容器；
- `for index, student := range stuGroup` 同时拿到下标与元素；只要值时写 `for _, v := range`。

## 三、循环、切片与命令

- 数组定长：`[4]float32`；切片不定长：`[]int`，用 `append` 扩容；映射：`map[K]V`，取值 `v, ok := m[k]`。
- `strconv.Atoi` 把字符串转整数，返回 `(int, error)`；`fmt.Sprintf` 拼错误信息；错误处理是 `if err != nil { return ... }`。
- 编译：`go build abc.go` 生成可执行文件；直接运行：`go run abc.go`；格式化：`gofmt`；模块：`go mod init`。
- 检查安装：题库填 `go`（直接输入会打印帮助并确认命令可用）；实际工程常用 `go version` 看版本。
- 区块链结构可以用 Go 的数组、切片、`map` 表达（如 `map[string]string` 存账本）；不能用「集合」「列表」这类没有内置类型的说法替代数组/map。

## 四、Fabric 链码接口

Fabric 链码（Chaincode）用 Go 写时，核心是 `shim` 包与 `ChaincodeStubInterface`：

| API | 作用 | 出现位置 |
| --- | --- | --- |
| `stub.GetStringArgs()` | 取 Init 参数列表 | `Init` 填空题 |
| `stub.GetFunctionAndParameters()` | 取 `Invoke` 的函数名与参数 | `Invoke` 入口 |
| `stub.PutState(key, value)` | 写键值到世界状态 | 设备管理 `add` |
| `stub.GetState(key)` | 读键值 | 查询余额/设备 |
| `stub.GetHistoryForKey(key)` | 取某键的历史变更 | 设备使用追溯 |
| `stub.GetTxTimestamp()` | 取交易时间戳 | Go 合约 |
| `shim.Success(payload)` | 返回成功与字节数组 | 返回查询结果 |
| `shim.Error(msg)` | 返回错误 | 参数错误、校验失败 |

**三个方法签名要背下来**：

```go
func (t *MyContract) Init(stub shim.ChaincodeStubInterface) peer.Response
func (t *MyContract) Invoke(stub shim.ChaincodeStubInterface) peer.Response
func (t *SimpleChaincode) invoke(stub shim.ChaincodeStubInterface, args []string) pb.Response
```

- `Init`：链码初始化和升级时调用，参数用 `stub.GetStringArgs()` 取；
- `Invoke`：交易入口，先 `function, args := stub.GetFunctionAndParameters()`，再按 `function` 分发到 `get`/`set` 等方法；
- `get`：参数长度为 1 时取 `key := args[0]`，调 `stub.GetState(key)` 读值；
- `add`：`err = stub.PutState(args[0], []byte(rs))` 写值，失败 `return shim.Error(err.Error())`；
- 设备追溯：`resultsIterator, err := stub.GetHistoryForKey(args[0])`，循环 `queryResponse, err := resultsIterator.Next()`，输出 `queryResponse.TxId` 与 `string(queryResponse.Value)`。

`strconv.Atoi(args[0])` 把字符串参数转整数；`stub.PutState(args[0], []byte(rs))` 存储拼好的 `编号-名称-用户编号-用户名-日期`；`fmt.Sprintf` 与 `shim.Error` 组合返回错误。

## 五、题目区块

### 单选题

1. Go 语言中行结束符是（ ）。A.分号 B.空格 C.直接回车 D.句号 → **C**。Go 以换行结束语句，编译器自动补分号。
2. 以下选项中不符合 Go 语言变量命名规则的是（ ）。A.Boy B.struct C._Name D.CarNum → **B**。`struct` 是关键字。
3. 变型：不符合命名规则的是（ ）。A.NO1 B.1Note C.Book_name D.Test2 → **B**。不能以数字开头。
4. 以下选项中符合 Go 语言变量命名规则的是（ ）。A.if B.Address_123 C.Key-value D.peer.Response → **B**。
5. 在 Go 语言中，下列初始化变量语句不正确的是（ ）。A.`var i, j int = 1, 2` B.`var i, j = 1, 2` C.`i, j := 1, 2` D.`i, j = 1, 2` → **D**。没有声明不能赋值。
6. 下列初始化变量语句不正确的是（ ）。A.`var txt1, txt2 string = "go", "python"` B.`var txt1, txt2 = "go", "python"` C.`var balance = [4]float32{1000.0, 2.0, 3.4, 7.0, 50.0}` D.`var balance = [...]float32{1000.0, 2.0, 3.4, 7.0, 50.0}` → **C**。长度 4 的数组放了 5 个值。
7. 下列初始化变量语句不正确的是（ ）。A.`var a, b = "go", 1` B.`var stu1 Student = new(Student)` C.`var nums = []int{1, 2, 3, 4, 5}` D.`var nums = [...]int{1, 2, 3, 4, 5}` → **B**。`new(Student)` 返回 `*Student`。
8. 以下哪种技术可以用来在电脑上模拟区块链节点（ ）。→ **Docker**（属于 [[10-工程实践与跨链]]）。
9. 在 Go 语言中，`Invoke` 函数是否可以实现调用功能（ ）。A.是 B.否 → **A**。
10. Go 程序的起点是（ ）函数。→ **`main`**。

### 多选题

1. 在 Go 语言中，可以使用（ ）定义区块链结构。A.数组 B.map C.集合 D.列表 → **AB**。
2. Go 语言中首字母大小写的作用：大写为 ______，小写为 ______。→ **可见（导出）、包内可见**。
3. 以下属于 Go 关键字的是（ ）。→ `if`、`struct`、`for`、`range`、`package`、`func`、`map` 等。

### 填空题

1. Go 语言使用 ______ 定义变量。→ **`var`**。
2. Go 程序的起点是 ______ 函数。→ **`main`**。
3. 保存在 `abc.go` 中的代码，执行 ______ 命令可编译为可执行文件。→ **`go build abc.go`**。
4. Go 语言完成后，在命令行键入 ______ 可以检查安装效果。→ **`go`**（工程中亦可用 `go version`）。
5. Go 语言使用首字母大小写决定常量、变量、类型、接口、结构或函数的可见性，其中大写为 ______。→ **可见（导出）**。
6. Go 中判断字符串能否转整数的函数是 ______。→ **`strconv.Atoi`**。

### 程序填空题与调试题

7. （15A）补全链码 `Init` 接口：
```go
func ① (stub shim.ChaincodeStubInterface) peer.Response {
    args := ②
    if len(args) != 2 {
        return shim.Error("Incorrect arguments. Expecting a key and a value")
    }
    _, err := strconv.Atoi(args[1])
    if err != nil {
        return shim.Error("Expecting integer value for state")
    }
    err = ③(args[0], []byte(args[1]))
    if err != nil {
        return shim.Error(fmt.Sprintf("Failed to create state: %s", args[0]))
    }
    return shim.Success(nil)
}
```
答案：① `(t *MyContract) Init`；② `stub.GetStringArgs()`；③ `stub.PutState`。

8. （15B）补全链码 `Invoke` 入口：
```go
func ① (stub shim.ChaincodeStubInterface) peer.Response {
    args := ②
    function := args[0]
    if function == "get" {
        return t.get(stub, args)
    } else if function == "set" {
        return t.set(stub, args)
    }
    return ③("Invalid invoke function name. Expecting \"get\" \"set\" \"delete\"")
}
```
答案：① `(t *MyContract) Invoke`；② `stub.GetFunctionAndParameters()`；③ `shim.Error`。

9. （15C）补全 `get` 方法：
```go
func (t *MyContract) Invoke(stub shim.ChaincodeStubInterface) peer.Response {
    function, args := stub.GetFunctionAndParameters()
    if function == "get" {
        return ①
    }
    return shim.Error("Invalid invoke function name. Expecting \"get\" ")
}
func (t *MyContract) get(stub shim.ChaincodeStubInterface, args []string) peer.Response {
    if len(args) != 1 {
        return shim.Error("Incorrect arguments. Expecting a key ")
    }
    key := ②
    valBytes, err := ③
    if err != nil {
        return shim.Error(fmt.Sprintf("Fail to get state: %s", key))
    }
    if valBytes == nil {
        return shim.Error(fmt.Sprintf("Nil amount: %s.", key))
    }
    return shim.Success(valBytes)
}
```
答案：① `t.get(stub, args)`；② `args[0]`；③ `stub.GetState(key)`。

10. （16）用接口打印学生信息：
```go
type StudentInfo interface { report() }
type HighschStudent struct { grade string; name string; age int }
type CollegeStudent struct { major string; name string; age int }

① { fmt.Println("I am a high student!"); fmt.Printf("%+v\n", highschStu) }
② { fmt.Println("I am a college student!"); fmt.Printf("%+v\n", collegeStu) }
func main() {
    var stuGroup = [2]StudentInfo{HighschStudent{"高三", "李明", 17}, CollegeStudent{"经济学", "于敏", 19}}
    ③ {
        fmt.Printf("NO.%d\n", index+1)
        student.report()
    }
}
```
答案：① `func (highschStu HighschStudent) report()`；② `func (collegeStu CollegeStudent) report()`；③ `for index, student := range stuGroup`。

11. （Fabric 转账合约）`invoke` 中把 X 从 A 转给 B 的语句是 `Aval = Aval - X` 与 `③`：→ **`Bval = Bval + X`**；取时间戳用 `ts, err2 := ④`：→ **`stub.GetTxTimestamp()`**。

12. （设备使用追溯）补全两个 API：
```go
resultsIterator, err := ①            // 获取某设备编号的历史记录
...
queryResponse, err := ②              // 迭代下一条历史
```
答案：① `stub.GetHistoryForKey(args[0])`；② `resultsIterator.Next()`。写入设备记录的语句是 `err = stub.PutState(args[0], []byte(rs))`，其中 `rs = args[0]+"-"+args[1]+"-"+args[2]+"-"+args[3]+"-"+args[4]`。

13. （Fabric 命令）查询 `alice` 余额：`peer chaincode query -C $CHANNEL_NAME -n test_cc -c '{"Args":["query","alice"]}'`；其 Go 侧对应读取 `stub.GetState("alice")`。

14. Go 程序：`var s []int; s = append(s, 1, 2)` 后 `len(s)` 为 **2**；`m := map[string]int{}` 取值不存在时返回 **0 值（0）**，用 `v, ok := m["x"]` 判断是否存在。

## 六、代价与边界

Go 的取舍是**简单换显式**：没有隐式类型转换、未使用变量会编译失败、错误靠返回值逐个判断，代码啰嗦但可预测；切片共享底层数组，传参改元素会影响原切片，必要时用 `copy`；`new` 返回指针、`make` 返回初始化后的切片/映射/通道，这两个函数混用会直接编译报错。

Fabric 链码的边界在「确定性」：链码不能依赖随机数、当前时间（要取 `GetTxTimestamp`）、外部网络，否则不同节点执行结果不一致，背书失败；`mapping` 状态要按 key 逐个读写，做不到 SQL 式范围查询，复杂查询需链下索引或 CouchDB 富查询。

## 七、未解项与下一步

- 题库「检查安装效果」填 `go`，实际终端输入 `go` 只显示帮助，输入 `go version` 才显示版本；考试按题库填 `go`。
- 题库 `var stu1 Student = new(Student)` 被判错，原因是 `new` 返回 `*Student`；若把变量声明成 `var stu1 *Student = new(Student)` 则合法。
- `[4]float32{...5 个值}` 被判错是数组长度与元素数不一致；`[...]float32{5 个值}` 合法。
- 设备管理题中 `GetHistoryForKey` 返回的迭代器要用 `defer resultsIterator.Close()` 关闭；题库代码已给出，答题时不要漏。
- 下一步：读 [[09-Hyperledger-Fabric与链码]] 梳理节点角色与交易流程；读 [[编程语言-Solidity]] 应对 Solidity 题；用 [[真题卷-2025-区块链技术及应用#五、编程题 3 题]] 自测。
