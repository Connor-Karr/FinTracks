# QuantumWealth - Portfolio Risk Analyzer

A full-stack portfolio management application that uses Monte Carlo simulation to forecast investment outcomes, analyze risk, and visualize potential future portfolio values.

![QuantumWealth](https://img.shields.io/badge/Status-Production%20Ready-success)
![License](https://img.shields.io/badge/License-MIT-blue)

## 🎯 Project Overview

QuantumWealth helps investors understand their portfolio risk by running thousands of simulations based on historical return patterns and volatility. The application provides:

- **Monte Carlo Simulation Engine**: Runs 100-10,000 simulations to project portfolio values
- **Interactive Visualizations**: Multiple chart views showing projections, distributions, and sample paths
- **Risk Analytics**: Value at Risk (VaR), percentile analysis, and statistical insights
- **Portfolio Optimization**: Efficient frontier calculation for optimal asset allocation
- **Real-time Configuration**: Adjust assets, returns, volatility, and time horizons instantly

## 🏗️ Tech Stack

### Frontend
- **React 18** - Modern UI framework with hooks
- **Recharts** - Beautiful, responsive data visualizations
- **Framer Motion** - Smooth animations and transitions
- **Tailwind CSS** - Utility-first styling
- **Vite** - Lightning-fast build tool

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **Custom Monte Carlo Engine** - Box-Muller transform for normal distribution

## 📊 Key Features

### 1. Monte Carlo Simulation
The core engine uses the Box-Muller transform to generate normally distributed returns:

```javascript
generateNormalRandom(mean, stdDev) {
  const u1 = Math.random();
  const u2 = Math.random();
  const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return mean + z0 * stdDev;
}
```

### 2. Statistical Analysis
- Percentiles (10th, 25th, 50th, 75th, 90th)
- Mean & Standard Deviation
- Min/Max scenarios
- Value at Risk (VaR)
- Conditional VaR (CVaR)

### 3. Visualization Modes

#### Projection View
Shows percentile bands over time with area charts to understand value ranges.

#### Distribution View
Bar chart showing final value distribution across percentiles.

#### Paths View
Displays individual simulation paths (20-100 samples).

## 🚀 Getting Started

### Prerequisites
- Node.js 16+
- npm or yarn

### Installation

1. **Extract the project**
```bash
unzip quantumwealth.zip
cd quantumwealth
```

2. **Install backend dependencies**
```bash
cd backend
npm install
```

3. **Install frontend dependencies**
```bash
cd ../frontend
npm install
```

### Running the Application

1. **Start the backend server** (in terminal 1)
```bash
cd backend
npm start
# Server runs on http://localhost:3001
```

2. **Start the frontend** (in terminal 2)
```bash
cd frontend
npm run dev
# Frontend runs on http://localhost:5173
```

3. **Access the application**
Open your browser to `http://localhost:5173`

## 📡 API Endpoints

### POST /api/simulate
Run Monte Carlo simulation for a portfolio.

**Request:**
```json
{
  "portfolio": [
    {
      "name": "US Stocks",
      "amount": 50000,
      "expectedReturn": 0.10,
      "volatility": 0.18
    }
  ],
  "years": 20,
  "simulations": 1000
}
```

### POST /api/var
Calculate Value at Risk.

### POST /api/metrics
Get portfolio metrics (expected return, volatility, Sharpe ratio).

### POST /api/optimize
Calculate efficient frontier.

## 📈 Usage Guide

1. **Configure Your Portfolio**
   - Add assets with the "+ Add Asset" button
   - Set amount, expected return, and volatility for each asset
   - View real-time weight calculations

2. **Set Simulation Parameters**
   - Choose time horizon (5-50 years)
   - Select number of simulations (100-5,000)

3. **Run Simulation**
   - Click "Run Monte Carlo Simulation"
   - View results in multiple visualization modes
   - Analyze key insights and statistics

4. **Interpret Results**
   - 90th percentile: Best case scenario (10% chance to exceed)
   - Median: Most likely outcome (50% probability)
   - 10th percentile: Worst case scenario (90% confidence above this)

## 🎨 Design Philosophy

The UI features a sophisticated dark theme with amber/orange accents:
- Deep slate backgrounds with gradient overlays
- Amber highlights for important data
- Smooth animations for state transitions
- Color-coded risk levels (green=upside, red=downside)

## 📊 Mathematical Foundation

### Expected Portfolio Return
```
E(Rp) = Σ(wi × E(Ri))
```

### Portfolio Volatility
```
σp = √(Σ(wi² × σi²))
```

### Sharpe Ratio
```
Sharpe = (E(Rp) - Rf) / σp
```

## 🔮 Future Enhancements

- Asset correlation modeling
- Historical data integration
- Advanced portfolio optimization
- Rebalancing strategies
- Tax considerations
- Inflation adjustments
- Retirement planning scenarios

## 🧪 Testing

Run backend tests:
```bash
cd backend
npm test
```

## ⚠️ Disclaimer

This tool is for educational purposes only. Past performance does not guarantee future results. The Monte Carlo simulation makes simplifying assumptions and should not be the sole basis for investment decisions. Always consult with a qualified financial advisor.

## 📝 License

MIT License - feel free to use this project for learning or as a foundation for your own portfolio management tool.

## 🤝 Contributing

Contributions welcome! Areas of interest:
- Improving simulation accuracy
- Adding more asset classes
- Enhancing visualizations
- Performance optimizations

## 📧 Support

For questions or issues, please open an issue on GitHub.

---

**Built with ❤️ for investors who want to understand their portfolio risk**
