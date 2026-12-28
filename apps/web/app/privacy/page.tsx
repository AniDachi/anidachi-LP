import { languageAlternates } from "@/lib/hreflang";
import type { Metadata } from "next";
import Link from "next/link";
import { MarketingArticle } from "@/components/marketing-article";
export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "AniDachi privacy policy — how we collect, use, and protect your data when you use our anime watchroom platform and Chrome extension.",
  alternates: languageAlternates({ en: "/privacy" }, "en"),
  openGraph: {
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "AniDachi – watch anime together, in perfect sync",
      },
    ],

    title: "Privacy Policy | AniDachi",
    description:
      "How AniDachi collects, uses, and protects your data.",
    url: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <MarketingArticle path="/privacy" title="Privacy Policy" updated="December 28, 2026">
      <div className="space-y-8">
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">1. AniDachi and your account</h2>
              <p>AniDachi operates this website and the AniDachi Chrome extension for synchronized viewing, calls, invitations and personal watch history on supported video services.</p>
              <p>When you sign in with Google or Discord, we receive your provider account identifier, email address, display name and profile image where available. We use these details to maintain your account, show your identity to people you interact with and manage access to your subscription. AniDachi stores its own session tokens in the browser. The extension reads the AniDachi website session cookie to connect your website and extension accounts; it does not collect unrelated website cookies.</p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">2. Video information and personal history</h2>
              <p>The extension reads video information and playback state on pages of the <a href="/watch-party-app" className="underline">supported streaming services</a> to synchronize a room or save your progress. This includes the video URL and provider identifiers, title, cover image, episode and season details, playback position, duration and timestamps. It does not collect your general browsing history.</p>
              <p><strong>Automatic personal-history recording is enabled by default for signed-in accounts with Plus or Pro access.</strong> You can turn it off in the extension Settings for your account in this browser. An existing disabled setting stays off after an update. YouTube recording also requires its separate switch in Settings. When enabled, eligible progress is saved locally and synchronized with your AniDachi account during both solo and room viewing. Pending updates may be retried after a connection failure.</p>
              <p>You can stop recording in the extension Settings. Disabling recording does not delete history already saved. Previously dispatched updates may finish processing; new capture stops. Losing Plus or Pro access also stops new recording and editing. Saved history remains available to read, resume and delete on Free. History belongs to your account; it is not a shared group completion record.</p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">3. Rooms, people, notifications and calls</h2>
              <p>To operate rooms, we process room identifiers, membership and presence, invitations, playback commands, video source information, reactions, media state and connection signaling. Other room participants receive the information needed to identify participants and synchronize viewing. Friends, groups and invitation records support the social features you choose to use.</p>
              <p>If you enable camera or microphone access, your live media is sent to other participants through WebRTC. Connections may use a relay when a direct connection is unavailable. Peers may learn network information, including an IP address, as part of establishing a connection. AniDachi does not record your calls or upload a recording of the streaming video; each participant watches through the original video service.</p>
              <p>For invitation notifications, we store browser push subscription details and delivery state. Notification settings are available in AniDachi and in your browser. Operational logs and limited local diagnostics help troubleshoot errors, connection failures and abuse.</p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">4. Service providers and permitted use</h2>
              <p>We use service providers to deliver the functions described here:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>Supabase</strong> stores account, subscription, social, watch-history and uninstall-feedback records.</li>
                <li><strong>Cloudflare</strong> operates realtime room infrastructure, connection services and media relays.</li>
                <li><strong>Vercel</strong> hosts the website and server endpoints.</li>
                <li><strong>Stripe</strong> processes payments and subscription changes. We keep billing identifiers and subscription status; Stripe handles full payment-card details.</li>
                <li><strong>Google and Discord</strong> provide the sign-in method you select. Browser push services deliver notifications to your browser.</li>
                <li><strong>Google Analytics and Amplitude</strong> process website usage events, device/browser information and performance measurements where configured. These identifiers are not necessarily anonymous. When you are signed in on the website, Amplitude may also store your account id, display name, email and plan so sessions can be matched to your account. Amplitude Session Replay may record public website sessions (page layout, clicks and navigation). These analytics SDKs are not installed in the extension.</li>
                <li><strong>Resend</strong> delivers sign-in codes and install links. <strong>Amazon Web Services (Amazon SES)</strong> delivers our other emails. They receive your email address and the message.</li>
                <li><strong>Gmail (Google)</strong> may deliver copies of contact and feature-request submissions to our team.</li>
              </ul>
              <p className="mt-4">
                Contact and feature-request forms store your email address, name, subject or title, category and message, along with the request type and time. We keep these records in our internal CRM tools on private Vercel storage to fulfill your request and handle replies or follow-up about it.
              </p>
              <p>
                If you subscribe, we email you about payments and changes to your plan. We also send tips and reminders about using AniDachi, unless you tick the box at sign-in to refuse them. We start only after you have signed in on a page that shows this box, or turned them on in your profile. To choose which one to send, we use the language of the page where you signed in, your sign-up date, whether the extension is connected, whether you hosted a room or watched with a friend, and your subscription and checkout status. We do not use what you watch. We keep a record of your choice and of the emails sent. Every tip or reminder has an unsubscribe link, and you can also turn them off in your profile.
              </p>
              <p>The uninstall survey is voluntary. We store your selected reason, any comment you add, the submission time and your account identifier if you are signed in. These responses are stored in Supabase and shown to our team in restricted internal CRM tools to understand problems and improve AniDachi. A hashed browser marker helps prevent repeated submissions.</p>
              <p>We do not sell extension user data or use it for advertising, creditworthiness or lending decisions. We use it for the disclosed product features and their security and reliability, and share it with providers only as needed to deliver those purposes. Human access is limited to your explicit consent for a specific purpose, necessary security or legal handling, or aggregated data that cannot identify you.</p>
              <p>AniDachi&apos;s use of information received from Chrome APIs follows the <a href="https://developer.chrome.com/docs/webstore/program-policies/limited-use" className="text-brand-orange hover:underline">Chrome Web Store User Data Policy, including its Limited Use requirements</a>.</p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">5. Storage, retention and security</h2>
              <p>Personal history is retained independently of individual rooms until you remove it or request account-data deletion. We do not automatically erase your oldest titles when a history limit is reached; adding new titles pauses until space is available. Account, social, room and operational records are kept as needed to provide the service, resolve failures and meet applicable obligations. Billing or security records may need to be retained after a deletion request.</p>
              <p>The browser stores authentication state, settings, cached history and pending synchronization work. Removing the extension clears its browser storage but does not by itself delete server-side account history. You can manage server-side history in your account. We use encrypted transport and access controls; no online service can guarantee absolute security.</p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">6. Cookies and your choices</h2>
              <p>
                To prevent repeated claims of free access, AniDachi uses a signed
                first-party browser cookie and a randomly generated extension
                installation key. We store pseudonymous hashes of these markers.
                The private key stays in the extension; the website receives only
                a short-lived signed proof. We do not use hardware fingerprinting
                or IP addresses to link accounts for the daily allowance.
              </p>
              <p>
                Where daily abuse protection is enabled, accounts using the same
                browser or extension installation share one 30-minute allowance.
                Each account also keeps its own allowance across devices; the
                smallest remaining allowance applies and resets at 00:00 UTC.
                Blocking the required cookie or signed proof may make free hosting
                temporarily unavailable. Paid hosting and joining as a guest do
                not require this proof.
              </p>
              <p>
                The browser cookie lasts up to 365 days. Earlier promotional-access
                marker records stop restricting new accounts after 365 days and
                are removed by a daily, bounded cleanup. Unresolved activations
                stay reserved until their outcome is verified. These security
                records can survive account deletion; removing the extension
                clears its local key. A short-lived preference cookie also
                remembers when you choose standard paid plans.
              </p>
              <p>
                Daily-quota records are stored separately. Eligible usage history
                older than seven UTC days is removed in bounded daily batches.
                Unsettled room reservations and their marker history are retained
                until settlement is verified; these records can survive account
                or room deletion.
              </p>
              <p>Essential cookies maintain your login and session. Website analytics may use cookies or browser identifiers. Browser privacy controls can restrict these, although blocking essential storage may prevent sign-in. You can separately control history recording, YouTube history, notifications, camera and microphone access. Turning off history recording does not prevent joining or synchronizing a room.</p>
              <p>Depending on applicable law, you may be entitled to access, correct, export or delete personal data. For account deletion or assistance with these requests, email <a href="mailto:anidachi.app@gmail.com" className="text-brand-orange hover:underline">anidachi.app@gmail.com</a>.</p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">7. Changes and contact</h2>
              <p>We update this page when our data practices change. Where a change requires a new disclosure or choice, we will provide it in the product before starting that collection. For privacy questions, contact <a href="mailto:anidachi.app@gmail.com" className="text-brand-orange hover:underline">anidachi.app@gmail.com</a>. You can return to <Link href="/" className="text-brand-orange hover:underline">AniDachi</Link> at any time.</p>
            </section>
      </div>
    </MarketingArticle>
  );
}
