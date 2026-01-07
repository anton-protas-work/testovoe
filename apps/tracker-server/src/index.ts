import express from "express";
import cors from "cors";
import { PORT } from "./env";
import { closeDb } from "./db";
import routes from "./routes/index";
import { errorHandler } from "./middleware/error-handler";

const port = Number(PORT) || 8888;
const app = express();

app.use(cors());
app.use(express.json({ type: ["application/json"] }));
app.use(express.text({ type: ["text/plain", "text/*"] }));
app.use("/", routes);
app.use(errorHandler);

const server = app.listen(port, () => {
  console.log(`API server: ${port}`);
});

async function shutdown() {
  server.close(async () => {
    await closeDb();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown());
process.on("SIGTERM", () => shutdown());
