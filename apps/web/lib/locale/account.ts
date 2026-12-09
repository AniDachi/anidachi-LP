import { getAccountIdentity } from "../anidachi-auth/account-identity";
import { getSession } from "../anidachi-auth/session";
import { requestLanguage } from "./server";

export async function accountLanguage() {
	const session = await getSession();
	const identity = session ? await getAccountIdentity(session.userId) : null;
	return requestLanguage(identity?.user?.site_locale);
}
