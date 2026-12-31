"use client";

import { Import } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ImportSessionsDialog } from "@/components/import-sessions-dialog";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/contexts/locale-context";
import { desktopClient } from "@/lib/desktop-client";
import { createExtTranslate } from "@/lib/i18n-ext/shared";
import { en, zhCN } from "@/lib/i18n-ext/settings-core";
import {
	type ListImportableSessionsResponse,
	SESSION_IMPORT_TOOL_LABELS,
	SESSION_IMPORT_TOOL_ORDER,
	type SessionImportTool,
} from "@/lib/session-import";
import { PageFrame, PageHeader } from "../page-layout";

type ExtTranslate = ReturnType<
	ReturnType<typeof createExtTranslate>
>;

function toolStatus(
	te: ExtTranslate,
	tool: SessionImportTool,
	scan: ListImportableSessionsResponse,
): string {
	if (!scan.installedTools.includes(tool)) {
		return te("settingsCore.notDetected");
	}
	const sessions = scan.sessions.filter((session) => session.tool === tool);
	if (sessions.length === 0) return te("settingsCore.noSessionsFound");
	const imported = sessions.filter(
		(session) => session.alreadyImportedSessionId,
	).length;
	const found =
		sessions.length === 1
			? te("settingsCore.sessionFoundOne", { count: sessions.length })
			: te("settingsCore.sessionsFoundMany", { count: sessions.length });
	return imported > 0
		? te("settingsCore.alreadyImported", { found, imported })
		: found;
}

export function ImportContent() {
	const { locale } = useLocale();
	const te = createExtTranslate(en, zhCN)(locale);
	const [scan, setScan] = useState<ListImportableSessionsResponse | null>(null);
	const [scanError, setScanError] = useState<string | null>(null);
	const [dialogOpen, setDialogOpen] = useState(false);
	// A slow initial scan can finish after the post-import rescan; only the
	// latest request may update the counts.
	const scanRequestRef = useRef(0);

	const rescan = useCallback(async () => {
		const requestId = ++scanRequestRef.current;
		setScanError(null);
		try {
			const response =
				await desktopClient.invoke<ListImportableSessionsResponse>(
					"list_importable_sessions",
					{},
					{ timeoutMs: 120_000 },
				);
			if (scanRequestRef.current !== requestId) return;
			setScan({
				installedTools: response.installedTools ?? [],
				sessions: response.sessions ?? [],
			});
		} catch (error) {
			if (scanRequestRef.current !== requestId) return;
			setScanError(error instanceof Error ? error.message : String(error));
		}
	}, []);

	useEffect(() => {
		void rescan();
	}, [rescan]);

	return (
		<PageFrame>
			<PageHeader
				actions={
					<Button onClick={() => setDialogOpen(true)} type="button">
						<Import className="size-4" />
						{te("settingsCore.importSessions")}
					</Button>
				}
				description={te("settingsCore.importDescription")}
				title={te("settingsCore.importTitle")}
			/>
			<section className="max-w-2xl">
				{SESSION_IMPORT_TOOL_ORDER.map((tool, index) => (
					<div
						className={
							index === 0
								? "flex items-center justify-between gap-5 border-y py-4"
								: "flex items-center justify-between gap-5 border-b py-4"
						}
						key={tool}
					>
						<div className="flex flex-col gap-1">
							<p className="text-base font-semibold text-foreground">
								{SESSION_IMPORT_TOOL_LABELS[tool]}
							</p>
							<p className="text-sm text-muted-foreground">
								{scan
									? toolStatus(te, tool, scan)
									: scanError
										? te("settingsCore.scanFailed")
										: te("settingsCore.scanning")}
							</p>
						</div>
					</div>
				))}
				{scanError ? (
					<p className="mt-4 text-sm text-destructive" role="alert">
						{te("settingsCore.scanError", { error: scanError })}
					</p>
				) : null}
			</section>
			<ImportSessionsDialog
				onOpenChange={(open) => {
					setDialogOpen(open);
					// Counts reflect whatever the dialog just imported.
					if (!open) void rescan();
				}}
				open={dialogOpen}
			/>
		</PageFrame>
	);
}
