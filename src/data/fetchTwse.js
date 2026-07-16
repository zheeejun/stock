// PE ratio, dividend yield and P/B ratio for Taiwan stocks, keyed by stock code.
// Listed (上市):  https://openapi.twse.com.tw/v1/exchangeReport/BWIBBU_ALL
// OTC (上櫃):     https://www.tpex.org.tw/openapi/v1/tpex_mainboard_peratio_analysis
// PE comes back as an empty string for loss-making companies; ETFs
// (e.g. 0050, 00878) and US tickers are not included in either report.

async function fetchJson(url) {
  const res = await fetch(url, { headers: { accept: 'application/json' } })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

async function fetchTwse(map) {
  const data = await fetchJson('/twse/v1/exchangeReport/BWIBBU_ALL')
  for (const row of data) {
    map[row.Code] = {
      name: row.Name,
      pe: Number(row.PEratio) || 0,
      yield: Number(row.DividendYield) || 0,
      pb: Number(row.PBratio) || 0,
    }
  }
}

async function fetchTpex(map) {
  const data = await fetchJson('/tpex/v1/tpex_mainboard_peratio_analysis')
  for (const row of data) {
    map[row.SecuritiesCompanyCode] = {
      name: row.CompanyName,
      pe: Number(row.PriceEarningRatio) || 0,
      yield: Number(row.YieldRatio) || 0,
      pb: Number(row.PriceBookRatio) || 0,
    }
  }
}

export async function fetchTwseFundamentals() {
  const map = {}
  const outcomes = await Promise.allSettled([fetchTwse(map), fetchTpex(map)])
  const failures = outcomes
    .map((o, i) => (o.status === 'rejected' ? `${['TWSE', 'TPEx'][i]}: ${o.reason.message}` : null))
    .filter(Boolean)
  if (failures.length === outcomes.length) throw new Error(failures.join('; '))
  return map
}
