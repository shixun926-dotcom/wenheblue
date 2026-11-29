# Maven 高级

## 目录

- [[#一、分模块开发]]
    - [[#1.1 什么是分模块开发]]
    - [[#1.2 为什么要分模块开发]]
    - [[#1.3 拆分策略一：按功能模块]]
    - [[#1.4 拆分策略二：按层]]
    - [[#1.5 拆分策略三：功能与层混合]]
    - [[#1.6 三种策略对比]]
    - [[#1.7 落地步骤与代价]]
- [[#二、继承]]
    - [[#2.1 继承的作用与写法]]
    - [[#2.2 三种打包方式的特点]]
    - [[#2.3 dependencyManagement 与 dependencies 的区别]]
    - [[#2.4 可继承与不可继承的元素]]
    - [[#2.5 父工程的定位与常见问题]]
- [[#三、聚合]]
    - [[#3.1 聚合的作用与写法]]
    - [[#3.2 构建顺序由谁决定]]
    - [[#3.3 继承与聚合的联系和区别]]
    - [[#3.4 工程结构的三种组织形态]]
- [[#四、私服]]
    - [[#4.1 私服解决什么问题]]
    - [[#4.2 依赖查找顺序]]
    - [[#4.3 Nexus 的三种仓库类型]]
    - [[#4.4 上传：从配置到 deploy]]
    - [[#4.5 下载：mirror 与 repositories]]
    - [[#4.6 snapshot 与 release 的差异]]
    - [[#4.7 完整验证流程]]
- [[#五、易错点清单]]
- [[#六、速查表与自测]]
    - [[#6.1 命令速查]]
    - [[#6.2 核心结论速查]]
    - [[#6.3 自测问题]]

---

> **核心结论**：分模块解决「代码怎么切」，继承解决「配置怎么复用」，聚合解决「多个模块怎么一次构建」，私服解决「构件在团队间怎么流通」。四者是一套完整工程化方案的不同切面，任何一环缺失都会在多人协作中暴露成本。

---

## 一、分模块开发

**本章目录**

- [[#1.1 什么是分模块开发]]
- [[#1.2 为什么要分模块开发]]
- [[#1.3 拆分策略一：按功能模块]]
- [[#1.4 拆分策略二：按层]]
- [[#1.5 拆分策略三：功能与层混合]]
- [[#1.6 三种策略对比]]
- [[#1.7 落地步骤与代价]]

### 1.1 什么是分模块开发

分模块开发指把一个 Maven 工程按业务边界或代码层次拆成多个**独立可构建的模块**，每个模块有自己的 `pom.xml` 与坐标（groupId + artifactId + version），模块之间通过坐标声明依赖。

拆分前后对照：

| 维度 | 单模块工程 | 分模块工程 |
| --- | --- | --- |
| 工程结构 | 一个 `pom.xml`，`src/main/java` 下按包分层 | 多个 `pom.xml`，每模块独立目录 |
| 跨模块引用 | 同包或跨包直接 import | 必须先在 pom 中声明依赖坐标 |
| 构建单位 | 整个工程 | 单个模块，或由聚合统一构建 |
| 复用方式 | 复制代码 | 引用模块坐标 |
| 协作隔离 | 所有人改同一工程，冲突频繁 | 按模块分工，冲突面收窄 |

关键认知：**拆分后模块之间是「依赖」关系，不是「包含」关系**。`tlias-web` 能调用 `tlias-service` 的类，前提是 `tlias-web` 的 pom 里声明了 `tlias-service` 坐标，且该模块已被安装到本地仓库（或私服）。

### 1.2 为什么要分模块开发

| 收益 | 具体表现 |
| --- | --- |
| 分工协作 | 按模块划分职责，多人并行开发时 Git 冲突集中在模块内部 |
| 代码复用 | 公共模块（工具类、通用返回体、异常处理）被多个项目引用，而非复制 |
| 增量构建 | 只改 `pojo` 模块时无需重编整个工程，CI 时间显著缩短 |
| 边界约束 | 跨模块调用必须声明依赖，包结构上的「越界引用」被编译期拦截 |
| 按需部署 | 只有启动模块需要打成可执行 jar，其余模块作为库被引用 |
| 演进预留 | 后续拆微服务时，业务模块可平滑升级为独立服务 |

### 1.3 拆分策略一：按功能模块

以业务域为单位拆分，每个模块自成一个闭环，内部仍按层组织。

```text
tlias-parent
├── tlias-common          通用：结果封装、异常、工具类
├── tlias-user            用户域：controller + service + mapper
├── tlias-course          课程域
├── tlias-order           订单域
└── tlias-web             启动模块：主类、全局配置、静态资源
```

- 优点：业务边界清晰，模块内聚性高，与领域驱动设计（DDD）的限界上下文天然对应
- 优点：后续若拆微服务，每个功能模块可直接对应一个服务
- 缺点：模块间容易产生交叉依赖，如 `tlias-order` 需要查用户信息，若直接依赖 `tlias-user`，两个域就被绑死
- 缓解手段：跨域调用下沉到 `tlias-common` 的接口，或引入事件机制，让依赖方向保持单向

### 1.4 拆分策略二：按层

以代码层次为单位拆分，每个模块只放某一层的代码。

```text
tlias-parent
├── tlias-pojo            实体类、DTO、VO
├── tlias-dao             持久层：Mapper 接口与 XML
├── tlias-service         业务层
├── tlias-controller      表现层
└── tlias-web             启动模块：主类、配置文件
```

依赖方向严格单向：

```mermaid
flowchart LR
    A["tlias-web<br/>启动 + 配置"] --> B["tlias-controller"]
    B --> C["tlias-service"]
    C --> D["tlias-dao"]
    D --> E["tlias-pojo"]
    C --> E
    B --> E
```

- 优点：层次清晰，依赖方向天然单向，不易出现循环依赖
- 优点：拆分机械，几乎没有设计决策成本，适合从单模块平滑迁移
- 缺点：**复用粒度粗**。想复用「用户查询」能力，只能整体依赖 `tlias-service`，连带把订单、课程的业务也拉进来
- 缺点：模块数量固定，业务增长时结构不变，无法体现业务划分
- 适用：中小型项目、教学项目、以 CRUD 为主的后台系统

### 1.5 拆分策略三：功能与层混合

先按层抽出公共部分，业务再按功能拆分——企业项目最常见的做法。

```mermaid
flowchart TD
    P["tlias-parent（pom 聚合 + 继承）"]
    P --> C["tlias-common<br/>结果封装 / 异常 / 工具"]
    P --> M["tlias-pojo<br/>公共实体"]
    P --> S["tlias-system<br/>系统管理：员工、部门、角色"]
    P --> B["tlias-business<br/>业务域：课程、订单"]
    P --> W["tlias-web<br/>启动模块"]

    S --> C
    B --> C
    S --> M
    B --> M
    W --> S
    W --> B
```

- 公共能力（`common`、`pojo`）只抽一次，所有业务模块共享，避免重复建设
- 业务模块内部仍按 `controller / service / mapper` 分层，包结构保持习惯
- 优点：兼顾复用粒度与业务边界，改造范围可控
- 缺点：模块数量与业务量正相关，需要有人维护模块依赖图，否则容易演进成一团网状依赖

### 1.6 三种策略对比

| 维度 | 按功能模块 | 按层 | 功能与层混合 |
| --- | --- | --- | --- |
| 拆分依据 | 业务域 | 代码层次 | 公共按层、业务按功能 |
| 模块数量 | 与业务数量正相关 | 固定 4~6 个 | 中等 |
| 复用粒度 | 业务内复用 | 跨业务复用整层 | 公共层细粒度复用 |
| 依赖方向 | 易出现跨域交叉依赖 | 天然单向 | 需人工维护 |
| 循环依赖风险 | 较高 | 低 | 中 |
| 拆分成本 | 高，需先做领域划分 | 低，机械搬运 | 中 |
| 适用场景 | 业务复杂、准备拆微服务 | 中小项目、教学项目 | 多数企业单体项目 |

> [!tip] 选型口诀：先按层保底，再按业务演进
> 项目初期业务边界尚未稳定，直接按功能拆会把错误的分界固化进工程结构。稳妥路径是：先按层拆出 `common` 与 `pojo`，业务仍放一个模块；等某个业务域的外围接口稳定、变更频率明显独立时，再把它单独抽成模块。拆错的成本远高于晚拆。

### 1.7 落地步骤与代价

**标准步骤**

1. 新建父工程，`packaging` 设为 `pom`，用于聚合与统一版本
2. 按选定策略创建子模块，每个子模块 `pom.xml` 声明 `<parent>`
3. 迁移代码：按包路径把原工程源码搬到对应模块，注意 `resources` 下的 Mapper XML 与配置文件同步迁移
4. 声明依赖：跨模块引用写坐标；版本统一交给父工程的 `dependencyManagement`
5. 逐层安装：`mvn install` 从底层模块往上装，`pojo` → `dao` → `service` → `controller` → `web`
6. 验证启动：只由 `web` 模块启动应用，确认组件扫描覆盖所有模块的包

```bash
# 在父工程根目录一次性构建全部模块，Maven 会自动按依赖顺序执行
mvn clean install
```

**必须承担的代价**

| 代价 | 表现 | 应对 |
| --- | --- | --- |
| 构建链变长 | 改一个底层模块需重新 install 才能被上层感知 | 用聚合一次构建；IDE 内开启自动导入 |
| 依赖管理成本 | 版本散落各模块，容易出现版本错配 | 父工程 `dependencyManagement` 统一收口 |
| 循环依赖 | A 依赖 B、B 依赖 A，Maven 直接报 `The projects in the reactor contain a cyclic reference` | 抽公共接口到第三模块，或调整职责边界 |
| 组件扫描失效 | 启动模块扫描不到其他模块的 `@Service` | 主类包路径置于顶层，或 `@ComponentScan` 显式指定 |
| 打包配置错误 | 库模块被打成 Spring Boot 可执行 jar，上层引用时报 `ClassNotFoundException` | 插件只声明在启动模块 |

---

## 二、继承

**本章目录**

- [[#2.1 继承的作用与写法]]
- [[#2.2 三种打包方式的特点]]
- [[#2.3 dependencyManagement 与 dependencies 的区别]]
- [[#2.4 可继承与不可继承的元素]]
- [[#2.5 父工程的定位与常见问题]]

### 2.1 继承的作用与写法

继承指子工程通过 `<parent>` 指定父工程，从而复用父工程中声明的配置：`groupId`、`version`、依赖版本、插件配置、属性、仓库地址等。

父工程：

```xml
<project>
    <groupId>com.itheima</groupId>
    <artifactId>tlias-parent</artifactId>
    <version>1.0-SNAPSHOT</version>
    <packaging>pom</packaging>          <!-- 父工程必须为 pom，否则无法被继承 -->

    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.5.0</version>
        <relativePath/>                  <!-- 空值表示只从仓库解析，不走上级目录 -->
    </parent>

    <properties>
        <java.version>17</java.version>
        <mybatis.version>3.5.19</mybatis.version>
    </properties>

    <dependencyManagement>
        <dependencies>
            <dependency>
                <groupId>org.mybatis.spring.boot</groupId>
                <artifactId>mybatis-spring-boot-starter</artifactId>
                <version>${mybatis.version}</version>
            </dependency>
            <dependency>
                <groupId>com.itheima</groupId>
                <artifactId>tlias-pojo</artifactId>
                <version>${project.version}</version>
            </dependency>
        </dependencies>
    </dependencyManagement>
</project>
```

子工程：

```xml
<project>
    <parent>
        <groupId>com.itheima</groupId>
        <artifactId>tlias-parent</artifactId>
        <version>1.0-SNAPSHOT</version>
        <relativePath>../pom.xml</relativePath>   <!-- 默认值即 ../pom.xml，可省略 -->
    </parent>

    <artifactId>tlias-service</artifactId>
    <!-- 不写 groupId 与 version，默认继承父工程 -->
    <!-- 不写 packaging，默认 jar -->

    <dependencies>
        <dependency>
            <groupId>com.itheima</groupId>
            <artifactId>tlias-pojo</artifactId>
            <!-- 不写 version，由父工程 dependencyManagement 决定 -->
        </dependency>
    </dependencies>
</project>
```

`relativePath` 的语义是「先在本地这个路径找父 POM，找不到再去本地仓库找」。省略时默认 `../pom.xml`；写空标签 `<relativePath/>` 则跳过本地查找，直接从仓库解析——引用 `spring-boot-starter-parent` 这类外部父工程时必须如此。

### 2.2 三种打包方式的特点

| 打包方式 | 产物 | 是否可被依赖 | 典型用途 |
| --- | --- | --- | --- |
| `pom` | 仅 `pom.xml` 一个构件，无代码产物 | 可作为父工程或 BOM 被继承，不可被依赖引用 | 父工程、聚合工程、依赖版本管理工程 |
| `jar` | `.jar` 文件 | 可以被依赖 | 普通库模块；Spring Boot 可执行 jar |
| `war` | `.war` 文件 | 可以被依赖，但类路径结构不同 | 部署到外部 Tomcat 的传统 Web 项目 |

三者的使用约束：

- `pom`：父工程与聚合工程必须是 `pom`。若父工程写成 `jar`，子工程构建时报 `Invalid packaging for parent POM, must be "pom"`
- `jar`：库模块的标准形态。Spring Boot 项目还需区分「普通 jar」与「可执行 jar」——后者经 `spring-boot-maven-plugin` 的 `repackage` 目标处理后，类被挪进 `BOOT-INF/classes`，其他模块无法直接引用
- `war`：需要外部 Servlet 容器时使用。若使用内嵌 Tomcat，保持 `jar` 即可；打 war 时通常需把内嵌容器依赖设为 `provided`，避免与外部容器冲突

> [!warning] 可执行 jar 不能再被其他模块依赖
> `spring-boot-maven-plugin` 的 `repackage` 会把主构件替换为可执行 jar，其内部结构是 `BOOT-INF/classes/` + `BOOT-INF/lib/`，不符合普通 jar 的类路径约定。上层模块依赖它时编译能过、运行报 `ClassNotFoundException`。正确做法：插件只声明在含主类的启动模块；若库模块确实需要可执行产物，用 `<classifier>exec</classifier>` 保留原始 jar。

### 2.3 dependencyManagement 与 dependencies 的区别

这是继承体系中最容易混淆的一对标签。

| 维度 | `<dependencyManagement>` | `<dependencies>` |
| --- | --- | --- |
| 作用 | 声明依赖的**版本约定**，不真正引入 | **真正引入**依赖到当前模块 |
| 对当前模块 | 不会出现在 classpath 中 | 编译期即可使用 |
| 对子模块 | 提供版本默认值，子模块仍需写 groupId 与 artifactId | 无条件继承，子模块直接可用 |
| 子模块能否覆盖 | 可以，子模块显式写 `<version>` 即覆盖 | 可以，但需重新声明同一坐标 |
| 类比 | 版本字典 / 价目表 | 实际下单 |
| 典型位置 | 父工程 | 各子模块按需声明 |

**核心区别一句话**：`dependencyManagement` 只管「多少钱」，`dependencies` 才是「真买」。

```xml
<!-- 父工程：只锁版本，不引入 -->
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>com.mysql</groupId>
            <artifactId>mysql-connector-j</artifactId>
            <version>8.4.0</version>
        </dependency>
    </dependencies>
</dependencyManagement>
```

```xml
<!-- 子模块：真正引入，且不写版本 -->
<dependencies>
    <dependency>
        <groupId>com.mysql</groupId>
        <artifactId>mysql-connector-j</artifactId>
    </dependency>
</dependencies>
```

第三个用途常被忽略：**压制传递依赖的版本**。项目直接依赖 A，A 传递依赖了旧版 C，只需在父工程 `dependencyManagement` 中锁定 C 的新版本，即可在不排除依赖的情况下完成升级——`dependencyManagement` 的优先级高于传递依赖的版本声明。

> [!note] import scope 可以把外部 BOM 引入 dependencyManagement
> `<scope>import</scope>` 只对 `pom` 类型的依赖有效，作用是把目标 BOM 的 `dependencyManagement` 内容整段并入当前工程，典型用法是引入 `spring-boot-dependencies` 而不继承其父工程。它不等于普通依赖引入，不会把 BOM 加进 classpath。

### 2.4 可继承与不可继承的元素

Maven 官方将 POM 元素分为可继承与不可继承两类：

| 类别 | 元素 | 说明 |
| --- | --- | --- |
| 可继承 | `groupId`、`version` | 子模块省略时取父工程的值 |
| 可继承 | `dependencies`、`dependencyManagement` | 依赖与版本约定 |
| 可继承 | `properties` | 自定义属性与版本号变量 |
| 可继承 | `build`（含 `plugins`、`pluginManagement`、`resources`、`finalName`） | 构建配置 |
| 可继承 | `repositories`、`pluginRepositories` | 仓库地址 |
| 可继承 | `distributionManagement` | **deploy 目标地址，配在父工程即可全模块生效** |
| 可继承 | `organization`、`licenses`、`developers`、`url`、`inceptionYear` | 项目元信息 |
| 不可继承 | `artifactId` | 每模块必须唯一 |
| 不可继承 | `packaging` | 默认 `jar`，需 `war` 时必须自行声明 |
| 不可继承 | `name`、`description` | 描述性信息，避免子模块显示成父工程名字 |
| 不可继承 | `prerequisites` | 声明所需 Maven 版本 |

`distributionManagement` 可继承这一点很实用：私服地址只需配在父工程一处，所有子模块执行 `mvn deploy` 时自动上传到对应仓库。

### 2.5 父工程的定位与常见问题

父工程有两种典型写法，选择取决于是否要顺带聚合：

| 写法 | 结构 | 适用 |
| --- | --- | --- |
| 父工程作为独立目录 | 父 `pom.xml` 与子模块目录平级，父工程本身也是聚合工程 | 单仓库多模块，最常见 |
| 父工程仅存在于仓库 | 父工程单独发布到私服，子工程通过 `<relativePath/>` 从仓库拉取 | 跨项目共享版本约定（公司级 BOM） |

常见问题与根因：

| 现象 | 根因 | 解决 |
| --- | --- | --- |
| `Non-resolvable parent POM` | 父工程未 `install`，且 `relativePath` 指向错误 | 先在父工程执行 `mvn install -N`（`-N` 表示不递归子模块） |
| 父工程改版本后子工程编译失败 | 子模块写了固定 `version`，未随父工程升级 | 子模块不写 `version`，统一继承 |
| 子模块依赖坐标报「找不到符号」 | 被依赖模块未 install，或版本与父工程不一致 | `mvn install` 被依赖模块，核对 `<version>` |
| `${project.version}` 取值异常 | 该表达式指向**当前模块自身**版本，子模块若单独指定 version 则与父工程不同 | 子模块统一不写 version，或改用 `<revision>` 属性配合 CI friendly 版本 |
| 父工程依赖被子模块「莫名引入」 | 依赖写在 `<dependencies>` 而非 `<dependencyManagement>` | 父工程只放 `dependencyManagement`，依赖按需在各子模块声明 |

> [!tip] 排查继承结果用 effective-pom
> 怀疑某个配置没生效时，执行 `mvn help:effective-pom` 查看合并后的最终 POM，比逐个文件对照可靠。同理，`mvn dependency:tree` 可看出某个 jar 是被谁带进来的。

---

## 三、聚合

**本章目录**

- [[#3.1 聚合的作用与写法]]
- [[#3.2 构建顺序由谁决定]]
- [[#3.3 继承与聚合的联系和区别]]
- [[#3.4 工程结构的三种组织形态]]

### 3.1 聚合的作用与写法

聚合指一个工程通过 `<modules>` 列出若干子模块，从而用一条命令完成全部模块的构建。它只解决「一次构建多个模块」，不涉及配置复用。

```xml
<project>
    <groupId>com.itheima</groupId>
    <artifactId>tlias-parent</artifactId>
    <version>1.0-SNAPSHOT</version>
    <packaging>pom</packaging>          <!-- 聚合工程必须为 pom -->

    <modules>
        <module>tlias-pojo</module>     <!-- 相对聚合工程 pom.xml 所在目录的路径 -->
        <module>tlias-common</module>
        <module>tlias-service</module>
        <module>tlias-web</module>
    </modules>
</project>
```

- `<module>` 的路径是**相对路径**，指向子模块所在目录（Maven 会自动找该目录下的 `pom.xml`），也可以写成 `../tlias-pojo` 这类跨级路径
- 聚合工程自身不产出代码，`packaging` 必须是 `pom`
- 若某个模块未被列入 `<modules>`，它不会参与本次构建，但仍可单独 `cd` 进去构建

### 3.2 构建顺序由谁决定

Maven 维护一个反应堆（reactor）列表，构建顺序由**模块间的依赖关系**决定，而不是 `<modules>` 的声明顺序。

| 情形 | 顺序依据 |
| --- | --- |
| 模块间存在依赖 | 被依赖者先构建，依赖者后构建 |
| 模块间无依赖 | 按 `<modules>` 声明顺序 |
| 存在循环依赖 | 直接失败：`The projects in the reactor contain a cyclic reference` |

常用反应堆裁剪参数：

```bash
# 只构建指定模块及其依赖的上游模块
mvn clean install -pl tlias-web -am

# 只构建指定模块及其下游被依赖者（谁依赖它）
mvn clean install -pl tlias-pojo -amd

# 跳过测试，加快本地构建
mvn clean install -DskipTests

# 只在父工程执行，不递归子模块
mvn install -N
```

| 参数 | 含义 | 典型用途 |
| --- | --- | --- |
| `-pl` | 指定模块列表，逗号分隔 | 只构建改动模块 |
| `-am` | also make，连带构建依赖的上游 | 改底层模块后带上层验证 |
| `-amd` | also make dependents，连带构建下游 | 改底层模块后验证影响面 |
| `-N` | non-recursive，不递归子模块 | 只安装父 POM |

### 3.3 继承与聚合的联系和区别

两者常写在同一个 POM 里，但概念完全独立。

| 维度 | 继承 | 聚合 |
| --- | --- | --- |
| 解决的问题 | 配置复用（版本、插件、属性） | 一次构建多个模块 |
| 配置位置 | 子工程 `<parent>` | 聚合工程 `<modules>` |
| 声明方向 | 子 → 父，子工程指向父工程 | 父 → 子，聚合工程列出子模块 |
| 关系映射 | 多对一 | 一对多 |
| packaging 要求 | 父工程必须 `pom` | 聚合工程必须 `pom` |
| 是否互相依赖 | 否，可单独存在 | 否，可单独存在 |
| 常见合并 | 同一个 POM 既做父又做聚合器 | —— |

四种组合是否可行：

| 组合 | 是否可行 | 说明 |
| --- | --- | --- |
| 只有继承 | 可行 | 子工程继承外部 BOM（如 `spring-boot-dependencies`），父工程不在本地 |
| 只有聚合 | 可行 | 聚合工程 `pom` 不带 `<parent>`，子模块各自独立、版本各异 |
| 既是父又是聚合 | 可行且最常见 | 一个 `pom` 同时写 `<parent>`、`<modules>`、`<dependencyManagement>` |
| 既不是父也不聚合 | 普通工程 | 单模块项目 |

> [!note] 「父工程」与「聚合工程」是不同的角色
> 一个 POM 可以同时承担两种角色，但角色不等价：子模块通过 `<parent>` 建立继承关系，聚合工程通过 `<modules>` 建立构建关系。判断依据很简单——删掉 `<parent>` 影响的是配置，删掉 `<modules>` 影响的是能否一次构建。

### 3.4 工程结构的三种组织形态

| 形态 | 结构 | 特点 |
| --- | --- | --- |
| 扁平式 | 父 `pom` 与所有子模块目录平级 | 最常见，目录层级浅，`relativePath` 默认值即可命中 |
| 分层式 | 父 → 中间聚合层 → 子模块 | 模块多时按业务域分组，如 `tlias-system/pom.xml` 再聚合其子模块 |
| 独立父工程 | 父工程单独发布到私服，子工程 `<relativePath/>` 从仓库拉取 | 跨仓库共享版本约定，子公司级 BOM |

扁平式的典型目录：

```text
tlias-parent/
├── pom.xml                  ← 既是父工程也是聚合工程
├── tlias-common/pom.xml
├── tlias-pojo/pom.xml
├── tlias-service/pom.xml
└── tlias-web/pom.xml        ← 唯一含主类与打包插件的模块
```

---

## 四、私服

**本章目录**

- [[#4.1 私服解决什么问题]]
- [[#4.2 依赖查找顺序]]
- [[#4.3 Nexus 的三种仓库类型]]
- [[#4.4 上传：从配置到 deploy]]
- [[#4.5 下载：mirror 与 repositories]]
- [[#4.6 snapshot 与 release 的差异]]
- [[#4.7 完整验证流程]]

### 4.1 私服解决什么问题

私服是部署在局域网内的 Maven 仓库服务（常用 Nexus、Artifactory），充当团队与中央仓库之间的中间层。

| 问题 | 无私服 | 有私服 |
| --- | --- | --- |
| 团队共享自研构件 | 每人手动 `install` 到本地仓库，或传 jar 文件 | `mvn deploy` 一次，全员可拉取 |
| 外网依赖下载慢 | 每次新环境都从中央仓库全量拉取 | 私服代理并缓存，第二次起走内网 |
| 依赖版本失控 | 谁都能从任何仓库拉任意 jar | 只允许从受控仓库取，可审计 |
| 联调期间频繁改版本 | 每次都要重新打包发给对方 | 发 `-SNAPSHOT`，对方强制更新即可 |
| 构建可复现 | 中央仓库偶尔不可达导致构建失败 | 内网缓存兜底 |

### 4.2 依赖查找顺序

Maven 解析一个坐标时，按以下顺序查找：

```mermaid
flowchart TD
    A["需要解析依赖坐标"] --> B{"本地仓库是否存在"}
    B -->|是| C["直接使用"]
    B -->|否| D["向私服请求"]
    D --> E{"私服是否有"}
    E -->|"hosted 有"| F["下载到本地仓库并缓存"]
    E -->|"proxy 无缓存"| G["私服代理转发中央仓库"]
    G --> H["私服缓存并返回"]
    H --> F
    E -->|"都没有且无法代理"| I["构建失败：Could not resolve dependencies"]
```

- 顺序结论：**本地仓库 → 私服 → 中央仓库**
- 私服对中央仓库是「代理 + 缓存」关系，不是并列关系：配置了 `mirrorOf=*` 后，Maven 已不再直接访问中央仓库，所有外部请求都由私服转发
- SNAPSHOT 版本默认每天只更新一次，需要立即获取最新快照时加 `-U` 强制更新

> [!warning] 本地仓库有旧构件时，改私服也没用
> Maven 优先使用本地仓库已有的构件。团队更新了某个 release 版本（本不该如此）或快照未刷新时，症状是「代码明明改了、编译结果还是旧的」。此时删除本地仓库对应目录，或执行 `mvn clean install -U` 强制刷新。

### 4.3 Nexus 的三种仓库类型

| 类型 | 作用 | 典型仓库名 | 是否接受上传 |
| --- | --- | --- | --- |
| `hosted` | 宿主仓库，存放团队自己发布或手工上传的构件 | `maven-releases`、`maven-snapshots`、`maven-3rd` | 是 |
| `proxy` | 代理仓库，代理外部远程仓库并缓存结果 | `maven-central`、`aliyun` | 否 |
| `group` | 仓库组，把多个仓库聚合成一个对外地址 | `maven-public` | 否，只读 |

实际使用时，开发者只需记住两个地址：

- **下载地址**：仓库组（`maven-public`），它内部按 `hosted → proxy` 顺序查找
- **上传地址**：具体的宿主仓库（`maven-releases` 或 `maven-snapshots`），不能往 group 上传

### 4.4 上传：从配置到 deploy

上传分两步配置，且两处的 `id` 必须一致，否则认证信息匹配不上。

**第一步：在 `settings.xml` 配认证**

```xml
<servers>
    <server>
        <id>nexus-releases</id>          <!-- 与 distributionManagement 中 repository 的 id 一致 -->
        <username>deployment</username>
        <password>deployment123</password>
    </server>
    <server>
        <id>nexus-snapshots</id>
        <username>deployment</username>
        <password>deployment123</password>
    </server>
</servers>
```

**第二步：在父工程配 `distributionManagement`**

```xml
<distributionManagement>
    <repository>
        <id>nexus-releases</id>
        <url>http://192.168.1.100:8081/repository/maven-releases/</url>
    </repository>
    <snapshotRepository>
        <id>nexus-snapshots</id>
        <url>http://192.168.1.100:8081/repository/maven-snapshots/</url>
    </snapshotRepository>
</distributionManagement>
```

- `distributionManagement` 是**可继承**元素，配在父工程一处即对所有子模块生效
- `repository` 接收 release 版本，`snapshotRepository` 接收 `-SNAPSHOT` 版本，Maven 按版本号自动选择
- 上传执行：

```bash
mvn deploy
```

**上传失败的三种典型原因**

| 报错 | 根因 | 解决 |
| --- | --- | --- |
| `401 Unauthorized` | `settings.xml` 中 `server.id` 与 `repository.id` 不一致，或账号无部署权限 | 对齐 id，检查 Nexus 用户的 `nx-repository-view-*-*-add` 权限 |
| `400 Bad Request` | 往 release 仓库发 `-SNAPSHOT`，或反之 | 核对版本后缀与目标仓库类型 |
| `405 Method Not Allowed` | 上传地址写成了 group 仓库 | 改为具体的 hosted 仓库地址 |

### 4.5 下载：mirror 与 repositories

两种配置方式，二选一，不要同时配。

**方式一：`settings.xml` 中配镜像（推荐）**

```xml
<mirrors>
    <mirror>
        <id>nexus-public</id>
        <mirrorOf>*</mirrorOf>            <!-- 拦截所有仓库请求 -->
        <url>http://192.168.1.100:8081/repository/maven-public/</url>
    </mirror>
</mirrors>
```

**方式二：项目 pom 中配 `<repositories>`**

```xml
<repositories>
    <repository>
        <id>nexus-public</id>
        <url>http://192.168.1.100:8081/repository/maven-public/</url>
        <releases><enabled>true</enabled></releases>
        <snapshots><enabled>true</enabled></snapshots>
    </repository>
</repositories>
```

两者的差别：

| 维度 | `<mirrors>` | `<repositories>` |
| --- | --- | --- |
| 配置位置 | `settings.xml`，对本机所有项目生效 | 项目 pom，随项目走 |
| 作用性质 | 拦截并替换目标仓库地址 | 新增一个可用仓库 |
| 团队统一 | 需每人本地配置 | 提交即生效，新成员无需配置 |
| 风险 | `mirrorOf=*` 会覆盖一切仓库，配置失误将导致所有依赖不可得 | 仓库地址硬编码进项目，换环境需改 pom |

`mirrorOf` 的取值影响拦截范围：

| 取值 | 含义 |
| --- | --- |
| `*` | 拦截所有仓库请求（含私服之外的自定义仓库） |
| `central` | 只拦截中央仓库，其他仓库仍直连 |
| `*,!nexus-internal` | 拦截全部，但排除指定 id 的仓库 |

> [!warning] mirrorOf 用 `*` 时，私服必须能代理中央仓库
> 私服的 `maven-public` 仓库组里必须包含 `maven-central` 代理。若仓库组只含 `hosted` 与自建 `proxy`，`*` 会把中央仓库请求也转发过来，结果是阿里云、中央仓库的构件全部解析失败。更稳妥的写法是 `central`，或使用 `*,!自定义仓库id` 的排除语法。

### 4.6 snapshot 与 release 的差异

| 维度 | release | snapshot |
| --- | --- | --- |
| 版本写法 | `1.0.0` | `1.0.0-SNAPSHOT` |
| 是否可变 | 不可变，同一版本只能部署一次 | 可变，每次 deploy 生成带时间戳的新构件 |
| 更新策略 | 已下载即缓存，不再检查 | 默认每天检查一次，`-U` 强制立即更新 |
| 仓库 | `maven-releases` | `maven-snapshots` |
| 使用场景 | 对外发布的稳定版本 | 团队内部联调、频繁迭代阶段 |

- 联调期用 snapshot，避免每次改代码都升版本号
- 上线前必须改成 release 版本并重新 deploy，因为 snapshot 构件不可复现（同名不同内容）
- 生产环境依赖 snapshot 是隐患：构建结果随时间变化，无法回溯

### 4.7 完整验证流程

```mermaid
sequenceDiagram
    participant D as 开发机
    participant L as 本地仓库
    participant N as 私服
    participant C as 中央仓库
    participant T as 同事机器

    D->>D: mvn deploy（版本 1.0.0-SNAPSHOT）
    D->>N: 上传到 maven-snapshots
    N-->>D: 201 Created
    T->>L: 解析依赖坐标
    L-->>T: 未命中
    T->>N: 请求 maven-public
    N-->>T: 命中 hosted，返回构件
    T->>L: 缓存
    Note over T,N: 首次拉取外部依赖时，N 会向中央仓库转发并缓存
```

**验证清单**

| 步骤 | 命令 / 操作 | 期望结果 |
| --- | --- | --- |
| 1. 上传自研构件 | `mvn deploy` | 控制台出现 `Uploaded to nexus-releases: ...` |
| 2. 确认私服可见 | 浏览器打开 Nexus 的 `Browse` | 能在 `maven-releases` 下看到该 GAV |
| 3. 清空本地缓存 | 删除 `~/.m2/repository/com/itheima/xxx` | —— |
| 4. 模拟他人拉取 | 新工程中声明该依赖，`mvn clean compile` | 成功下载，不报 `Could not resolve` |
| 5. 验证代理缓存 | 首次引入一个全新第三方依赖 | 首次较慢，第二次明显变快 |

---

## 五、易错点清单

| 现象 | 根因 | 排查与解决 |
| --- | --- | --- |
| `Non-resolvable parent POM` | 父工程未安装，`relativePath` 未命中 | 父工程执行 `mvn install -N`，或补全 `relativePath` |
| `Invalid packaging for parent POM` | 父工程 `packaging` 不是 `pom` | 改为 `<packaging>pom</packaging>` |
| 子模块引用了父工程 `dependencyManagement` 中的依赖却编译报错 | 只在 `dependencyManagement` 声明，子模块未在 `dependencies` 中真正引入 | 子模块补 `<dependency>`，不写 version |
| 版本改了但构建仍用旧版本 | 本地仓库有缓存 | `mvn clean install -U`，或删除对应目录 |
| `cyclic reference` | 模块间循环依赖 | 抽公共接口到独立模块，或调整职责边界 |
| 启动模块扫不到其他模块的 Bean | 主类包路径低于业务模块的包路径 | 主类置于顶层包，或 `@ComponentScan` 显式指定 |
| 上层模块引用库模块报 `ClassNotFoundException` | 库模块被 `spring-boot-maven-plugin` repackage 成可执行 jar | 插件只声明在含主类的模块，或用 `classifier` 保留原始 jar |
| `<modules>` 里的模块未构建 | 路径写错，或该模块未列入 | 核对相对路径；用 `mvn -pl` 单独验证 |
| deploy 报 `401 Unauthorized` | `server.id` 与 `repository.id` 不一致 | 两处 id 严格相同 |
| deploy 报 `400 Bad Request` | 版本后缀与仓库类型不匹配 | release 发 release 仓，snapshot 发 snapshot 仓 |
| 所有依赖都下载失败 | `mirrorOf=*` 但私服未代理中央仓库 | 改用 `mirrorOf=central`，或在仓库组中加入 central 代理 |
| 快照依赖拉不到最新 | 本地缓存未过期 | `mvn clean compile -U` |
| 子模块 `name` 显示成父工程名 | `name` 不可继承，子模块未声明 | 各子模块补自己的 `<name>` |

---

## 六、速查表与自测

**本章目录**

- [[#6.1 命令速查]]
- [[#6.2 核心结论速查]]
- [[#6.3 自测问题]]

### 6.1 命令速查

| 命令 | 作用 |
| --- | --- |
| `mvn clean install` | 清理并安装到本地仓库（聚合工程下构建全部模块） |
| `mvn deploy` | 上传构件到私服 |
| `mvn install -N` | 只安装父 POM，不递归子模块 |
| `mvn clean install -pl tlias-web -am` | 构建指定模块及其上游依赖 |
| `mvn clean install -pl tlias-pojo -amd` | 构建指定模块及其下游依赖者 |
| `mvn clean install -U` | 强制更新快照与 release 元数据 |
| `mvn clean install -DskipTests` | 跳过测试执行（仍编译测试代码） |
| `mvn dependency:tree` | 查看依赖树，定位 jar 来源与版本冲突 |
| `mvn help:effective-pom` | 查看继承合并后的最终 POM |
| `mvn help:describe -Dplugin=xxx` | 查看插件目标与参数 |

### 6.2 核心结论速查

| 主题 | 一句话记忆 |
| --- | --- |
| 分模块本质 | 模块间是依赖关系，不是包含关系，引用必须先声明坐标 |
| 三种拆分策略 | 按功能、按层、功能与层混合；企业项目多用混合 |
| 拆分方向 | 依赖必须单向，出现循环即需重构 |
| 继承的作用 | 复用配置：`groupId`、`version`、依赖版本、插件、属性 |
| 父工程 packaging | 必须为 `pom` |
| `relativePath` | 默认 `../pom.xml`，写空标签则只从仓库解析 |
| `dependencyManagement` | 只锁版本不引入；`dependencies` 才真正引入 |
| 可继承元素 | `distributionManagement`、`repositories`、`build`、`properties` 均可继承 |
| 不可继承元素 | `artifactId`、`packaging`、`name`、`prerequisites` |
| 聚合的作用 | 一次构建多个模块，`<modules>` 列子模块 |
| 聚合工程 packaging | 聚合工程 `packaging` 必须为 `pom` |
| 构建顺序 | 由模块依赖关系决定，非 `<modules>` 声明顺序 |
| 继承与聚合 | 配置复用 vs 批量构建，概念独立，常合并到一个 POM |
| 依赖查找顺序 | 本地仓库 → 私服 → 中央仓库 |
| 私服仓库类型 | hosted 存自研、proxy 代理缓存、group 聚合对外 |
| 上传要点 | `server.id` 与 `repository.id` 必须一致 |
| 下载配置 | `mirrorOf=*` 需私服代理中央；更稳妥用 `mirrorOf=central` |
| snapshot 与 release | snapshot 可变需 `-U` 刷新，release 不可变 |
| 可执行 jar 风险 | `repackage` 后不能被其他模块依赖 |

### 6.3 自测问题

1. 分模块开发后，为什么引用其他模块的类必须先 `install`？不 install 会出现什么报错？
2. 按层拆分与按功能拆分各自的复用粒度差异体现在哪里？为什么企业项目多用混合拆分？
3. 模块之间出现循环依赖时，Maven 的表现是什么？三种可行的重构方向分别是什么？
4. 父工程的 `packaging` 为什么必须是 `pom`？写成 `jar` 会报什么错？
5. `dependencyManagement` 中声明的依赖会不会进入 classpath？子模块如何真正引入它？
6. 如何用 `dependencyManagement` 压制传递依赖的版本？为什么它的优先级更高？
7. 哪些元素不能被继承？`packaging` 不可继承会导致什么问题？
8. `relativePath` 省略和写空标签有什么区别？各自适用什么场景？
9. 聚合工程的构建顺序由什么决定？`-pl`、`-am`、`-amd` 分别解决什么问题？
10. 继承与聚合能否只取其一？请各举一个只有继承、只有聚合的实际例子。
11. 依赖查找顺序中，私服与中央仓库是并列还是代理关系？配置 `mirrorOf=*` 后 Maven 还会直连中央仓库吗？
12. 上传构件时 `401 Unauthorized` 与 `400 Bad Request` 分别对应什么根因？
13. 为什么库模块不能打成 Spring Boot 可执行 jar？上层引用时会报什么错，如何避免？
14. 联调期为什么用 `-SNAPSHOT`，上线前为什么必须改成 release 版本？
