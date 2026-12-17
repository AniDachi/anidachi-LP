"use client";

import { useState } from "react";
import { getPlanPolicy } from "@anidachi/protocol";
import styles from "./main-app-features.module.css";
import { ArrowDown, Plus } from "lucide-react";
import type { PageLocale } from "@/lib/locale/ui-strings";

const COPY = {
	ko: {
		title: "매일 30분 무료.",
		accent: "친구는 무료로 참여해요.",
		body: "본인을 포함해 최대 4명이 함께 볼 수 있는 방을 만드세요. Plus 또는 Pro로 시간 제한 없이 더 많은 친구를 초대할 수 있습니다.",
		planLink: "요금제 찾기",
		access: "각자 AniDachi 확장 프로그램을 설치하고 영상을 재생할 수 있어야 합니다.",
		figure: "유료 요금제별 참여 인원",
		selector: "요금제를 선택해 참여 인원을 확인하세요",
		host: "방장",
		friendsJoin: "친구는",
		free: "무료 참여",
		caption: (plan: string, guests: number) => plan + "에서는 방장 외에 최대 " + guests + "명이 무료로 참여할 수 있습니다.",
	},
	it: {
		title: "30 minuti gratis al giorno.",
		accent: "Gli amici partecipano gratis.",
		body: "Crea una stanza per un massimo di 4 persone, te compreso. Con Plus o Pro puoi invitare più amici senza limiti di tempo giornalieri.",
		planLink: "Trova il tuo piano",
		access: "Ognuno deve installare l’estensione AniDachi e avere accesso al video.",
		figure: "Capienza delle stanze con i piani a pagamento",
		selector: "Scegli un piano per vedere la capienza della stanza",
		host: "Chi ospita",
		friendsJoin: "Gli amici partecipano",
		free: "gratis",
		caption: (plan: string, guests: number) => plan + " include chi ospita e fino a " + guests + " ospiti gratuiti.",
	},
	fr: {
		title: "30 minutes gratuites par jour.",
		accent: "Tes amis te rejoignent gratuitement.",
		body: "Crée un salon pour 4 personnes maximum, toi compris. Avec Plus ou Pro, invite plus d’amis sans limite quotidienne de temps.",
		planLink: "Trouve ta formule",
		access: "Chaque personne doit installer l’extension AniDachi et avoir accès à la vidéo.",
		figure: "Capacité des salons avec les formules payantes",
		selector: "Choisis une formule pour voir la capacité du salon",
		host: "Hôte",
		friendsJoin: "Tes amis te rejoignent",
		free: "gratuitement",
		caption: (plan: string, guests: number) => plan + " comprend un hôte et jusqu’à " + guests + " invités gratuits.",
	},
	es: {
		title: "30 minutos gratis al día.",
		accent: "Tus amigos se unen gratis.",
		body: "Crea una sala para hasta 4 personas, incluyéndote. Con Plus o Pro puedes invitar a más amigos sin límite diario de tiempo.",
		planLink: "Encuentra tu plan",
		access: "Cada persona necesita la extensión de AniDachi y acceso al video.",
		figure: "Capacidad de las salas con planes de pago",
		selector: "Elige un plan para ver la capacidad de la sala",
		host: "Anfitrión",
		friendsJoin: "Tus amigos se unen",
		free: "gratis",
		caption: (plan: string, guests: number) => plan + " incluye un anfitrión y hasta " + guests + " invitados gratis.",
	},
	en: {
		title: "30 free minutes a day.",
		accent: "Friends join free.",
		body: "Start a room for up to 4 people, including you. Choose Plus or Pro for a larger group and no daily time limit.",
		planLink: "Find your plan",
		access: "Everyone needs the AniDachi extension and their own access to the video.",
		figure: "Explore larger paid rooms with free guests",
		selector: "Explore paid room sizes",
		host: "Host",
		friendsJoin: "Friends join",
		free: "free",
		caption: (plan: string, guests: number) => `${plan}: one host and up to ${guests} friends joining free.`,
	},
  "pt-BR": {
    title:"30 minutos grátis por dia.",accent:"Amigos entram grátis.",
    body:"Crie uma sala para até quatro pessoas, contando com você. Com Plus ou Pro, você pode chamar mais gente e assistir sem limite diário.",
    planLink:"Escolha seu plano",access:"Cada pessoa precisa da extensão AniDachi e de acesso ao vídeo.",
    figure:"Capacidade das salas nos planos pagos",selector:"Escolha um plano para ver a capacidade da sala",host:"Anfitrião",friendsJoin:"Amigos entram",free:"de graça",
    caption:(plan:string,guests:number)=>plan+" permite um anfitrião e até "+guests+" convidados de graça."
  },
	de: {
		title: "30 Minuten am Tag kostenlos.",
		accent: "Freunde treten kostenlos bei.",
		body: "Starte einen Raum für bis zu 4 Personen, dich eingeschlossen. Mit Plus oder Pro wird die Gruppe größer, ohne tägliches Zeitlimit.",
		planLink: "Plan finden",
		access: "Jeder braucht die AniDachi-Erweiterung und eigenen Zugriff auf das Video.",
		figure: "Größere bezahlte Räume mit kostenlosen Gästen",
		selector: "Raumgrößen der bezahlten Pläne",
		host: "Gastgeber",
		friendsJoin: "Freunde treten",
		free: "kostenlos bei",
		caption: (plan: string, guests: number) => `${plan}: ein Gastgeber und bis zu ${guests} Freunde, die kostenlos beitreten.`,
	},
} as const;

const roomPlans = [
	{ id: "plus", label: "Plus", people: getPlanPolicy("plus").maxParticipants },
	{ id: "pro", label: "Pro", people: getPlanPolicy("pro").maxParticipants },
] as const;

export function MainAppFeatures({ locale = "en" }: { locale?: PageLocale } = {}) {
	const copy = COPY[locale];
	const [roomPlan, setRoomPlan] = useState<"plus" | "pro">("plus");
	const plan = roomPlans.find((option) => option.id === roomPlan)!;
	const guestCount = plan.people - 1;
	const planName = plan.label;

	return (
		<section
			className={styles.section}
			id="features"
			aria-labelledby="hosting-title"
		>
			<div className={styles.container}>
				<div className={styles.main}>
					<div className={styles.copy}>
						<h2 id="hosting-title">
							{copy.title}
							<br />
							<span>{copy.accent}</span>
						</h2>
						<p className={styles.description}>
							{copy.body}
						</p>
						<a className={styles.planLink} href="#pricing">
							{copy.planLink} <ArrowDown size={17} aria-hidden="true" />
						</a>
						<p className={styles.accessNote}>
							{copy.access}
						</p>
					</div>

					<figure
						className={styles.room}
						aria-label={copy.figure}
					>
						<div
							className={styles.selector}
							role="group"
							aria-label={copy.selector}
						>
							{roomPlans.map((option) => (
								<button
									key={option.id}
									type="button"
									aria-pressed={roomPlan === option.id}
									onClick={() => setRoomPlan(option.id)}
								>
									<strong>{option.label}</strong>
								</button>
							))}
						</div>

						<div className={styles.equation}>
							<span className={styles.number}>1</span>
							<Plus
								className={styles.plusSign}
								strokeWidth={1}
								aria-hidden="true"
							/>
							<span className={`${styles.number} ${styles.friendsCount}`}>
								{guestCount}
							</span>
							<strong className={styles.countLabel}>{copy.host}</strong>
							<strong className={`${styles.countLabel} ${styles.friendsLabel}`}>
								{copy.friendsJoin} <span>{copy.free}</span>
							</strong>
						</div>

						<figcaption
							className="sr-only"
							aria-live="polite"
							aria-atomic="true"
						>
							{copy.caption(planName, guestCount)}
						</figcaption>
					</figure>
				</div>
			</div>
		</section>
	);
}
