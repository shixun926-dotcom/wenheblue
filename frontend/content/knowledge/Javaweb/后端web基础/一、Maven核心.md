## 目录

- [[#一、Maven 概述]]
    - [[#1. 介绍]]
    - [[#2. POM（Project Object Model）]]
    - [[#3. Dependency（依赖）]]
    - [[#4. Build Lifecycle & Phases（构建生命周期与阶段）]]
    - [[#5. 仓库（Repository）]]
- [[#二、IDEA 集成 Maven]]
    - [[#1. 创建 Maven 项目]]
    - [[#2. 导入 Maven 项目]]
- [[#三、Maven 坐标]]
- [[#四、依赖管理]]
    - [[#1. 依赖配置]]
    - [[#2. 依赖传递]]
    - [[#3. 排除依赖（exclusions）]]
- [[#五、生命周期]]
    - [[#1. clean 生命周期]]
    - [[#2. default 生命周期（核心）]]
    - [[#3. site 生命周期]]
- [[#六、常用命令速查]]
- [[#七、面试速记]]

---

## 一、Maven 概述

### 1. 介绍

**Maven** 是一款基于 Java 的项目管理与构建自动化工具，核心作用是**统一管理项目构建流程与依赖**。

- **构建（Build）**：将源代码编译、测试、打包、安装、部署的完整过程。
- **依赖管理**：自动下载并管理项目所需的三方 jar 包，解决版本冲突。
- **项目标准化**：约定统一的目录结构与构建流程，团队协作更规范。

> 一句话理解：Maven = **项目构建工具 + 依赖管理工具**，让"写代码"之外的脏活累活自动化。

### 2. POM（Project Object Model）

**POM** 即项目对象模型，是 Maven 的核心配置文件，文件名固定为 `pom.xml`，位于项目根目录。

- 描述项目本身信息（坐标、版本、打包方式）。
- 声明项目依赖、插件、构建配置。
- 一个 Maven 项目有且仅有一个 `pom.xml`。

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0
                             http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <!-- 项目坐标 -->
    <groupId>com.example</groupId>
    <artifactId>demo</artifactId>
    <version>1.0.0</version>
    <packaging>jar</packaging>

    <!-- 依赖 -->
    <dependencies>
        <dependency>
            <groupId>junit</groupId>
            <artifactId>junit</artifactId>
            <version>4.13.2</version>
            <scope>test</scope>
        </dependency>
    </dependencies>
</project>
```

### 3. Dependency（依赖）

依赖指当前项目运行所需的第三方 jar 包，在 `pom.xml` 的 `<dependencies>` 中声明。详见下文「依赖管理」。

### 4. Build Lifecycle & Phases（构建生命周期与阶段）

Maven 的构建过程被划分为若干**生命周期（Lifecycle）**，每个生命周期由多个**阶段（Phase）**组成，执行某阶段时其前面的阶段会自动执行。详见下文「生命周期」。

### 5. 仓库（Repository）

**作用**：存放 jar 包与 Maven 插件的地方，项目构建时从仓库中获取依赖，构建产物也可发布到仓库。

| 仓库种类 | 说明 | 位置 |
| --- | --- | --- |
| 本地仓库 | 本机存放依赖的目录，优先从这里查找 | 默认 `~/.m2/repository`，可在 `settings.xml` 中修改 |
| 中央仓库 | Maven 官方维护的公共仓库，全球唯一 | 由 Maven 内置地址指向 |
| 远程仓库（私服） | 公司/团队自建的仓库，如 Nexus、阿里云镜像 | 需在 `pom.xml` 或 `settings.xml` 配置 |

> **查找顺序**：本地仓库 → 远程仓库/私服 → 中央仓库。

配置阿里云镜像（加速下载）示例：

```xml
<mirror>
    <id>aliyunmaven</id>
    <mirrorOf>*</mirrorOf>
    <url>https://maven.aliyun.com/repository/public</url>
</mirror>
```

---

## 二、IDEA 集成 Maven

### 1. 创建 Maven 项目

- `File → New → Project → Maven`，选择 JDK 与 Maven 版本。
- 填写项目坐标（groupId / artifactId / version）。
- 生成的项目结构遵循 Maven 约定：

```text
demo/
├── pom.xml
└── src/
    ├── main/
    │   ├── java/          # 核心代码
    │   └── resources/     # 配置文件
    └── test/
        └── java/          # 测试代码
```

### 2. 导入 Maven 项目

- 已有项目：`File → Open` 选中项目根目录（含 `pom.xml`），IDEA 会自动识别为 Maven 项目。
- 或右键 `pom.xml → Add as Maven Project`。
- 修改 `pom.xml` 后，点击右上角 **刷新按钮（Reload All Maven Projects）** 加载新依赖。

---

## 三、Maven 坐标

**作用**：坐标是资源的唯一标识，通过坐标可以唯一定位一个 jar 包；也可用坐标来定义本项目或引入所需依赖。

**主要组成（三部分）**：

| 组成 | 说明 | 示例 |
| --- | --- | --- |
| groupId | 组织/公司标识，通常是反向域名 | `com.example` |
| artifactId | 项目/模块名称 | `demo` |
| version | 版本号 | `1.0.0` |

**版本说明**：

- **SNAPSHOT（快照版本）**：功能不稳定，尚处于开发中的版本，会频繁更新。
- **RELEASE（发布版本）**：功能趋于稳定，更新停止，可用于正式发行。

> 记忆点：`groupId + artifactId + version` 三段式定位，类似"身份证号"。

---

## 四、依赖管理

### 1. 依赖配置

- **依赖**：当前项目运行所需的 jar 包，一个项目可引入多个依赖。
- **配置**：在 `pom.xml` 中使用 `<dependencies>` 标签，内部用 `<dependency>` 引入具体坐标。

```xml
<dependencies>
    <dependency>
        <groupId>mysql</groupId>
        <artifactId>mysql-connector-java</artifactId>
        <version>8.0.33</version>
    </dependency>
</dependencies>
```

配置步骤：

1. 在 `<dependencies>` 中编写 `<dependency>`。
2. 定义坐标的 `groupId`、`artifactId`、`version`。
3. 点击刷新按钮，下载并引入新坐标。

**依赖范围（scope）**：

| scope | 作用范围 | 说明 |
| --- | --- | --- |
| compile | 编译、测试、运行 | 默认值，全程有效 |
| test | 测试 | 如 JUnit，仅测试代码可用 |
| provided | 编译、测试 | 如 servlet-api，运行时由容器提供 |
| runtime | 测试、运行 | 如 JDBC 驱动，编译时不需 |

### 2. 依赖传递

- 若 A 依赖 B，B 依赖 C，则 A 会自动拥有 C，称为**依赖传递**。
- 传递优先级：**路径最短优先** → **路径相同时，先声明优先**。
- 也可通过 `<optional>true</optional>` 中断传递。

### 3. 排除依赖（exclusions）

当传递过来的依赖版本不合适或不需要时，可手动排除：

```xml
<dependency>
    <groupId>com.example</groupId>
    <artifactId>demo-a</artifactId>
    <version>1.0.0</version>
    <exclusions>
        <exclusion>
            <groupId>commons-logging</groupId>
            <artifactId>commons-logging</artifactId>
        </exclusion>
    </exclusions>
</dependency>
```

---

## 五、生命周期

Maven 有三套**相互独立**的生命周期：

| 生命周期 | 作用 | 主要阶段 |
| --- | --- | --- |
| **clean** | 清理工作 | clean |
| **default** | 核心工作：编译、测试、打包、安装、部署 | compile → test → package → install → deploy |
| **site** | 生成报告、发布站点 | site |

### 1. clean 生命周期

- `clean`：移除上一次构建生成的文件（删除 `target` 目录）。

### 2. default 生命周期（核心）

按顺序执行各阶段：

| 阶段 | 说明 |
| --- | --- |
| validate | 校验项目是否正确、必要信息是否齐全 |
| compile | 编译项目源代码到 `target/classes` |
| test | 使用合适的单元测试框架运行测试 |
| package | 将编译后的文件打包（jar / war） |
| verify | 校验包是否有效、是否符合质量标准 |
| install | 安装项目到本地仓库，供其他项目依赖 |
| deploy | 将最终包复制到远程仓库，供团队共享 |

### 3. site 生命周期

- `site`：生成项目站点文档。

> **关键规则**：运行后面的阶段时，**同一生命周期中前面的阶段会自动运行**。例如执行 `install`，实际会依次执行 validate → compile → test → package → install。不同生命周期相互独立，可组合执行，如 `mvn clean install`。

---

## 六、常用命令速查

| 命令 | 说明 |
| --- | --- |
| `mvn clean` | 清理 target 目录 |
| `mvn compile` | 编译主代码 |
| `mvn test` | 运行测试 |
| `mvn package` | 打包 |
| `mvn install` | 安装到本地仓库 |
| `mvn deploy` | 部署到远程仓库 |
| `mvn clean install` | 清理后安装（最常用组合） |

---

## 七、面试速记

- **Maven 的两大核心功能**：项目构建 + 依赖管理。
- **坐标三段式**：groupId + artifactId + version。
- **三套生命周期**：clean、default、site，相互独立。
- **依赖传递原则**：路径最短优先，同路径先声明优先。
- **仓库顺序**：本地 → 远程/私服 → 中央。
- **SNAPSHOT vs RELEASE**：开发中 vs 稳定发行。

---

