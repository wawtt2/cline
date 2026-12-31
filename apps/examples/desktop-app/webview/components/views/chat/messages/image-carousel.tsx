"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocale } from "@/contexts/locale-context";
import type { ChatMessageImage } from "@/lib/chat-schema";
import { en, zhCN } from "@/lib/i18n-ext/chat-sessions";
import { createExtTranslate } from "@/lib/i18n-ext/shared";

export function MessageImageCarousel({
	images,
	onExpandImage,
}: {
	images: ChatMessageImage[];
	onExpandImage?: (image: ChatMessageImage) => void;
}) {
	const { locale } = useLocale();
	const te = createExtTranslate(en, zhCN)(locale);
	const [activeIndex, setActiveIndex] = useState(0);
	const lastIndex = images.length - 1;
	const safeIndex = Math.min(activeIndex, lastIndex);
	const image = images[safeIndex];

	useEffect(() => {
		setActiveIndex((index) => Math.min(index, lastIndex));
	}, [lastIndex]);

	if (!image) return null;

	return (
		<div className="relative w-fit max-w-2xl">
			<button
				aria-label={te("chatSessions.carousel.expand", {
					index: safeIndex + 1,
				})}
				className="cursor-zoom-in overflow-hidden rounded-lg border border-border bg-muted text-left transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				onClick={() => onExpandImage?.(image)}
				type="button"
			>
				{/* biome-ignore lint/performance/noImgElement: In-memory data URLs do not have dimensions and cannot use Next's optimizer. */}
				<img
					alt={te("chatSessions.carousel.generated", {
						index: safeIndex + 1,
					})}
					className="max-h-56.25 max-w-56.25 object-contain"
					src={`data:${image.mediaType};base64,${image.data}`}
				/>
			</button>
			{images.length > 1 ? (
				<>
					<button
						aria-label={te("chatSessions.carousel.previous")}
						className="absolute left-1 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/85 text-foreground shadow-sm backdrop-blur-sm transition-opacity hover:bg-background disabled:cursor-not-allowed disabled:opacity-35"
						disabled={safeIndex === 0}
						onClick={() => setActiveIndex((index) => Math.max(0, index - 1))}
						type="button"
					>
						<ChevronLeft className="size-4" />
					</button>
					<button
						aria-label={te("chatSessions.carousel.next")}
						className="absolute right-1 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/85 text-foreground shadow-sm backdrop-blur-sm transition-opacity hover:bg-background disabled:cursor-not-allowed disabled:opacity-35"
						disabled={safeIndex === lastIndex}
						onClick={() =>
							setActiveIndex((index) => Math.min(lastIndex, index + 1))
						}
						type="button"
					>
						<ChevronRight className="size-4" />
					</button>
					<div className="absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-background/85 px-2 py-0.5 text-[11px] text-foreground shadow-sm backdrop-blur-sm">
						{safeIndex + 1} / {images.length}
					</div>
				</>
			) : null}
		</div>
	);
}
