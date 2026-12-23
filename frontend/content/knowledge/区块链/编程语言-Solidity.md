# Solidity 语言：合约骨架、存储与 ERC-20

> 一句判断：Solidity 题只考三件事——谁能调用（权限修饰器）、变量存在哪（`storage` / `memory`）、代币是否照 ERC-20 规矩来；把这三件事拆开，改错与填空都是同一套动作。

试卷里的 Solidity 题集中在三种形态：给一段可编译合约填 5 个空、给一段业务合约改 5 处错、按注释写一个完整合约。它们都用同一套骨架：`pragma` 定版本，`contract` 包状态，构造函数设权限，`mapping` 记账，`require` 守门，`event` 留日志。

## 一、合约的最小骨架

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Demo {
    address public owner;
    mapping(address => uint256) public balances;

    constructor() {
        owner = msg.sender;
    }

    function setBalance(address who, uint256 amount) external {
        require(msg.sender == owner, "Not owner");
        balances[who] = amount;
    }
}
```

| 部分 | 作用 | 版本差异 |
| --- | --- | --- |
| `pragma solidity ^0.4.24` | 指定编译器版本范围 | `^0.4.24` 表示 0.4.24 到 0.5.0 之前 |
| `contract X {}` | 合约声明 | 文件名、合约名、函数名会被题目直接问 |
| `constructor()` | 部署时执行一次 | 0.4.x 写作 `function X()`；0.5+ 用 `constructor()` |
| `address public owner` | 状态变量 + 自动 getter | `public` 生成外部可读函数 |
| `msg.sender` | 当前调用者地址 | 构造函数里就是部署者 |
| `require(cond, "msg")` | 条件不满足则回滚 | 0.4.x 可用 `throw`；现代用 `require`/`revert` |

题库常考：`pragma solidity ^0.4.24;` 第一行的数字表示**编译器版本 0.4.24**；合约名是 `MyContract`，函数名是 `mutiply`。检查编译器是否安装用 `solc --version`。

## 二、状态变量与存储位置

Solidity 有四种数据位置，考试主要考三个：

| 位置 | 生命周期 | 典型场景 |
| --- | --- | --- |
| `storage` | 永久写入链上，昂贵 | 状态变量；合约的持久状态 |
| `memory` | 函数调用期间存在，用完释放 | 函数参数、返回的数组/字符串 |
| `calldata` | 外部调用输入，只读 | `external` 函数的引用类型参数 |
| `stack` | 局部值类型 | `uint`、`bool`、`address` |

- 状态变量（合约级）默认在 `storage`：`uint count;`、`uint[] totalPoints;`、`address public minter;` 都是存储变量。
- 函数内的局部引用变量在 0.4.x 中默认是 `storage` 指针；显式写 `memory` 才在内存：`uint[] memory memoryArr;`。
- `uint[] pointer = totalPoints;` 是存储指针，改 `pointer` 会改状态；现代 Solidity 要求局部引用变量显式写 `storage` 或 `memory`。
- `public` 状态变量会自动生成 getter，外部可直接读；`private` 只是对其他合约不可见，链上数据仍可被节点读取。
- `mapping` 不能遍历、不能返回全部键；要按地址查列表，需另维护 `address[]` 辅助数组（捐赠合约题的关键）。
- `mapping(address => bool) private _acl;` 是地址到布尔值的权限表；嵌套 mapping 可表示「捐赠者 → 受赠者 → 记录」。
- 结构体 `struct` 可把 `amount`、`isVerified` 打包；`bool` 默认 `false`，`uint` 默认 `0`，`address` 默认 `address(0)`。

## 三、修饰器、事件与错误处理

**修饰器（modifier）**把「先检查再执行」抽出来复用：

```solidity
modifier onlyOwner() {
    require(msg.sender == _owner, "Not owner");
    _;
}

modifier auth() {
    require(msg.sender == _owner || _acl[msg.sender], "Not authenticated");
    _;
}

function allow(address addr) public onlyOwner {
    _acl[addr] = true;
}
```

- `_;` 是占位符，表示被修饰函数体插入的位置；没有 `_` 修饰器不会执行函数体。
- `onlyOwner` 校验 `msg.sender == owner`；`auth` 校验「拥有者或白名单」；`onlyLibrarian` 校验 `librarians[msg.sender]`。
- 函数可见性：`public` 内外都可调、`external` 仅外部可调、`internal` 仅本合约及子合约、`private` 仅本合约。状态变量可用 `public` 生成 getter。
- 状态可变性：`view` 只读不改状态（旧写法 `constant`），`pure` 连状态都不读，`payable` 可接收 ETH。
- **事件**：`event Transfer(address indexed from, address indexed to, uint256 value);`，触发用 `emit Transfer(from, to, amount);`（0.4.21 之前直接 `Transfer(...)`）。参数必须与声明一致，少了 `amount` 会编译失败且链上日志缺金额。
- **错误处理**：`require` 用于输入/权限校验并退回剩余 Gas；`revert` 用于复杂条件；`assert` 用于内部不变式。0.8+ 还有自定义 `error`。
- **重入防护**：先改状态（`balances[msg.sender] -= amount`），再外部调用/转账；即 Checks-Effects-Interactions。不要用 `tx.origin` 做权限判断。
- **零地址校验**：`require(addr != address(0), "zero address")`，防止把资产/权限交给黑洞地址。
- **算术**：0.8 之前 `uint` 会溢出回绕，需 `SafeMath` 或先检查；0.8+ 默认检查溢出并 revert。

## 四、ERC-20 的必查点

`ERC-20` 是同质化代币标准，真题改错题围绕五个点：

| 检查点 | 错误写法 | 正确写法 |
| --- | --- | --- |
| `decimals` 可见性 | `uint8 decimals = 18;` | `uint8 public decimals = 18;` |
| 构造函数初始余额 | `balanceOf[msg.sender] += initialSupply;` | `= initialSupply;` |
| `transfer` 返回值 | 无返回值声明与 `return true` | `returns (bool)` 并 `return true;` |
| `Transfer` 事件参数 | `emit Transfer(msg.sender, to);` | `emit Transfer(msg.sender, to, amount);` |
| `transferFrom` 余额校验 | 校验 `balanceOf[msg.sender]` | 校验 `balanceOf[from]`，并扣减 `allowance[from][msg.sender]` |

补充规则：

- `transferFrom(from, to, amount)` 的授权人是 `from`，调用者是 `msg.sender`（spender）；应同时满足 `allowance[from][msg.sender] >= amount` 与 `balanceOf[from] >= amount`。
- `approve` 有竞态风险（先改授权再被抢先花费），生产常用 `increaseAllowance`/`decreaseAllowance` 或先归零。
- 代币总量、余额、授权都用 `uint256`；事件参数常加 `indexed` 便于检索。
- 标准接口：`totalSupply()`、`balanceOf(address)`、`transfer(address,uint256)`、`allowance(address,address)`、`approve(address,uint256)`、`transferFrom(address,address,uint256)`，以及 `Transfer`、`Approval` 事件。

## 五、三类编程题的解法

**1. 程序填空（Token / LibraryBook）**：先找对称结构——发行对余额加，转账对余额减；再找权限点——发行只能 `issuer`，归还只能已借出；最后补状态重置——归还后 `isBorrowed=false`、`borrowTime=0`。

**2. 程序改错（ERC-20）**：按「可见性 → 构造函数 → 返回值 → 事件参数 → 校验对象」五项过一遍，基本就是五处错误。改错时只改错行，保留其余部分。

**3. 编写合约（DonationContract）**：按注释逐条落成状态变量、修饰器、函数；mapping 不能直接遍历，要额外维护 `address[]`；查询返回两个并行数组；管理员变更只允许 owner。

真题的 `DonationContract` 需求：状态变量记录捐赠者→受赠者→（金额、是否审核），管理员地址、合约拥有者、累计总额；`addDonation` 只允许捐赠者本人、校验非零地址与金额；`verifyDonation` 只允许管理员且不可重复审核；`queryDonation` 任何人可查；`updateManager` 只允许 owner；`getTotalDonated` 任何人可查。

## 六、题目区块

### 程序填空题

1. 以下是一个简略的代币合约，实现代币发行、转账，请补全代码。
```solidity
contract Token {
    address issuer;
    mapping (address => uint) balances;
    function Token() { issuer = msg.sender; }
    function issue(address account, uint amount) {
        if (    ①    ) throw;
        ②    ;
    }
    function transfer(address to, uint amount) {
        if (    ③    ) throw;
        balances[msg.sender] -= amount;
        ④    ;
    }
    function getBalance(address account) constant returns (uint) {
        return     ⑤    ;
    }
}
```
答案：① `msg.sender != issuer`；② `balances[account] += amount`；③ `balances[msg.sender] < amount`；④ `balances[to] += amount`；⑤ `balances[account]`。
解析：发行权只给部署者；转账先校验余额再扣减、再加到收款人；查询直接返回映射值。

2. 阅读 `Coin` 合约（0.4.16）并说明空白处：
```solidity
function Coin() public { minter = msg.sender; }
function mint(address receiver, uint amount) public {
    if (msg.sender != minter) return;
    balances[receiver] += amount;
}
function send(address receiver, uint amount) public {
    if (balances[msg.sender] < amount) return;
    balances[msg.sender] -= amount;
    balances[receiver] += amount;
    Sent(msg.sender, receiver, amount);
}
```
要点：`minter` 是部署者；`mint` 只允许 `minter` 调用；`send` 先校验余额，再更新余额并触发 `Sent` 事件；`Coin()` 是 0.4.x 的构造函数写法。

3. 权限合约 `Authentication`（0.6.6）：变量与修饰器填空。
```solidity
address public _owner;
mapping(address => ①) private _acl;

constructor() public { _owner = msg.sender; }

modifier onlyOwner() {
    ②
    _;
}
modifier auth() {
    ③
    _;
}
function allow(address addr) public onlyOwner { ④ }
function deny(address addr) public onlyOwner { ⑤ }
```
答案：① `bool`；② `require(msg.sender == _owner, "Not owner");`；③ `require(msg.sender == _owner || _acl[msg.sender] == true, "Not authenticated");`；④ `_acl[addr] = true;`；⑤ `_acl[addr] = false;`。
解析：`onlyOwner` 判断调用者是部署者；`auth` 判断「拥有者或被授权地址」；`allow`/`deny` 改白名单，且都只允许 owner 调用。

4. `LibraryBookManagement`（真题程序填空）五处空白：
```solidity
struct Book {
    uint256 bookId;
    string bookName;
    ①            // 借阅状态：true 已借出，false 在馆
    uint256 borrowTime;
}
constructor() { ②    ; librarians[msg.sender] = true; }
function handleBookReturn(uint256 _bookId) public onlyLibrarian {
    require(③, "Book is not borrowed");
    borrowRecords[_bookId].isReturned = true;
    ④    ;
}
modifier onlyLibrarian() {
    ⑤
    _;
}
```
答案：① `bool isBorrowed;`；② `contractOwner = msg.sender;`；③ `books[_bookId].isBorrowed == true`；④ `books[_bookId].isBorrowed = false; books[_bookId].borrowTime = 0;`；⑤ `require(librarians[msg.sender] == true, "Only librarian can call");`。

### 程序改错题（真题 ERC-20）

5. `FaultyERC20Logic` 的 5 处错误：① `decimals` 缺 `public`；② 构造函数 `balanceOf[msg.sender] += initialSupply;` 应改为 `=`；③ `transfer` 缺 `returns (bool)` 与 `return true;`；④ `emit Transfer(msg.sender, to);` 缺 `amount`；⑤ `transferFrom` 里校验 `balanceOf[msg.sender]` 应改为 `balanceOf[from]`。逐条原因见本篇第四节表格。

### 单选题与阅读题

6. `pragma solidity ^0.4.24; contract MyContract { uint storedData; function mutiply(uint a) returns (uint result) { storedData = a; return a*3; } }`：第一行数字代表 **编译器版本 0.4.24**；合约名 `MyContract`；函数名 `mutiply`。
7. 在 `contract MyContract { address public minter; uint count; uint[] totalPoints; function localVars(){ uint[] localArr; uint[] memory memoryArr; uint[] pointer = totalPoints; } }` 中：存储变量是 **`count`、`localArr`、`pointer`**；内存变量是 **`memoryArr`**；可从合约外部直接访问的是 **`minter`**（`public`）。
8. 以太坊中不是智能合约编程语言的是 **Java**；属于的是 **Solidity、Serpent、LLL**（现代还有 Vyper）。
9. 检查 Solidity 是否安装成功：**`solc --version`**。
10. `pragma solidity ^0.6.6;` 的最低编译器版本是 **0.6.6**。
11. 合约中 `mapping(address => bool) private _acl;` 的 `private` 表示 **仅本合约可访问**，不会让链上数据对外部节点不可见。
12. `constructor()` 与旧式 `function Token()` 的关系：**0.4.x 用同名函数作构造函数，0.5+ 统一用 `constructor()`**；构造函数只执行一次。
13. `require` 与 `assert` 的区别：**`require` 用于输入与权限校验、失败退回剩余 Gas；`assert` 用于内部不变式**。
14. `transfer` 与 `transferFrom` 的区别：**`transfer` 花自己的余额；`transferFrom` 花 `from` 的余额并消耗 `msg.sender` 的授权额度**。
15. `emit Transfer(from, to, amount);` 的作用是 **触发事件、写入日志**，不改变状态；事件参数必须与 `event` 声明一致。
16. `queryDonation` 若返回「受赠者地址列表 + 金额列表」，需要 **在状态变量区维护 `mapping(address => address[])` 并在 `addDonation` 时 push**；不能直接遍历 `mapping`。

### 真题编程题入口

17. 程序改错 `FaultyERC20Logic`、程序编写 `DonationContract`、程序填空 `LibraryBookManagement` 的完整题干与解析，见 [[真题卷-2025-区块链技术及应用#五、编程题 3 题]]。

## 七、代价与边界

Solidity 的每个设计都在换成本：`storage` 写入最贵（新增一个存储槽约 2 万 Gas，修改约 5 千），所以能放 `memory` 的临时数组不要写回链上；`require` 字符串会占字节码与 Gas，长错误信息要克制；合约代码不可修改，安全审计必须在部署前完成；`mapping` 不能遍历，为了查询方便加的辅助数组会同步增加写入成本。

版本差异也是实打实的坑：0.4.x 的 `throw`、`constant`、同名构造函数、默认 `storage` 指针，到 0.8 已全部变化；0.8 默认检查溢出。题目给 `pragma ^0.4.x` 就按旧语法答，给 `^0.8.x` 就用 `constructor`、`view`、`emit` 与检查算术。

## 八、未解项与下一步

- 题库 `Token` 合约使用 `throw` 与 `constant`，属于 0.4.x 语法；现代 Solidity 会报错，考试按题面版本作答。
- `DonationContract` 的参考答案在 `queryDonation` 里把 `mapping` 声明写进了函数体、并在 `return` 后继续写逻辑，属于不可编译的示意代码。正确做法：在状态变量区声明 `mapping(address => address[]) public donatorRecipients;`，`addDonation` 时 `donatorRecipients[msg.sender].push(recipient);`，查询时遍历该数组返回金额；未找到则返回空数组。
- 「合约地址由创建者地址 + nonce 计算」属于以太坊规则，已在 [[08-以太坊与智能合约]] 展开；Solidity 本身不负责生成地址。
- 下一步：读 [[08-以太坊与智能合约]] 补 EVM、Gas、MPT；读 [[编程语言-Go]] 准备链码题；做一遍 [[真题卷-2025-区块链技术及应用#五、编程题 3 题]] 的三道题。
