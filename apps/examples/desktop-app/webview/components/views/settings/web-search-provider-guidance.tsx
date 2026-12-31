"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/contexts/locale-context";
import { createExtTranslate } from "@/lib/i18n-ext/shared";
import { en, zhCN } from "@/lib/i18n-ext/settings-core";
import {
	fetchProviderCatalog,
	subscribeToProviderCatalogInvalidation,
} from "@/lib/provider-model-catalog";

export function WebSearchProviderGuidance({
	onOpenModelProviders,
}: {
	onOpenModelProviders?: () => void;
}) {
	const { locale } = useLocale();
	const te = createExtTranslate(en, zhCN)(locale);
	const [readyProviders, setReadyProviders] = useState<string[] | null>(null);
	useEffect(() => {
		let generation = 0;
		const load = () => {
			const request = ++generation;
			void fetchProviderCatalog()
				.then((payload) => {
					if (request !== generation) return;
					setReadyProviders(
						(payload.providers ?? [])
							.filter(
								(provider) =>
									provider.enabled &&
									provider.modelTools?.includes("web_search"),
							)
							.map((provider) => provider.name),
					);
				})
				.catch(() => {
					// Preserve the last successful guidance during a temporary failure.
				});
		};
		const unsubscribe = subscribeToProviderCatalogInvalidation(load);
		load();
		return () => {
			generation++;
			unsubscribe();
		};
	}, []);
	if (readyProviders === null) return null;
	if (readyProviders.length > 0)
		return (
			<p className="text-xs text-muted-foreground">
				{te("settingsCore.webSearchReady", {
					providers: readyProviders.join(", "),
				})}
			</p>
		);
	return (
		<p className="text-xs text-amber-700 dark:text-amber-300">
			{te("settingsCore.webSearchNonePrefix")}{" "}
			{onOpenModelProviders ? (
				<button
					type="button"
					className="underline underline-offset-2 hover:text-foreground"
					onClick={onOpenModelProviders}
				>
					{te("settingsCore.connectProvider")}
				</button>
			) : (
				te("settingsCore.connectProviderInSettings")
			)}{" "}
			{te("settingsCore.thatSupportsIt")}
		</p>
	);
}
