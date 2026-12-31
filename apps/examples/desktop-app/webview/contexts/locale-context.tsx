"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
	applyLocale,
	resolveInitialLocale,
	setStoredLocale,
	type Locale,
} from "@/lib/locale";
import { translate, type TranslationKey, type TranslateVars } from "@/lib/translations";

export type TranslateFn = (key: TranslationKey, vars?: TranslateVars) => string;

export type LocaleContextValue = {
	locale: Locale;
	setLocale: (locale: Locale) => void;
	t: TranslateFn;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

// Components rendered outside the provider (unit tests, isolated views)
// keep working in English instead of crashing.
const fallbackValue: LocaleContextValue = {
	locale: "en",
	setLocale: () => undefined,
	t: (key, vars) => translate("en", key, vars),
};

export function LocaleProvider({ children }: { children: React.ReactNode }) {
	// Start from English on the server and on first client render to stay
	// hydration-safe; the effect below applies the stored/system language.
	const [locale, setLocaleState] = useState<Locale>("en");
	useEffect(() => {
		const initial = resolveInitialLocale();
		setLocaleState(initial);
		applyLocale(initial);
	}, []);

	const setLocale = useCallback((next: Locale) => {
		setLocaleState(next);
		setStoredLocale(next);
	}, []);

	const t = useCallback<TranslateFn>(
		(key, vars) => translate(locale, key, vars),
		[locale],
	);

	return (
		<LocaleContext.Provider value={{ locale, setLocale, t }}>
			{children}
		</LocaleContext.Provider>
	);
}

export function useLocale(): LocaleContextValue {
	return useContext(LocaleContext) ?? fallbackValue;
}
