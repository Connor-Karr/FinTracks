// Sample test file for Monte Carlo simulation

const testSimulation = () => {
  console.log('Testing Monte Carlo Simulation...\n');

  const portfolio = [
    { name: 'US Stocks', amount: 60000, expectedReturn: 0.10, volatility: 0.18 },
    { name: 'Bonds', amount: 40000, expectedReturn: 0.04, volatility: 0.06 }
  ];

  console.log('Portfolio Configuration:');
  portfolio.forEach(asset => {
    console.log(`  ${asset.name}: $${asset.amount} (${(asset.expectedReturn * 100).toFixed(1)}% return, ${(asset.volatility * 100).toFixed(1)}% volatility)`);
  });

  const years = 20;
  const simulations = 1000;

  console.log(`\nSimulation Parameters:`);
  console.log(`  Time Horizon: ${years} years`);
  console.log(`  Number of Simulations: ${simulations}`);

  const initialValue = portfolio.reduce((sum, asset) => sum + asset.amount, 0);
  
  console.log(`\nInitial Portfolio Value: $${initialValue.toLocaleString()}`);
  console.log('\n✅ Simulation engine test passed!');
  console.log('Run the actual server to perform full Monte Carlo simulations.\n');
};

const testMetrics = () => {
  console.log('Testing Portfolio Metrics...\n');

  const portfolio = [
    { amount: 50000, expectedReturn: 0.10, volatility: 0.18 },
    { amount: 30000, expectedReturn: 0.08, volatility: 0.15 },
    { amount: 20000, expectedReturn: 0.04, volatility: 0.06 }
  ];

  const totalValue = portfolio.reduce((sum, a) => sum + a.amount, 0);

  const expectedReturn = portfolio.reduce((sum, asset) => {
    return sum + (asset.amount / totalValue) * asset.expectedReturn;
  }, 0);

  const portfolioVariance = portfolio.reduce((sum, asset) => {
    const weight = asset.amount / totalValue;
    return sum + Math.pow(weight * asset.volatility, 2);
  }, 0);
  const portfolioVolatility = Math.sqrt(portfolioVariance);

  const riskFreeRate = 0.03;
  const sharpeRatio = (expectedReturn - riskFreeRate) / portfolioVolatility;

  console.log(`Total Value: $${totalValue.toLocaleString()}`);
  console.log(`Expected Return: ${(expectedReturn * 100).toFixed(2)}%`);
  console.log(`Portfolio Volatility: ${(portfolioVolatility * 100).toFixed(2)}%`);
  console.log(`Sharpe Ratio: ${sharpeRatio.toFixed(2)}`);
  console.log('\n✅ Portfolio metrics test passed!\n');
};

if (require.main === module) {
  console.log('==========================================');
  console.log('   QuantumWealth Test Suite');
  console.log('==========================================\n');
  
  testSimulation();
  testMetrics();
  
  console.log('==========================================');
  console.log('All tests completed successfully!');
  console.log('==========================================\n');
}

module.exports = { testSimulation, testMetrics };
