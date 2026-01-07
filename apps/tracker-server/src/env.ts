import "dotenv/config";

export const MONGODB_URI = process.env.MONGODB_URI;
export const MONGODB_DB = process.env.MONGODB_DB;
export const PORT = Number(process.env.PORT) || 8888;

if (!MONGODB_URI) {
  throw new Error("Missing env: MONGODB_URI");
}

if (!MONGODB_DB) {
  throw new Error("Missing env: MONGODB_DB");
}
