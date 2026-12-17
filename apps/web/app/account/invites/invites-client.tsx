"use client";
import { useSiteLanguage } from "@/components/site-language";
import { useTranslate } from "@/components/message";


import {
  type AccountInboxResponse,
  type PublicProfile,
  type RoomInvite,
  RoomInvitesResponseSchema,
} from "@anidachi/protocol";
import { Check, Inbox, RefreshCw, Send, User, Users, X } from "lucide-react";
import Link from "next/link";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  accountInboxSeenItems,
  appendAccountInboxPage,
  applyAccountInboxSeenAcknowledgement,
  parseOwnedAccountInboxResponse,
} from "@/lib/anidachi-auth/account-inbox-client";
import {
  AccountEmptyState,
  AccountPageHeader,
  AccountSectionSwitch,
} from "@/components/account/account-ui";
import { api, ApiError } from "@/lib/client-api";
import { requestAccountNavigation } from "@/components/account/account-workspace-state";

type AccountInboxItem = AccountInboxResponse["items"][number];
type ActiveRoomInvite = Extract<
  AccountInboxItem,
  { kind: "room-invite"; state: "active" | "returnable" }
>;
type MissedRoomInvite = Extract<
  AccountInboxItem,
  { kind: "room-invite"; state: "missed" }
>;
type InboxFriendRequest = Extract<AccountInboxItem, { kind: "friend-request" }>;

type AcceptInviteResponse = {
  invite: RoomInvite;
  roomId: string;
  joinUrl: string;
};

type Notice = {
  tone: "success" | "error";
  text: string;
};

function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "A"
  );
}

function Avatar({ user }: { user: PublicProfile }) {
  if (user.avatarUrl) {
    return (
      <img
        alt=""
        className="h-10 w-10 shrink-0 rounded-full object-cover"
        src={user.avatarUrl}
      />
    );
  }

  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#44362c] text-sm font-medium text-[#eee5d9]">
      {initials(user.displayName)}
    </span>
  );
}

function IconButton({
  children,
  disabled,
  icon,
  onClick,
  title,
  tone = "default",
}: {
  children?: ReactNode;
  disabled?: boolean;
  icon: ReactNode;
  onClick?: () => void;
  title: string;
  tone?: "default" | "danger" | "primary";
}) {
  const toneClass =
    tone === "primary"
      ? "ac-button-primary"
      : tone === "danger"
        ? "ac-button-danger"
        : "";

  return (
    <button
      aria-label={title}
      className={`ac-button ${toneClass}`}
      disabled={disabled}
      onClick={onClick}
      title={title}
      type="button"
    >
      {icon}
      {children ? <span>{children}</span> : null}
    </button>
  );
}

function InviteDate({ value }: { value: string }) {
  const locale = useSiteLanguage();
  const tr = useTranslate();
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return tr("Unknown date");
  return date.toLocaleString(locale, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const recipientLabels = {
  pending: "Pending",
  accepted: "Accepted",
  declined: "Declined",
  expired: "Expired",
} as const;

function statusTone(status: string): string {
  if (status === "accepted") return "bg-brand-orange/15 text-brand-orange";
  if (status === "declined") return "bg-red-500/15 text-red-200";
  if (status === "expired") return "bg-amber-500/15 text-amber-200";
  return "bg-brand-orange/15 text-brand-orange";
}

async function acknowledgeInboxPageSeen(
  page: AccountInboxResponse,
  ownerUserId: string,
): Promise<AccountInboxResponse> {
  const unseenItems = accountInboxSeenItems(page);
  if (unseenItems.length === 0) return page;

  const payload = await api<unknown>("/api/account/inbox/seen?includeReturnable=true&limit=100", {
    method: "POST",
    body: JSON.stringify({ items: unseenItems }),
  });
  const acknowledgement = parseOwnedAccountInboxResponse(payload, ownerUserId);
  return applyAccountInboxSeenAcknowledgement(page, acknowledgement);
}

export function InvitesClient({ ownerUserId, embedded = false, active = true, onCountsChange, onBeforeNavigate, onNavigateError }: {
  ownerUserId: string;
  embedded?: boolean;
  active?: boolean;
  onCountsChange?: (counts: AccountInboxResponse["counts"]) => void;
  onBeforeNavigate?: () => void;
  onNavigateError?: (message: string) => void;
}) {
  const tr = useTranslate();
  const [view, setView] = useState<"incoming" | "sent">("incoming");
  const [inbox, setInbox] = useState<AccountInboxResponse | null>(null);
  const [sentInvites, setSentInvites] = useState<RoomInvite[]>([]);
  const [sentLoading, setSentLoading] = useState(true);
  const [sentError, setSentError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const refreshGenerationRef = useRef(0);
  const sentGenerationRef = useRef(0);
  const ownerUserIdRef = useRef<string | null>(ownerUserId);
  const onCountsRef = useRef(onCountsChange);
  onCountsRef.current = onCountsChange;
  const activeRef = useRef(active);
  activeRef.current = active;
  const busyRef = useRef(false);
  busyRef.current = loading || loadingMore || busyKey !== null;

  const friendRequests = useMemo(
    () =>
      inbox?.items.filter(
        (item): item is InboxFriendRequest => item.kind === "friend-request",
      ) ?? [],
    [inbox],
  );
  const activeRoomInvites = useMemo(
    () =>
      inbox?.items.filter(
        (item): item is ActiveRoomInvite =>
          item.kind === "room-invite" && (item.state === "active" || item.state === "returnable"),
      ) ?? [],
    [inbox],
  );
  const missedRoomInvites = useMemo(
    () =>
      inbox?.items.filter(
        (item): item is MissedRoomInvite =>
          item.kind === "room-invite" && item.state === "missed",
      ) ?? [],
    [inbox],
  );

  const refresh = useCallback(async () => {
    const sentGeneration = ++sentGenerationRef.current;
    const sentIsCurrent = () => sentGenerationRef.current === sentGeneration;
    const generation = ++refreshGenerationRef.current;
    const isCurrent = () => refreshGenerationRef.current === generation;
    setLoading(true);
    setLoadingMore(false);
    setNotice(null);
    setSentLoading(true);
    await Promise.all([
      (async () => {
        try {
          const value = await api<unknown>("/api/invites");
          if (!sentIsCurrent()) return;
          const invites = RoomInvitesResponseSchema.safeParse(value);
          if (!invites.success) throw new Error(tr("Invalid sent invitations"));
          setSentInvites(invites.data.sent); setSentError(null);
        } catch {
          if (sentIsCurrent()) setSentError(tr("Could not refresh sent invitations. Please retry."));
        } finally { if (sentIsCurrent()) setSentLoading(false); }
      })(),
      (async () => {
        try {
          const value = await api<unknown>("/api/account/inbox?includeReturnable=true&limit=100");
          if (!isCurrent()) return;
          const nextInbox = parseOwnedAccountInboxResponse(value, ownerUserId);
          setInbox(nextInbox);
          setLoading(false);
          onCountsRef.current?.(nextInbox.counts);
          // Reading the screen must not wait for its read receipt. Mutations
          // advance generation so this acknowledgement cannot revive old rows.
          try {
            if (activeRef.current) {
              const acknowledged = await acknowledgeInboxPageSeen(nextInbox, ownerUserId);
              if (!isCurrent() || !activeRef.current) return;
              setInbox(acknowledged);
              onCountsRef.current?.(acknowledged.counts);
            }
          } catch {
            if (isCurrent()) setNotice({ tone: "error", text: tr("Inbox loaded, but read status could not be updated.") });
          }
        } catch (error) {
          if (!isCurrent()) return;
          if (error instanceof ApiError && [401, 403, 409].includes(error.status)) setInbox(null);
          setNotice({ tone: "error", text: error instanceof Error ? error.message : tr("Could not load invites") });
        } finally { if (isCurrent()) setLoading(false); }
      })(),
    ]);
  }, [tr, ownerUserId]);

  const loadMore = useCallback(async () => {
    const cursor = inbox?.nextCursor;
    if (!cursor || loading || loadingMore || busyKey !== null) return;
    const generation = ++refreshGenerationRef.current;
    const isCurrent = () => refreshGenerationRef.current === generation;
    setLoadingMore(true);
    setNotice(null);
    try {
      const pagePayload = await api<unknown>(
        `/api/account/inbox?includeReturnable=true&limit=100&cursor=${encodeURIComponent(cursor)}`,
      );
      let page = parseOwnedAccountInboxResponse(pagePayload, ownerUserId);
      try {
        if (activeRef.current) page = await acknowledgeInboxPageSeen(page, ownerUserId);
      } catch {
        if (!isCurrent()) return;
        setNotice({
          tone: "error",
          text: tr("Invites loaded, but read status could not be updated."),
        });
      }
      if (!isCurrent()) return;
      setInbox((current) => (current ? appendAccountInboxPage(current, page) : page));
      onCountsRef.current?.(page.counts);
    } catch (error) {
      if (!isCurrent()) return;
      setNotice({
        tone: "error",
        text:
          error instanceof Error
            ? error.message
            : tr("Could not load more invites"),
      });
    } finally {
      if (isCurrent()) setLoadingMore(false);
    }
  }, [tr, busyKey, inbox?.nextCursor, loading, loadingMore, ownerUserId]);

  useEffect(() => {
    ownerUserIdRef.current = ownerUserId;
    sentGenerationRef.current++;
    refreshGenerationRef.current += 1;
    setInbox(null);
    setSentInvites([]);
    setSentError(null);
    setNotice(null);
    setLoading(false);
    setLoadingMore(false);
    setBusyKey(null);
    return () => {
      refreshGenerationRef.current += 1;
      ownerUserIdRef.current = null;
      sentGenerationRef.current++;
    };
  }, [ownerUserId, refresh]);

  useEffect(() => { if (active) void refresh(); }, [active, refresh]);

  useEffect(() => {
    const reconcile = () => {
      if (activeRef.current && !busyRef.current && document.visibilityState !== "hidden") void refresh();
    };
    const timer = window.setInterval(reconcile, 60_000);
    window.addEventListener("focus", reconcile);
    document.addEventListener("visibilitychange", reconcile);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", reconcile);
      document.removeEventListener("visibilitychange", reconcile);
    };
  }, [refresh]);

  useEffect(() => {
    const reconcile = (event: Event) => {
      if ((event as CustomEvent<{ ownerUserId: string; source?: string }>).detail?.ownerUserId === ownerUserId
        && (event as CustomEvent<{ source?: string }>).detail.source !== "inbox" && !busyKey && activeRef.current) void refresh();
    };
    window.addEventListener("anidachi:account-social-changed", reconcile);
    return () => window.removeEventListener("anidachi:account-social-changed", reconcile);
  }, [ownerUserId, refresh, busyKey]);

  const runAction = useCallback(
    async <T,>(
      key: string,
      action: () => Promise<T>,
      onSuccess?: (result: T) => void | Promise<void>,
      onFailure?: (message: string) => void,
    ) => {
      if (loading || loadingMore || busyKey !== null) return;
      const actionOwnerUserId = ownerUserId;
      const isCurrentOwner = () => ownerUserIdRef.current === actionOwnerUserId;
      if (!isCurrentOwner()) return;
      refreshGenerationRef.current += 1;
      setBusyKey(key);
      setNotice(null);
      try {
        const result = await action();
        if (!isCurrentOwner()) return;
        await onSuccess?.(result);
        if (!isCurrentOwner()) return;
        window.dispatchEvent(new CustomEvent("anidachi:account-social-changed", { detail: { ownerUserId, source: "inbox" } }));
        await refresh();
      } catch (error) {
        if (!isCurrentOwner()) return;
        const message = error instanceof Error ? error.message : tr("Action failed");
        setNotice({
          tone: "error",
          text: message,
        });
        onFailure?.(message);
      } finally {
        if (isCurrentOwner()) setBusyKey(null);
      }
    },
    [tr, busyKey, loading, loadingMore, ownerUserId, refresh],
  );

  const acceptInvite = useCallback(
    async (inviteId: string) => {
      await runAction(
        `accept:${inviteId}`,
        () =>
          api<AcceptInviteResponse>(`/api/invites/${inviteId}/accept`, {
            method: "POST",
          }),
        (payload) => window.location.assign(payload.joinUrl),
        onNavigateError,
      );
    },
    [runAction, onNavigateError],
  );

  const declineInvite = useCallback(
    async (inviteId: string) => {
      await runAction(
        `decline:${inviteId}`,
        () => api(`/api/invites/${inviteId}/decline`, { method: "POST" }),
        () => setNotice({ tone: "success", text: tr("Invite declined.") }),
      );
    },
    [tr, runAction],
  );

  const acceptFriendRequest = useCallback(
    async (friendshipId: string) => {
      await runAction(`accept-friend:${friendshipId}`, async () => {
        await api(`/api/friends/requests/${friendshipId}/accept`, {
          method: "POST",
        });
      });
    },
    [runAction],
  );

  const declineFriendRequest = useCallback(
    async (friendshipId: string) => {
      await runAction(`decline-friend:${friendshipId}`, async () => {
        await api(`/api/friends/requests/${friendshipId}/decline`, {
          method: "POST",
        });
      });
    },
    [runAction],
  );

  const rowBusyKey = loading || loadingMore ? "inbox:loading" : busyKey;

  return (
    <div className={`ac-page ac-invites${embedded ? " ac-invites-embedded" : ""}`}>
      <AccountPageHeader
        title={embedded ? "" : tr("Notifications")}
        description={embedded ? "" : tr("Room invitations and friend requests.")}
        action={
          <IconButton
            disabled={loading || loadingMore || busyKey !== null}
            icon={
              <RefreshCw
                className={`h-4 w-4 ${loading ? "ac-spinning" : ""}`}
                aria-hidden
              />
            }
            onClick={() => void refresh()}
            title={tr("Refresh")}
          >
            {tr("Refresh")}
          </IconButton>
        }
      />
      {notice ? (
        <div
          className={`ac-notice ${notice.tone === "error" ? "ac-notice-error" : ""}`}
          role={notice.tone === "error" ? "alert" : "status"}
        >
          {notice.text}
        </div>
      ) : null}
      <AccountSectionSwitch
        label={tr("Invitation view")}
        value={view}
        onChange={setView}
        options={[
          {
            value: "incoming",
            label: tr("Incoming"),
            count: inbox?.counts.actionable,
          },
          { value: "sent", label: tr("Sent") },
        ]}
      />
      {view === "incoming" ? (
        <div
          aria-label={tr("Incoming invitations")}
          aria-busy={loading || loadingMore}
        >
          {loading && !inbox ? (
            <p role="status" className="ac-loading">
              {tr("Loading invitations…")}
            </p>
          ) : inbox ? (
            <>
              <InboxSubsection
                count={activeRoomInvites.length}
                label={tr("Room invites")}
              >
                {activeRoomInvites.map((invite) => (
                  <InboxInviteRow
                    key={invite.inviteId}
                    invite={invite}
                    busyKey={rowBusyKey}
                    onAccept={() => {
                      onBeforeNavigate?.();
                      requestAccountNavigation(() => acceptInvite(invite.inviteId));
                    }}
                    onDecline={() => void declineInvite(invite.inviteId)}
                  />
                ))}
              </InboxSubsection>
              <InboxSubsection
                count={friendRequests.length}
                label={tr("Friend requests")}
              >
                {friendRequests.map((request) => (
                  <FriendRequestRow
                    key={request.friendshipId}
                    request={request}
                    busyKey={rowBusyKey}
                    onAccept={() =>
                      void acceptFriendRequest(request.friendshipId)
                    }
                    onDecline={() =>
                      void declineFriendRequest(request.friendshipId)
                    }
                  />
                ))}
              </InboxSubsection>
              {!activeRoomInvites.length && !friendRequests.length ? (
                <AccountEmptyState
                  icon={<Inbox />}
                  title={
                    inbox.counts.actionable > 0
                      ? tr("More invitations available")
                      : tr("Nothing waiting for a reply")
                  }
                >
                  {inbox.counts.actionable > 0
                    ? tr("Load more invitations to find the remaining requests.")
                    : tr("New room invitations and friend requests will appear here.")}
                </AccountEmptyState>
              ) : null}
              {missedRoomInvites.length ? (
                <details className="ac-missed">
                  <summary>
                    {tr("Missed invitations")} <span>{missedRoomInvites.length}</span>
                  </summary>
                  {missedRoomInvites.map((invite) => (
                    <MissedInviteRow key={invite.inviteId} invite={invite} />
                  ))}
                </details>
              ) : null}
              {inbox.nextCursor ? (
                <button
                  type="button"
                  className="ac-button ac-load-more"
                  disabled={loading || loadingMore || busyKey !== null}
                  onClick={() => void loadMore()}
                >
                  {loadingMore ? tr("Loading…") : tr("Load more invitations")}
                </button>
              ) : null}
            </>
          ) : null}
        </div>
      ) : (
        <div aria-label={tr("Sent invitations")} aria-busy={sentLoading}>
          {sentError ? (
            <p className="ac-notice ac-notice-error" role="alert">
              {sentError}
            </p>
          ) : null}
          {sentLoading && sentInvites.length === 0 ? (
            <p role="status" className="ac-loading">
              {tr("Loading invitations…")}
            </p>
          ) : (
            sentInvites.length ? (
              <>
                <p className="ac-muted">{tr("Recent invitations and responses.")}</p>
                {sentInvites.map((invite) => (
                  <SentInviteRow key={invite.id} invite={invite} />
                ))}
              </>
            ) : !sentError ? (
              <AccountEmptyState
                icon={<Send />}
                title={tr("No sent invitations yet")}
                action={
                  <Link href="/account/help" className="ac-button ac-button-primary">
                    {tr("Open Help")}
                  </Link>
                }
              >
                {tr("Copy a room link from the player and send it yourself. Push invites to a friend or a group need Plus or Pro. Help walks through install, creating a room, and copying that link.")}
              </AccountEmptyState>
            ) : null
          )}
        </div>
      )}
    </div>
  );
}

function InboxSubsection({
  children,
  count,
  label,
}: {
  children: ReactNode;
  count: number;
  label: string;
}) {
  if (!count) return null;
  return (
    <section className="ac-inbox-section" aria-label={label}>
      <div className="ac-section-heading">
        <h2>
          {label} <span className="ac-count">{count}</span>
        </h2>
      </div>
      {children}
    </section>
  );
}

function FriendRequestRow({
  busyKey,
  onAccept,
  onDecline,
  request,
}: {
  busyKey: string | null;
  onAccept: () => void;
  onDecline: () => void;
  request: InboxFriendRequest;
}) {
  const tr = useTranslate();
  const busy =
    busyKey === `accept-friend:${request.friendshipId}` ||
    busyKey === `decline-friend:${request.friendshipId}`;
  return (
    <div className="ac-invite-row ac-invite-person">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar user={request.sender} />
        <div className="min-w-0">
          <h3 className="ac-invite-title">{request.sender.displayName}</h3>
          <p className="mt-1 text-sm text-foreground/50">
            {request.sender.handle
              ? `@${request.sender.handle}`
              : tr("Wants to be friends")}{" "}
            · <InviteDate value={request.activityAt} />
          </p>
        </div>
      </div>
      <div className="ac-invite-actions">
        <IconButton
          disabled={busyKey !== null}
          icon={<Check className="h-4 w-4" aria-hidden />}
          onClick={onAccept}
          title={tr("Accept friend request")}
          tone="primary"
        >
          {tr("Accept")}
        </IconButton>
        <IconButton
          disabled={busyKey !== null}
          icon={<X className="h-4 w-4" aria-hidden />}
          onClick={onDecline}
          title={tr("Decline friend request")}
        >
          {busy ? tr("Working") : tr("Decline")}
        </IconButton>
      </div>
    </div>
  );
}

function InboxInviteRow({
  busyKey,
  invite,
  onAccept,
  onDecline,
}: {
  busyKey: string | null;
  invite: ActiveRoomInvite;
  onAccept: () => void;
  onDecline: () => void;
}) {
  const tr = useTranslate();
  const disabled = busyKey !== null;
  const returning = invite.state === "returnable";

  return (
    <div className="ac-invite-row">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="flex min-w-0 gap-3">
          <Avatar user={invite.sender} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="ac-invite-title">{invite.roomTitle ?? tr("Watch room invite")}</h3>
              <span className="ac-live-label">{tr("active")}</span>
            </div>
            <p className="mt-1 text-sm text-foreground/50">
              {invite.targetGroupName ? `${invite.targetGroupName} · ` : ""}
              {tr("From")} {invite.sender.displayName} · <InviteDate value={invite.activityAt} />
            </p>
            {invite.message ? <p className="ac-invite-message">{invite.message}</p> : null}
          </div>
        </div>
        <div className="ac-invite-actions">
          <IconButton
            disabled={disabled}
            icon={<Check className="h-4 w-4" aria-hidden />}
            onClick={onAccept}
            title={returning ? tr("Return to room") : tr("Join room")}
            tone="primary"
          >
            {returning ? tr("Return") : tr("Join")}
          </IconButton>
          {!returning ? (
            <IconButton
              disabled={disabled}
              icon={<X className="h-4 w-4" aria-hidden />}
              onClick={onDecline}
              title={tr("Decline invite")}
            >
              {tr("Decline")}
            </IconButton>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function MissedInviteRow({ invite }: { invite: MissedRoomInvite }) {
  const tr = useTranslate();
  return (
    <div className="ac-invite-row">
      <div className="flex min-w-0 gap-3">
        <Avatar user={invite.sender} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="ac-invite-title">
              {invite.roomTitle ?? tr("Missed room invite")}
            </h3>
            <span className="ac-status">{tr("missed")}</span>
          </div>
          <p className="mt-1 text-sm text-foreground/50">
            {tr("From")} {invite.sender.displayName} · <InviteDate value={invite.missedAt} />
          </p>
          {invite.message ? (
            <p className="mt-2 text-sm text-foreground/65">{invite.message}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function SentInviteRow({ invite }: { invite: RoomInvite }) {
  const tr = useTranslate();
  return (
    <div className="ac-invite-row">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-orange/15 text-brand-orange">
          {invite.targetKind === "group" ? (
            <Users className="h-4 w-4" aria-hidden />
          ) : (
            <User className="h-4 w-4" aria-hidden />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="ac-invite-title">
            {invite.roomTitle ?? tr("Watch room invite")}
          </h3>
          <p className="mt-1 text-xs text-foreground/50">
            {tr("Sent")} <InviteDate value={invite.createdAt} />
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {invite.recipients.map((recipient) => (
              <span
                className={`ac-recipient ${statusTone(recipient.status)}`}
                key={recipient.user.userId}
              >
                {recipient.user.displayName}
                <span className="opacity-75">{tr(recipientLabels[recipient.status])}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
