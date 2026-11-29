import { ProviderLogo } from "../../extension/src/provider-logo";
import { homePlatforms } from "@/lib/home-platforms";
import { PlatformWordmark } from "./platform-wordmark";
import styles from "./extension-install.module.css";

// YouTube and Netflix artwork: https://github.com/pheralb/svgl (static/library).
/** Passive supported-platform marks; these are not links. */
export function InstallPlatformMarks({
  compact = false,
  label = "Watch together on these platforms",
}: {
  compact?: boolean;
  label?: string;
}) {
  if (!compact) {
    return (
      <ul className={styles.installServices} aria-label={label}>
        {homePlatforms.map(name => <li key={name}><PlatformWordmark name={name} /></li>)}
      </ul>
    );
  }
  return (
    <ul className={`${styles.platforms}${compact ? ` ${styles.compactPlatforms}` : ""}`} aria-label={label}>
      <li><span className={styles.youtube} role="img" aria-label="YouTube" /></li>
      <li className={styles.crunchyroll}>
        <ProviderLogo provider="crunchyroll" label="Crunchyroll" />
        <span>Crunchyroll</span>
      </li>
      <li><span className={styles.netflix} role="img" aria-label="Netflix" /></li>
    </ul>
  );
}
