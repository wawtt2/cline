"use client";

import { AudioWaveform, Mic, WifiOff } from "lucide-react";
import { useLocale } from "@/contexts/locale-context";
import { createExtTranslate } from "@/lib/i18n-ext/shared";
import { en, zhCN } from "@/lib/i18n-ext/settings-core";
import type { ProviderModel } from "@/lib/provider-schema";

/** Operation and execution-mode labels shared by the voice and provider catalogs. */
export function AudioModelBadges({ model }: { model: ProviderModel }) {
	const { locale } = useLocale();
	const te = createExtTranslate(en, zhCN)(locale);
	const transcription = model.operation === "transcription";
	const realtime =
		model.operation === "realtime" ||
		(transcription && model.operationModes?.includes("streaming"));
	if (!transcription && !realtime) return null;
	const Icon = realtime ? AudioWaveform : Mic;
	const label = realtime
		? te("settingsCore.realtime")
		: te("settingsCore.transcription");
	return (
		<>
			<span
				title={
					realtime
						? te("settingsCore.realtimeTitle")
						: te("settingsCore.transcriptionTitle")
				}
				className="inline-flex shrink-0 items-center gap-1 rounded bg-surface-hover px-1.5 py-px font-sans text-[0.625rem] font-medium uppercase tracking-wide text-muted-foreground"
			>
				<Icon aria-hidden="true" className="size-3" />
				{label}
			</span>
			{model.operationModes?.includes("batch") &&
			!model.operationModes.includes("streaming") ? (
				<span
					role="img"
					aria-label={te("settingsCore.streamingNotSupported")}
					title={te("settingsCore.streamingNotSupported")}
					className="shrink-0 text-muted-foreground"
				>
					<WifiOff aria-hidden="true" className="size-3.5" />
				</span>
			) : null}
		</>
	);
}
