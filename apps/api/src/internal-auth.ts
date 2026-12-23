import { matchesServiceBearer, selectServiceKeys } from "@anidachi/protocol";
import type { InternalWebLifecycleEnv } from "./internal-web-client";

export function internalKeys(env: InternalWebLifecycleEnv) {
  return selectServiceKeys(
    env.ANIDACHI_INTERNAL_API_SECRET,
    env.ANIDACHI_INTERNAL_API_SECRET_NEXT,
    env.ANIDACHI_INTERNAL_API_ROTATION,
  );
}

export function hasValidInternalAuthorization(
  authorization: string | null,
  env: InternalWebLifecycleEnv,
): boolean {
  return matchesServiceBearer(authorization, internalKeys(env));
}
