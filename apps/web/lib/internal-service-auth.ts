import { matchesServiceBearer } from "@anidachi/protocol";
import { internalKeys } from "./anidachi-auth/service-keys";

export function internalServiceAuthorization(secret: string): string {
  return `Bearer ${secret}`;
}

export function hasValidInternalServiceAuthorization(
  authorization: string | null,
  secret?: string,
): boolean {
  // Dedicated job credentials must never fall back to the shared service pair.
  return matchesServiceBearer(
    authorization,
    secret === undefined ? internalKeys() : { active: secret },
  );
}
