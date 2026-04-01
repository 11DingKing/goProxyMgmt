# ProxyHub - 多账号多出口代理配置管理系统

<div align="center">

![ProxyHub](https://img.shields.io/badge/ProxyHub-v1.0.0-blue)
![Go](https://img.shields.io/badge/Go-1.22+-00ADD8)
![React](https://img.shields.io/badge/React-18-61DAFB)
![Mihomo](https://img.shields.io/badge/Mihomo-1.18+-purple)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED)

**基于 Mihomo 内核的可视化代理配置管理平台**

</div>

---

## ✨ 功能特性

- **🔐 多用户管理** - 创建、编辑、删除用户账号，支持多协议（VMess/VLESS/Trojan）
- **🌐 节点管理** - 可视化管理代理节点，支持分组与批量测速
- **🔀 路由规则** - 直观的规则配置界面，支持域名/IP/GeoIP 等规则类型
- **👥 用户出口映射** - 灵活设置不同用户对应不同出口节点或分组
- **🔥 热更新** - 配置修改后实时生效，无需重启服务
- **📊 仪表盘** - 系统状态、流量统计、连接数一目了然
- **🐳 Docker 部署** - 一键启动，开箱即用

---

## 🚀 快速开始

### 一键启动（推荐）

```bash
# 构建并启动服务
docker compose up -d --build

# 查看启动日志
docker compose logs -f
```

### 访问地址

| 服务 | 地址 |
|------|------|
| **管理界面** | http://localhost:9800 |
| **代理端口** | localhost:7892 (HTTP/SOCKS5) |

### 默认管理员账号

- **用户名**: `admin`
- **密码**: `admin123`

> ⚠️ 首次登录后请立即修改默认密码

---

## 🛠️ 技术栈

| 组件 | 技术 |
|------|------|
| 后端 | Go 1.22 + Gin + GORM |
| 前端 | React 18 + TypeScript + Ant Design 5 |
| 代理内核 | Mihomo (Clash.Meta) |
| 数据库 | SQLite |
| 部署 | Docker + Docker Compose |

---

## 📁 项目结构

```
proxyhub/
├── backend/                 # Go 后端
│   ├── cmd/server/         # 主程序入口
│   └── internal/
│       ├── config/         # 配置管理
│       ├── handler/        # HTTP 处理器
│       ├── middleware/     # 中间件
│       ├── model/          # 数据模型
│       ├── service/        # 业务逻辑
│       └── mihomo/         # Mihomo 管理器
├── frontend-admin/          # React 前端
│   └── src/
│       ├── components/     # 公共组件
│       ├── pages/          # 页面组件
│       ├── services/       # API 服务
│       ├── stores/         # 状态管理
│       └── types/          # 类型定义
├── docs/                    # 项目文档
│   ├── Requirements.md     # 需求规格
│   ├── Roadmap.md          # 开发路线图
│   ├── DesignSpec.md       # 设计规范
│   └── SelfTestReport.md   # 自检报告
├── mihomo-bin/              # Mihomo 二进制
├── docker-compose.yml       # Docker 编排
├── Dockerfile              # 多阶段构建
└── README.md
```

---

## 🔧 配置说明

### 环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `PORT` | 服务端口 | 8080 |
| `DB_PATH` | 数据库路径 | ./data/proxyhub.db |
| `JWT_SECRET` | JWT 密钥 | proxyhub-secret-key |
| `ADMIN_USER` | 管理员用户名 | admin |
| `ADMIN_PASS` | 管理员密码 | admin123 |
| `MIHOMO_MIXED_PORT` | 代理端口 | 7890 |

### Docker Compose 端口映射

```yaml
ports:
  - "9800:8080"    # Web 管理界面
  - "7892:7890"    # 代理端口
```

---

## 📖 API 文档

### 认证

```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}
```

### 用户管理

```http
GET    /api/v1/users              # 用户列表
POST   /api/v1/users              # 创建用户
PUT    /api/v1/users/:id          # 更新用户
DELETE /api/v1/users/:id          # 删除用户
PATCH  /api/v1/users/:id/toggle   # 启停用户
```

### 节点管理

```http
GET    /api/v1/proxies            # 节点列表
POST   /api/v1/proxies            # 添加节点
POST   /api/v1/proxies/test       # 批量测速
GET    /api/v1/proxy-groups       # 分组列表
```

### 系统管理

```http
GET  /api/v1/health               # 健康检查
GET  /api/v1/system/status        # 系统状态
GET  /api/v1/system/stats         # 统计数据
POST /api/v1/system/reload        # 热更新配置
```

---

## 🔒 安全建议

1. **修改默认密码** - 首次登录后立即修改管理员密码
2. **更新 JWT 密钥** - 在生产环境设置强随机密钥
3. **使用 HTTPS** - 建议通过反向代理配置 SSL 证书
4. **防火墙配置** - 仅暴露必要端口

---

## 📝 开发指南

### 本地开发

```bash
# 后端
cd backend
go mod tidy
go run cmd/server/main.go

# 前端
cd frontend-admin
npm install
npm run dev
```

### 构建镜像

```bash
docker build -t proxyhub:latest .
```

### 清理数据重建

```bash
docker compose down -v
docker compose up -d --build
```

---

## 📄 License

MIT License

---

## 🙏 致谢

- [Mihomo](https://github.com/MetaCubeX/mihomo) - 高性能代理内核
- [Gin](https://github.com/gin-gonic/gin) - Go Web 框架
- [Ant Design](https://ant.design/) - React UI 组件库
- [Lucide](https://lucide.dev/) - 图标库
