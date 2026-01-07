export type Track = {
  event: string;
  tags: string[];
  url: string;
  title: string;
  ts: number;
};

export interface Tracker {
  track(event: string, ...tags: string[]): void;
}

export type TrackerConfig = {
  endpoint: string;
};

export type TrackerStub = {
  commandQueue: Track[];
  track: (event: string, ...tags: string[]) => void;
};
