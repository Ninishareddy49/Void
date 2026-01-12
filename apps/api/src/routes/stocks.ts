import express from 'express';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const YahooFinance = require('yahoo-finance2').default;

// Yahoo Finance v3 requires instantiation
const yahooFinance = new YahooFinance();

const router = express.Router();

// Range to period mapping for historical data
const getRangeParams = (range: string) => {
  const now = new Date();
  let period1: Date;
  
  switch (range) {
    case '1D':
      period1 = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      break;
    case '1W':
      period1 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case '1M':
      period1 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
    case '3M':
      period1 = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      break;
    case '1Y':
      period1 = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      break;
    default:
      period1 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }
  
  return { period1, period2: now };
};

router.get('/history', async (req, res) => {
  try {
    const symbol = req.query.symbol as string;
    const range = req.query.range as string || '1M';

    if (!symbol) {
      return res.status(400).json({ error: 'Symbol is required' });
    }

    const { period1, period2 } = getRangeParams(range);
    
    const result = await yahooFinance.historical(symbol, {
      period1,
      period2,
      interval: range === '1D' ? '15m' : '1d'
    });

    if (!result || result.length === 0) {
      return res.status(404).json({ error: 'No data found for symbol: ' + symbol });
    }

    // Format for frontend
    const history = result.map((item: any) => ({
      date: item.date,
      price: item.close,
      high: item.high,
      low: item.low,
      open: item.open,
      volume: item.volume
    }));

    // Get current quote for additional info
    let currentPrice = history[history.length - 1]?.price || 0;
    let previousClose = history[0]?.price || currentPrice;
    let currency = 'INR'; // Default to INR
    
    try {
      const quote = await yahooFinance.quote(symbol);
      currentPrice = quote.regularMarketPrice || currentPrice;
      previousClose = quote.regularMarketPreviousClose || previousClose;
      currency = quote.currency || 'INR';
    } catch {
      // Silently fail, use historical data
    }

    res.json({
      symbol,
      price: currentPrice,
      previousClose,
      currency,
      history
    });

  } catch (error: any) {
    console.error('Yahoo Finance Error:', error.message);
    res.status(500).json({ error: 'Failed to fetch stock history', details: error.message });
  }
});

router.get('/quote', async (req, res) => {
  try {
    const symbol = req.query.symbol as string;
    if (!symbol) return res.status(400).json({ error: 'Symbol is required' });

    const quote = await yahooFinance.quote(symbol);
    res.json(quote);
  } catch (error: any) {
    console.error("Quote Error:", error.message);
    res.status(500).json({ error: 'Failed to fetch quote', details: error.message });
  }
});

// Search for stocks
router.get('/search', async (req, res) => {
  try {
    const query = req.query.q as string;
    if (!query) return res.status(400).json({ error: 'Query is required' });

    const results = await yahooFinance.search(query);
    res.json(results.quotes || []);
  } catch (error: any) {
    res.status(500).json({ error: 'Search failed', details: error.message });
  }
});

export default router;
