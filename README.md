# 🧭 Horizon AI (WandrAI) — Your Intelligent Travel Companion

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.io/)

**Horizon AI** is a state-of-the-art, AI-powered travel safety and assistance platform. Combining cutting-edge large language models with real-time safety intelligence, Horizon provides a seamless, secure, and personalized exploration experience for travelers worldwide.

---

## ✨ Key Features

### 🧠 AI-Powered Itinerary Engine
- **Dynamic Generation**: Tailor-made travel plans based on your interests, budget, and timeline.
- **Smart Recommendations**: Discover activities and destinations you'll actually love.
- **Real-time Adjustments**: Modify your trip on the fly with AI assistance.

### 🛡️ Smart Safety & SOS Suite
- **TravelSafe Interface**: Comprehensive safety maps with real-time risk assessments.
- **SOS Command**: Immediate emergency protocols, broadcasting your location to pre-configured contacts.
- **Real-Time Alerts**: Stay informed with localized safety notifications and health advisories.

### 🗺️ Discovery & Exploration
- **Hidden Gems**: Explore obscure, authentic locations away from the tourist traps.
- **Landmark Recognition**: Use vision AI to identify landmarks and learn their history instantly.
- **Transit Hub**: Live transit tracking and commuting assistance.

### 🧳 Practical Travel Tools
- **AI Packing Assistant**: Smart checklists based on your destination's weather and planned activities.
- **Health Advisories**: Up-to-date medical and vaccination requirements for global travel.
- **Emergency Contacts**: Securely manage and sync your vital contacts across devices.

### 🕹️ Admin Command Center
- **Live Monitoring**: Real-time dashboard for system health, user activity, and incident responses.
- **Safety Ops**: Manage global safety data and resolve emergency incidents directly.

---

## 🚀 Tech Stack

### Frontend
- **Framework**: [React 18](https://reactjs.org/) with [Vite](https://vitejs.dev/) for lightning-fast development.
- **Language**: [TypeScript](https://www.typescriptlang.org/) for robust, type-safe code.
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) & [shadcn/ui](https://ui.shadcn.com/) for a premium, accessible UI/UX.
- **Animations**: [Framer Motion](https://www.framer.com/motion/) for fluid, high-end transitions and micro-interactions.
- **State Management**: [TanStack Query](https://tanstack.com/query/latest) (React Query) for efficient data fetching and caching.

### Backend & Integrations
- **Authentication & Database**: [Supabase](https://supabase.io/) (PostgreSQL & GoTrue) for secure auth and real-time syncing.
- **AI Models**: Google Gemini & OpenAI API for generative travel planning and computer vision.
- **Maps**: [OpenFreeMap](https://openfreemap.org/) & [Leaflet](https://leafletjs.com/) for privacy-focused, high-performance mapping.
- **Icons**: [Lucide React](https://lucide.dev/) for a consistent, modern icon set.

---

## 🛠️ Project Structure

```bash
horizon-ai/
├── src/
│   ├── components/       # Reusable UI components & shadcn primitives
│   ├── contexts/         # Authentication and Theme providers
│   ├── hooks/            # Custom React hooks for logic reuse
│   ├── lib/              # Utility functions and configuration (Supabase, API clients)
│   ├── pages/            # Main application views (Home, Admin, TravelSafe, etc.)
│   ├── services/         # API integration logic (AI Engines, Safety, Transit)
│   ├── types/            # Global TypeScript interfaces and types
│   └── db/               # Local simulation data for demo purposes
├── public/               # Static assets
└── tailwind.config.ts    # Custom design system configuration
```

---

## ⚙️ Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18.0 or later)
- [npm](https://www.npmjs.com/) or [Bun](https://bun.sh/)

### 2. Installation
```bash
# Clone the repository
git clone <repository-url>

# Navigate to the project directory
cd horizon-ai

# Install dependencies
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory and add your API keys:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GEMINI_API_KEY=your_google_gemini_key
VITE_OPENAI_API_KEY=your_openai_key
```

### 4. Running the App
```bash
npm run dev
```
The application will be available at `http://localhost:5173`.

---

## 🌐 Deployment

The application is optimized for deployment on platforms like **Vercel** or **Netlify**.

1. Connect your GitHub repository.
2. Configure build settings:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add environment variables to the deployment platform.

---

## 🤝 Contribution

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1. Fork the Project.
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`).
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the Branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

---

<p align="center">
  Built with ❤️ by the Horizon AI Team
</p>
