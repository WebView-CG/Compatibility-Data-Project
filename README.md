# WebView Compatibility Data Project

The WebView Compatibility Data Project is an initiative driven by the [WebView CG](https://www.w3.org/community/webview/)
to [make machine-readable data more readily available for documentation platforms and other tools
](https://github.com/WebView-CG/charter/blob/04422d7cb3ecc80a7d0f6755135995a74deab64b/charter.md?plain=1#L26).

![CanIWebView and other tools](https://webcompat.dev/assets/img/graphs/CanIWebView.svg)

## Development

Prerequisites:
- Node
- Jekyll

Setup:
- `npm install`
- `bundle install`

## Updates

**BCD** (`@mdn/browser-compat-data`) and **web-features** are npm dependencies, pinned in `package-lock.json`. Dependabot opens a weekly grouped PR for minor/patch updates and a separate PR for each major update. Check major updates for breaking changes before merging. Merging to `main` redeploys the site.

The WebView support for web-features ("WebView Baseline") is computed in `tools/webview-support.ts` (formerly the [web-features-plus-webview](https://github.com/WebView-CG/web-features-plus-webview) package). Manual overrides live in `tools/webview-overrides.json`. Run `npm run baseline` to print the generated data.

Run the project:
- `bundle exec jekyll serve --baseurl=""`

## Sub-projects

The compatibility data project has been split into two further sub-projects:

- Web platform compatibility data
- Behavioral compatibility

### Web platform compatibility data

This is our effort to improve existing web platform compat data for WebViews.
We are currently focused on improving support in
[BCD](https://github.com/mdn/browser-compat-data) and
[web features](https://github.com/web-platform-dx/web-features/tree/main).

Web Features with Baseline status can quickly be checked with the [/baseline](https://caniwebview.com/baseline) page.

### WebView behavioral "Feature" data

The goal of this work stream is to collate the various behavioral differences between WebViews that cannot be captured
in existing web compatibility data sources.

You can check out the [scope and timeline](/_features/README.md) and document behavior using [this template](/_features_/template.md).
