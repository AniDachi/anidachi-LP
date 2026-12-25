import { createHmac, timingSafeEqual } from "node:crypto";
import type { ServiceKeys } from "@anidachi/protocol";

export function contextMac(keys: string | ServiceKeys, domain: string) {
	const { active, alternate } = typeof keys === "string" ? { active: keys } : keys;
	if (!active) throw new Error("Context signing unavailable");
	const derive = (secret: string) =>
		createHmac("sha256", secret).update(domain).digest();
	const primary = derive(active);
	const other = alternate && derive(alternate);
	const mac = (value: string, key = primary) =>
		createHmac("sha256", key).update(value).digest("base64url");
	function verifies(body: string, signature: string) {
		if (!/^[A-Za-z0-9_-]{43}$/.test(signature)) return false;
		const supplied = Buffer.from(signature);
		return timingSafeEqual(supplied, Buffer.from(mac(body))) ||
			(!!other && timingSafeEqual(supplied, Buffer.from(mac(body, other))));
	}
	return { mac, verifies };
}
