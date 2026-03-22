---
title: '初次建站'
description: '从第一篇记录开始，把博客搭建、主题优化和素材管理都整理成可持续维护的流程。'
pubDate: '2023-06-24'
updatedDate: '2023-09-25'
heroImage: '/uploads/legacy-background.jpg'
---

这篇文章来自旧站内容迁移，主题很朴素，但它很重要，因为它记录了博客真正开始运转时最早关心的几件事：怎么搭、怎么学、素材放哪、后面怎么继续维护。

## TODO

### 学习中

- [个人博客第 8 篇，优化主题](https://zhuanlan.zhihu.com/p/106060640)
- [从零开始搭建个人博客](https://zhuanlan.zhihu.com/p/102592286)
- [Hexo 配置文档](https://hexo.io/zh-cn/docs/configuration)
- [NexT Getting Started](https://theme-next.js.org/docs/getting-started/)
- [hexo-next 文档](https://hexo-next.readthedocs.io/zh_CN/latest/)
- [Markdown 语法整理](https://blog.csdn.net/witnessai1/article/details/52551362)
- [Markdown 与 LaTeX 简介](https://ashki23.github.io/markdown-latex.html#mathematical-formula)

### 网站备注

- [Font Awesome](https://fontawesome.com/)：图标资源
- [SMMS](https://smms.app/)：图床服务

### 背景图片

旧站里这张背景图一度托管在外部图床。迁到新的内容源之后，会尽量把这类站内素材统一收回到项目资产目录里，减少外部依赖。

![初次建站的背景图](/uploads/legacy-background.jpg)

## 为什么要迁到 Astro

旧站的静态结果仓库更适合部署，不适合继续承担写作入口。随着文章变多，直接维护生成后的 HTML 会越来越痛苦：

- 新增文章没有清晰的内容模型
- 页面、文章、配置和素材耦合在一起
- 想改结构时，很难只改源，不改产物

迁到 Astro 之后，文章重新回到 Markdown，页面布局交给组件，部署时再统一生成静态站。这样以后更新内容时，真正需要维护的是内容本身，而不是最终产出的 HTML。
