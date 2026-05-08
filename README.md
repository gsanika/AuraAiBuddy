# 🎵 AuraAiBuddy

> **AI-Powered Music & Wellness Companion** — Your personal AI buddy for music discovery, recommendations, and wellness tracking.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-purple?style=flat-square)

---

## 📌 About

AuraAiBuddy is an intelligent application that leverages AI to provide personalized music recommendations, mood-based playlist curation, and wellness insights. Built with modern technologies, it offers a seamless experience for music lovers seeking discovery and mental well-being.

---

## 🎯 Features

- 🎶 **AI Music Discovery** — Smart recommendations based on mood and preferences
- 🧠 **Mood Detection** — AI analyzes emotional state and suggests appropriate music
- 📊 **Wellness Tracking** — Monitor music listening patterns and mental health metrics
- ⚡ **Real-time Processing** — Fast and responsive user experience
- 🌙 **Personalized Playlists** — Dynamically curated based on listening history
- 🔐 **Secure Authentication** — User data protection and privacy

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| **TypeScript** | Type-safe application development |
| **Node.js** | Backend runtime |
| **Express.js** | API framework |
| **AI/ML Libraries** | Music recommendations & mood detection |
| **Database** | User data & preferences storage |
| **Frontend** | React/Vue.js UI framework |

---

## ⚙️ Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### 1. Clone the Repository
```bash
git clone https://github.com/gsanika/AuraAiBuddy.git
cd AuraAiBuddy
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
Create a `.env` file with necessary configurations:
```env
PORT=3000
NODE_ENV=development
DATABASE_URL=your_database_url
AI_API_KEY=your_ai_service_key
```

### 4. Run the Application
```bash
npm start
```

---

## 📂 Project Structure

```
AuraAiBuddy/
├── src/
│   ├── controllers/      # Request handlers
│   ├── models/           # Data models
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   ├── middleware/       # Custom middleware
│   └── utils/            # Helper functions
├── tests/                # Test suites
├── package.json          # Dependencies
├── tsconfig.json         # TypeScript config
└── README.md             # This file
```

---

## 🚀 Usage

### Basic Setup
```typescript
import { AuraAiBuddy } from './src';

const buddy = new AuraAiBuddy({
  apiKey: process.env.AI_API_KEY
});

// Get music recommendations based on mood
const recommendations = await buddy.getMusicByMood('happy');
```

---

## 🔗 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/recommendations` | Get personalized recommendations |
| `POST` | `/api/mood` | Submit mood and get playlist |
| `GET` | `/api/wellness` | Retrieve wellness metrics |
| `POST` | `/api/preferences` | Update user preferences |

---

## 🧪 Testing

Run tests with:
```bash
npm test
```

---

## 📝 License

This project is open source and available under the MIT License.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## 📧 Contact

For questions or suggestions, reach out at **galgundesanika@gmail.com**
