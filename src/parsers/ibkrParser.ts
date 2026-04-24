import { parse } from "csv-parse/sync";
import { TradeSchema, Trade } from "../schemas/tradeSchema";

type CsvRow = Record<string, string>;

type ParseError = {
  row: number;
  reason: string;
};

export function parseIBKRCsv(csvText: string) {
  const records: CsvRow[] = parse(csvText, {
    columns: true,
    skip_empty_lines: true,
  });

  const trades: Trade[] = [];
  const errors: ParseError[] = [];

  records.forEach((row, index) => {
    try {
      const quantity = Number(row.Quantity);
      const price = Number(row.TradePrice);

      if (quantity <= 0) {
        throw new Error(`Quantity must be positive, got ${quantity}`);
      }

      let side: "BUY" | "SELL" = "BUY";

      if (row["Buy/Sell"] === "BOT") side = "BUY";
      else if (row["Buy/Sell"] === "SLD") side = "SELL";
      else throw new Error("Invalid side value");

      let symbol = row.Symbol;
      if (symbol.includes(".")) {
        symbol = symbol.replace(".", "/");
      }

      let date = new Date(row.DateTime);

      if (isNaN(date.getTime())) {
        const parts = row.DateTime.split("/");
        if (parts.length === 3) {
          const [month, day, year] = parts;
          date = new Date(`${year}-${month}-${day}`);
        }
      }

      if (isNaN(date.getTime())) {
        throw new Error(`Invalid date: '${row.DateTime}'`);
      }

      const tradeData = {
        symbol,
        side,
        quantity,
        price,
        totalAmount:
          side === "SELL" ? -quantity * price : quantity * price,
        currency: row.Currency,
        executedAt: date.toISOString(),
        broker: "ibkr",
        rawData: row,
      };

      const result = TradeSchema.safeParse(tradeData);

      if (!result.success) {
        throw new Error("Schema validation failed");
      }

      trades.push(result.data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unknown error";

      errors.push({
        row: index + 1,
        reason: message,
      });
    }
  });

  return {
    broker: "ibkr",
    summary: {
      total: records.length,
      valid: trades.length,
      skipped: errors.length,
    },
    trades,
    errors,
  };
}