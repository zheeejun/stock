// Taiwan-listed tickers are all-digit codes (e.g. 2330, 00878) and need a
// .TW suffix for Yahoo Finance; US tickers (letters) are used as-is.
function toYahooSymbol(symbol) {
  return /^\d+$/.test(symbol) ? `${symbol}.TW` : symbol
}

async function fetchOne(symbol) {
  const yahooSymbol = toYahooSymbol(symbol)
  const res = await fetch(`/yfinance/v8/finance/chart/${yahooSymbol}`)
  if (!res.ok) throw new Error(`${symbol}: HTTP ${res.status}`)
  const data = await res.json()
  const price = data?.chart?.result?.[0]?.meta?.regularMarketPrice
  if (price == null) throw new Error(`${symbol}: no price returned`)
  return price
}

// Fetches current prices for the given symbols, returns { symbol: { price } | { error } }
export async function fetchPrices(symbols) {
  const entries = await Promise.all(
    symbols.map(async (symbol) => {
      try {
        const price = await fetchOne(symbol)
        return [symbol, { price }]
      } catch (e) {
        return [symbol, { error: e.message }]
      }
    })
  )
  return Object.fromEntries(entries)
}
