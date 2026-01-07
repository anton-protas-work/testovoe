import type { ObjectId } from "mongodb";
import type { Track } from "@tracker/shared";
import { getDb } from "../db";

export async function insertTracks(tracks: Track[]): Promise<ObjectId[]> {
  if (tracks.length === 0) {
    return [];
  }

  const db = await getDb();
  const result = await db
    .collection<Track>("tracks")
    .insertMany(tracks, { ordered: false });

  return Object.values(result.insertedIds);
}
