import { Db, MongoClient } from "mongodb";
import { MONGODB_DB, MONGODB_URI } from "./env";

type DbConnection = {
  client: MongoClient;
  db: Db;
};

let connection: DbConnection | null = null;

export async function getDb(): Promise<Db> {
  if (connection) {
    return connection.db;
  }

  if (!MONGODB_URI) {
    throw new Error("Missing env: MONGODB_URI");
  }

  const client = new MongoClient(MONGODB_URI);
  await client.connect();

  connection = {
    client,
    db: client.db(MONGODB_DB),
  };

  return connection.db;
}

export async function closeDb(): Promise<void> {
  if (!connection) {
    return;
  }

  await connection.client.close();
  connection = null;
}
