"use client";
import { translator, type MessageId } from "@/lib/locale/messages";
import { useSiteLanguage } from "./site-language";

export const useTranslate = () => translator(useSiteLanguage());
export function Message({ id }: { id: MessageId }) {
	const tr = useTranslate();
	return <>{tr(id)}</>;
}
