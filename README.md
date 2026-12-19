# Haosen SRM Next（现代化前后端分离原型框架）

基于 **Java 21 + Spring Boot 3 + Refine + React + Ant Design 5** 构建的企业级 SRM 原型框架，支持 **PC 桌面端 + 企业微信 H5 手机网页版自适应**，并预留了**旧 SRM 系统 iframe 渐进式共存**、**Keycloak 统一认证**与 **Flowable 工作流**扩展点。

---

## 一、目录结构

```text
SRM_NEW/
├── docker-compose.yml       # 可选：Keycloak + MariaDB 基础设施（后期启用）
├── srm-backend/             # 后端：Java 21 + Spring Boot 3.4 + Spring Security + OpenAPI 3
└── srm-frontend/            # 前端：Refine 4 + React 18 + TypeScript + Vite + Ant Design 5
```

---

## 二、快速启动看 Demo

### 1. 启动前端（立即可看 Demo，无需先启后端）

> 前端内置了 **API 自动降级 Mock**：如果 Java 21 后端已启动（`localhost:8080`），自动走真实后端接口；如果后端未启动，自动切换为内置内存数据，方便先看界面与交互效果。

```bash
cd D:\SRM\SRM_NEW\srm-frontend
npm install
npm run dev
```

浏览器访问：**http://localhost:5173**
- 默认账号：`admin` / `123456`（也可直接点击登录页的「企业微信 H5 免登演示」）
- 按 `F12` 打开浏览器开发者工具切换到**手机模式**，即可直接预览**企微 H5 适配效果**（侧边栏自动收起为抽屉、宽表格自动切换为手机卡片、弹窗自动全屏）。

### 2. 启动后端（需要 JDK 21+）

> 注：如果本机默认 `JAVA_HOME` 仍是老 SRM 用的 JDK 8，启动后端前请临时切换为 JDK 21，或在 IDEA 中为 `srm-backend` 指定 Project SDK = Java 21。

```bash
cd D:\SRM\SRM_NEW\srm-backend
mvn spring-boot:run
```

- 后端服务地址：`http://localhost:8080`
- Swagger / OpenAPI 3 文档：`http://localhost:8080/swagger-ui.html`

---

## 三、已预留的后期扩展能力

| 能力 | 所在位置 | 说明 |
| :--- | :--- | :--- |
| **PC / 企微 H5 自适应列表** | `srm-frontend/src/components/ResponsiveList.tsx` | 宽屏渲染 Antd Table，`<768px` 自动切换为移动端卡片 |
| **老 SRM 页面渐进共存** | `srm-frontend/src/pages/legacy/index.tsx` | 新主壳通过 `iframe` 托管未迁移的老 FTL 页面 |
| **企微 H5 免登入口** | `srm-backend/.../auth/AuthController.java` | 预留 `/api/auth/wecom/login` 接企微 `code` 换用户逻辑 |
| **Keycloak / OAuth2 接入** | `docker-compose.yml` + `application.yml` | 后期启用 `oauth2-resource-server` 即可切换统一认证 |
| **Java 21 虚拟线程** | `application.yml` (`spring.threads.virtual.enabled: true`) | 已开启虚拟线程，高并发 IO 场景零改造受益 |
