# 🥗 FoodSnap

> 📸 一个基于 AI 的轻量级饮食记录 Web 应用
> 通过拍照 + 描述，快速记录每天吃了什么，并自动分析饮食结构

---

## ✨ 功能特性

- 📷 **拍照记录** — 上传食物图片，快速记录每一餐
- 🧠 **AI 分析** — 自动识别荤素分类、健康评分、饮食建议
- 📅 **日历打卡** — 月视图日历，直观查看每日打卡情况
- 🔥 **连续打卡** — 自动统计连续打卡天数，激励坚持记录
- ✏️ **编辑记录** — 支持修改食物描述和图片，重新分析
- 🗑 **删除确认** — 优雅的删除确认弹窗，防止误操作
- 📊 **今日总结** — 根据荤素比例和评分自动生成饮食总结
- 💾 **本地存储** — 数据保存在 localStorage，刷新不丢失
- 🎨 **精致 UI** — iOS 风格设计，卡片式布局，圆角阴影
- 📱 **响应式** — 适配桌面和移动端浏览器

---

## 🚀 快速开始

```bash
git clone https://github.com/your-username/foodsnap.git
cd foodsnap
npm install
npm run dev
```

打开浏览器访问 `http://localhost:5173`

---

## 📂 项目结构

```
foodsnap/
├── src/
│   ├── components/
│   │   ├── FoodCard.jsx          # 食物卡片组件（图片置顶 + 评分环 + AI评价）
│   │   ├── UploadModal.jsx       # 上传/编辑弹窗（支持新增和编辑模式）
│   │   └── CalendarGrid.jsx      # 月视图日历网格组件
│   ├── pages/
│   │   └── Calendar.jsx          # 日历打卡页面（统计 + 月份切换 + 日期查看）
│   ├── utils/
│   │   ├── analyzeFood.js        # 模拟 AI 分析函数
│   │   ├── storage.js            # localStorage 工具（CRUD）
│   │   └── mockData.js           # 测试数据生成器（30种真实食物）
│   ├── App.jsx                   # 主应用（Tab导航 + 首页 + 删除确认弹窗）
│   ├── main.jsx                  # 入口文件
│   └── index.css                 # 全局样式 + 动画
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

---

## 🛠 技术栈

| 技术 | 用途 |
|------|------|
| ⚛️ React 18 | 函数组件 + Hooks |
| 🎨 TailwindCSS 3 | 原子化 CSS，绿色主题 |
| ⚡ Vite 6 | 构建工具，极速热更新 |
| 💾 localStorage | 本地数据持久化 |

---

## 🧠 AI 分析逻辑（MVP）

当前使用模拟 AI 分析，规则如下：

- **分类**：包含肉/鸡/牛/猪/鱼/虾等关键词 → 肉食，否则 → 素食
- **评分**：健康食物 80-95 分，油炸快餐 55-75 分
- **评价**：根据分类和评分生成个性化建议

> 后续可接入 OpenAI Vision API 实现真实的图片识别

---

## 📋 数据结构

```json
{
  "id": "string",
  "image": "base64 | url",
  "description": "红烧牛肉面",
  "type": "meat | vegetarian",
  "score": 68,
  "comment": "偏油腻，建议少喝汤",
  "createdAt": "2026-03-30T12:00:00.000Z"
}
```

---

## 📌 后续规划

- [x] 📅 日历打卡页面
- [x] ✏️ 编辑记录功能
- [x] 🗑 删除确认弹窗
- [x] 📊 饮食统计（今日总结）
- [ ] 📈 周报/月报统计图表
- [ ] 🤖 接入真实 AI（OpenAI Vision）
- [ ] 🔔 每日饮食提醒
- [ ] ☁️ 云同步 / 用户登录
- [ ] 📱 打包为移动端 App

---

## 📄 License

MIT License
