# OSS 凭证注入说明（方式 A：环境变量）

本项目 OSS 凭证采用**环境变量注入**，配置文件（`application.yml`）只保留占位符
`${OSS_ACCESS_KEY_ID:}` / `${OSS_ACCESS_KEY_SECRET:}`，**明文不落盘、不进 Git**。

## 一、需要设置的变量

| 变量名 | 必填 | 说明 |
| --- | --- | --- |
| `OSS_ACCESS_KEY_ID` | 是 | 阿里云 AccessKey ID |
| `OSS_ACCESS_KEY_SECRET` | 是 | 阿里云 AccessKey Secret |
| `OSS_PUBLIC_BASE_URL` | 否 | OSS 公开访问域名；留空时自动推导为 `https://myweb-wenhe.oss-cn-beijing.aliyuncs.com` |

`endpoint` 与 `bucket` 已写死在 `application.yml`：
- endpoint: `https://oss-cn-beijing.aliyuncs.com`
- bucket: `myweb-wenhe`

## 二、生产服务器（systemd）注入

服务定义 `deploy/blog-server.service` 已配置 `EnvironmentFile=-/etc/wenheblue/env`。
在服务器上编辑该文件，追加以下三行（`<...>` 替换为真实值）：

```bash
OSS_ACCESS_KEY_ID=<你的 AccessKey ID>
OSS_ACCESS_KEY_SECRET=<你的 AccessKey Secret>
OSS_PUBLIC_BASE_URL=https://myweb-wenhe.oss-cn-beijing.aliyuncs.com
```

完成后重启服务并校验：

```bash
sudo systemctl daemon-reload
sudo systemctl restart blog-server
sudo systemctl status blog-server --no-pager
sudo journalctl -u blog-server -n 50 --no-pager
```

> 注意：AccessKey Secret 含特殊字符时，环境文件里不要加引号，直接 `KEY=value` 原样写。

## 三、本地开发注入

任选其一：

**临时（当前终端）**

```bash
export OSS_ACCESS_KEY_ID='<AccessKey ID>'
export OSS_ACCESS_KEY_SECRET='<AccessKey Secret>'
cd server && mvn spring-boot:run
```

**持久（Windows 系统环境变量或 ~/.bashrc）**

把上述 `export` 写入 `~/.bashrc`（Linux/macOS）或系统环境变量（Windows）。

## 四、生效后的行为差异

- **未配置凭证**（当前状态）：下载回退为白名单中的原始直链，`signedUrl` 原样返回。
- **已配置凭证**：下载走 `/api/downloads/{slug}/ticket` → `/api/downloads/file?ticket=...`
  时，服务端为 OSS 对象生成 5 分钟时效的签名地址后 302 跳转，`session token` 不出现在 URL。

## 五、验证

登录后换取一张票据并解析，观察返回的 Location 是否带 `Expires` / `Signature` 签名参数：

```bash
TOKEN=$(curl -sS -X POST http://127.0.0.1:8080/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"<你的账号>","password":"<密码>"}' \
  | node -e 'let s="";process.stdin.on("data",c=>s+=c).on("end",()=>console.log(JSON.parse(s).data.token))')

TICKET=$(curl -sS -X POST http://127.0.0.1:8080/api/downloads/bonelink-design-doc/ticket \
  -H "Authorization: Bearer $TOKEN" \
  | node -e 'let s="";process.stdin.on("data",c=>s+=c).on("end",()=>console.log(JSON.parse(s).data.ticket))')

curl -sS -i "http://127.0.0.1:8080/api/downloads/file?ticket=$TICKET" | grep -i '^location:'
```

若 Location 含 `Expires=`、`Signature=`、`OSSAccessKeyId=`，说明短签已生效。

## 七、APK 迁移到 OSS（一次性）

`crossdesk-android-arm64` 资源原指向 `https://wenheblue.cn/downloads/...` 直链，不在
bucket 内，短签逻辑对非本 bucket 域名会原样放行。已将其 URL 迁至：

```
https://myweb-wenhe.oss-cn-beijing.aliyuncs.com/downloads/crossdesk/crossdesk-android-arm64-v1.7.8-1-20261201.apk
```

需手动把该 APK 上传到 OSS 的 `downloads/crossdesk/` 目录，文件名与上面一致。上传后
（建议 bucket 保持私有），下载链路即可对其生成短签地址。schema 已含一条 UPDATE 用于
把线上旧 URL 迁到 OSS。

## 六、安全提示

- 不要把真实 AccessKey 写入 `deploy/.secrets.env` 后提交（该文件已被 `.gitignore` 排除，
  但本地仍可能被手动 `git add -f` 误提交，提交前请确认）。
- 建议使用 RAM 子账号的 AccessKey，仅授予该 bucket 的最小权限（`oss:GetObject` 及
  留言图片上传所需 `oss:PutObject`），而非主账号密钥。
