# 📖 自然拼读小助手

拍照识别英文单词，点击播放标准发音。

## 功能

- 📷 **拍照识别** — 手机摄像头拍摄英文材料，Tesseract.js 浏览器端 OCR
- 🎧 **点击发音** — 老师上传单词音频，学生点击学习
- 👩‍🏫 **老师后台** — 密码保护，管理单词和音频
- 📱 **PWA** — 可添加到手机主屏幕，离线可用

## 技术栈

| 模块 | 技术 |
|------|------|
| 前端框架 | React 18 + Vite |
| OCR | Tesseract.js |
| 音频播放 | Howler.js |
| 后端 | Express.js |
| 数据存储 | JSON 文件 |
| 部署 | Vercel + Railway |

## 开发

```bash
# 前端
cd frontend && npm install && npm run dev

# 后端
cd backend && npm install && npm run dev
```

## 老师密码

默认密码：`admin123`

生产环境请通过环境变量 `TEACHER_PASSWORD` 修改。
