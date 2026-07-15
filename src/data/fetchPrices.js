// Taiwan-listed tickers need a .TW suffix for Yahoo Finance; US tickers are used as-is.
const TW_SYMBOLS = new Set(['0050', '00878', '1104', '2002', '2303', '2317', '2330', '2882', '2885', '2887', '3163'])

function toYahooSymbol(symbol) {
  return TW_SYMBOLS.has(symbol) ? `${symbol}.TW` : symbol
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
