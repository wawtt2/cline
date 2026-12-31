"use client";

import { AgentContextUsage, type AgentContextUsageData } from "@cline/ui";
import { Button } from "@/components/ui/button";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatCostUsd } from "@/hooks/use-session-history";

/** Native popover/tooltip, trigger styling, and cost formatting remain desktop-owned. */
export function TokenUsageRing({
	usage,
}: {
	usage: AgentContextUsageData & { totalCost?: number };
}) {
	return (
		<AgentContextUsage usage={usage} costLabel={formatCostUsd(usage.totalCost)}>
			{({ triggerLabel, hoverLabel, ring, details }) => (
				<Popover>
					<Tooltip>
						<TooltipTrigger asChild>
							<PopoverTrigger asChild>
								<Button
									aria-label={triggerLabel}
									className="size-7 shrink-0 p-0 text-muted-foreground data-[state=open]:bg-surface-hover opacity-65 hover:opacity-100"
									id="token-usage"
									size="icon-sm"
									type="button"
									variant="text"
								>
									{ring}
								</Button>
							</PopoverTrigger>
						</TooltipTrigger>
						<TooltipContent side="top" sideOffset={6}>
							{hoverLabel}
						</TooltipContent>
					</Tooltip>
					<PopoverContent
						align="start"
						className="w-80 p-0"
						id="token-usage-panel"
						side="top"
						sideOffset={8}
					>
						{details}
					</PopoverContent>
				</Popover>
			)}
		</AgentContextUsage>
	);
}
