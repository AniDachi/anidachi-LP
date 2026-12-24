import { createHmac } from "node:crypto";
import { jwtKeys } from "./service-keys";

// Undefined keeps the original v1 contract. Null uses only the stable identity.
// During import the old issuer is still active and all v1 writers have drained.
export function limitIdentity(input: string) {
	const key = process.env.ANIDACHI_LIMIT_SECRET;
	const importing = process.env.ANIDACHI_LIMIT_IMPORT;
	const hash = (secret: string) =>
		createHmac("sha256", secret).update(input).digest("hex");
	if (key === undefined && importing === undefined)
		return { current: hash(jwtKeys().active), previous: undefined };
	if (
		!key ||
		!/^[a-f0-9]{64}$/.test(key) ||
		key === process.env.ANIDACHI_JWT_SECRET ||
		key === process.env.ANIDACHI_JWT_SECRET_NEXT ||
		(importing !== undefined && importing !== "1")
	)
		throw new Error("Invalid limit key configuration");
	const phase = process.env.ANIDACHI_JWT_ROTATION;
	if (importing && phase !== undefined && phase !== "prepare")
		throw new Error("Finish limit import before changing issuer");
	return {
		current: hash(key),
		previous: importing ? hash(jwtKeys().active) : null,
	};
}
