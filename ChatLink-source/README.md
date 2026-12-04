# ChatLink

ChatLink 是一个跨国兴趣娱乐社交网页的前端演示项目，包含登录注册、速配、语音房、AI 翻译 Agent、合规风控 Agent、好友、战队、个人动态、消息中心、设置和 BI 看板等模块。

## 运行方式

项目为纯静态网页，直接双击 `index.html` 即可打开，无需后端和构建工具。

## 文件说明

- `index.html`：页面结构
- `styles.css`：全局样式
- `app.js`：核心业务与语音房、Agent 逻辑
- `social.js`：好友与战队系统
- `moments.js`：个人动态
- `messages.js`：消息中心与设置
- `translations.js`：多语言字典
- `analytics.html`：BI 看板
- `assets/`：默认头像等静态资源

## 说明

当前所有数据都保存在浏览器 localStorage，属于前端模拟；正式上线需接入后端、数据库、对象存储、推送和第三方登录等服务。
