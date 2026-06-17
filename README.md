<div align="center">
  <h1>🧼 CarWash CRM — Backend</h1>
  <p>
    <img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white" />
    <img src="https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white" />
    <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white" />
    <img src="https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white" />
    <img src="https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white" />
  </p>
  <p><i>REST API backend for a car wash management system</i></p>
</div>

---

REST API backend for managing car wash operations — orders, employees, shifts, and analytics. Built with Express.js.

## ✨ Features

- 🔐 **Role-based access** — Owner / Manager / Worker
- 📋 **Order lifecycle management** — from creation to completion
- 👥 **Employee management** — attendance, shifts, ratings
- 📊 **Real-time analytics** — revenue, performance, trends
- 📑 **Excel report generation** — export data for accounting
- 🌍 **Multi-language support** — i18n middleware
- 🐳 **Docker-ready** — easy deployment

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Runtime** | Node.js |
| **Framework** | Express.js |
| **Database** | PostgreSQL + better-sqlite3 |
| **Auth** | JWT + bcryptjs |
| **Reports** | ExcelJS |
| **Infra** | Docker |

## 🚦 Getting Started

```bash
npm install
cp .env.example .env  # configure your environment
npm run dev
```

## 📄 License

MIT
