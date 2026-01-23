const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Monte Carlo Simulation Service
class PortfolioSimulator {
  constructor(portfolio, years, simulations) {
    this.portfolio = portfolio;
    this.years = years;
    this.simulations = simulations;
  }

  // Box-Muller transform for generating normally distributed random numbers
  generateNormalRandom(mean = 0, stdDev = 1) {
    let u1 = 0, u2 = 0;
    while (u1 === 0) u1 = Math.random();
    while (u2 === 0) u2 = Math.random();
    
    const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
    return z0 * stdDev + mean;
  }

  // Run Monte Carlo simulation
  runSimulation() {
    const results = {
      paths: [],
      statistics: {},
      yearlyData: []
    };

    const initialValue = this.portfolio.reduce((sum, asset) => sum + asset.amount, 0);
    const allFinalValues = [];

    // Run simulations
    for (let i = 0; i < this.simulations; i++) {
      let portfolioValue = initialValue;
      const path = [{ year: 0, value: portfolioValue }];

      for (let year = 1; year <= this.years; year++) {
        let totalReturn = 0;

        // Calculate weighted portfolio return
        this.portfolio.forEach(asset => {
          const weight = asset.amount / initialValue;
          const assetReturn = this.generateNormalRandom(
            asset.expectedReturn,
            asset.volatility
          );
          totalReturn += assetReturn * weight;
        });

        portfolioValue *= (1 + totalReturn);
        path.push({ year, value: portfolioValue });
      }

      results.paths.push(path);
      allFinalValues.push(portfolioValue);
    }

    // Calculate statistics
    allFinalValues.sort((a, b) => a - b);
    
    const getPercentile = (p) => {
      const index = Math.floor(allFinalValues.length * p);
      return allFinalValues[index];
    };

    results.statistics = {
      mean: allFinalValues.reduce((a, b) => a + b, 0) / allFinalValues.length,
      median: getPercentile(0.5),
      stdDev: this.calculateStdDev(allFinalValues),
      percentiles: {
        p5: getPercentile(0.05),
        p10: getPercentile(0.10),
        p25: getPercentile(0.25),
        p75: getPercentile(0.75),
        p90: getPercentile(0.90),
        p95: getPercentile(0.95)
      },
      min: allFinalValues[0],
      max: allFinalValues[allFinalValues.length - 1],
      initialValue
    };

    // Calculate year-by-year statistics
    for (let year = 0; year <= this.years; year++) {
      const yearValues = results.paths.map(path => path[year].value).sort((a, b) => a - b);
      
      results.yearlyData.push({
        year,
        mean: yearValues.reduce((a, b) => a + b, 0) / yearValues.length,
        median: yearValues[Math.floor(yearValues.length * 0.5)],
        p10: yearValues[Math.floor(yearValues.length * 0.10)],
        p25: yearValues[Math.floor(yearValues.length * 0.25)],
        p75: yearValues[Math.floor(yearValues.length * 0.75)],
        p90: yearValues[Math.floor(yearValues.length * 0.90)]
      });
    }

    return results;
  }

  calculateStdDev(values) {
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const squareDiffs = values.map(value => Math.pow(value - mean, 2));
    const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / values.length;
    return Math.sqrt(avgSquareDiff);
  }

  // Calculate efficient frontier
  calculateEfficientFrontier(targetReturns = [0.04, 0.06, 0.08, 0.10, 0.12, 0.14]) {
    const frontier = [];

    for (let targetReturn of targetReturns) {
      // Simplified optimization - equal weighting for demo
      const optimizedWeights = this.optimizePortfolio(targetReturn);
      
      frontier.push({
        expectedReturn: targetReturn,
        risk: this.calculatePortfolioRisk(optimizedWeights),
        weights: optimizedWeights
      });
    }

    return frontier;
  }

  optimizePortfolio(targetReturn) {
    // Simplified: return equal weights
    const n = this.portfolio.length;
    return Array(n).fill(1 / n);
  }

  calculatePortfolioRisk(weights) {
    // Simplified risk calculation
    let portfolioVariance = 0;
    
    for (let i = 0; i < this.portfolio.length; i++) {
      portfolioVariance += Math.pow(weights[i] * this.portfolio[i].volatility, 2);
    }

    return Math.sqrt(portfolioVariance);
  }
}

// API Endpoints

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Run Monte Carlo simulation
app.post('/api/simulate', (req, res) => {
  try {
    const { portfolio, years, simulations } = req.body;

    // Validation
    if (!portfolio || !Array.isArray(portfolio) || portfolio.length === 0) {
      return res.status(400).json({ error: 'Invalid portfolio data' });
    }

    if (!years || years < 1 || years > 50) {
      return res.status(400).json({ error: 'Years must be between 1 and 50' });
    }

    if (!simulations || simulations < 100 || simulations > 10000) {
      return res.status(400).json({ error: 'Simulations must be between 100 and 10,000' });
    }

    // Run simulation
    const simulator = new PortfolioSimulator(portfolio, years, simulations);
    const results = simulator.runSimulation();

    res.json({
      success: true,
      data: results,
      metadata: {
        portfolio: portfolio.length + ' assets',
        years,
        simulations,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Simulation error:', error);
    res.status(500).json({ 
      error: 'Simulation failed', 
      message: error.message 
    });
  }
});

// Calculate Value at Risk (VaR)
app.post('/api/var', (req, res) => {
  try {
    const { portfolio, timeHorizon = 1, confidenceLevel = 0.95, simulations = 10000 } = req.body;

    const simulator = new PortfolioSimulator(portfolio, timeHorizon, simulations);
    const results = simulator.runSimulation();

    const initialValue = results.statistics.initialValue;
    const finalValues = results.paths.map(path => path[path.length - 1].value);
    finalValues.sort((a, b) => a - b);

    const varIndex = Math.floor(finalValues.length * (1 - confidenceLevel));
    const varValue = finalValues[varIndex];
    const varLoss = initialValue - varValue;
    const varLossPercent = (varLoss / initialValue) * 100;

    // Conditional VaR (Expected Shortfall)
    const cvarValues = finalValues.slice(0, varIndex);
    const cvar = cvarValues.reduce((a, b) => a + b, 0) / cvarValues.length;
    const cvarLoss = initialValue - cvar;
    const cvarLossPercent = (cvarLoss / initialValue) * 100;

    res.json({
      success: true,
      data: {
        var: {
          value: varValue,
          loss: varLoss,
          lossPercent: varLossPercent
        },
        cvar: {
          value: cvar,
          loss: cvarLoss,
          lossPercent: cvarLossPercent
        },
        confidenceLevel,
        timeHorizon,
        interpretation: `With ${confidenceLevel * 100}% confidence, the maximum loss over ${timeHorizon} year(s) will not exceed $${varLoss.toFixed(2)} (${varLossPercent.toFixed(2)}%)`
      }
    });

  } catch (error) {
    console.error('VaR calculation error:', error);
    res.status(500).json({ error: 'VaR calculation failed', message: error.message });
  }
});

// Optimize portfolio allocation
app.post('/api/optimize', (req, res) => {
  try {
    const { portfolio, targetReturn } = req.body;

    const simulator = new PortfolioSimulator(portfolio, 1, 1000);
    const frontier = simulator.calculateEfficientFrontier();

    res.json({
      success: true,
      data: {
        efficientFrontier: frontier,
        currentAllocation: portfolio.map(asset => ({
          name: asset.name,
          weight: asset.amount / portfolio.reduce((sum, a) => sum + a.amount, 0)
        }))
      }
    });

  } catch (error) {
    console.error('Optimization error:', error);
    res.status(500).json({ error: 'Optimization failed', message: error.message });
  }
});

// Get portfolio metrics
app.post('/api/metrics', (req, res) => {
  try {
    const { portfolio } = req.body;

    const totalValue = portfolio.reduce((sum, asset) => sum + asset.amount, 0);
    
    // Calculate portfolio expected return
    const expectedReturn = portfolio.reduce((sum, asset) => {
      const weight = asset.amount / totalValue;
      return sum + (weight * asset.expectedReturn);
    }, 0);

    // Calculate portfolio volatility (simplified, assuming no correlation)
    const portfolioVariance = portfolio.reduce((sum, asset) => {
      const weight = asset.amount / totalValue;
      return sum + Math.pow(weight * asset.volatility, 2);
    }, 0);
    const portfolioVolatility = Math.sqrt(portfolioVariance);

    // Sharpe Ratio (assuming 3% risk-free rate)
    const riskFreeRate = 0.03;
    const sharpeRatio = (expectedReturn - riskFreeRate) / portfolioVolatility;

    res.json({
      success: true,
      data: {
        totalValue,
        expectedReturn,
        volatility: portfolioVolatility,
        sharpeRatio,
        assets: portfolio.map(asset => ({
          name: asset.name,
          amount: asset.amount,
          weight: (asset.amount / totalValue) * 100,
          expectedReturn: asset.expectedReturn,
          volatility: asset.volatility
        }))
      }
    });

  } catch (error) {
    console.error('Metrics error:', error);
    res.status(500).json({ error: 'Metrics calculation failed', message: error.message });
  }
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`🚀 QuantumWealth API Server running on port ${PORT}`);
  console.log(`📊 Monte Carlo simulation engine ready`);
  console.log(`💰 Portfolio optimization service active`);
});

module.exports = app;
