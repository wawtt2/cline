"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/contexts/locale-context";
import { createExtTranslate } from "@/lib/i18n-ext/shared";
import { en, zhCN } from "@/lib/i18n-ext/settings-core";
import { PageFrame, PageHeader } from "../page-layout";

export function DebugContent({
	onExportDiagnostics,
}: {
	onExportDiagnostics: () => void;
}) {
	const { locale } = useLocale();
	const te = createExtTranslate(en, zhCN)(locale);
	return (
		<PageFrame>
			<PageHeader
				title={te("settingsCore.debugTitle")}
				description={te("settingsCore.debugDescription")}
			/>
			<section className="max-w-344">
				<div className="flex py-4 items-center justify-between gap-5 max-[720px]:flex-col max-[720px]:items-stretch max-[720px]:py-4">
					<div className="flex flex-col gap-1">
						<p className="text-base font-semibold text-foreground">
							{te("settingsCore.diagnostics")}
						</p>
						<p className="text-sm text-muted-foreground">
							{te("settingsCore.diagnosticsDescription")}
						</p>
					</div>
					<Button
						className="w-24 shrink-0"
						onClick={onExportDiagnostics}
						size="sm"
						type="button"
						variant="outline"
					>
						<Download className="size-3" />
						{te("settingsCore.debugExport")}
					</Button>
				</div>
			</section>
		</PageFrame>
	);
}
