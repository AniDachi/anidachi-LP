# Campaign emails

Web sends 15 product emails through Nodemailer and Amazon SES. Login codes and
install links stay on Resend and are not affected by anything here.

## How it works

1. Every two minutes the Worker calls `POST /api/internal/emails/drain`.
2. `claim_campaign_emails_v1` reads live data and reserves up to 10 emails that are
   due now. There is no queue, so a person who has already moved on is not emailed.
3. `apps/web/lib/campaign-emails` renders and sends them, one a second.
4. `finish_campaign_email_v1` stores the result in `email_sends`.

An email is never sent twice. If the connection breaks before the server answers,
the row becomes `unknown` and is not repeated. A clear temporary refusal is tried
up to three times. If Amazon is down or the login fails, emails wait. A refusal of our
account or sender stops the batch, so it cannot use up the other emails.

| Campaign | Emails | Can be refused |
| --- | --- | --- |
| `failed_payment` | `payment_failed`, `payment_reminder` (4 days later) | No |
| `subscriber` | `plan_welcome`, `plan_cancelled`, `plan_checkin` (day 5) | Only `plan_checkin` |
| `first_party` | `install`, `install_help`, `first_room`, `hosted_alone` | Yes |
| `second_party` | `second_party` | Yes |
| `unfinished_checkout` | `checkout_unfinished` | Yes |
| `plan_ended` | `plan_ended` (when paid access stops and no other plan is left) | No |
| `quiet_subscriber` | `quiet_subscriber` (14 days without a watch party) | Yes |
| `guest_host` | `host_your_own` (3 days after a guest's first party, if they never hosted) | Yes |
| `store_review` | `store_review` (after a third day of watching together) | Yes |

Limits for tips and reminders: 48 hours after any other campaign email, at most three in a person's first
week, and a daily limit per campaign. Each is sent once per person, `plan_checkin`
and `quiet_subscriber` once per subscription. `plan_ended` is sent once per
subscription too. A guest gets `host_your_own` or `second_party`, never both. Billing emails are sent once per billing event.

## Who gets tips and reminders

They are on by default. The sign-in box says so, starts empty, and ticking it means
no. It is shown in every site language, on the sign-in page and on room invitations. A
person gets tips only after signing in on a page that showed the box, or turning them on
in their profile. Accounts that never saw it are not emailed.

`email_preferences` stores the choice, date, place and text version. Leaving the box
empty never overrides an earlier choice, so someone who unsubscribed stays off when
they sign in again. Ticking it always turns tips off. If you change the text in
`lib/email-tips.ts` or its translation in any language, change the version too. Keep the
box empty: a box that is already ticked is not valid consent in the EU.

People can also turn tips off with the link in each email or in their profile. Opening
the link only asks; the button or a mail app's one-click request turns them off.

In the code, `opt_in` marks the emails a person can refuse.

## Language

Every sign-in saves the language of the page in `email_languages`. A claim returns the
language picked in the site menu (`users.site_locale`), else the saved one, else English.
Every site language has all 15 emails and the unsubscribe page. English is in
`templates.ts`, the rest in `translations.ts`. A language missing there fails the type check,
so a new site language needs its emails first. Nothing is saved for people who have not
signed in since the release: they get English unless they picked a language in the menu.
The table never changes the site or extension language.

## Settings (Web server only)

| Variable | Meaning |
| --- | --- |
| `CAMPAIGN_EMAILS_ENABLED` | Exact `true` allows sending. Anything else does nothing. |
| `CAMPAIGN_SMTP_HOST` | `email-smtp.<region>.amazonaws.com` |
| `CAMPAIGN_SMTP_CONNECT` | Optional local pass-through, `127.0.0.1:<port>`. The certificate is still checked against `CAMPAIGN_SMTP_HOST`. Without it, Web connects to port 465 directly. |
| `CAMPAIGN_SMTP_USER`, `CAMPAIGN_SMTP_PASS` | SES SMTP credentials. These are not AWS access keys. |
| `CAMPAIGN_TIPS_ENABLED` | Exact `true` allows tips and reminders. Anything else sends billing emails only. |
| `CAMPAIGN_EMAIL_TEST_RECIPIENTS` | Comma-separated inboxes. When set, only these are emailed. Outside production an empty list means nobody. |

`ANIDACHI_CAMPAIGN_EMAILS_ENABLED` in `apps/api/wrangler.toml` turns on the Worker call.

The review email goes to everyone who reaches a third day. Never offer a reward for a
review or ask only happy people: the Chrome Web Store forbids it.

## Release order

1. Agree on the migration with the server owner before the staging merge. Apply
   `20261227120000` on staging, and on production before the Web release. All campaigns
   start off. A different migration ledger stops Web delivery.
2. Release Web, then the Worker. If the Worker goes first, its email call fails
   until Web has the route. Room recovery is not affected.
3. Add the settings with `CAMPAIGN_EMAIL_TEST_RECIPIENTS` set, and test.
4. Start a campaign: `select public.start_email_campaign_v1('failed_payment');`
   People who already match a billing email are marked `skipped`, not emailed.
   `20261229210000` adds `plan_ended`, `quiet_subscriber`, `guest_host` and `store_review`,
   all off. Start them only after Web with these emails is live, or they are recorded as failed.
5. Remove the test list, only after Amazon has granted production access.

**Do not set `CAMPAIGN_TIPS_ENABLED` until Amazon has agreed in writing that tips may be
on by default.** The SES request accepted the rule to email only people who explicitly
requested it. Until it is set, no tip can be sent, whichever campaigns are started.

The emails show no postal address (owner decision, 28 December 2026). US law (CAN-SPAM)
requires one in promotional emails, so include the tips in the legal check. The check must
also cover tips that are on by default in other countries. South Korea asks for express
consent before promotional emails. The EU can allow them for account holders who had a
clear chance to refuse (CJEU C-654/23, *Inteligo Media*), under strict conditions.

Pause one campaign: `update public.email_campaigns set enabled = false where campaign = '...';`
Pause everything: remove `CAMPAIGN_EMAILS_ENABLED` and restart Web.

Bounces and spam reports are handled by the SES suppression list and shown in the
SES console. Web does not read them. Pause all campaigns at two spam reports in 30
days, or when more than 4 in 100 emails bounce.
