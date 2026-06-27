# realtime-currency-exchange-mcp

Real-time currency exchange MCP server powered by the free [Frankfurter API](https://www.frankfurter.app/). No API key required.

## Features

- **Live exchange rates** — get the latest rates for any currency pair
- **Currency conversion** — convert amounts between currencies in real time
- **Historical rates** — look up rates for any past date
- **Currency catalog** — list all 32 supported currencies with names

## Prerequisites

- [Node.js](https://nodejs.org/) 18+

## Setup

```bash
git clone git@github.com:Ethereal-Jay/realtime-currency-exchange-mcp.git
cd realtime-currency-exchange-mcp
npm install
```

## Register with opencode

Add to `~/.opencode/opencode.json`:

```json
{
  "mcp": {
    "currency-exchange": {
      "type": "local",
      "command": ["node", "/absolute/path/to/realtime-currency-exchange-mcp/index.js"]
    }
  }
}
```

Restart opencode. The tools will appear as `currency-exchange_*`.

## Tools

| Tool | Description |
|---|---|
| `get_exchange_rates` | Latest rates for a base currency |
| `convert_currency` | Convert an amount between two currencies |
| `list_currencies` | List all supported currency codes and names |
| `get_historical_rates` | Exchange rates for a specific past date |

## API

All data comes from [Frankfurter](https://www.frankfurter.app/), a free foreign exchange API that tracks reference rates published by the European Central Bank. Rates are updated daily around 16:00 CET.

## License

ISC
