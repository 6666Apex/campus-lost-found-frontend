# 校园失物招领管理系统（前端）

## 一、项目介绍

校园失物招领管理系统前端项目，基于 Vue 3 开发，为校园用户提供失物和招领信息的发布、查询及管理界面。

项目采用前后端分离架构，通过 Axios 调用 Spring Boot 后端 RESTful API，实现前后端数据交互。

## 二、技术栈

- Vue 3
- Vite
- JavaScript
- Element Plus
- Vue Router
- Axios
- npm

## 三、主要功能

### 1. 用户功能
- 用户登录
- 用户退出登录
- 登录状态管理
- 路由访问权限控制

### 2. 失物信息管理
- 失物信息列表
- 失物信息发布
- 关键词搜索
- 分页查询
- 编辑和删除

### 3. 招领信息管理
- 招领信息列表
- 招领信息发布
- 关键词搜索
- 分页查询
- 编辑和删除

### 4. 图片功能
- 物品图片上传
- 图片预览
- 图片展示
- 编辑时更换图片

### 5. 用户管理
- 用户列表查询
- 用户搜索
- 用户分页
- 用户角色修改
- 用户删除

### 6. 首页统计
- 失物信息数量统计
- 招领信息数量统计
- 用户数量统计

## 四、项目结构

```text
campus-lost-found-frontend/
├── public/
├── src/
│   ├── api/             # 后端接口请求
│   ├── assets/          # 静态资源
│   ├── components/      # 公共组件
│   ├── router/          # 路由配置
│   ├── views/           # 页面组件
│   ├── App.vue
│   └── main.js
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 五、运行环境

- Node.js
- npm
- Visual Studio Code
- 后端 Spring Boot 服务

## 六、本地运行

### 1. 克隆项目

```bash
git clone https://github.com/6666Apex/campus-lost-found-frontend.git
```

### 2. 进入项目目录

```bash
cd campus-lost-found-frontend
```

### 3. 安装依赖

```bash
npm install
```

### 4. 配置环境变量

在项目根目录创建 `.env.development` 文件：

```text
VITE_API_BASE_URL=http://localhost:8080
```

生产环境配置示例：

```text
VITE_API_BASE_URL=/api
```

注意：`.env` 文件属于本地环境配置，不要将包含个人信息或敏感内容的配置提交到 GitHub。

### 5. 启动项目

```bash
npm run dev
```

默认开发访问地址：

http://localhost:5173/

## 七、后端项目

后端项目基于 Spring Boot、MyBatis、MySQL 和 JWT 开发：

https://github.com/6666Apex/campus-lost-found

## 八、项目说明

本项目为个人实战学习项目，涵盖 Vue 3 前端开发、组件化开发、路由管理、Axios 接口请求、前后端分离以及用户权限控制等内容。