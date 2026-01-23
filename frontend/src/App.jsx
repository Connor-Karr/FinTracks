import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart, BarChart, Bar } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

// Monte Carlo Simulation Engine
class MonteCarloSimulator {
  constructor(portfolio, years, simulations = 1000) {
    this.portfolio = portfolio;
    this.years = years;
    this.simulations = simulations;
  }

  generateReturns(mean, stdDev) {
    // Box-Muller transform for normal distribution
    const u1 = Math.random();
    const u2 = Math.random();
    const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return mean + z0 * stdDev;
  }

  runSimulation() {
    const results = [];
    const initialValue = this.portfolio.reduce((sum, asset) => sum + asset.amount, 0);

    for (let sim = 0; sim < this.simulations; sim++) {
      let portfolioValue = initialValue;
      const path = [{ year: 0, value: portfolioValue }];

      for (let year = 1; year <= this.years; year++) {
        let yearReturn = 0;

        this.portfolio.forEach(asset => {
          const weight = asset.amount / initialValue;
          const assetReturn = this.generateReturns(asset.expectedReturn, asset.volatility);
          yearReturn += assetReturn * weight;
        });

        portfolioValue *= (1 + yearReturn);
        path.push({ year, value: portfolioValue });
      }

      results.push(path);
    }

    return results;
  }

  getStatistics(simulations) {
    const finalValues = simulations.map(sim => sim[sim.length - 1].value);
    finalValues.sort((a, b) => a - b);

    const percentile = (p) => finalValues[Math.floor(finalValues.length * p)];

    return {
      mean: finalValues.reduce((a, b) => a + b, 0) / finalValues.length,
      median: percentile(0.5),
      percentile10: percentile(0.1),
      percentile25: percentile(0.25),
      percentile75: percentile(0.75),
      percentile90: percentile(0.9),
      min: finalValues[0],
      max: finalValues[finalValues.length - 1],
    };
  }

  getTimeSeriesData(simulations) {
    const years = this.years + 1;
    const data = [];

    for (let year = 0; year < years; year++) {
      const yearValues = simulations.map(sim => sim[year].value);
      yearValues.sort((a, b) => a - b);

      const percentile = (p) => yearValues[Math.floor(yearValues.length * p)];

      data.push({
        year,
        p10: percentile(0.1),
        p25: percentile(0.25),
        p50: percentile(0.5),
        p75: percentile(0.75),
        p90: percentile(0.9),
        mean: yearValues.reduce((a, b) => a + b, 0) / yearValues.length,
      });
    }

    return data;
  }
}

// Custom Tooltip Component
const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/95 backdrop-blur-sm border border-amber-500/30 rounded-lg p-4 shadow-2xl">
        <p className="text-amber-400 font-bold mb-2">Year {payload[0].payload.year}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ color: entry.color }} className="text-sm">
            {entry.name}: ${(entry.value / 1000).toFixed(1)}k
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function App() {
  const [portfolio, setPortfolio] = useState([
    { id: 1, name: 'US Stocks', amount: 50000, expectedReturn: 0.10, volatility: 0.18 },
    { id: 2, name: 'International Stocks', amount: 20000, expectedReturn: 0.08, volatility: 0.20 },
    { id: 3, name: 'Bonds', amount: 20000, expectedReturn: 0.04, volatility: 0.06 },
    { id: 4, name: 'Real Estate', amount: 10000, expectedReturn: 0.07, volatility: 0.12 },
  ]);

  const [years, setYears] = useState(20);
  const [simulations, setSimulations] = useState(1000);
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState(null);
  const [activeTab, setActiveTab] = useState('projection');
  const [showPaths, setShowPaths] = useState(false);

  const runSimulation = () => {
    setIsRunning(true);
    
    setTimeout(() => {
      const simulator = new MonteCarloSimulator(portfolio, years, simulations);
      const simulationResults = simulator.runSimulation();
      const stats = simulator.getStatistics(simulationResults);
      const timeSeriesData = simulator.getTimeSeriesData(simulationResults);
      
      setResults({
        simulations: simulationResults,
        statistics: stats,
        timeSeries: timeSeriesData,
      });
      setIsRunning(false);
    }, 100);
  };

  const updateAsset = (id, field, value) => {
    setPortfolio(portfolio.map(asset => 
      asset.id === id ? { ...asset, [field]: parseFloat(value) || 0 } : asset
    ));
  };

  const addAsset = () => {
    const newId = Math.max(...portfolio.map(a => a.id)) + 1;
    setPortfolio([...portfolio, {
      id: newId,
      name: 'New Asset',
      amount: 10000,
      expectedReturn: 0.08,
      volatility: 0.15,
    }]);
  };

  const removeAsset = (id) => {
    if (portfolio.length > 1) {
      setPortfolio(portfolio.filter(asset => asset.id !== id));
    }
  };

  const totalValue = portfolio.reduce((sum, asset) => sum + asset.amount, 0);

  const distributionData = results ? [
    { range: '10th %ile', value: results.statistics.percentile10 },
    { range: '25th %ile', value: results.statistics.percentile25 },
    { range: 'Median', value: results.statistics.median },
    { range: '75th %ile', value: results.statistics.percentile75 },
    { range: '90th %ile', value: results.statistics.percentile90 },
  ] : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white font-sans">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <motion.header 
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="border-b border-amber-500/20 backdrop-blur-sm bg-slate-900/50"
        >
          <div className="max-w-7xl mx-auto px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 bg-clip-text text-transparent tracking-tight">
                  QuantumWealth
                </h1>
                <p className="text-slate-400 mt-1 text-sm tracking-wide">Portfolio Risk Analysis via Monte Carlo Simulation</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-xs text-slate-500 uppercase tracking-wider">Total Portfolio</p>
                  <p className="text-2xl font-bold text-amber-400">${(totalValue / 1000).toFixed(1)}k</p>
                </div>
              </div>
            </div>
          </div>
        </motion.header>

        <div className="max-w-7xl mx-auto px-8 py-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Panel - Portfolio Configuration */}
            <motion.div 
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-1"
            >
              <div className="bg-slate-900/50 backdrop-blur-sm border border-amber-500/20 rounded-2xl p-6 shadow-2xl">
                <h2 className="text-xl font-bold text-amber-400 mb-6 tracking-wide">Portfolio Assets</h2>
                
                <div className="space-y-4 mb-6">
                  <AnimatePresence>
                    {portfolio.map((asset, index) => (
                      <motion.div
                        key={asset.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        transition={{ delay: index * 0.05 }}
                        className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50 hover:border-amber-500/30 transition-all"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <input
                            type="text"
                            value={asset.name}
                            onChange={(e) => updateAsset(asset.id, 'name', e.target.value)}
                            className="bg-transparent text-white font-semibold outline-none border-b border-transparent hover:border-amber-500/50 focus:border-amber-500 transition-all"
                          />
                          <button
                            onClick={() => removeAsset(asset.id)}
                            className="text-red-400 hover:text-red-300 text-xs px-2 py-1 rounded hover:bg-red-500/10 transition-all"
                          >
                            ×
                          </button>
                        </div>
                        
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between items-center">
                            <span className="text-slate-400">Amount</span>
                            <input
                              type="number"
                              value={asset.amount}
                              onChange={(e) => updateAsset(asset.id, 'amount', e.target.value)}
                              className="bg-slate-900/50 text-white px-3 py-1 rounded border border-slate-700 focus:border-amber-500 outline-none w-24 text-right"
                            />
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-slate-400">Expected Return</span>
                            <input
                              type="number"
                              step="0.01"
                              value={asset.expectedReturn}
                              onChange={(e) => updateAsset(asset.id, 'expectedReturn', e.target.value)}
                              className="bg-slate-900/50 text-white px-3 py-1 rounded border border-slate-700 focus:border-amber-500 outline-none w-20 text-right"
                            />
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-slate-400">Volatility (σ)</span>
                            <input
                              type="number"
                              step="0.01"
                              value={asset.volatility}
                              onChange={(e) => updateAsset(asset.id, 'volatility', e.target.value)}
                              className="bg-slate-900/50 text-white px-3 py-1 rounded border border-slate-700 focus:border-amber-500 outline-none w-20 text-right"
                            />
                          </div>
                          <div className="pt-2 border-t border-slate-700/50">
                            <div className="flex justify-between text-xs">
                              <span className="text-slate-500">Weight</span>
                              <span className="text-amber-400 font-semibold">
                                {((asset.amount / totalValue) * 100).toFixed(1)}%
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                <button
                  onClick={addAsset}
                  className="w-full py-2 border border-dashed border-amber-500/50 rounded-lg text-amber-400 hover:bg-amber-500/10 transition-all text-sm"
                >
                  + Add Asset
                </button>

                {/* Simulation Parameters */}
                <div className="mt-8 pt-8 border-t border-slate-700/50">
                  <h3 className="text-lg font-semibold text-amber-400 mb-4">Simulation Parameters</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Time Horizon (years)</label>
                      <input
                        type="range"
                        min="5"
                        max="50"
                        value={years}
                        onChange={(e) => setYears(parseInt(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                      <div className="flex justify-between text-xs text-slate-500 mt-1">
                        <span>5</span>
                        <span className="text-amber-400 font-bold">{years} years</span>
                        <span>50</span>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm text-slate-400 block mb-2">Simulations</label>
                      <select
                        value={simulations}
                        onChange={(e) => setSimulations(parseInt(e.target.value))}
                        className="w-full bg-slate-900/50 text-white px-4 py-2 rounded border border-slate-700 focus:border-amber-500 outline-none"
                      >
                        <option value="100">100 (Fast)</option>
                        <option value="500">500 (Balanced)</option>
                        <option value="1000">1,000 (Accurate)</option>
                        <option value="5000">5,000 (Precise)</option>
                      </select>
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={runSimulation}
                    disabled={isRunning}
                    className={`w-full mt-6 py-4 rounded-xl font-bold text-lg shadow-lg transition-all ${
                      isRunning
                        ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-900 hover:shadow-amber-500/50 hover:shadow-2xl'
                    }`}
                  >
                    {isRunning ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Running Simulation...
                      </span>
                    ) : (
                      'Run Monte Carlo Simulation'
                    )}
                  </motion.button>
                </div>
              </div>
            </motion.div>

            {/* Right Panel - Results */}
            <motion.div 
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="lg:col-span-2"
            >
              {!results ? (
                <div className="bg-slate-900/50 backdrop-blur-sm border border-amber-500/20 rounded-2xl p-12 shadow-2xl h-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center">
                      <svg className="w-12 h-12 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-slate-300 mb-2">Ready to Simulate</h3>
                    <p className="text-slate-500">Configure your portfolio and run the Monte Carlo simulation to see potential outcomes</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Statistics Cards */}
                  <div className="grid grid-cols-3 gap-4">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-gradient-to-br from-green-500/10 to-green-600/5 border border-green-500/30 rounded-xl p-4"
                    >
                      <p className="text-xs text-green-400 uppercase tracking-wider mb-1">90th Percentile</p>
                      <p className="text-2xl font-bold text-green-400">${(results.statistics.percentile90 / 1000).toFixed(0)}k</p>
                      <p className="text-xs text-slate-500 mt-1">Best case scenario</p>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="bg-gradient-to-br from-amber-500/10 to-orange-600/5 border border-amber-500/30 rounded-xl p-4"
                    >
                      <p className="text-xs text-amber-400 uppercase tracking-wider mb-1">Median (50th)</p>
                      <p className="text-2xl font-bold text-amber-400">${(results.statistics.median / 1000).toFixed(0)}k</p>
                      <p className="text-xs text-slate-500 mt-1">Expected outcome</p>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="bg-gradient-to-br from-red-500/10 to-red-600/5 border border-red-500/30 rounded-xl p-4"
                    >
                      <p className="text-xs text-red-400 uppercase tracking-wider mb-1">10th Percentile</p>
                      <p className="text-2xl font-bold text-red-400">${(results.statistics.percentile10 / 1000).toFixed(0)}k</p>
                      <p className="text-xs text-slate-500 mt-1">Worst case scenario</p>
                    </motion.div>
                  </div>

                  {/* Tabs */}
                  <div className="flex gap-2 border-b border-slate-700/50">
                    {['projection', 'distribution', 'paths'].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-3 font-semibold capitalize transition-all ${
                          activeTab === tab
                            ? 'text-amber-400 border-b-2 border-amber-400'
                            : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  {/* Chart Area */}
                  <div className="bg-slate-900/50 backdrop-blur-sm border border-amber-500/20 rounded-2xl p-6 shadow-2xl">
                    <AnimatePresence mode="wait">
                      {activeTab === 'projection' && (
                        <motion.div
                          key="projection"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                          <h3 className="text-lg font-semibold text-amber-400 mb-4">Portfolio Projection Over Time</h3>
                          <ResponsiveContainer width="100%" height={400}>
                            <AreaChart data={results.timeSeries}>
                              <defs>
                                <linearGradient id="colorP90" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                </linearGradient>
                                <linearGradient id="colorP75" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                                </linearGradient>
                                <linearGradient id="colorP25" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                                </linearGradient>
                              </defs>
                              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                              <XAxis dataKey="year" stroke="#94a3b8" />
                              <YAxis stroke="#94a3b8" tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`} />
                              <Tooltip content={<CustomTooltip />} />
                              <Legend />
                              <Area type="monotone" dataKey="p90" stroke="#10b981" fill="url(#colorP90)" name="90th %ile" />
                              <Area type="monotone" dataKey="p75" stroke="#f59e0b" fill="url(#colorP75)" name="75th %ile" />
                              <Line type="monotone" dataKey="p50" stroke="#fbbf24" strokeWidth={3} dot={false} name="Median" />
                              <Area type="monotone" dataKey="p25" stroke="#f97316" fill="url(#colorP25)" name="25th %ile" />
                              <Line type="monotone" dataKey="p10" stroke="#ef4444" strokeWidth={2} dot={false} name="10th %ile" />
                            </AreaChart>
                          </ResponsiveContainer>
                        </motion.div>
                      )}

                      {activeTab === 'distribution' && (
                        <motion.div
                          key="distribution"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                          <h3 className="text-lg font-semibold text-amber-400 mb-4">Final Value Distribution (Year {years})</h3>
                          <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={distributionData}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                              <XAxis dataKey="range" stroke="#94a3b8" />
                              <YAxis stroke="#94a3b8" tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`} />
                              <Tooltip content={<CustomTooltip />} />
                              <Bar dataKey="value" fill="#f59e0b" radius={[8, 8, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                          <div className="mt-6 grid grid-cols-2 gap-4">
                            <div className="bg-slate-800/50 rounded-lg p-4">
                              <p className="text-xs text-slate-400 mb-1">Mean Final Value</p>
                              <p className="text-xl font-bold text-amber-400">${(results.statistics.mean / 1000).toFixed(1)}k</p>
                            </div>
                            <div className="bg-slate-800/50 rounded-lg p-4">
                              <p className="text-xs text-slate-400 mb-1">Value Range</p>
                              <p className="text-xl font-bold text-amber-400">
                                ${(results.statistics.min / 1000).toFixed(0)}k - ${(results.statistics.max / 1000).toFixed(0)}k
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {activeTab === 'paths' && (
                        <motion.div
                          key="paths"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                          <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold text-amber-400">Sample Simulation Paths</h3>
                            <button
                              onClick={() => setShowPaths(!showPaths)}
                              className="text-sm px-4 py-2 bg-amber-500/20 text-amber-400 rounded-lg hover:bg-amber-500/30 transition-all"
                            >
                              {showPaths ? 'Show Fewer' : 'Show More'}
                            </button>
                          </div>
                          <ResponsiveContainer width="100%" height={400}>
                            <LineChart>
                              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                              <XAxis dataKey="year" type="number" domain={[0, years]} stroke="#94a3b8" />
                              <YAxis stroke="#94a3b8" tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`} />
                              <Tooltip content={<CustomTooltip />} />
                              {results.simulations.slice(0, showPaths ? 100 : 20).map((sim, idx) => (
                                <Line
                                  key={idx}
                                  data={sim}
                                  type="monotone"
                                  dataKey="value"
                                  stroke={`rgba(251, 191, 36, ${showPaths ? 0.05 : 0.1})`}
                                  strokeWidth={1}
                                  dot={false}
                                />
                              ))}
                            </LineChart>
                          </ResponsiveContainer>
                          <p className="text-sm text-slate-500 mt-4 text-center">
                            Showing {showPaths ? 100 : 20} of {simulations} simulation paths
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Insights */}
                  <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-xl p-6">
                    <h4 className="font-semibold text-amber-400 mb-3 flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Key Insights
                    </h4>
                    <ul className="space-y-2 text-sm text-slate-300">
                      <li>• There is a 50% chance your portfolio will be worth at least <span className="text-amber-400 font-semibold">${(results.statistics.median / 1000).toFixed(0)}k</span> in {years} years.</li>
                      <li>• There is a 10% chance it could drop below <span className="text-red-400 font-semibold">${(results.statistics.percentile10 / 1000).toFixed(0)}k</span> (downside risk).</li>
                      <li>• There is a 10% chance it could exceed <span className="text-green-400 font-semibold">${(results.statistics.percentile90 / 1000).toFixed(0)}k</span> (upside potential).</li>
                      <li>• Average return: <span className="text-amber-400 font-semibold">{(((results.statistics.mean / totalValue) ** (1/years) - 1) * 100).toFixed(1)}%</span> annually.</li>
                    </ul>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
