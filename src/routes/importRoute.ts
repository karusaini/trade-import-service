import express, { Request, Response } from "express";
import multer from "multer";
import { detectBroker } from "../utils/detectBroker";
import { parseZerodhaCSV } from "../parsers/zerodhaParser";
import { parseIBKRCsv } from "../parsers/ibkrParser";

const router = express.Router();
const upload = multer();

router.post("/import", upload.single("file"), (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: "No file uploaded",
      });
    }

    const csvText = req.file.buffer.toString("utf-8");

    const broker = detectBroker(csvText);

    let result;

    switch (broker) {
      case "zerodha":
        result = parseZerodhaCSV(csvText);
        break;

      case "ibkr":
        result = parseIBKRCsv(csvText);
        break;

      default:
        return res.status(400).json({
          error: "Unrecognized broker format",
        });
    }

    return res.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unknown server error";

    return res.status(400).json({
      error: message,
    });
  }
});

export default router;