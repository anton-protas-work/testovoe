import type { Request, Response } from "express";
import { insertTracks } from "../repositories/tracks.repository";
import type { Track } from "../schemas/track.schema";

export async function createTracks(
  req: Request<object, unknown, Track[]>,
  res: Response
) {
  const tracks = req.body;

  if (tracks.length === 0) {
    return res.status(200).json({});
  }

  insertTracks(tracks).catch((error) => {
    console.error("[postTrack] Background insert failed:", error);
  });

  return res.status(200).json({});
}
