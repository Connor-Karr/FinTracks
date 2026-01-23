# QuantumWealth - Technical Architecture

## System Architecture

```
┌─────────────────────────────────────────────┐
│           Frontend Layer (React)            │
│  ┌───────────────────────────────────────┐  │
│  │  Components                           │  │
│  │  - Portfolio Configuration            │  │
│  │  - Monte Carlo Simulator              │  │
│  │  - Chart Visualizations               │  │
│  │  - Statistics Display                 │  │
│  └───────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
                    ↕ HTTP/REST
┌─────────────────────────────────────────────┐
│          Backend Layer (Express)            │
│  ┌───────────────────────────────────────┐  │
│  │  API Endpoints                        │  │
│  │  - /api/simulate                      │  │
│  │  - /api/var                           │  │
│  │  - /api/metrics                       │  │
│  │  - /api/optimize                      │  │
│  └───────────────────────────────────────┘  │
│  ┌───────────────────────────────────────┐  │
│  │  Monte Carlo Engine                   │  │
│  │  - Box-Muller Transform               │  │
│  │  - Portfolio Simulation               │  │
│  │  - Statistical Analysis               │  │
│  └───────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
```

## Component Architecture

### Frontend Components

```
App.jsx
├── Header
│   ├── Logo & Title
│   └── Portfolio Total
├── Portfolio Configuration Panel
│   ├── Asset List (Dynamic)
│   │   └── Asset Cards
│   ├── Add Asset Button
│   └── Simulation Parameters
│       ├── Time Horizon Slider
│       ├── Simulations Selector
│       └── Run Button
└── Results Panel
    ├── Statistics Cards
    ├── Tab Navigation
    ├── Chart Area (Dynamic)
    │   ├── Projection Chart
    │   ├── Distribution Chart
    │   └── Paths Chart
    └── Insights Panel
```

## Data Flow

### Simulation Flow

1. **User Input**
   - Configure portfolio assets
   - Set simulation parameters
   - Click "Run Simulation"

2. **Monte Carlo Engine**
   ```
   For each simulation (1 to N):
     Initialize portfolio value
     For each year (1 to T):
       Generate random returns (Box-Muller)
       Calculate weighted portfolio return
       Update portfolio value
       Record year-end value
     Store complete path
   ```

3. **Statistical Analysis**
   - Calculate percentiles
   - Compute mean, std dev
   - Generate time-series data

4. **Visualization**
   - Transform data for Recharts
   - Render interactive charts
   - Display insights

## Monte Carlo Algorithm

### Box-Muller Transform

Converts uniform random variables to normal distribution:

```javascript
u1 = random(0, 1)
u2 = random(0, 1)
z0 = sqrt(-2 * ln(u1)) * cos(2π * u2)
return = mean + z0 * stdDev
```

### Portfolio Return

```
Portfolio Return = Σ(wi × ri)

where:
  wi = weight of asset i
  ri = random return ~ N(μi, σi)
```

## Performance Considerations

### Optimization Techniques

1. **Efficient Algorithms**
   - Pre-sort percentile calculations
   - Minimize array allocations
   - Use typed arrays for large datasets

2. **Asynchronous Processing**
   - Non-blocking UI updates
   - setTimeout for long operations

3. **Memory Management**
   - Limit stored simulation paths
   - Clear old results on new run

## Technology Choices

### Why React?
- Component reusability
- Virtual DOM performance
- Rich ecosystem
- Excellent dev experience

### Why Recharts?
- Built for React
- Responsive by default
- Composable components
- Good performance

### Why Tailwind CSS?
- Utility-first approach
- No naming conflicts
- Easy customization
- Small production bundle

### Why Node.js?
- JavaScript everywhere
- Excellent async performance
- Large ecosystem
- Easy deployment

## Security Considerations

1. **Input Validation**
   - Validate numeric ranges
   - Sanitize user inputs
   - Enforce limits

2. **Rate Limiting**
   - Prevent simulation DOS
   - API request throttling

3. **Data Privacy**
   - No server-side storage
   - In-memory processing only

## Deployment

### Production Setup

```
Frontend → Vercel/Netlify
Backend → AWS Lambda/Heroku
CDN → Cloudflare
```

### Environment Variables

Backend:
- PORT
- NODE_ENV
- ALLOWED_ORIGINS

## Testing Strategy

1. **Unit Tests**
   - Monte Carlo accuracy
   - Statistical calculations
   - Input validation

2. **Integration Tests**
   - API endpoints
   - Error handling
   - Data transformation

3. **Performance Tests**
   - Simulation speed
   - Memory usage
   - Concurrent users

## Future Enhancements

1. **WebAssembly**
   - Faster simulations
   - 10-100x performance boost

2. **Web Workers**
   - Parallel processing
   - Non-blocking UI

3. **Database**
   - User portfolios
   - Historical results
   - Caching

4. **Machine Learning**
   - Return prediction
   - Anomaly detection
   - Smart recommendations

---

**Version**: 1.0  
**Last Updated**: January 2026
