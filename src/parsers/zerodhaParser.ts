import { parse } from "csv-parse/sync";
import { TradeSchema, Trade } from "../schemas/tradeSchema";

type CsvRow = Record<string, string>;

type ParseError = {
  row: number;
  reason: string;
};

export function parseZerodhaCSV(csvText: string) {
  const records: CsvRow[] = parse(csvText, {
    columns: true,
    skip_empty_lines: true,
  });

  const trades: Trade[] = [];
  const errors: ParseError[] = [];

  records.forEach((row, index) => {
    try {
      const quantity = Number(row.quantity);
      const price = Number(row.price);

      if (quantity <= 0) {
        throw new Error(`Quantity must be positive, got ${quantity}`);
      }

      const [day, month, year] = row.trade_date.split("-");
      const date = new Date(`${year}-${month}-${day}`);

      if (isNaN(date.getTime())) {
        throw new Error(`Invalid date: '${row.trade_date}'`);
      }

      const side = row.trade_type.toUpperCase();

      const tradeData = {
        symbol: row.symbol,
        side,
        quantity,
        price,
        totalAmount:
          row.trade_type.toLowerCase() === "sell"
            ? -quantity * price
            : quantity * price,
        currency: "INR",
        executedAt: date.toISOString(),
        broker: "zerodha",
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
    broker: "zerodha",
    summary: {
      total: records.length,
      valid: trades.length,
      skipped: errors.length,
    },
    trades,
    errors,
  };
}