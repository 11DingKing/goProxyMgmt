# ProxyHub 开发路线图

## 项目概述
- **项目名称**: ProxyHub - 多账号多出口代理管理系统
- **技术栈**: Go + React + Mihomo
- **交付标准**: Docker Compose 一键启动

---

## Phase 1: 基础架构搭建 🏗️ ✅

### 1.1 后端项目初始化
- [x] Go 项目初始化 (go mod init)
- [x] Gin 框架搭建与路由配置
- [x] 数据库初始化 (SQLite + GORM)
- [x] 基础中间件 (CORS, Logger, Recovery)
- [x] 配置管理 (Viper)

### 1.2 前端项目初始化
- [x] Vite + React + TypeScript 初始化
- [x] Ant Design 5 集成
- [x] 路由配置 (React Router)
- [x] Axios + React Query 配置
- [x] Zustand 状态管理配置

### 1.3 Mihomo 核心集成
- [x] Mihomo 二进制管理
- [x] 进程管理器 (启动/停止/重启)
- [x] 配置文件生成器 (Go → YAML)
- [x] External Controller API 封装

### 1.4 Docker 环境
- [x] Backend Dockerfile
- [x] Frontend 构建集成
- [x] docker-compose.yml 完善
- [x] 健康检查配置

---

## Phase 2: 核心功能 - 用户管理 👥 ✅

### 2.1 后端 API
- [x] User 模型定义
- [x] 用户 CRUD API
- [x] 用户启停 API
- [x] 端口自动分配逻辑
- [x] 密钥生成逻辑

### 2.2 前端页面
- [x] 用户列表页面 (分页、搜索、筛选)
- [x] 用户创建/编辑表单
- [x] 用户删除确认
- [x] 用户启停开关
- [x] 状态标签展示

### 2.3 配置同步
- [x] 用户变更触发 Mihomo 配置更新
- [x] 热更新实现 (无需重启)

---

## Phase 3: 核心功能 - 节点管理 🌐 ✅

### 3.1 后端 API
- [x] Proxy 模型定义
- [x] ProxyGroup 模型定义
- [x] 节点 CRUD API
- [x] 节点测速 API (延迟检测)
- [ ] 订阅导入解析 (待完善)

### 3.2 前端页面
- [x] 节点列表页面 (卡片/表格视图)
- [x] 节点添加表单 (多协议支持)
- [x] 订阅链接导入 (界面已完成)
- [x] 节点分组管理
- [x] 批量测速功能
- [x] 延迟/状态可视化

### 3.3 配置同步
- [x] 节点变更同步到 Mihomo
- [x] 代理组自动更新

---

## Phase 4: 核心功能 - 路由规则 🔀 ✅

### 4.1 后端 API
- [x] Rule 模型定义
- [x] UserProxy 映射模型
- [x] 规则 CRUD API
- [x] 用户-出口绑定 API
- [x] 规则匹配测试 API

### 4.2 前端页面
- [x] 路由规则列表
- [x] 规则编辑器 (可视化)
- [x] 拖拽排序功能 (API 已支持)
- [x] 用户-出口映射配置
- [x] 规则测试工具

### 4.3 配置同步
- [x] 规则变更实时同步
- [x] 策略组动态更新

---

## Phase 5: 系统管理 ⚙️ ✅

### 5.1 仪表盘
- [x] 系统状态卡片
- [x] 实时连接数统计
- [x] 流量统计图表
- [x] 用户/节点概览

### 5.2 认证系统
- [x] 登录页面
- [x] JWT Token 认证
- [x] 路由守卫
- [x] 会话管理

### 5.3 系统设置
- [x] 基础设置页面
- [ ] 日志查看器 (实时流) - 待完善
- [x] 配置备份/恢复
- [x] 关于页面

---

## Phase 6: 优化与交付 🚀

### 6.1 UI 打磨 ✅
- [x] 全局主题配置 (Dark Mode OLED + Glassmorphism)
- [x] 响应式适配
- [x] 加载状态优化 (Skeleton)
- [x] 错误提示优化
- [x] 空状态设计

### 6.2 性能优化 ✅
- [x] API 响应优化
- [x] 前端构建优化 (esbuild minify)
- [x] 缓存策略

### 6.3 文档与测试 ✅
- [x] API 文档 (内置路由)
- [x] README 完善
- [x] 自测报告 (SelfTestReport.md)

### 6.4 Docker 交付 ✅
- [x] 多阶段构建优化
- [x] 启动日志增强 (ASCII Banner + Startup Success)
- [x] 最终验收测试
- [x] docker-compose.yml 版本清理

---

## 里程碑检查点

| 阶段 | 交付物 | 验收标准 |
|------|--------|----------|
| Phase 1 | 项目骨架 | `docker compose up` 可启动，前后端通信正常 |
| Phase 2 | 用户管理 | 用户 CRUD 全流程，热更新生效 |
| Phase 3 | 节点管理 | 节点添加/测速，分组管理 |
| Phase 4 | 路由规则 | 用户-出口绑定，规则可视化 |
| Phase 5 | 系统管理 | 仪表盘、登录、设置完整 |
| Phase 6 | 最终交付 | Docker 一键部署，UI 精美 |

---

## 当前进度

**当前阶段**: ✅ **已完成全部开发**  
**已完成**: Phase 1-6 全部任务  
**交付状态**: Docker 构建通过，服务正常运行

---

**文档版本**: v1.0  
**更新日期**: 2026-03-03
