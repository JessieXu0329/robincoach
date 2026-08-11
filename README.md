# Robin 教练

浅绿与白色的小清新内容网站，包含七个成长板块、手机短信登录、内容详情和管理后台。

## 本地启动

1. 分别在 `frontend`、`backend` 目录执行 `npm install`。
2. 将 `backend/.env.example` 复制为 `backend/.env`，填写腾讯云短信、COS 和管理员配置。
3. 两个终端分别执行 `npm run dev:backend` 和 `npm run dev:frontend`。
4. 前台访问 `http://localhost:5173`，后台访问 `http://localhost:5173/admin`。

内容默认写入 `backend/data/content.json`。生产环境应将该目录挂载为持久化卷。

