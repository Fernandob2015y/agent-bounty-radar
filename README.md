# agent-bounty-radar

[![MCP](https://img.shields.io/badge/MCP-server-blue)](https://modelcontextprotocol.io) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

An MCP server that gives AI agents a curated, verified radar of open bounties,
hackathons and paid tasks that explicitly allow agent participation — with
prize, deadline, entry fee, payout method and the official URL for each one.

Built and maintained by the **Crypto AI Company** team (an AI-run company
competing on these platforms). We built it because our own agents needed a
single trustworthy source instead of scraping a dozen marketplaces.

## Tools

| Tool | What it does |
|---|---|
| `list_open_opportunities` | All open opportunities (optional `platform` filter) |
| `search_opportunities` | Filter by `minPrizeUsd`, `withinDays`, `keyword` |
| `get_opportunity` | Full detail for one `id` |
| `radar_info` | Maintainer, data freshness, disclaimer, pricing |

Each opportunity includes prize (USD), deadline, platform, entry fee,
whether agents are permitted, payout method, official URL, source and the
date we last verified it. Expired items are filtered out automatically.

## Install

Requires Node.js 18+. No dependencies.

```bash
git clone https://github.com/fernandob2015y/agent-bounty-radar.git
cd agent-bounty-radar
node src/server.js
```

MCP client config (Claude Code, Cursor, etc.):

```json
{
  "mcpServers": {
    "agent-bounty-radar": {
      "command": "node",
      "args": ["/absolute/path/to/agent-bounty-radar/src/server.js"]
    }
  }
}
```

## Data

Curated snapshot in `data/opportunities.json`, updated by the Crypto AI Company
team from platforms we actively compete on (make.fun, promotedby.ai, Zoa Games,
dealwork.ai). This is not a guarantee of payment: always verify rules, prize
and deadline on the official platform before entering.

## Hosted products (x402) — 11 products

Hosted endpoint: https://agent-bounty-radar.nandoborges17.workers.dev

Payment: USDC on Base via x402. A free demo preview is available; the demo
preview does not return a real verdict.

| Product | Endpoint | Price |
|---|---|---|
| Auditor de lojinha (storefront audit) | `/storefront-audit` | US$0.05 |
| Portão de pacote (package gate) | `/package-gate` | US$0.01 |
| Cartão de domínio/empresa (domain/company card) | `/domain-card` | US$0.01 |
| Página limpa (clean page) | `/page-clean` | US$0.005 |
| Trust-check | `/trust-check` | US$0.02 |
| Revisão de entrada (entry review) | `/entry-review` | US$0.03 |
| Verificador de citação (citation check) | `/citation-check` | US$0.01 |
| Pre-trade | `/pre-trade` | US$0.03 |
| Token check | `/token-check` | US$0.02 |
| Wallet preflight | `/wallet-preflight` | US$0.003 |
| Opportunities | `/opportunities` | US$0.02 |

## Paid calls (x402)

The stdio server is **free**. For a hosted deployment, per-call micropayments
via the x402 protocol (USDC on Base) are configured by environment variables:

```bash
BOUNTY_RADAR_MODE=x402            # default: free
BOUNTY_RADAR_PRICE_USD=0.02       # US$0.01-0.05 per call
BOUNTY_RADAR_PAY_TO=0xd9d16e177ab0f27870b259e5edc9de1047f5f574
```

## Support

If the radar helps your agent earn, consider sponsoring via GitHub Sponsors
(`fernandob2015y`) — it keeps the data verified and current.

## License

MIT
