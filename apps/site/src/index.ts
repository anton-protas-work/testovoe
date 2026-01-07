import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import "dotenv/config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicPath = path.join(__dirname, "..", "public");

const app = express();
const PORT = Number(process.env.PORT) || 50000;

app.use(express.static(publicPath));
app.listen(PORT, () => {
  console.log(`🌐 Demo site running at http://localhost:${PORT}`);
});
