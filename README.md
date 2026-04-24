Broker CSV Trade Import Service

This service parses trade history CSV files from different brokers and converts them into a standard format for further use.

Different brokers provide data in different formats, so this service normalizes everything into a single consistent structure.


Tech Stack:

Node.js
Express
TypeScript (strict mode)
CSV Parser (csv-parse)
Zod (schema validation)
Multer (file upload handling)


Setup Instructions:

1. Clone the repository

git clone https://github.com/karusaini/trade-import-service.git
cd trade-import-service

2. Install dependencies

npm install

3. Run the development server

npm run dev

Server will start on:
http://localhost:3000


API Usage:

Endpoint
POST /import

URL:
http://localhost:3000/import

How to test in Postman:

1. Open Postman
2. Select POST method
3. Enter URL:
http://localhost:3000/import
4. Go to Body → form-data
5. Add field:
 Key: file
 Type: File
Value: upload CSV file (sample.csv or sample_ibkr.csv)
6. Click Send

Response Format:

{
  "broker": "zerodha",
  "summary": {
    "total": 7,
    "valid": 5,
    "skipped": 2
  },
  "trades": [],
  "errors": []
}

Running Tests:

A simple test script is included to validate both brokers and edge cases.

npx ts-node tests/parser.test.ts


Tests included:

Zerodha CSV parsing
IBKR CSV parsing
Invalid broker detection
Error handling verification

Project Structure
src/
  parsers/
    zerodhaParser.ts
    ibkrParser.ts
  routes/
    importRoute.ts
  schemas/
    tradeSchema.ts
  utils/
    detectBroker.ts

tests/
  parser.test.ts

  
Design Decisions:

1. Separate parsers for each broker
I kept each broker in its own parser so the logic stays clean and easy to manage. 
If something breaks or changes for one broker, it doesn’t affect the others.

2. Auto broker detection
Instead of asking the user to specify the broker, I detect it from the CSV headers. 
This makes the API simpler to use and more flexible.

3. Error handling approach
I chose to skip only the bad rows instead of stopping the whole process. 
This way, even if some data is messy, we still get the valid trades.

4. Data normalization
All broker data is converted into one common format using a Zod schema. 
This keeps the output consistent no matter where it comes from.

5. Easy to extend
The structure is made so that adding a new broker is straightforward 
just add a new parser without touching the existing ones.

Edge Cases Handled:

Invalid or malformed dates
Zero or negative quantity values
Missing or empty fields
Different date formats across brokers
Mixed buy/sell formats (BOT/SLD, buy/sell)
Unknown broker formats


How to Add a New Broker:

1. Create a new parser inside:
src/parsers/
2. Add detection logic in:
src/utils/detectBroker.ts
3. Add parser case in route handler

No changes are required in existing parsers.

