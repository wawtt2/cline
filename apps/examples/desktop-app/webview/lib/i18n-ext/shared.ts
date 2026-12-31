import type { Locale } from "../locale";

export type ExtDict = Record<string, string>;
export type ExtVars = Record<string, string | number>;

/**
 * Domain dictionaries live in sibling files under `lib/i18n-ext/` so several
 * areas can be translated without editing the shared `translations.ts`.
 * Each dictionary file exports `en` and `zhCN` records; components call
 * `createExtTranslate(enDict, zhCNDict)(locale)` to get a `t(key, vars)`.
 * Missing keys fall back to English, then to the key itself.
 */
export function createExtTranslate(enDict: ExtDict, zhDict: ExtDict) {
	return (locale: Locale) => (key: string, vars?: ExtVars): string => {
		let value = locale === "zh-CN" ? (zhDict[key] ?? enDict[key]) : enDict[key];
		if (value === undefined) return key;
		if (vars) {
			for (const [name, replacement] of Object.entries(vars)) {
				value = value.replaceAll(`{${name}}`, String(replacement));
			}
		}
		return value;
	};
}
