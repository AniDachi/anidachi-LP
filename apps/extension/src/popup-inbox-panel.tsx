import { systemNotice } from "./i18n/feedback";
import { currentLocale } from "./i18n/locale";
import { inboxText } from "./i18n/inbox";
import {
	ArrowUpRight,
	Check,
	Inbox,
	LoaderCircle,
	Play,
	RefreshCw,
	Users,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import type { AccountInboxItem, AccountInboxResponse } from "@anidachi/protocol";
import type { AccountOwnedState } from "./account-sync";
import type {
	PopupInboxFriendRequest,
	PopupInboxInvite,
	PopupInboxModel,
} from "./popup-people-model";

export type InboxInviteAction = "join" | "decline";
export type InboxItemNotice = { text: string; terminal: boolean };
// A response to an older invitation must never disable a resend or Return card.
export function inboxActionNoticeKey(item: AccountInboxItem): string {
	const id = item.kind === "room-invite" ? item.inviteId : item.friendshipId;
	return `${item.kind}:${id}:${item.createdAt}:${item.state}:${item.activityAt}`;
}

export function PopupInboxPanel({
	actionNotice = null,
	itemNotices = {},
	busyFriendRequestActionKey,
	busyInviteId,
	busyInviteAction = null,
	model,
	onAcceptFriendRequest,
	onAcceptInvite,
	onDeclineFriendRequest,
	onDeclineInvite,
	onOpenDashboard,
	onRefresh,
	onSignIn,
	state,
}: {
	actionNotice?: {
		actionKey: string;
		tone: "success" | "warning" | "error";
		text: string;
	} | null;
	itemNotices?: Readonly<Record<string, InboxItemNotice>>;
	busyFriendRequestActionKey: string | null;
	busyInviteId: string | null;
	busyInviteAction?: InboxInviteAction | null;
	model: PopupInboxModel | null;
	onAcceptFriendRequest: (friendshipId: string) => void;
	onAcceptInvite: (inviteId: string) => void;
	onDeclineFriendRequest: (friendshipId: string) => void;
	onDeclineInvite: (inviteId: string) => void;
	onOpenDashboard: () => void;
	onRefresh: () => void;
	onSignIn: () => void;
	state: AccountOwnedState<AccountInboxResponse>;
}) {
	const busy = Boolean(busyFriendRequestActionKey || busyInviteId);
	const disabled = state.status !== "ready" || busy;
	const refreshing = state.status === "loading";
	const hasCache = Boolean(model) && state.status !== "signed-out";
	const hasItems =
		hasCache &&
		Boolean(
			model!.friendRequests.length +
				model!.activeRoomInvites.length +
				model!.returnableRoomInvites.length +
				model!.missedRoomInvites.length,
		);
	const stale = hasCache && state.status === "error";
	const notice =
		actionNotice && /^(accept|decline)-friend:/.test(actionNotice.actionKey)
			? actionNotice
			: null;

	return (
		<section className="popup-section inbox-panel" aria-label={inboxText().inbox}>
			<div className="inbox-toolbar">
				<h2>{inboxText().invitations}</h2>
				<button
					className="inbox-icon-button"
					aria-label={inboxText().refresh}
					title={inboxText().refresh}
					disabled={refreshing || busy || state.status === "signed-out"}
					type="button"
					onClick={onRefresh}
				>
					<RefreshCw
						size={16}
						className={refreshing ? "inbox-spin" : undefined}
					/>
				</button>
			</div>

			{state.status === "signed-out" ? (
				<InboxState
					title={inboxText().intro}
					description={inboxText().signInHelp}
				>
					<button className="inbox-primary" type="button" onClick={onSignIn}>
						{inboxText().signIn}
					</button>
				</InboxState>
			) : null}

			{state.status === "error" && !hasCache ? (
				<InboxState
					title={inboxText().loadFailed}
					description={inboxText().retryHelp}
				>
					<button className="inbox-primary" type="button" onClick={onRefresh}>
						{inboxText().retry}
					</button>
				</InboxState>
			) : null}

			{refreshing && !hasCache ? (
				<div className="inbox-loading" role="status" aria-label={inboxText().loading}>
					{[0, 1, 2].map((row) => (
						<div className="inbox-skeleton" aria-hidden="true" key={row}>
							<i />
							<span />
						</div>
					))}
					<span className="inbox-loading-label">{inboxText().loadingInvitations}</span>
				</div>
			) : null}

			{stale ? (
				<div
					className="inbox-status"
					data-state={state.status === "error" ? "error" : "stale"}
					role="status"
				>
					<span>
						{inboxText().refreshFailed}
					</span>
					{state.status === "error" ? (
						<button type="button" disabled={busy} onClick={onRefresh}>
							{inboxText().retry}
						</button>
					) : null}
				</div>
			) : null}

			<div aria-live="polite" aria-atomic="true">
				{notice ? (
					<div className="inbox-status" data-tone={notice.tone}>
						{systemNotice(notice.text)}
					</div>
				) : null}
			</div>

			{hasCache && !hasItems ? (
				<InboxState
					title={
						state.status === "ready"
							? inboxText().caughtUp
							: inboxText().empty
					}
					description={inboxText().emptyHelp}
				/>
			) : null}

			{hasItems && model ? (
				<div className="inbox-sections">
					{model.friendRequests.length ? (
						<InboxSection
							label={inboxText().requests}
							count={model.friendRequests.length}
						>
							{model.friendRequests.map((request) => (
								<FriendRequestRow
									key={request.friendshipId}
									request={request}
									notice={itemNotices[inboxActionNoticeKey(request)]}
									disabled={disabled}
									busyActionKey={busyFriendRequestActionKey}
									onAccept={() => onAcceptFriendRequest(request.friendshipId)}
									onDecline={() => onDeclineFriendRequest(request.friendshipId)}
								/>
							))}
						</InboxSection>
					) : null}
					{model.activeRoomInvites.length ? (
						<InboxSection
							label={inboxText().roomInvites}
							count={model.activeRoomInvites.length}
						>
							{model.activeRoomInvites.map((invite) => (
								<RoomInviteRow
									key={invite.inviteId}
									invite={invite}
									notice={itemNotices[inboxActionNoticeKey(invite)]}
									disabled={disabled}
									busyAction={
										busyInviteId === invite.inviteId ? busyInviteAction : null
									}
									onJoin={() => onAcceptInvite(invite.inviteId)}
									onDecline={() => onDeclineInvite(invite.inviteId)}
								/>
							))}
						</InboxSection>
					) : null}
					{model.returnableRoomInvites.length ? (
						<InboxSection label={inboxText().returnLabel} count={model.returnableRoomInvites.length}>
							{model.returnableRoomInvites.map((invite) => (
								<RoomInviteRow
									key={invite.inviteId}
									invite={invite}
									notice={itemNotices[inboxActionNoticeKey(invite)]}
									disabled={disabled}
									busyAction={busyInviteId === invite.inviteId ? busyInviteAction : null}
									onJoin={() => onAcceptInvite(invite.inviteId)}
								/>
							))}
						</InboxSection>
					) : null}
					{model.missedRoomInvites.length ? (
						<InboxSection label={inboxText().missed} count={model.missedRoomInvites.length}>
							{model.missedRoomInvites.map((invite) => (
								<RoomInviteRow
									key={invite.inviteId}
									invite={invite}
									disabled
									busyAction={null}
								/>
							))}
						</InboxSection>
					) : null}
				</div>
			) : null}

			{state.status !== "signed-out" ? (
				<button
					className="inbox-website"
					type="button"
					onClick={onOpenDashboard}
				>
					{inboxText().website}<ArrowUpRight size={13} />
				</button>
			) : null}
		</section>
	);
}

function InboxState({
	title,
	description,
	children,
}: {
	title: string;
	description: string;
	children?: ReactNode;
}) {
	return (
		<div className="inbox-empty">
			<Inbox size={29} strokeWidth={1.35} aria-hidden="true" />
			<h3>{title}</h3>
			<p>{description}</p>
			{children}
		</div>
	);
}

function InboxSection({
	children,
	count,
	label,
}: {
	children: ReactNode;
	count: number;
	label: string;
}) {
	return (
		<section className="inbox-section" aria-label={label}>
			<h3 className="inbox-heading">
				<span>{label}</span>
				<span>{count}</span>
			</h3>
			<div className="inbox-list">{children}</div>
		</section>
	);
}

function FriendRequestRow({
	request,
	notice,
	disabled,
	busyActionKey,
	onAccept,
	onDecline,
}: {
	request: PopupInboxFriendRequest;
	notice?: InboxItemNotice;
	disabled: boolean;
	busyActionKey: string | null;
	onAccept: () => void;
	onDecline: () => void;
}) {
	const accepting = busyActionKey === `accept-friend:${request.friendshipId}`;
	const declining = busyActionKey === `decline-friend:${request.friendshipId}`;
	return (
		<article className="inbox-friend" aria-busy={accepting || declining}>
			<div className="inbox-sender">
				<InboxAvatar profile={request.sender} />
				<div className="inbox-person">
					<strong>{request.sender.displayName}</strong>
					<span>
						{request.sender.handle
							? `@${request.sender.handle}`
							: inboxText().wantsFriend}
					</span>
				</div>
				<ActivityTime value={request.activityAt} />
			</div>
			{notice ? <p className="inbox-item-notice" role="status">{systemNotice(notice.text)}</p> : null}
			{!notice?.terminal ? <div className="inbox-actions">
				<button
					className="inbox-primary"
					type="button"
					disabled={disabled}
					onClick={onAccept}
					aria-label={inboxText().acceptFrom(request.sender.displayName)}
				>
					{accepting ? <Spinner /> : <Check size={14} />}
					{accepting ? inboxText().accepting : inboxText().accept}
				</button>
				<button
					className="inbox-secondary"
					type="button"
					disabled={disabled}
					onClick={onDecline}
					aria-label={inboxText().declineFrom(request.sender.displayName)}
				>
					{declining ? <Spinner /> : null}
					{declining ? inboxText().declining : inboxText().decline}
				</button>
			</div> : null}
		</article>
	);
}

function RoomInviteRow({
	invite,
	notice,
	disabled,
	busyAction,
	onJoin,
	onDecline,
}: {
	invite: PopupInboxInvite;
	notice?: InboxItemNotice;
	disabled: boolean;
	busyAction: InboxInviteAction | null;
	onJoin?: () => void;
	onDecline?: () => void;
}) {
	const missed = invite.state === "missed";
	const returning = invite.state === "returnable";
	return (
		<article
			className="inbox-room"
			data-state={missed ? "missed" : "active"}
			aria-busy={Boolean(busyAction)}
		>
			<div className="inbox-sender">
				<InboxAvatar profile={invite.sender} />
				<div className="inbox-person">
					<strong>{invite.sender.displayName}</strong>
					<span>{missed ? inboxText().ended : returning ? inboxText().returnToRoom : inboxText().invited}</span>
				</div>
				<ActivityTime value={invite.activityAt} />
			</div>
			<div className="inbox-room-copy">
				<h4>{invite.roomTitle || inboxText().together}</h4>
				{invite.targetGroupName ? (
					<div className="inbox-group">
						<Users size={12} aria-hidden="true" />
						<span>{invite.targetGroupName}</span>
					</div>
				) : null}
				{invite.message ? (
					<p className="inbox-message">{invite.message}</p>
				) : null}
			</div>
			{!missed && notice ? <p className="inbox-item-notice" role="status">{systemNotice(notice.text)}</p> : null}
			{!missed && !notice?.terminal ? (
				<div className="inbox-actions">
					<button
						className="inbox-primary"
						type="button"
						disabled={disabled}
						onClick={onJoin}
						aria-label={returning ? inboxText().returnRoom : inboxText().joinFrom(invite.sender.displayName)}
					>
						{busyAction === "join" ? (
							<Spinner />
						) : (
							<Play size={13} fill="currentColor" />
						)}
						{busyAction === "join" ? inboxText().joining : returning ? inboxText().returnLabel : inboxText().join}
					</button>
					{!returning ? <button
						className="inbox-secondary"
						type="button"
						disabled={disabled}
						onClick={onDecline}
						aria-label={inboxText().declineInviteFrom(invite.sender.displayName)}
					>
						{busyAction === "decline" ? <Spinner /> : null}
						{busyAction === "decline" ? inboxText().declining : inboxText().decline}
					</button> : null}
				</div>
			) : null}
		</article>
	);
}

function InboxAvatar({ profile }: { profile: PopupInboxInvite["sender"] }) {
	const [failedUrl, setFailedUrl] = useState<string | null>(null);
	const initials =
		profile.displayName
			.split(/\s+/)
			.filter(Boolean)
			.slice(0, 2)
			.map((part) => part[0]?.toUpperCase())
			.join("") || "A";
	return profile.avatarUrl && profile.avatarUrl !== failedUrl ? (
		<img
			className="inbox-avatar"
			alt=""
			src={profile.avatarUrl}
			loading="lazy"
			onError={() => setFailedUrl(profile.avatarUrl)}
		/>
	) : (
		<span className="inbox-avatar" aria-hidden="true">
			{initials}
		</span>
	);
}

function ActivityTime({ value }: { value: string }) {
	const timestamp = new Date(value).getTime();
	if (!Number.isFinite(timestamp)) return null;
	const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60_000));
	const label =
		minutes < 1
			? inboxText().now
			: minutes < 60
				? inboxText().minutesAgo(minutes)
				: minutes < 1440
					? inboxText().hoursAgo(Math.floor(minutes / 60))
					: new Date(timestamp).toLocaleDateString(currentLocale() === "en" ? undefined : currentLocale(), {
							month: "short",
							day: "numeric",
						});
	return (
		<time
			className="inbox-time"
			dateTime={value}
			title={new Date(timestamp).toLocaleString(currentLocale() === "en" ? undefined : currentLocale())}
		>
			{label}
		</time>
	);
}

function Spinner() {
	return <LoaderCircle size={14} className="inbox-spin" aria-hidden="true" />;
}
