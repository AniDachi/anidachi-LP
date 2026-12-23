import { selectServiceKeys } from "@anidachi/protocol";

// Explicit variable reads also work in the Next middleware bundle.
export function jwtKeys() {
  const keys = selectServiceKeys(
    process.env.ANIDACHI_JWT_SECRET,
    process.env.ANIDACHI_JWT_SECRET_NEXT,
    process.env.ANIDACHI_JWT_ROTATION,
  );
  if (!keys.active) throw new Error("ANIDACHI_JWT_SECRET is not set");
  return keys;
}

export function internalKeys() {
  return selectServiceKeys(
    process.env.ANIDACHI_INTERNAL_API_SECRET,
    process.env.ANIDACHI_INTERNAL_API_SECRET_NEXT,
    process.env.ANIDACHI_INTERNAL_API_ROTATION,
  );
}
