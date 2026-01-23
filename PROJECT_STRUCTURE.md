# QuantumWealth Project Structure

```
quantumwealth/
├── README.md                       # Main project documentation
├── ARCHITECTURE.md                 # Technical architecture details
├── .gitignore                      # Git ignore rules
│
├── frontend/                       # React frontend application
│   ├── package.json               # Frontend dependencies
│   ├── vite.config.js             # Vite configuration
│   ├── tailwind.config.js         # Tailwind CSS config
│   ├── postcss.config.js          # PostCSS config
│   ├── index.html                 # HTML entry point
│   │
│   └── src/                       # Source files
│       ├── main.jsx               # React entry point
│       ├── App.jsx                # Main application component
│       └── index.css              # Global styles with Tailwind
│
└── backend/                        # Node.js/Express backend
    ├── package.json               # Backend dependencies
    ├── server.js                  # Express server & API
    ├── test.js                    # Test suite
    └── .env.example               # Environment variables template
```

## File Descriptions

### Root Level
- **README.md**: Complete project documentation with setup instructions
- **ARCHITECTURE.md**: Technical architecture and design decisions
- **.gitignore**: Excludes node_modules, build files, env files

### Frontend (`/frontend`)
- **package.json**: React, Recharts, Framer Motion, Tailwind, Vite
- **vite.config.js**: Dev server on port 5173, API proxy to backend
- **tailwind.config.js**: Tailwind CSS configuration
- **postcss.config.js**: PostCSS with Tailwind and Autoprefixer
- **index.html**: Main HTML file with root div
- **src/main.jsx**: React 18 entry point with StrictMode
- **src/App.jsx**: Main component with Monte Carlo simulation (28KB)
- **src/index.css**: Global CSS with Tailwind directives

### Backend (`/backend`)
- **package.json**: Express, CORS, Dotenv dependencies
- **server.js**: Express API server with Monte Carlo engine (11KB)
- **test.js**: Test suite for simulation and metrics
- **.env.example**: Template for environment variables

## Key Features by File

### App.jsx
- Portfolio asset management (add/edit/remove)
- Monte Carlo simulation engine (Box-Muller transform)
- Three visualization modes (projection, distribution, paths)
- Real-time statistics calculation
- Animated UI with Framer Motion
- Responsive design with Tailwind

### server.js
- RESTful API endpoints
- Monte Carlo simulation service
- Value at Risk (VaR) calculation
- Portfolio metrics (Sharpe ratio, volatility)
- Efficient frontier optimization
- Input validation and error handling

## Getting Started

1. Extract the zip file
2. Install dependencies in both directories
3. Start backend server (port 3001)
4. Start frontend dev server (port 5173)
5. Open browser to localhost:5173

## Technology Stack

**Frontend**:
- React 18.2.0
- Recharts 2.10.3
- Framer Motion 10.16.16
- Tailwind CSS 3.4.0
- Vite 5.0.8

**Backend**:
- Node.js
- Express 4.18.2
- CORS 2.8.5

## Total Lines of Code
- Frontend: ~650 lines (App.jsx)
- Backend: ~330 lines (server.js)
- Config: ~100 lines (various configs)
- **Total: ~1,080 lines**

## Production Ready Features
✅ Full-stack architecture
✅ Monte Carlo simulation engine
✅ Interactive data visualizations
✅ Portfolio optimization APIs
✅ Risk analytics (VaR, CVaR)
✅ Responsive design
✅ Error handling
✅ Input validation
✅ Production build scripts

Ready to deploy to Vercel (frontend) and Heroku/Railway (backend)!
