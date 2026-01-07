import { Track, Tracker, TrackerConfig } from "@tracker/shared";

export type TrackerBufferConfig = {
  throttleMs?: number;
  batchSize?: number;
  retryDelayMs?: number;
};

export type TrackerOptions = TrackerConfig & TrackerBufferConfig;

export type PublicTracker = Pick<Tracker, "track"> & {
  isInitialized: true;
};

export type TrackerStubInterface = {
  commandQueue?: Track[];
} & Partial<Pick<Tracker, "track">>;

export type TrackerInstance = PublicTracker | TrackerStubInterface | null;
