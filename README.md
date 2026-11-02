# 📖 自然拼读小助手（Natural Phonics Assistant）

> 拍照识别英文材料里的单词，点击即可听标准发音 —— 一个给小学阶段孩子用的自然拼读练习 PWA。

[![Tech](https://img.shields.io/badge/React-18-22D3EE)]()
[![Tech](https://img.shields.io/badge/Vite-646CFF)]()
[![Tech](https://img.shields.io/badge/Tesseract.js-3C93AC)]()
[![Tech](https://img.shields.io/badge/Express-000000)]()
[![Tech](https://img.shields.io/badge/PWA-5A0FC8)]()
[![License](https://img.shields.io/badge/license-MIT-green)]()

<!-- 👉 截图放这里：建议 2 张 —— ① 学生端拍照识别结果页 ② 老师后台单词管理页 -->
<!-- 文件建议命名：assets/student.png、assets/teacher.png，并在下方图片语法中引用 -->

---

## 为什么会做这个

小学低年级的自然拼读练习有个很具体的痛点：**家长不是英语老师，没法随时指着书上的单词发音**。
市面上的背单词 App 要手动输入、要联网、要账号——对刚起步的孩子和家长来说摩擦太高。

所以我做了三件事让它变简单：
1. **不用打字** —— 摄像头拍一下，单词自己出来
2. **不用注册** —— 打开就能用
3. **不用联网也能看已学内容** —— PWA 可添加到主屏幕，离线可用

---

## ✨ 功能

| 模块 | 说明 |
|:---|:---|
| 📷 **拍照识别** | 手机摄像头拍摄英文材料（绘本、课本、卡片），浏览器端 Tesseract.js OCR 提取单词 |
| 🎧 **点击发音** | 老师上传单词音频，学生点击即播，随学随听 |
| 🧠 **单词卡** | 识别结果自动生成单词卡（拼写 + 音频 + 图片），点击发音 |
| 👩‍🏫 **老师后台** | 密码保护，管理单词库与音频上传 |
| 📱 **PWA** | 可添加到手机主屏幕，离线可用，无应用商店安装成本 |

---

## 🛠 技术栈

| 模块 | 技术 | 为什么选它 |
|:---|:---|:---|
| 前端框架 | React 18 + Vite | 组件化拆分学生端/老师端，构建快 |
| OCR | Tesseract.js | **纯浏览器端**，图片不出设备——儿童内容天然该这样 |
| 音频播放 | Howler.js | 轻量、移动端兼容好、加载快 |
| 后端 | Express.js | 只做单词库与音频存储，够用即可 |
| 数据存储 | JSON 文件 | 这个体量不需要数据库，少一个依赖少一份运维 |
| 部署 | Vercel + Railway | 前端静态 + 后端容器，各用各的托管 |

---

## 🚀 快速开始

```bash
# 前端
cd frontend && npm install && npm run dev

# 后端
cd backend && npm install && node server.js
```

---

## 📂 目录结构

```
frontend/
  src/
    components/   AudioUploader · CameraCapture · OCRDisplay · WordCard
    pages/        StudentPage · TeacherPage
    services/     api · ocr
backend/
  server.js      Express 服务（单词库 + 音频）
```

---

## 💡 我在这个项目里练到什么

- **端侧 AI 的可行性边界**——OCR 放在浏览器端，牺牲一点精度换来"图片不出设备"，对儿童内容是值得的取舍
- **PWA 的实际收益**——跳过应用商店审核与安装 friction，对低龄用户的家长场景尤其明显
- **识别的准确率比"能识别"更重要**——所以单词卡要人工可编辑、可上传音频兜底，而不是完全信任 OCR 结果

---

## 📌 相关

- 后端/模型相关：[doubao-search](https://github.com/itr-del/doubao-search) · [context-switcher](https://github.com/itr-del/context-switcher)
- 更多我的项目：[github.com/itr-del](https://github.com/itr-del)

> 📍 部署地址 / 演示视频：<!-- 请补 -->
