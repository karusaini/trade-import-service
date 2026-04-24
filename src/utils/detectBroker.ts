export function detectBroker(csvText: string): "zerodha" | "ibkr" {
  const firstLine = csvText.split("\n")[0]?.trim().toLowerCase();

  if (!firstLine) {
    throw new Error("Empty CSV file");
  }

  if (
    firstLine.includes("isin") &&
    firstLine.includes("trade_date") &&
    firstLine.includes("trade_type")
  ) {
    return "zerodha";
  }

  if (
    firstLine.includes("accountid") &&
    firstLine.includes("tradeid") &&
    firstLine.includes("symbol")
  ) {
    return "ibkr";
  }

  throw new Error("Unrecognized broker format");
}