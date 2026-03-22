# RorySpt Astro Blog

这是新的博客内容源项目，用来替代“直接维护生成后的静态 HTML”。

目标：

- 用 Markdown 管理文章
- 用 Astro 生成静态站
- 后续同时支持 GitHub Pages 和自有服务器部署

## 当前状态

- 已基于官方 Astro blog 模板初始化
- 已改成 `RorySpt 个人资料站`
- 已迁入一篇旧文章：`初次建站`
- 已把旧站背景图和头像复制到项目资产目录，便于后续继续迁移

## 目录说明

```text
src/
  components/        公共组件
  content/blog/      博客文章 Markdown
  layouts/           页面布局
  pages/             路由页面
  assets/            文章配图和站点素材
```

## 常用命令

在项目根目录执行：

```bash
npm install
npm run dev
npm run build
npm run preview
npm run cms:proxy
npm run deploy:server
```

说明：

- `npm run dev`：本地开发预览，默认端口 `4321`
- `npm run build`：生成静态文件到 `dist/`
- `npm run preview`：本地预览构建结果
- `npm run cms:proxy`：启动 Decap CMS 的本地 Git 代理
- `npm run deploy:server`：构建并上传到当前服务器的 Astro 站点目录

## 写新文章

在 `src/content/blog/` 下新建 Markdown 文件，例如：

```md
---
title: '文章标题'
description: '文章摘要'
pubDate: '2026-03-22'
updatedDate: '2026-03-22'
heroImage: '../../assets/legacy-background.jpg'
---

这里开始写正文。
```

说明：

- `heroImage` 可选
- 如果要通过 CMS 上传图片，优先使用 `public/uploads/`
- 正文直接写 Markdown 即可

## Decap CMS

后台入口：

```text
/admin/
```

本地调试方式：

1. 终端 1：

```bash
npm run cms:proxy
```

2. 终端 2：

```bash
npm run dev
```

3. 浏览器打开：

```text
http://localhost:4321/admin/
```

说明：

- 当前项目已接入 Decap 的后台静态文件和文章集合映射
- 本地模式通过 `decap-server` 直接写当前 Git 仓库
- 线上 GitHub 登录依赖服务器上的 OAuth Proxy（监听 `9000`）

## 部署思路

### 方案 1：继续部署到 GitHub Pages

- 将 `dist/` 产物发布到静态站仓库
- GitHub Pages 继续托管产物

### 方案 2：部署到当前服务器

默认命令：

```bash
npm run deploy:server
```

脚本会做三件事：

- 以 `SITE_URL=http://36.137.23.201:8888` 构建 Astro
- 上传 `dist/` 到服务器 `/var/www/astro-blog`
- 保持服务器 `nginx` 继续指向 Astro 产物

如果以后改成正式域名，只需要：

- 修改 `astro.config.mjs` 的默认 `site`
- 或运行部署前设置 `SITE_URL`

## 后续建议

- 继续迁移旧文章
- 补站点头像、社交资料、域名信息
- 统一图片和其它资源托管策略
- 后续再决定是否接 CMS 写作入口
