/*
 * Computes WebView support for web-features.
 *
 * For every Baseline-relevant feature in web-features, compare the support of each
 * BCD key between a browser and its WebView counterpart:
 *   - Chrome for Android  vs. Android WebView (webview_android)
 *   - Safari on iOS       vs. WKWebView       (webview_ios)
 *
 * Originally developed as https://github.com/WebView-CG/web-features-plus-webview
 * (based on work by Tony Conway), now maintained here.
 */
import bcd from "@mdn/browser-compat-data" with { type: "json" };
import { features as webFeatures } from "web-features";
import overrides from "./webview-overrides.json" with { type: "json" };

// web-features only exports its types via the `features` object
type AnyFeature = (typeof webFeatures)[string];
type FeatureData = Extract<AnyFeature, { kind: "feature" }>;

export type SupportLevel = "supported" | "partial" | "unsupported" | "discouraged";

export type WebviewSupportData = {
	all: SupportLevel;
	android: SupportLevel;
	ios: SupportLevel;
	/** BCD keys supported in Chrome for Android but not in Android WebView */
	android_unsupported_compat_features?: string[];
	/** BCD keys supported in Safari on iOS but not in WKWebView */
	ios_unsupported_compat_features?: string[];
};

export type FeatureDataPlusWebview = FeatureData & {
	webview_support: WebviewSupportData;
};

const resolveBcdKey = (keyString: string): any =>
	keyString.split(".").reduce((acc: any, key) => acc?.[key], bcd);

const isFeatureSupported = (supportData: any): boolean => {
	if (!supportData) return false;
	// BCD support can be an array of statements; web-features only looks at the
	// first (most relevant) one, so we do the same.
	if (Array.isArray(supportData)) {
		supportData = supportData[0];
	}
	const version = supportData.version_added;
	return (
		supportData.partial_implementation !== true &&
		!!version &&
		version !== "preview"
	);
};

/**
 * A platform is "unsupported" when every relevant key the browser supports is
 * missing from the WebView. Relevant keys are the Baseline keys if the feature
 * has any, otherwise all keys the browser supports.
 */
const isUnsupported = (
	unsupportedKeys: string[] | undefined,
	baselineKeys: string[],
	browserSupportedCount: number,
): boolean => {
	const unsupported = unsupportedKeys ?? [];
	if (baselineKeys.length > 0) {
		return (
			unsupported.filter((key) => baselineKeys.includes(key)).length ===
			baselineKeys.length
		);
	}
	return unsupported.length === browserSupportedCount;
};

const combine = (android: SupportLevel, ios: SupportLevel): SupportLevel => {
	if (android === "supported" && ios === "supported") return "supported";
	if (android === "unsupported" && ios === "unsupported") return "unsupported";
	return "partial";
};

export function computeWebviewSupport(
	featureId: string,
	feature: FeatureData,
): WebviewSupportData {
	if (feature.discouraged) {
		return { all: "discouraged", android: "discouraged", ios: "discouraged" };
	}
	const override = (overrides as Record<string, WebviewSupportData>)[featureId];
	if (override) {
		return override;
	}

	const result: WebviewSupportData = {
		all: "supported",
		android: "supported",
		ios: "supported",
	};

	const compatKeys: Record<string, { baseline?: unknown }> =
		feature.status?.by_compat_key ?? {};
	const baselineKeys = Object.entries(compatKeys)
		.filter(([, status]) => status.baseline)
		.map(([key]) => key);

	let androidSupported = 0;
	let iosSupported = 0;

	for (const bcdKey of Object.keys(compatKeys)) {
		const support = resolveBcdKey(bcdKey)?.__compat?.support;
		if (!support) continue;

		const chromeAndroid = isFeatureSupported(support.chrome_android);
		const safariIos = isFeatureSupported(support.safari_ios);
		if (chromeAndroid) androidSupported++;
		if (safariIos) iosSupported++;

		if (chromeAndroid && !isFeatureSupported(support.webview_android)) {
			result.android = "partial";
			(result.android_unsupported_compat_features ??= []).push(bcdKey);
		}
		if (safariIos && !isFeatureSupported(support.webview_ios)) {
			result.ios = "partial";
			(result.ios_unsupported_compat_features ??= []).push(bcdKey);
		}
	}

	if (
		isUnsupported(result.android_unsupported_compat_features, baselineKeys, androidSupported)
	) {
		result.android = "unsupported";
	}
	if (isUnsupported(result.ios_unsupported_compat_features, baselineKeys, iosSupported)) {
		result.ios = "unsupported";
	}
	result.all = combine(result.android, result.ios);

	return result;
}

/** All web-features entries; those of kind "feature" get a `webview_support` property. */
export const features: Record<string, any> = Object.fromEntries(
	Object.entries(webFeatures).map(([id, feature]) =>
		feature.kind === "feature"
			? [id, { ...feature, webview_support: computeWebviewSupport(id, feature) }]
			: [id, feature],
	),
);
