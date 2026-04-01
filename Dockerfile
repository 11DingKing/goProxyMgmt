# ========================================
# Stage 1: Build Frontend
# ========================================
FROM node:20-alpine AS frontend-builder

WORKDIR /app/frontend

# 复制 package.json 并安装依赖
COPY frontend-admin/package*.json ./
RUN npm ci --registry=https://registry.npmmirror.com

# 复制源码并构建
COPY frontend-admin/ ./
RUN npm run build

# ========================================
# Stage 2: Build Backend
# ========================================
FROM golang:1.22-alpine AS backend-builder

# 安装构建依赖
RUN apk add --no-cache git ca-certificates tzdata

WORKDIR /app/backend

# 设置 Go 代理
ENV GOPROXY=https://goproxy.cn,direct

# 复制 go.mod 并下载依赖
COPY backend/go.mod ./
RUN go mod download

# 复制源码并构建
COPY backend/ ./
RUN go mod tidy && CGO_ENABLED=0 GOOS=linux go build -ldflags="-w -s" -o /app/proxyhub ./cmd/server

# ========================================
# Stage 3: Runtime
# ========================================
FROM alpine:3.19

# 安装运行时依赖
RUN apk add --no-cache \
    ca-certificates \
    tzdata \
    curl \
    && rm -rf /var/cache/apk/*

WORKDIR /app

# 从构建阶段复制产物
COPY --from=backend-builder /app/proxyhub /app/proxyhub
COPY --from=frontend-builder /app/frontend/dist /app/static

# 创建数据目录
RUN mkdir -p /app/data /app/mihomo

# 复制预下载的 Mihomo 二进制文件
COPY mihomo-bin/mihomo /app/mihomo/mihomo
RUN chmod +x /app/mihomo/mihomo

# 设置时区
ENV TZ=Asia/Shanghai

# 暴露端口
EXPOSE 8080 7890 9090

# 启动命令
CMD ["/app/proxyhub"]
