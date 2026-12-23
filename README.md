# 云图 HR 人力资源后台管理系统

前后端分离的人力资源后台管理系统，包含员工信息维护、部门管理、岗位管理、权限（角色 / 系统用户）管理。
登录密码使用 RSA 公钥加密传输，接口采用 JWT 鉴权，后端独立启动。

## 技术栈

| 端 | 技术 |
| --- | --- |
| 前端 | Vue 2.7、Vuex 3、Vue Router 3、Element UI 2.15、Axios、JavaScript、Vue CLI 5 + Webpack 5 |
| 后端 | Node.js、Express 4、MongoDB + Mongoose、JWT、bcryptjs、RSA（Node crypto） |

## 目录结构

```text
renli/
├── server/                  后端（独立启动）
│   ├── src/
│   │   ├── config/          环境配置、数据库连接
│   │   ├── models/          User / Role / Employee / Department / Position
│   │   ├── controllers/     业务控制器
│   │   ├── routes/          路由与权限点绑定
│   │   ├── middleware/      JWT 鉴权、权限校验、统一错误处理
│   │   ├── utils/           RSA、JWT、统一响应、权限目录
│   │   └── seed/            演示数据初始化
│   └── keys/                RSA 密钥对（首次启动自动生成）
└── web/                     前端（Vue CLI 5）
    ├── public/               HTML 模板
    ├── vue.config.js         开发代理 / Webpack 配置
    └── src/
        ├── api/             接口模块
        ├── components/      公共组件封装
        ├── layout/          整体布局（侧边栏 / 顶栏）
        ├── router/          路由与登录 / 权限守卫
        ├── store/           Vuex（用户、布局）
        ├── utils/           请求封装、RSA、Token、格式化
        └── views/           登录、工作台、员工、部门、岗位、权限
```

## 启动方式

前置条件：Node.js ≥ 18（已在 Node 24 下验证），本地 MongoDB 已启动（默认 `mongodb://127.0.0.1:27017/hr_admin`）。

### 1. 启动后端（端口 3000）

```bash
cd server
npm install
copy .env.example .env      # macOS/Linux 使用 cp .env.example .env
npm run seed                # 初始化演示数据（已有数据会跳过）
npm run dev                 # http://localhost:3000/api
```

- 首次启动会在 `server/keys/` 自动生成 RSA 密钥对，公钥通过 `GET /api/auth/public-key` 下发。
- 重置演示数据：`npm run seed -- --force`。

### 2. 启动前端（端口 8080）

```bash
cd web
npm install
npm run dev                 # http://localhost:8080
```

开发环境由 Vue CLI 的 devServer 代理 `/api` 到 `http://localhost:3000`；如需修改后端地址，调整 `web/vue.config.js` 的 `devServer.proxy`，或在 `web/.env.local` 中设置 `VUE_APP_API_BASE_URL`。

> 构建时 vue-loader v15 会输出 `export 'default' (imported as 'style0') was not found` 告警，这是 vue-loader 与 Webpack 5 的已知提示，不影响产物与运行。

### 演示账号

| 账号 | 密码 | 角色 | 权限说明 |
| --- | --- | --- | --- |
| admin | Admin@123 | 超级管理员 | 全部权限 |
| hr | HR@123456 | HR 主管 | 员工 / 部门 / 岗位维护，角色与用户只读 |
| viewer | Viewer@123 | 只读访客 | 各模块只读 |

## 功能清单

- **登录**：前端获取 RSA 公钥 → 加密密码 → 后端私钥解密校验；签发 JWT；Token 失效自动清除并跳转登录页。
- **工作台**：员工总数、正式 / 试用期、部门岗位数量、部门人数分布、人员构成、最近入职员工。
- **员工管理**：关键字 / 部门 / 在职状态筛选、分页、新增、编辑、详情抽屉、删除。
- **部门管理**：树形表格、上下级关系、负责人、员工数统计；存在下级部门 / 员工 / 岗位时禁止删除。
- **岗位管理**：筛选、分页、增删改查、编制人数；岗位下有员工时禁止删除。
- **权限管理**：
  - 角色权限：角色增删改 + 权限点树形配置（21 个权限点、5 个分组），内置角色保护；
  - 系统用户：账号增删改查、启用 / 停用、重置密码（RSA 加密）、当前账号与内置管理员保护。
- **个人中心**：账号信息、当前权限、修改密码（修改成功后强制重新登录）。

## 关键实现说明

- **HTTP 请求封装**：[request.js](web/src/utils/request.js) 统一 baseURL、超时、注入 `Authorization: Bearer <token>`；响应剥离 `{ code, message, data }`；对超时、断网、401/403/404/409/5xx 做统一错误提示，并发错误只保留一条 Message。
- **统一响应与异常**：后端所有接口返回 `{ code, message, data }`，`code = 0` 表示成功；`middleware/error.js` 统一处理校验失败、CastError、唯一索引冲突（409）、404 与 500。
- **RSA 登录**：[server/src/utils/rsa.js](server/src/utils/rsa.js) 使用 2048 位密钥、PKCS#1 v1.5 填充；前端 [rsa.js](web/src/utils/rsa.js) 使用 JSEncrypt；登录、新增用户、重置密码、修改密码均加密传输。
- **JWT 鉴权**：[auth.js](server/src/middleware/auth.js) 校验 Bearer Token 并加载最新用户与角色；`requirePermission(code)` 按权限点拦截，超级管理员放行。
- **前端权限**：路由 `meta.permission` + 全局前置守卫；`v-permission` 指令按权限点移除无权限按钮；侧边栏按权限动态渲染。
- **组件封装**：`AppPagination`（分页）、`SearchBar`（查询区）、`FormDialog`（弹窗表单）、`StatusTag`（状态标签）、`EmployeeCell`（员工头像信息）、`StatCard`（统计卡片）、`ChangePasswordDialog`（改密弹窗）。

## 主要接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | /api/auth/public-key | 获取 RSA 公钥 |
| POST | /api/auth/login | 登录（密码为 RSA 密文） |
| GET | /api/auth/profile | 当前用户信息与权限 |
| PUT | /api/auth/password | 修改密码（RSA 密文） |
| GET/POST | /api/employees | 员工列表 / 新增 |
| GET/PUT/DELETE | /api/employees/:id | 员工详情 / 更新 / 删除 |
| GET | /api/departments/tree | 部门树（含员工数） |
| GET/POST | /api/departments | 部门选项 / 新增 |
| PUT/DELETE | /api/departments/:id | 更新 / 删除部门 |
| GET/POST | /api/positions | 岗位列表 / 新增 |
| PUT/DELETE | /api/positions/:id | 更新 / 删除岗位 |
| GET | /api/roles/permissions | 权限点目录 |
| GET/POST | /api/roles | 角色列表 / 新增 |
| PUT/DELETE | /api/roles/:id | 更新 / 删除角色 |
| GET/POST | /api/users | 系统用户列表 / 新增 |
| PUT | /api/users/:id/reset-password | 重置密码（RSA 密文） |
| PUT/DELETE | /api/users/:id | 更新 / 删除系统用户 |
| GET | /api/dashboard/summary | 工作台统计 |

## 生产部署提示

1. 修改 `server/.env` 中的 `JWT_SECRET` 与数据库连接串。
2. 执行 `cd web && npm run build`，将 `web/dist` 交由 Nginx 托管，并把 `/api` 反向代理到后端服务。
3. `server/keys/` 中的私钥请勿提交到代码仓库。
