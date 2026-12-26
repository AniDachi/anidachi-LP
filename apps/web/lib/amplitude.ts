"use client";

import { createInstance, Identify } from "@amplitude/analytics-browser";
import { AMPLITUDE_DEVICE_COOKIE } from "@/lib/amplitude-ids";
import { isLikelyBot, isProductionAnalyticsHost } from "@/lib/analytics-env";

const amplitude = createInstance();
const ANALYTICS_OPTIONS = {
  fetchRemoteConfig: false,
  // Only page views, sessions and marketing attribution (UTM / referrer).
  // Clicks, forms, downloads and network capture stay off.
  autocapture: {
    pageViews: true,
    sessions: true,
    attribution: true,
    fileDownloads: false,
    formInteractions: false,
    elementInteractions: false,
    frustrationInteractions: false,
    networkTracking: false,
  },
} as const;

/** Share of desktop sessions that get a Session Replay recording. */
const SESSION_REPLAY_SAMPLE_RATE = 0.25;

/**
 * Session Replay records on desktop only (mouse or trackpad). On phones it
 * doubled main-thread blocking during load and slowed taps (ANI-125, mobile INP
 * 480 ms). Installs happen on desktop, so phone recordings add little.
 */
function sessionReplayAllowed(): boolean {
  try {
    return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  } catch {
    return false;
  }
}

/** Loaded on demand, so phones never download the replay code. */
async function startSessionReplay(): Promise<void> {
  try {
    const { sessionReplayPlugin } = await import(
      "@amplitude/plugin-session-replay-browser"
    );
    await amplitude.add(
      sessionReplayPlugin({ sampleRate: SESSION_REPLAY_SAMPLE_RATE }),
    ).promise;
  } catch {
    // Replay is optional; analytics keeps working without it.
  }
}

/** Amplitude runs on the production host only, and never for automated visits. */
function analyticsAllowed(): boolean {
  return isProductionAnalyticsHost() && !isLikelyBot();
}

let initPromise: Promise<void> | null = null;

function persistDeviceId(): void {
  try {
    const deviceId = amplitude.getDeviceId?.();
    if (!deviceId) return;
    document.cookie = `${AMPLITUDE_DEVICE_COOKIE}=${encodeURIComponent(
      deviceId,
    )}; Path=/; Max-Age=31536000; SameSite=Lax`;
  } catch {
    // Ignore cookie failures (ITP / disabled cookies).
  }
}

function startInit(): void {
  if (typeof window === "undefined") return;
  const apiKey = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY;
  if (!apiKey) return;
  if (!analyticsAllowed()) return;
  if (initPromise === null) {
    // Analytics plus (desktop only) Session Replay. Not `@amplitude/unified`:
    // its initAll always adds Guides & Surveys (about 23 extra scripts, one of
    // them 525 KB) and Experiment, which AniDachi does not use (ANI-125).
    initPromise = amplitude
      .init(apiKey, ANALYTICS_OPTIONS)
      .promise.then(async () => {
        persistDeviceId();
        if (sessionReplayAllowed()) await startSessionReplay();
      });
  }
}

/**
 * Initialize Amplitude analytics plus Session Replay (desktop only).
 * Only runs in the browser when `NEXT_PUBLIC_AMPLITUDE_API_KEY` is set.
 */
export function initAmplitudeClient(): void {
  startInit();
}

async function ensureReady(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const apiKey = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY;
  if (!apiKey) return false;
  startInit();
  if (!initPromise) return false;
  await initPromise;
  return true;
}

export async function trackAmplitudeEvent(
  eventName: string,
  eventProperties?: Record<string, unknown>,
): Promise<void> {
  if (!(await ensureReady())) return;
  const properties = { ...(eventProperties ?? {}) };
  const insertId =
    typeof properties.insert_id === "string" ? properties.insert_id : undefined;
  if (insertId) delete properties.insert_id;
  if (insertId) {
    amplitude.track({
      event_type: eventName,
      insert_id: insertId,
      event_properties: properties,
    });
  } else {
    amplitude.track(eventName, properties);
  }
  persistDeviceId();
}

export async function flushAmplitude(): Promise<void> {
  if (!(await ensureReady())) return;
  const result = amplitude.flush();
  await (result && "promise" in result ? result.promise : result);
}

export type AmplitudeUserProfile = {
  userId: string;
  email?: string;
  displayName?: string;
  plan?: string;
};

let identifiedUserId: string | null = null;

/**
 * Attach the signed-in AniDachi account to Amplitude so User Look-Up and
 * Session Replay show a real profile instead of an anonymous device.
 */
export async function identifyAmplitudeUser(
  profile: AmplitudeUserProfile,
  stillCurrent: () => boolean = () => true,
): Promise<void> {
  const userId = profile.userId.trim();
  if (!userId) return;
  if (!(await ensureReady())) return;
  // Ready is async. A newer navigation may already own the session.
  if (!stillCurrent()) return;
  amplitude.setUserId(userId);
  const identifyEvent = new Identify();
  if (profile.plan) identifyEvent.set("plan", profile.plan);
  if (profile.displayName) identifyEvent.set("display_name", profile.displayName);
  if (profile.email) identifyEvent.set("email", profile.email);
  amplitude.identify(identifyEvent);
  identifiedUserId = userId;
  persistDeviceId();
}

export async function resetAmplitudeUser(
  stillCurrent: () => boolean = () => true,
): Promise<void> {
  if (!identifiedUserId) return;
  if (!(await ensureReady())) return;
  if (!stillCurrent()) return;
  amplitude.reset();
  identifiedUserId = null;
  persistDeviceId();
}
