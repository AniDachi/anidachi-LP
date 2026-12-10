import { translator, type Translate } from "./locale/messages";
import { checkoutSelectionFromPath } from "./checkout-selection";

export type LoginContext = {
  headline: string;
  subtitle: string;
  extensionNote?: string;
};

export function getLoginContext(
  returnTo: string,
  options?: { isMobile?: boolean },
  tr:Translate=translator("en"),
): LoginContext {
  const checkout = checkoutSelectionFromPath(returnTo);
  if (checkout) {
    const plan = checkout.plan === "plus" ? "Plus" : "Pro";
    return {
      headline: tr("Sign in to continue with {0}",plan),
      subtitle: checkout.confirmTrial
        ? tr("{0} is selected. Review your offer after sign-in.",plan)
        : tr("Your {0} plan is selected. Continue to secure checkout after sign-in.",tr(checkout.billing)),
    };
  }

  if (returnTo.startsWith("/room/")) {
    return {
      headline: tr("Sign in to join the watchroom"),
      subtitle: tr("You will return to the room right after sign-in."),
    };
  }

  if (returnTo.startsWith("/friend/invite/")) {
    return {
      headline: tr("Sign in to accept this invite"),
      subtitle: tr("Add your friend once you are signed in."),
    };
  }

  if (returnTo.startsWith("/extension/connect")) {
    return {
      headline: tr("Sign in to connect the extension"),
      subtitle: options?.isMobile
        ? tr("Sign in here, then switch back to Chrome on your computer.")
        : tr("Link AniDachi in Chrome to sync watchrooms."),
      extensionNote: options?.isMobile
        ? tr("After sign-in, return to Chrome on your desktop to finish connecting.")
        : tr("You will return to Chrome automatically after sign-in."),
    };
  }

  if (returnTo.startsWith("/account")) {
    return {
      headline: tr("Sign in to your account"),
      subtitle: tr("Manage friends, invites, and your watch library."),
    };
  }

  if (returnTo) {
    return {
      headline: tr("Sign in to continue"),
      subtitle: tr("Pick up where you left off in AniDachi."),
    };
  }

  return {
    headline: tr("Sign in to AniDachi"),
    subtitle: tr("Start a watchroom or pick up where you left off."),
  };
}
