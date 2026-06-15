# 网页弹幕抽奖系统

本项目按技术方案设计为正式前后端分离工程。

## 技术栈

前端：

- React
- Vite
- TypeScript
- Ant Design
- Zustand 预留
- Socket.IO Client
- qrcode.react

后端：

- NestJS
- TypeScript
- Prisma
- PostgreSQL
- Redis
- Socket.IO
- Swagger

部署：

- Docker Compose
- Nginx

## 目录

```text
frontend/             React + Vite 前端
backend/              NestJS 后端
backend/prisma/       Prisma schema 和迁移
deploy/nginx.conf     Nginx 配置
docker-compose.yml    PostgreSQL、Redis、Backend、Nginx 编排
```

根目录中的 `server.js` 和 `public/` 是早期零依赖原型，不属于正式技术方案实现。正式开发以 `frontend/` 和 `backend/` 为准。

## 核心规则

同一活动中，每个用户最多只能中奖一次。

实现位置：

- 抽奖候选池排除已有 `valid` 中奖记录的用户。
- 抽奖写入使用 Prisma 事务。
- Redis 锁防止同一奖项并发抽奖。
- PostgreSQL 部分唯一索引兜底：

```sql
CREATE UNIQUE INDEX "uniq_valid_winner_per_activity"
ON "winner"("activity_id", "participant_id")
WHERE "record_status" = 'valid';
```

## 本地开发

请按 [本地启动指南.md](</d:/part1/本地启动指南.md>) 手动启动。

安装依赖：

```bash
npm install
```

启动数据库和 Redis：

```bash
docker compose up postgres redis
```

配置后端环境变量：

```bash
copy backend\.env.example backend\.env
```

执行数据库迁移：

```bash
npm run prisma:migrate --workspace backend
```

启动后端：

```bash
npm run dev:backend
```

启动前端：

```bash
npm run dev:frontend
```

访问：

```text
前端：http://localhost:5173
后端 API：http://localhost:3000/api
Swagger：http://localhost:3000/api/docs
```
