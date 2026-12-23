// Pure selection only. Secret bindings live exclusively in the two server runtimes.
export type ServiceKeys = { active: string; alternate?: string };

export function selectServiceKeys(
  current: string | undefined,
  next: string | undefined,
  phase: string | undefined,
): ServiceKeys {
  // Staging a candidate must not enable it. Preserve single-key deployments.
  if (phase === undefined) return { active: current ?? "" };
  if (!next || !/^[a-f0-9]{64}$/.test(next))
    throw new Error("Invalid rotation candidate");
  // Keep signing with B while replacing the primary binding on each runtime.
  if (phase === "next") return { active: next };
  if (!current || current === next) throw new Error("Invalid rotation pair");
  if (phase === "prepare") return { active: current, alternate: next };
  if (phase === "switch") return { active: next, alternate: current };
  throw new Error("Invalid rotation phase");
}

export function matchesServiceBearer(
  authorization: string | null,
  keys: ServiceKeys,
): boolean {
  if (!keys.active || !authorization?.startsWith("Bearer ")) return false;
  const provided = authorization.slice("Bearer ".length);
  function matches(secret: string) {
    if (!secret || provided.length !== secret.length) return false;
    let difference = 0;
    for (let index = 0; index < secret.length; index += 1)
      difference |= provided.charCodeAt(index) ^ secret.charCodeAt(index);
    return difference === 0;
  }
  const primary = matches(keys.active);
  const alternate = keys.alternate ? matches(keys.alternate) : false;
  return primary || alternate;
}
