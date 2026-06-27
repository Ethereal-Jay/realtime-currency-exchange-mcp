import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const API_BASE = "https://api.frankfurter.app";

const SUPPORTED_CURRENCIES = {
  AUD: "Australian Dollar", BGN: "Bulgarian Lev", BRL: "Brazilian Real", CAD: "Canadian Dollar",
  CHF: "Swiss Franc", CNY: "Chinese Renminbi", CZK: "Czech Koruna", DKK: "Danish Krone",
  EUR: "Euro", GBP: "Pound Sterling", HKD: "Hong Kong Dollar", HRK: "Croatian Kuna",
  HUF: "Hungarian Forint", IDR: "Indonesian Rupiah", ILS: "Israeli Shekel", INR: "Indian Rupee",
  ISK: "Icelandic Krona", JPY: "Japanese Yen", KRW: "South Korean Won", MXN: "Mexican Peso",
  MYR: "Malaysian Ringgit", NOK: "Norwegian Krone", NZD: "New Zealand Dollar", PHP: "Philippine Peso",
  PLN: "Polish Zloty", RON: "Romanian Leu", SEK: "Swedish Krona", SGD: "Singapore Dollar",
  THB: "Thai Baht", TRY: "Turkish Lira", USD: "US Dollar", ZAR: "South African Rand",
};

const server = new Server(
  { name: "currency-exchange", version: "1.0.0" },
  { capabilities: { resources: {}, tools: {} } }
);

async function fetchRates(base = "EUR", symbols = null) {
  let url = `${API_BASE}/latest?from=${base}`;
  if (symbols) url += `&to=${symbols}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText}`);
  return res.json();
}

async function fetchHistorical(date, base = "EUR", symbols = null) {
  let url = `${API_BASE}/${date}?from=${base}`;
  if (symbols) url += `&to=${symbols}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText}`);
  return res.json();
}

server.setRequestHandler(ListResourcesRequestSchema, async () => ({
  resources: Object.entries(SUPPORTED_CURRENCIES).map(([code, name]) => ({
    uri: `currency://${code}`,
    mimeType: "application/json",
    name: `${code} - ${name}`,
    description: `${code} (${name}) exchange rate information`,
  })),
}));

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const code = request.params.uri.replace("currency://", "");
  if (!SUPPORTED_CURRENCIES[code]) {
    throw new Error(`Unknown currency: ${code}`);
  }
  const data = await fetchRates(code);
  return {
    contents: [{
      uri: request.params.uri,
      mimeType: "application/json",
      text: JSON.stringify(data, null, 2),
    }],
  };
});

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "get_exchange_rates",
      description: "Get latest exchange rates for a base currency",
      inputSchema: {
        type: "object",
        properties: {
          base: {
            type: "string",
            description: "Base currency code (e.g., USD, EUR, GBP). Defaults to USD",
          },
          symbols: {
            type: "string",
            description: "Comma-separated target currency codes (e.g., EUR,GBP,JPY). Omit for all",
          },
        },
      },
    },
    {
      name: "convert_currency",
      description: "Convert an amount from one currency to another",
      inputSchema: {
        type: "object",
        properties: {
          from: { type: "string", description: "Source currency code (e.g., USD)" },
          to: { type: "string", description: "Target currency code (e.g., EUR)" },
          amount: { type: "number", description: "Amount to convert" },
        },
        required: ["from", "to", "amount"],
      },
    },
    {
      name: "list_currencies",
      description: "List all supported currencies with their codes and names",
      inputSchema: { type: "object", properties: {} },
    },
    {
      name: "get_historical_rates",
      description: "Get exchange rates for a specific date",
      inputSchema: {
        type: "object",
        properties: {
          date: { type: "string", description: "Date in YYYY-MM-DD format" },
          base: { type: "string", description: "Base currency code (defaults to USD)" },
          symbols: { type: "string", description: "Comma-separated target currency codes to filter" },
        },
        required: ["date"],
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "list_currencies": {
      const lines = Object.entries(SUPPORTED_CURRENCIES)
        .map(([code, name]) => `${code}: ${name}`);
      return { content: [{ type: "text", text: lines.join("\n") }] };
    }

    case "get_exchange_rates": {
      const { base = "USD", symbols } = args;
      const data = await fetchRates(base, symbols);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }

    case "convert_currency": {
      const { from, to, amount } = args;
      const data = await fetchRates(from, to);
      const rate = data.rates[to];
      if (!rate) throw new Error(`Rate not found for ${to}`);
      const result = amount * rate;
      return {
        content: [{
          type: "text",
          text: JSON.stringify({ from, to, amount, rate, result, date: data.date }, null, 2),
        }],
      };
    }

    case "get_historical_rates": {
      const { date, base = "USD", symbols } = args;
      const data = await fetchHistorical(date, base, symbols);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
