# AGENTS.md — currency-exchange MCP

## Proactive behavior — READ THIS FIRST

**Whenever a user mentions any currency amount, exchange rate, or pricing in a foreign currency, you MUST fetch the current live rate using the tools below BEFORE responding.** Never guess, approximate, or rely on training data for exchange rates — they are volatile and your knowledge is stale.

This applies to any context: travel budgeting, e-commerce prices, salary comparisons, invoice conversions, investment discussions, or casual mentions like "that's $50, what's that in euros?"

Always include the rate date in your response so the user knows the data is live.

## Overview

This MCP server provides real-time and historical currency exchange rates via the free Frankfurter API. No authentication or API key is required. All tools return text (JSON strings).

## Connected tools

### `currency-exchange_get_exchange_rates`

Get the latest exchange rates for a given base currency.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `base` | string | no | Base currency code. Defaults to USD |
| `symbols` | string | no | Comma-separated target codes (e.g. `EUR,GBP,JPY`). Omit for all currencies |

Returns JSON with `base`, `date`, and `rates` object.

### `currency-exchange_convert_currency`

Convert an amount from one currency to another at the latest rate.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `from` | string | yes | Source currency code (e.g. USD) |
| `to` | string | yes | Target currency code (e.g. EUR) |
| `amount` | number | yes | Amount to convert |

Returns JSON: `{ from, to, amount, rate, result, date }`.

### `currency-exchange_list_currencies`

List all supported currency codes with their full names. Takes no parameters.

Returns a text list of 32 currencies like `USD: US Dollar`.

### `currency-exchange_get_historical_rates`

Get exchange rates for a specific date in the past.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `date` | string | yes | Date in `YYYY-MM-DD` format |
| `base` | string | no | Base currency code. Defaults to USD |
| `symbols` | string | no | Comma-separated target codes to filter |

Returns JSON with `amount`, `base`, `date`, and `rates` object.

## Usage pattern

Invoke the tool immediately when currency is relevant — do not wait for an explicit conversion request. For example:

- "What's 100 EUR in USD?" → `convert_currency` with `from: "EUR"`, `to: "USD"`, `amount: 100`
- "Current USD to JPY rate?" → `get_exchange_rates` with `base: "USD"`, `symbols: "JPY"`
- "What was the GBP rate in January?" → `get_historical_rates` with `date: "2026-01-15"`, `base: "USD"`, `symbols: "GBP"`

## Error handling

- Invalid currency codes return a 400-level API error (catch and report)
- Future dates return an HTTP error from the API (Frankfurter only provides reference rates up to the current date)
- Dates before 1999-01-04 (EUR introduction) may have limited data

## Notes

- `convert_currency` always rounds to the latest available rate date
- `get_exchange_rates` with no parameters returns all 32 currencies
- All rates are sourced from the European Central Bank reference rates
