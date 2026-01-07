import type { Request, Response, NextFunction } from "express";
import path from "path";
import fs from "fs/promises";

export async function getTracker(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const trackerPath = path.join(
      __dirname,
      "../../../tracker-client/dist/tracker.js"
    );

    const content = await fs.readFile(trackerPath, "utf-8");

    const host = req.get("host");
    const protocol = req.protocol;
    const endpoint = `${protocol}://${host}/track`;

    const script = content.replace("__TRACKER_ENDPOINT__", endpoint);

    res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
    res.set("Pragma", "no-cache");
    res.set("Expires", "0");
    res.set("Content-Type", "application/javascript; charset=utf-8");

    res.send(script);
  } catch (err) {
    next(err);
  }
}
