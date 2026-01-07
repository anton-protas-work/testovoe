import { Router } from "express";
import { createTracks } from "../controllers/tracks.controller";
import { getTracker } from "../controllers/tracker.controller";
import { parseTextToJson } from "../middleware/parse";
import { validateBody } from "../middleware/validate";
import { tracksSchema } from "../schemas/track.schema";

const router = Router();

router.post("/track", parseTextToJson, validateBody(tracksSchema), createTracks);
router.get("/tracker", getTracker);

export default router;
