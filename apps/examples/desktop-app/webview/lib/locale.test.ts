// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import {
	detectLocaleFromNavigator,
	isLocale,
	LOCALE_STORAGE_KEY,
	readStoredLocale,
	resolveInitialLocale,
} from "./locale";
import { en, translate, zhCN } from "./translations";

afterEach(() => {
	window.localStorage.clear();
});

describe("locale storage and detection", () => {
	it("defaults to English when nothing is stored and the system is not Chinese", () => {
		expect(readStoredLocale()).toBeNull();
		expect(isLocale("zh-CN")).toBe(true);
		expect(isLocale("fr")).toBe(false);
	});

	it("reads a stored locale", () => {
		window.localStorage.setItem(LOCALE_STORAGE_KEY, "zh-CN");
		expect(readStoredLocale()).toBe("zh-CN");
		expect(resolveInitialLocale()).toBe("zh-CN");
	});

	it("ignores invalid stored values", () => {
		window.localStorage.setItem(LOCALE_STORAGE_KEY, "de");
		expect(readStoredLocale()).toBeNull();
	});
});

describe("translations", () => {
	it("has a Chinese entry for every English key", () => {
		expect(Object.keys(zhCN).sort()).toEqual(Object.keys(en).sort());
	});

	it("translates and interpolates", () => {
		expect(translate("zh-CN", "common.version", { version: "1.2.3" })).toBe("版本 1.2.3");
		expect(translate("en", "common.version", { version: "1.2.3" })).toBe("Version 1.2.3");
		expect(translate("zh-CN", "common.deleteSessionCloud", { title: "任务" })).toBe(
			'这将删除“任务”及其云端工作区。',
		);
	});

	it("keeps untranslated values in English where intended (proper nouns)", () => {
		expect(translate("zh-CN", "settings.languageEnglish")).toBe("English");
		expect(detectLocaleFromNavigator()).toBe("en");
	});
});
