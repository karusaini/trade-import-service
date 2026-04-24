import express from "express";
import importRoute from "./routes/importRoute";

const app = express();
const PORT = 3000;

app.use(express.json());

app.use("/", importRoute);

app.get("/", (req, res) => {
  res.send("Server running ");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
