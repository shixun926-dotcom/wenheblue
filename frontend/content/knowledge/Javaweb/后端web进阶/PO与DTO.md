## 目录

- [[#一、为什么要把数据对象拆开]]
- [[#二、PO（Persistent Object）—— 持久化对象]]
    - [[#1. 基本含义]]
    - [[#2. 主要作用]]
    - [[#3. 使用场景]]
    - [[#4. 主要特点]]
    - [[#5. 常见别名]]
- [[#三、DTO（Data Transfer Object）—— 数据传输对象]]
    - [[#2. 两个方向，两种 DTO]]
    - [[#3. 主要作用（一）：接收前端请求参数]]
    - [[#4. 主要作用（二）：向前端返回数据]]
    - [[#5. 使用场景]]
    - [[#6. 主要特点]]
    - [[#7. 补充：现代写法可以用 record]]
- [[#四、PO 与 DTO 的核心区别]]
    - [[#一个直观的理解方式]]
    - [[#附：常见数据对象全景]]
- [[#五、数据在各层之间的流转]]
    - [[#1. 整体链路]]
    - [[#2. DTO 转 PO]]
    - [[#3. PO 转 DTO（VO）]]
    - [[#4. 转换工具对比]]
- [[#六、实际项目中的注意事项]]
    - [[#1. 不要直接把 PO 返回给前端]]
    - [[#2. 也不要用 PO 直接接收请求参数]]
    - [[#3. DTO 不等于数据校验，但可以承载校验]]
    - [[#4. 更新操作尤其要区分 DTO 与 PO]]
    - [[#5. 包结构约定]]
- [[#七、完整示例：一条链路三种对象]]
- [[#八、易错点清单]]
- [[#九、总结]]
- [[#相关笔记]]

---

> 在 Java 后端开发中，PO 与 DTO 都是常见的数据对象：它们通常不包含复杂业务逻辑，只承担不同场景下的**数据承载、传输与组织**职责。
> 两者的字段可能高度重合，但**设计目的、使用场景与生命周期并不相同**。
>
> 一句话结论：**数据库怎么存是一回事，业务需要什么数据是另一回事。不要让数据库实体直接决定接口的数据结构。**

---

## 一、为什么要把数据对象拆开

同一个"用户"，在不同环节扮演的角色并不相同：

| 环节 | 需要的数据 | 不该出现的数据 |
|---|---|---|
| 数据库表 | id、username、password(密文)、phone、create_time… | 无 |
| 注册接口入参 | username、password、confirmPassword | id、create_time、status |
| 个人主页返回 | id、username、avatar | password、phone、内部状态 |

若所有环节共用一个类，就会产生三个问题：

1. **敏感字段外泄**：`password` 随对象一起序列化返回前端；
2. **接口与表强耦合**：表结构一变，接口契约被迫改变；
3. **越权赋值**：前端可在请求体里伪造 `id`、`status`、`role` 等字段，直接写库。

因此引入分层数据对象：**PO 面向数据库，DTO 面向传输，二者由 Service 层负责转换。**

---

## 二、PO（Persistent Object）—— 持久化对象

### 1. 基本含义

PO 全称 **Persistent Object**，即持久化对象。

它是与数据库表结构相对应的 Java 实体类，用于描述数据库中的**一条记录**。通常一张表对应一个 PO 类，表中字段对应 PO 的属性。

### 2. 主要作用

PO 的核心职责是承载数据库数据，实现 **Java 对象 ↔ 数据库记录** 的映射。

例如数据库中存在一张 `user` 表：

```sql
CREATE TABLE user (
    id          BIGINT PRIMARY KEY AUTO_INCREMENT,
    username    VARCHAR(50)  NOT NULL,
    password    VARCHAR(100) NOT NULL,
    status      TINYINT      DEFAULT 1,
    create_time DATETIME,
    update_time DATETIME
);
```

则对应的 `UserPO`：

```java
@Data
public class UserPO {

    private Long id;

    private String username;

    private String password;

    private Integer status;

    private LocalDateTime createTime;

    private LocalDateTime updateTime;
}
```

通过 MyBatis 等持久层框架，SQL 查询结果可自动映射为 `UserPO`，`UserPO` 的属性也可作为 SQL 参数传入。

### 3. 使用场景

PO 主要用于**数据访问层（Mapper / DAO）**，常见场景：

- **查询**：将结果集映射为 PO 对象；
- **新增**：将 PO 属性作为 `INSERT` 参数；
- **更新**：按 PO 中的主键与字段更新记录；
- **删除**：按 PO 中的主键等信息执行删除。

### 4. 主要特点

1. **与表结构强关联**：字段通常与数据库列一一对应；
2. **侧重数据承载**：不应承担复杂业务逻辑；
3. **面向持久层**：主要在 Mapper、Service 内部流转；
4. **可能含敏感字段**：如密码、内部状态、权限标识，**不可未经处理直接返回前端**。

> **注意**：PO 并不意味着必须与数据库字段绝对一一对应。实际开发中，可根据 ORM 框架、关联查询等需求做少量调整（如增加 `@TableField(exist = false)` 的关联对象）。但**方向始终是"贴近表"，而不是"贴近接口"**。

### 5. 常见别名

不同团队/框架对"与表对应的实体类"命名不一，语义基本等价：

| 命名 | 全称 | 说明 |
|---|---|---|
| PO | Persistent Object | 强调持久化，常见于国内教程与阿里系规范 |
| Entity | — | JPA / Hibernate 体系的标准叫法 |
| DO | Data Object | 阿里《Java 开发手册》用语，与 PO 基本同义 |

本文统一使用 **PO**。

---

## 三、DTO（Data Transfer Object）—— 数据传输对象

### 1. 基本含义

DTO 全称 **Data Transfer Object**，即数据传输对象。

它专门用于**不同层或不同系统之间传输数据**。与 PO 不同，DTO 不要求遵循表结构，而是**根据业务/接口需求设计字段**。

### 2. 两个方向，两种 DTO

工程实践中，按数据流向进一步区分为两类，这是最容易混淆的地方：

| 方向 | 常见命名 | 职责 | 典型示例 |
|---|---|---|---|
| 前端 → 后端 | `XxxDTO`、`XxxRequest`、`XxxParam` | 接收请求参数，配合校验注解 | `UserRegisterDTO` |
| 后端 → 前端 | `XxxVO`、`XxxResponse` | 组织响应数据，裁剪敏感字段 | `UserInfoVO` |

> 严格来说，返回给前端的对象常称 **VO（View Object）**，但很多项目统一叫 DTO。**叫法可以统一，职责不能混同**——入参与出参应当是**两个独立的类**，否则又会把"该收的"和"该给的"字段耦合在一起。

### 3. 主要作用（一）：接收前端请求参数

用户注册时，前端提交：

```json
{
    "username": "zhangsan",
    "password": "123456",
    "confirmPassword": "123456"
}
```

定义 `UserRegisterDTO`：

```java
@Data
public class UserRegisterDTO {

    private String username;

    private String password;

    private String confirmPassword;
}
```

Controller 接收：

```java
@PostMapping("/register")
public Result<Void> register(@RequestBody UserRegisterDTO dto) {
    userService.register(dto);
    return Result.success();
}
```

**好处**：只接收注册业务真正需要的参数，前端无法通过请求体注入 `id`、`status` 等非预期字段。

### 4. 主要作用（二）：向前端返回数据

假设 `user` 表包含 `id、username、password、phone、email、status、createTime、updateTime`，而个人主页只需展示 **ID、用户名、头像**。

定义 `UserInfoVO`：

```java
@Data
public class UserInfoVO {

    private Long id;

    private String username;

    private String avatar;
}
```

Service 层组装后交给 Controller 返回，避免无关字段与敏感字段外泄，接口结构也更清晰。

### 5. 使用场景

- **接收前端参数**：注册、登录、修改信息、创建订单等；
- **返回前端数据**：用户信息、商品详情、订单列表等响应；
- **跨层传递**：Controller ↔ Service 之间传递业务数据；
- **跨服务通信**：微服务间通过 DTO 定义接口契约，隔离内部领域模型。

### 6. 主要特点

1. **面向业务需求**：按接口/场景灵活定义字段；
2. **结构灵活**：不必与表结构一致；
3. **可裁剪**：只保留必要字段，天然具备脱敏能力；
4. **支持组合**：可将多个 PO（甚至多表关联结果）拼装为一个 DTO；
5. **降低耦合**：表结构变化时，接口契约不一定需要同步变动。

> **注意**：DTO 只负责数据传输与组织，**不承载复杂业务逻辑**。校验规则可以用注解声明，但涉及状态机、权限判断等逻辑，仍应放在 Service 层。

### 7. 补充：现代写法可以用 record

若 DTO 只在一次请求内使用、无需可变性，Java 17 的 `record` 是更简洁的选择：

```java
public record UserRegisterDTO(
        String username,
        String password,
        String confirmPassword) {
}
```

`record` 天然不可变、自带 `equals/hashCode/toString`，适合响应 DTO；但**入参 DTO 需注意**：Jackson 反序列化 `record` 依赖构造器参数名（需编译保留 `-parameters`），且部分框架兼容性略逊于普通 POJO，团队内需统一约定。

---

## 四、PO 与 DTO 的核心区别

| 对比维度 | PO | DTO |
|---|---|---|
| 英文全称 | Persistent Object | Data Transfer Object |
| 中文名称 | 持久化对象 | 数据传输对象 |
| 核心目的 | 描述并承载数据库数据 | 传输业务所需数据 |
| 设计依据 | 数据库表结构 | 业务需求、接口契约 |
| 字段特点 | 通常对应表中列 | 按业务灵活组合、裁剪 |
| 使用位置 | Mapper / DAO 等持久层 | Controller、Service、接口交互 |
| 生命周期 | 与数据记录同寿，可长期存在 | 随一次请求/响应结束即销毁 |
| 可变性 | 通常可变（便于更新字段） | 常设计为不可变 |
| 是否含敏感字段 | 可能包含 | 只保留业务必要字段 |
| 与数据库的关系 | 直接关联 | 不要求关联 |
| 是否对外暴露 | **否**（内部模型） | **是**（接口契约） |

### 一个直观的理解方式

把两者理解为两种不同用途的"包装"：

- **PO**：数据库数据在 Java 程序中的表现形式；
- **DTO**：为满足某个具体业务需求，专门组织出来的传输形式。

例：从 `user` 表查出 `UserPO`，个人主页只需用户名和头像，于是抽取必要字段封装为 `UserInfoVO`。**两者描述的是同一个用户，但服务于不同的目的。**

### 附：常见数据对象全景

| 类型 | 全称 | 所在层 | 职责 |
|---|---|---|---|
| POJO | Plain Old Java Object | — | 统称，指不含特殊约束的普通 Java 对象 |
| PO / Entity / DO | Persistent Object | 持久层 | 与表结构对应 |
| DTO | Data Transfer Object | 层间 / 服务间 | 传输数据，隔离内部模型 |
| VO | View Object | 表现层 | 面向前端展示，裁剪字段 |
| BO | Business Object | 业务层 | 聚合多个 PO，承载业务语义 |
| Query | Query Object | 持久层入参 | 封装查询条件（分页、模糊搜索） |

> 小项目不必强行引入全部类型：**PO + 入参 DTO + 出参 VO 三件套已能覆盖绝大多数场景**，过度分层同样会增加维护成本。

---

## 五、数据在各层之间的流转

### 1. 整体链路

```mermaid
flowchart LR
    A[前端 / 客户端] -->|JSON| B[Controller]
    B -->|Request DTO| C[Service]
    C -->|PO| D[Mapper]
    D -->|SQL| E[(Database)]
    E -->|结果集| D
    D -->|PO| C
    C -->|Response VO| B
    B -->|JSON| A
```

文字版（写入流程）：

```text
前端
  │  发送注册请求（JSON）
  ▼
Controller   接收 UserRegisterDTO
  │
  ▼
Service      业务处理：校验 → DTO 转 PO
  │
  ▼
Mapper       执行 SQL
  │
  ▼
Database
```

查询流程方向相反：`Database → Mapper(UserPO) → Service(PO 转 VO) → Controller → 前端`。

### 2. DTO 转 PO

用户注册时，Service 收到 `UserRegisterDTO`，处理后转换为 `UserPO`：

```java
UserPO userPO = new UserPO();
userPO.setUsername(dto.getUsername());
userPO.setPassword(passwordEncoder.encode(dto.getPassword()));
userPO.setStatus(1);
userPO.setCreateTime(LocalDateTime.now());

userMapper.insert(userPO);
```

> **注意**：密码必须经安全处理（如 BCrypt）后再存储，**绝不落明文**；`confirmPassword` 属于校验字段，不应进入 PO。

### 3. PO 转 DTO（VO）

查询用户信息时，Mapper 返回 `UserPO`，Service 转换为 `UserInfoVO`：

```java
UserInfoVO vo = new UserInfoVO();
vo.setId(userPO.getId());
vo.setUsername(userPO.getUsername());
vo.setAvatar(userPO.getAvatar());
return vo;
```

Controller 最终返回的即是经过筛选的数据。

### 4. 转换工具对比

PO / DTO 数量增多后，手写 `set` 会产生大量样板代码。可选方案：

| 方案 | 原理 | 优点 | 缺点 |
|---|---|---|---|
| **手动 set** | 逐字段赋值 | 无依赖、逻辑完全可控、可顺便做加工 | 字段多时冗长 |
| **Spring `BeanUtils`** | 反射复制同名属性 | 一行代码、零依赖 | 浅拷贝、类型不一致时**静默跳过**、性能一般 |
| **MapStruct** | 编译期生成实现类 | 类型安全、编译期报错、性能接近手写、支持自定义映射 | 需引入注解处理器，构建配置略复杂 |
| **JSON 序列化互转** | 序列化再反序列化 | 写法短 | 性能差、易踩泛型与日期格式坑，**不推荐** |

**`BeanUtils` 的参数顺序陷阱**（高频踩坑）：

```java
// Spring：源在前，目标在后
BeanUtils.copyProperties(source, target);

// Apache Commons BeanUtils：目标在前，源在后（顺序相反！）
BeanUtils.copyProperties(target, source);
```

**MapStruct 示例**：

```java
@Mapper(componentModel = "spring")   // 注意：与 MyBatis 的 @Mapper 同名，需区分 import
public interface UserConverter {

    UserInfoVO toVO(UserPO po);

    UserPO toPO(UserRegisterDTO dto);

    List<UserInfoVO> toVOList(List<UserPO> poList);
}
```

编译后自动生成实现类，字段名不一致时可显式指定：

```java
@Mapping(source = "avatarUrl", target = "avatar")
UserInfoVO toVO(UserPO po);
```

> **选型建议**：字段少（≤5 个）直接手写；字段多且结构稳定用 MapStruct；临时脚本或过渡期可用 `BeanUtils`，但**必须确认类型兼容**，否则字段会"悄悄丢值"。

---

## 六、实际项目中的注意事项

### 1. 不要直接把 PO 返回给前端

```java
// 反例
@GetMapping("/user/info")
public UserPO getUserInfo() {
    return userMapper.selectById(1L);
}
```

风险：

- `password` 等敏感字段直接暴露；
- 数据库字段变化会连带改变接口结构，前端被动返工；
- 前端不需要的字段被一并返回，浪费带宽；
- 实体与接口强耦合，后续加缓存、脱敏、多端适配均无从下手。

推荐做法：

```java
@GetMapping("/user/info")
public Result<UserInfoVO> getUserInfo() {
    return Result.success(userService.getUserInfo());
}
```

由 Service 负责 PO → VO 的转换。

### 2. 也不要用 PO 直接接收请求参数

```java
// 反例：前端可伪造 status、id、role 等字段
@PostMapping("/user")
public Result<Void> add(@RequestBody UserPO po) {
    userMapper.insert(po);
}
```

这类写法是**批量赋值漏洞（Mass Assignment）**的典型来源。应使用入参 DTO，只声明允许前端提交的字段。

### 3. DTO 不等于数据校验，但可以承载校验

DTO 可以配合 Jakarta Bean Validation 注解声明参数约束：

```java
@Data
public class UserRegisterDTO {

    @NotBlank(message = "用户名不能为空")
    @Size(min = 5, max = 20, message = "用户名长度必须为 5 到 20 位")
    private String username;

    @NotBlank(message = "密码不能为空")
    @Size(min = 6, max = 20, message = "密码长度必须为 6 到 20 位")
    private String password;

    @NotBlank(message = "确认密码不能为空")
    private String confirmPassword;
}
```

Controller 通过 `@Valid` 触发校验：

```java
@PostMapping("/register")
public Result<Void> register(@Valid @RequestBody UserRegisterDTO dto) {
    userService.register(dto);
    return Result.success();
}
```

常用约束注解：

| 注解 | 作用 |
|---|---|
| `@NotNull` | 不能为 `null` |
| `@NotEmpty` | 字符串/集合不能为 `null` 且长度 > 0 |
| `@NotBlank` | 字符串不能为 `null` 且去除空白后长度 > 0 |
| `@Size(min, max)` | 长度/集合大小范围 |
| `@Min` / `@Max` | 数值范围 |
| `@Pattern(regexp)` | 正则匹配 |
| `@Email` | 邮箱格式 |
| `@Past` / `@Future` | 时间必须早于/晚于当前 |

校验失败会抛出 `MethodArgumentNotValidException`，需配合全局异常处理器统一返回，参见 [[十三、全局异常处理器]]。

> **边界**：注解适合表达"格式约束"；涉及唯一性、状态流转、权限等"业务约束"，仍应在 Service 层判断。参数校验通过 ≠ 业务合法。

### 4. 更新操作尤其要区分 DTO 与 PO

修改用户信息时，前端往往只提交部分字段。若把 DTO 直接转成 PO 做全量更新，未提交的字段会被写成 `null`：

```java
// 危险：nickname 未传时会被置空
UserPO po = new UserPO();
BeanUtils.copyProperties(dto, po);
userMapper.updateById(po);
```

处理方式：

1. **只更新非空字段**：MyBatis-Plus 的 `updateById` 默认忽略 `null`，但仍需关闭全局的 `update-strategy: always`；
2. **使用 UpdateDTO 明确字段范围**，配合 `LambdaUpdateWrapper` 显式设置待更新列；
3. **先查后改**：查出 PO → 用 DTO 覆盖允许修改的字段 → 更新，避免误清空。

### 5. 包结构约定

```text
com.example.user
├── controller      // 只用 DTO / VO，不出现 PO
├── service
│   └── impl        // 负责 PO ↔ DTO 转换
├── mapper          // 只处理 PO
└── model
    ├── po          // UserPO：与表对应
    ├── dto         // UserRegisterDTO：入参
    ├── vo          // UserInfoVO：出参
    └── query       // UserQuery：查询条件
```

**依赖方向**：`Controller → Service → Mapper → PO`，DTO 只在相邻层之间流动，**PO 不允许跨越 Controller 边界**。

---

## 七、完整示例：一条链路三种对象

```java
// ---------- Controller：只接触 DTO / VO ----------
@RestController
@RequestMapping("/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping
    public Result<Void> register(@Valid @RequestBody UserRegisterDTO dto) {
        userService.register(dto);
        return Result.success();
    }

    @GetMapping("/{id}")
    public Result<UserInfoVO> detail(@PathVariable Long id) {
        return Result.success(userService.getDetail(id));
    }
}

// ---------- Service：业务逻辑 + 对象转换 ----------
@Service
public class UserServiceImpl implements UserService {

    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    public UserServiceImpl(UserMapper userMapper, PasswordEncoder passwordEncoder) {
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void register(UserRegisterDTO dto) {
        // 1. 业务校验
        if (!dto.getPassword().equals(dto.getConfirmPassword())) {
            throw new BusinessException("两次输入的密码不一致");
        }
        if (userMapper.existsByUsername(dto.getUsername())) {
            throw new BusinessException("用户名已存在");
        }
        // 2. DTO → PO
        UserPO po = new UserPO();
        po.setUsername(dto.getUsername());
        po.setPassword(passwordEncoder.encode(dto.getPassword()));
        po.setStatus(1);
        po.setCreateTime(LocalDateTime.now());
        // 3. 落库
        userMapper.insert(po);
    }

    @Override
    public UserInfoVO getDetail(Long id) {
        UserPO po = userMapper.selectById(id);
        if (po == null) {
            throw new BusinessException("用户不存在");
        }
        // PO → VO
        UserInfoVO vo = new UserInfoVO();
        vo.setId(po.getId());
        vo.setUsername(po.getUsername());
        vo.setAvatar(po.getAvatar());
        return vo;
    }
}

// ---------- Mapper：只处理 PO ----------
@Mapper
public interface UserMapper {

    @Select("select * from user where username = #{username} limit 1")
    UserPO selectByUsername(String username);

    @Select("select count(1) from user where username = #{username}")
    boolean existsByUsername(String username);

    @Insert("insert into user(username, password, status, create_time) " +
            "values(#{username}, #{password}, #{status}, #{createTime})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    void insert(UserPO po);
}
```

---

## 八、易错点清单

| # | 易错点 | 后果 | 正确做法 |
|---|---|---|---|
| 1 | 用 PO 接收请求体 | 敏感字段被前端篡改（越权赋值） | 使用入参 DTO |
| 2 | 直接返回 PO | 密码等字段泄露、接口与表强耦合 | 返回 VO |
| 3 | 入参与出参共用一个 DTO | 字段职责混同，改入参影响出参 | 拆为 RequestDTO 与 VO |
| 4 | `BeanUtils` 参数顺序写反 | 复制为空，字段全是 `null` | Spring 是 (源, 目标) |
| 5 | 依赖 `BeanUtils` 强转不同类型 | 静默跳过，字段悄悄丢失 | 类型兼容或用 MapStruct |
| 6 | 全量更新时未处理 `null` | 未提交字段被清空 | 只更新非空字段 |
| 7 | PO 上用 `@Data` 且含集合属性 | `equals/hashCode` 语义不当、`toString` 递归 | 用 `@EqualsAndHashCode(of = "id")` |
| 8 | DTO 上只加校验注解就以为万事大吉 | 违反业务规则的数据入库 | 唯一性、状态等校验放 Service |

---

## 九、总结

| 对象 | 面向 | 一句话定位 |
|---|---|---|
| **PO** | 数据库 | 表结构在 Java 中的映射，只在持久层内部流转 |
| **DTO** | 业务 / 接口 | 按需组织的数据载体，隔离内部模型与外部契约 |

典型 Spring Boot 分层：

```text
Controller：接收 DTO，返回 VO
     │
     ▼
Service：处理业务逻辑，负责 PO ↔ DTO 转换
     │
     ▼
Mapper：操作数据库，只使用 PO
     │
     ▼
Database
```

**记忆口诀**：

- **PO**：数据库里的数据，在 Java 中的样子；
- **DTO**：为了这次业务传输，专门捏出来的样子。

核心思想：**分层不是形式主义，而是把"存储结构"与"接口契约"解耦**——任何一端变化，都不至于牵动整个系统。

---

## 相关笔记

- [[一、开发规范-开发模式]]
- [[十三、全局异常处理器]]
