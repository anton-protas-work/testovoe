import { Track, Tracker } from "@tracker/shared";
import {
  throttle,
  sendEvents,
  isInitializedTracker,
  isTrackerStub,
} from "./helpers";
import { TrackerInstance, TrackerOptions } from "./types";

const DEFAULTS = {
  throttleMs: 1000,
  batchSize: 3,
  retryDelayMs: 1000,
} as const;

class EventTracker implements Tracker {
  private buffer: Track[] = [];
  private unconfirmedTracks: Track[] = [];

  private flushing = false;
  private pendingFlush = false;
  private initialized = false;

  private throttledFlush: ReturnType<typeof throttle> | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;

  private readonly endpoint: string;
  private readonly throttleMs: number;
  private readonly batchSize: number;
  private readonly retryDelayMs: number;

  constructor(options: TrackerOptions) {
    this.endpoint = options.endpoint;
    this.throttleMs = options.throttleMs ?? DEFAULTS.throttleMs;
    this.batchSize = options.batchSize ?? DEFAULTS.batchSize;
    this.retryDelayMs = options.retryDelayMs ?? DEFAULTS.retryDelayMs;
  }

  init(): this {
    if (this.initialized) {
      return this;
    }

    this.throttledFlush = throttle(() => {
      this.flushBuffer();
    }, this.throttleMs);

    this.setupPageHide();
    this.initialized = true;

    return this;
  }

  track(event: string, ...tags: string[]): void {
    this.add({
      event,
      url: window.location.href,
      tags,
      title: document.title,
      ts: Math.floor(Date.now() / 1000),
    });
  }

  add(track: Track): void {
    this.buffer.push(track);
    this.scheduleFlush();
  }

  private resetBufferState(): void {
    this.unconfirmedTracks = [];
    this.buffer = [];
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
  }

  private scheduleFlush(): void {
    if (!this.throttledFlush) {
      return;
    }

    if (this.flushing || this.unconfirmedTracks.length > 0) {
      this.pendingFlush = true;
      return;
    }

    if (this.buffer.length >= this.batchSize) {
      this.throttledFlush.executeImmediately();
      return;
    }

    this.throttledFlush();
  }

  private async flushBuffer(): Promise<void> {
    if (this.flushing) {
      this.pendingFlush = true;
      return;
    }

    if (this.unconfirmedTracks.length > 0) {
      this.pendingFlush = true;
      return;
    }

    if (this.buffer.length === 0) {
      return;
    }

    this.flushing = true;
    this.pendingFlush = false;

    this.unconfirmedTracks = this.buffer;
    this.buffer = [];

    try {
      await sendEvents(this.endpoint, this.unconfirmedTracks);
      this.unconfirmedTracks = [];
    } catch (error) {
      console.error("[Tracker] Send failed, will retry:", error);

      if (this.retryTimer) {
        clearTimeout(this.retryTimer);
      }

      this.retryTimer = setTimeout(() => {
        this.buffer.unshift(...this.unconfirmedTracks);
        this.unconfirmedTracks = [];
        this.retryTimer = null;

        this.scheduleFlush();
      }, this.retryDelayMs);
    } finally {
      this.flushing = false;

      if (this.pendingFlush || this.buffer.length > 0) {
        this.pendingFlush = false;
        this.scheduleFlush();
      }
    }
  }

  private handlePageHide = (): void => {
    const payload = [...this.unconfirmedTracks, ...this.buffer];

    if (payload.length === 0) {
      return;
    }

    try {
      const beaconSent = navigator.sendBeacon?.(
        this.endpoint,
        JSON.stringify(payload)
      );

      if (beaconSent) {
        this.resetBufferState();
        return;
      }

      sendEvents(this.endpoint, payload, true).catch((e) =>
        console.error("[Tracker] keepalive fetch failed:", e)
      );

      this.resetBufferState();
    } catch (e) {
      console.error("[Tracker] beacon failed:", e);
    }
  };

  private setupPageHide(): void {
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        this.handlePageHide();
      }
    });
  }
}

function initializeTracker(): void {
  if (isInitializedTracker(window.tracker)) {
    return;
  }

  if (!isTrackerStub(window.tracker)) {
    return;
  }

  const queuedTracks = window.tracker.commandQueue || [];
  window.tracker.commandQueue = [];

  const realTracker = new EventTracker({
    endpoint: "__TRACKER_ENDPOINT__",
  }).init();

  queuedTracks.forEach((t) => realTracker.add(t));

  window.tracker = {
    track: realTracker.track.bind(realTracker),
    isInitialized: true,
  };
}

initializeTracker();

declare global {
  interface Window {
    tracker: TrackerInstance;
  }
}
