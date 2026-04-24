import fs from "fs";
import { parseZerodhaCSV } from "../src/parsers/zerodhaParser";
import { parseIBKRCsv } from "../src/parsers/ibkrParser";
import { detectBroker } from "../src/utils/detectBroker";

const zerodhaCSV = fs.readFileSync("sample.csv", "utf-8");
const zerodhaResult = parseZerodhaCSV(zerodhaCSV);

console.log("Zerodha Test:");
console.log(zerodhaResult.summary);

const ibkrCSV = fs.readFileSync("sample_ibkr.csv", "utf-8");
const ibkrResult = parseIBKRCsv(ibkrCSV);

console.log("IBKR Test:");
console.log(ibkrResult.summary);

try {
  detectBroker("name,age\nkarina,22");
} catch (err) {
  console.log("Invalid Test:", (err as Error).message);
}