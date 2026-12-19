# github-zh

GitHub 网页端汉化油猴脚本（自托管加固版）。

## 安装

1. 在浏览器中安装 Tampermonkey（或 Violentmonkey）扩展。
2. 打开脚本地址：<https://cdn.jsdelivr.net/gh/tomking990909/github-zh@main/github-local.user.js>，在 Tampermonkey 弹出的安装页点击「安装」。
3. 打开 <https://github.com> 或 <https://gist.github.com>，界面应显示为中文。

## 文件说明

| 文件 | 用途 |
|---|---|
| `github-local.user.js` | 用户脚本本体 |
| `locales/zh-CN.json` | 中文词典，由本仓库自托管；脚本通过 jsDelivr 按固定 commit 拉取 |

## 相对原版的改动

- 删除点击「翻译」时调用 `GM_xmlhttpRequest` 的函数：原代码未提供服务地址，且该按钮属于会外发仓库描述的功能，已整体移除。
- 移除对 `cdn.bootcdn.net` 上 jQuery、timeago.js 的 `@require` 依赖，改用原生 JS 与浏览器内置 `Intl.RelativeTimeFormat`。
- 词典 `@resource` 改为本仓库固定 commit 地址，不再从原作者 `@master` 分支按最新版本拉取。
- 文本替换由 `innerHTML` 改为 `textContent`，消除词典内容被注入 HTML 的风险。
- 词典查询增加自有属性判断，避免 `constructor` 等原型链键被误当成译文。
- 修复原作者 `SUPPORT_LANG` 含 `ja` 却无对应资源导致 `JSON.parse` 报错的问题。

## 来源与致谢

原脚本作者 IuLeoo（`Iuleoo/GitHub_loc`），词典取自 `Iuleoo/GitHub_loc` 的 `locales/zh-CN.json`（blob SHA `86254b00`）。本仓库仅做安全加固与自托管，供个人使用。
