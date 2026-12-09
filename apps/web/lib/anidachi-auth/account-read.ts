import { poolEnabled, poolQuery, TransientPoolError } from "./web-pool";

export class AccountReadUnavailable extends Error {}

// One budget per authenticated /api/me request. Reserve time for both HTTP
// projections and avoid probing a failed pool again during profile repair.
export function accountReadBudget() {
	return { deadline: Date.now() + 8500, useHttp: false };
}
export type AccountReadBudget = ReturnType<typeof accountReadBudget>;

type HttpResult = {
	data: unknown;
	error: { message: string } | null;
	status: number;
};

export async function readAccountRow(
	operation: "identity" | "profile",
	userId: string,
	http: (signal?: AbortSignal) => PromiseLike<HttpResult>,
	budget?: AccountReadBudget,
) {
	const enabled = poolEnabled();
	if (!budget) return enabled ? poolQuery(operation, [userId]) : http();

	if (enabled && !budget.useHttp) {
		const poolDeadline = budget.deadline - 2500;
		for (
			let attempt = 1;
			attempt <= 2 && Date.now() < poolDeadline;
			attempt++
		) {
			const result = await poolQuery(operation, [userId], undefined, {
				attempt,
				deadline: Math.min(Date.now() + 3000, poolDeadline),
			});
			if (!(result.error instanceof TransientPoolError)) return result;
		}
		budget.useHttp = true;
	}

	const remaining = budget.deadline - Date.now();
	if (remaining <= 0) throw new AccountReadUnavailable();
	const started = Date.now();
	const signal = AbortSignal.timeout(remaining);
	const result = await http(signal);
	if (enabled || result.error) {
		console.warn("Web account HTTP read", {
			operation,
			fallback: enabled,
			status: result.status,
			elapsedMs: Date.now() - started,
			timedOut: signal.aborted,
		});
	}
	// PostgREST represents fetch and abort failures with status zero.
	if (result.error) {
		if (
			result.status === 0 ||
			result.status === 408 ||
			result.status === 429 ||
			result.status >= 500
		)
			throw new AccountReadUnavailable();
		throw new Error("Account HTTP read failed");
	}
	return result;
}
