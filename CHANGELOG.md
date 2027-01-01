# Changelog

## [1.2.0](https://github.com/EngDawood/download-media/compare/download-media-bot-v1.1.0...download-media-bot-v1.2.0) (2027-01-01)


### Features

* add original Instagram caption from the post page's og:description ([9ba9bd8](https://github.com/EngDawood/download-media/commit/9ba9bd8930afdb32153342881b0a1395825b1676))
* add original Instagram caption from the post page's og:description ([0f0e6ba](https://github.com/EngDawood/download-media/commit/0f0e6ba4a5ea618f04ab870d226155568d000180))
* **archive.org:** multi-file items with format/volume download picker ([bfe6156](https://github.com/EngDawood/download-media/commit/bfe6156d881f182b866e6997ea6e0f7a0a24f6d5))
* **archive.org:** multi-file items with format/volume download picker ([5154da7](https://github.com/EngDawood/download-media/commit/5154da73b653ab3b90ace743fbcaef07ba0ddef5))
* **archive.org:** offer every other file type behind Other Files ([80afe3b](https://github.com/EngDawood/download-media/commit/80afe3bedaa03657dffee6537839b9e93ff02d02))
* **bot:** preserve page formatting/links in Telegraph + formatted result message ([9dae254](https://github.com/EngDawood/download-media/commit/9dae254bfe6bddeee7dadece71e5fd4ebc597d21))
* **bot:** Telegraph page button for generic web links after a failed download ([12706c9](https://github.com/EngDawood/download-media/commit/12706c9428a7ebb6f974e4fc5796cf199f63358a))
* **bot:** Telegraph page button for generic web links after a failed download ([e16aa49](https://github.com/EngDawood/download-media/commit/e16aa49b831cff5bbea39b2cbc665f5912d5596f))
* daily usage summary cron + Download Video offer after audio ([6e38611](https://github.com/EngDawood/download-media/commit/6e386110883e75281793f3b2b330d31182f776a4))
* daily usage summary cron + Download Video offer after audio ([c4a4643](https://github.com/EngDawood/download-media/commit/c4a4643acad4bdd5734e353e9581abd8958e59c3))
* **downloader:** add SharePoint / OneDrive download provider ([3c01dcb](https://github.com/EngDawood/download-media/commit/3c01dcb1ba3ffebd764fa0ed38ea75ef2f751ee8))
* **downloader:** add SharePoint / OneDrive download provider ([116433d](https://github.com/EngDawood/download-media/commit/116433dfceabd279b7f91f6c6977bcb05dd348b6))
* forward dl.engdawood.com to the dawod Worker through a proxy Worker ([d72588a](https://github.com/EngDawood/download-media/commit/d72588a58e3d6256cc48c1083c953527598f4bdc))
* per-user preferred download type (/mode, video / mp3) ([7b8ca04](https://github.com/EngDawood/download-media/commit/7b8ca04c59c1f610b4baf976efb87a66d6a4365d))
* per-user preferred download type (video / mp3) ([c4f2e9a](https://github.com/EngDawood/download-media/commit/c4f2e9aa148b90077b882b8f6c789fb2b701011b))
* **tiktok:** original slideshow files + Live Photos button ([9d764bb](https://github.com/EngDawood/download-media/commit/9d764bbcbb1b7180315ab06c1241f803b1e791f2))
* **tiktok:** original slideshow files + Live Photos button ([d279679](https://github.com/EngDawood/download-media/commit/d279679ca27e6aae2450ec7d0224413eeda9beff))
* **tiktok:** photos by default, Full Resolution button, silent live-none ([62d4e68](https://github.com/EngDawood/download-media/commit/62d4e6839d7bb2e0eaa928a97b8cb9937cd24dd0))
* **tiktok:** photos by default, Full Resolution button, silent live-none ([2920a68](https://github.com/EngDawood/download-media/commit/2920a68f779fefe6cd0934ae2a68b36a85da944e))


### Bug Fixes

* **bot:** send Telegraph link as preview message so Instant View attaches ([5d8b7fe](https://github.com/EngDawood/download-media/commit/5d8b7fe51d416a6081f3b24ee22dcc9395f6e01a))
* **bot:** send Telegraph link as preview message so Instant View attaches ([25db71a](https://github.com/EngDawood/download-media/commit/25db71af969d3e325856ec09a2279b1753e3726e))
* guest Retry replayed the admin's last link ([d2ab570](https://github.com/EngDawood/download-media/commit/d2ab570d7ff1b78837fdc91e3eb9e70fa7199a80))
* **proxy:** drop the incoming Host header before forwarding ([ff981ca](https://github.com/EngDawood/download-media/commit/ff981ca69a5e9f8e4e574d0d2ba4ba4c1d37d098))
* **tiktok:** cobalt fallback for slideshows, browser UA for tikwm ([f2463c3](https://github.com/EngDawood/download-media/commit/f2463c345a156c2224de7592d9641e73f5b1dfe4))
* **tiktok:** cobalt fallback for slideshows, browser UA for tikwm ([20d2443](https://github.com/EngDawood/download-media/commit/20d244399224b9685854987178d13f4929e85fae))
* treat extracted media links as media + browser UA for cobalt ([c527f43](https://github.com/EngDawood/download-media/commit/c527f43bc62ed7a0e340edd6716d86266fa4db66))
* treat extracted media links as media + browser UA for cobalt ([c5e7cff](https://github.com/EngDawood/download-media/commit/c5e7cff415e22f6ae6a4462d10a44553545cd8fa))
* **twitter:** normalize to x.com, accept fixupx links, retry FxTwitter once ([cc4b5d9](https://github.com/EngDawood/download-media/commit/cc4b5d9f252459219cfde70a06c7117eccd674a6))
* **twitter:** normalize to x.com, accept fixupx links, retry FxTwitter once ([d8221f6](https://github.com/EngDawood/download-media/commit/d8221f681df22656a51bd0cac3231ee3f48fcd32))
* **webhook:** fail closed when the webhook secret is unset ([91269b4](https://github.com/EngDawood/download-media/commit/91269b47bf62166a8626de7c223ca796d49d050e))
* **webhook:** fail closed when the webhook secret is unset ([11c2240](https://github.com/EngDawood/download-media/commit/11c22402cf9ffbb2908f45886f41ae1ae1e43b44))
* **x:** restore x.com normalization, rename Twitter to X, add VxTwitter fallback ([e0c0cd7](https://github.com/EngDawood/download-media/commit/e0c0cd794c03d325cd69fb4f2b360b4cf38908cb))
* **x:** restore x.com normalization, rename Twitter to X, VxTwitter fallback, remove btch ([c87ab18](https://github.com/EngDawood/download-media/commit/c87ab189fb1f37ce6c9a089274b18040ea0486e2))

## [1.1.0](https://github.com/EngDawood/download-media/compare/download-media-bot-v1.0.0...download-media-bot-v1.1.0) (2026-11-13)


### Features

* **downloader:** cobalt pool as default YouTube backend, fallback for Facebook ([1596523](https://github.com/EngDawood/download-media/commit/1596523421a85cd52c8553c4439efacb50ca4295))
* **downloader:** cobalt pool as default YouTube backend, fallback for Facebook ([38bc98a](https://github.com/EngDawood/download-media/commit/38bc98a6272d7879c835be065bc86fd8031abced))
* **instagram:** cobalt-first chain — fixes most Instagram failures ([0d1e67f](https://github.com/EngDawood/download-media/commit/0d1e67f2f1d95e3a444ab7cf6fd33f1e4a02511e))
* **instagram:** cobalt-first chain (IG-capable instances), igdl second, AIO last ([99fb43a](https://github.com/EngDawood/download-media/commit/99fb43a8e62a3c9f0df119712078e93008da9b51))
* **sci-hub:** download papers by DOI via Sci-Hub mirrors and Sci-Net ([1905601](https://github.com/EngDawood/download-media/commit/1905601577157c7a8e9be88e5afc410d316b8c4a))
* **sci-hub:** download papers by DOI via Sci-Hub mirrors and Sci-Net ([fb02caf](https://github.com/EngDawood/download-media/commit/fb02cafb1fac697a7721377043f5b7a09008ac47))
* **tiktok:** show the too-large screen for videos over 50MB ([8c4348a](https://github.com/EngDawood/download-media/commit/8c4348a79b23bcd01e616fb7028f38c9b780f07d))
* **tiktok:** show the too-large screen for videos over 50MB ([e3cfcec](https://github.com/EngDawood/download-media/commit/e3cfcec577b7da2e5d66b74e1548211533f0b59b))


### Bug Fixes

* **bot:** oversize videos get the too-large screen, not the generic error ([fb4107c](https://github.com/EngDawood/download-media/commit/fb4107c61eba7bcde116b220e9189c5fb0c3af13))
* **bot:** YouTube sends fail on cobalt tunnels — Range header scoped to vidsnap ([96bd6fd](https://github.com/EngDawood/download-media/commit/96bd6fdb3deb2c2a3dfe2809d81b5f48e7ce2348))
* **i18n:** Arabic gate message broke MarkdownV2 — non-subscribers got silence ([9177850](https://github.com/EngDawood/download-media/commit/917785038028e634129c08b520eb81de4bce36b1))
* **i18n:** escape Arabic gate.blocked for MarkdownV2 so non-subscribers get the join prompt ([df3d10c](https://github.com/EngDawood/download-media/commit/df3d10cfc03cf13098f382de64b4847208df97fa))
* **sci-hub:** add bban-family mirrors — canonical mirrors bot-wall the Worker ([3c180e5](https://github.com/EngDawood/download-media/commit/3c180e54e57e6a2d1f4c0d2b305d6a0c82a60021))
* **sci-hub:** add bban-family mirrors — canonical mirrors bot-wall the Worker ([efcbc93](https://github.com/EngDawood/download-media/commit/efcbc9327da293bc13c434162e1ad7809e7b8d8b))
* **send-media:** abort oversize chunked bodies at the cap ([14512d9](https://github.com/EngDawood/download-media/commit/14512d9e94337aaece63a4d5c268285ff9693487))
* **send-media:** plain GET for cobalt tunnels — Range only for vidsnap ([9f4a330](https://github.com/EngDawood/download-media/commit/9f4a33039c9a8010ef1e0eb37407fd117276ee7a))
* **tiktok:** read the post page when TikWM is rate-limited ([1a93946](https://github.com/EngDawood/download-media/commit/1a939462aa5bd3f31daa41ea4027f9b0683c5726))
* **tiktok:** read the post page when TikWM is rate-limited ([084dcab](https://github.com/EngDawood/download-media/commit/084dcab8540270d5c54625b32c48411a4b5498ef))
* **tiktok:** send downloaded bytes for video and audio ([3711bdb](https://github.com/EngDawood/download-media/commit/3711bdbedebc0e4659a7d4e858392f6c5dab1e54))
* **tiktok:** send downloaded bytes for video and audio ([f19243d](https://github.com/EngDawood/download-media/commit/f19243dd2cf84c97e423b7d007d049d8c578efec))
* **youtube:** audio downloads are WebM, not MP3 — deliver as documents ([5625d9e](https://github.com/EngDawood/download-media/commit/5625d9ec0e1c2d5197e1091c79d9a48a0a219b15))
* **youtube:** audio downloads are WebM, not MP3 — deliver them as documents ([435a6a5](https://github.com/EngDawood/download-media/commit/435a6a56777743dce14da47a77914a572ef4c489))
* **youtube:** detect live streams instead of sending a few-second chunk ([6c3fe67](https://github.com/EngDawood/download-media/commit/6c3fe67ef5a1df95039aac1dc0244f8f9237cf1c))
* **youtube:** detect live streams instead of sending a few-second chunk ([3669c1a](https://github.com/EngDawood/download-media/commit/3669c1a8f24633c762018e8d7dbf5910a9339b83))
* **youtube:** fetch media with a Range header so the audio proxy answers ([e21a8db](https://github.com/EngDawood/download-media/commit/e21a8dbeb7684fc009325cf29ef2808b61fd7cd9))
* **youtube:** fetch media with a Range header so the audio proxy answers ([f1466b9](https://github.com/EngDawood/download-media/commit/f1466b9028e9682c90f7dfd9cffbfa5ff8113033))
* **youtube:** reject empty cobalt tunnels and give slow instances the full timeout ([3ae34a0](https://github.com/EngDawood/download-media/commit/3ae34a0f37cfb353842e82a8b42a44e3412c8f97))
* **youtube:** reject empty cobalt tunnels and give slow instances the full timeout ([34f1f42](https://github.com/EngDawood/download-media/commit/34f1f42765988f1f870be7bc3a7e77cd9ea73ba8))

## 1.0.0 (2026-10-24)


### Features

* add .claude/settings.json to .gitignore ([adc1bad](https://github.com/EngDawood/download-media/commit/adc1bad170cd5c599405e92d9662afb8c92ce652))
* add /allowlist command and admin bypass for blocked domains ([f8498a7](https://github.com/EngDawood/download-media/commit/f8498a708b8775f02d7fb188a6c70a0d0fd81377))
* add adult domain blocking, domain allowlist/reporting, and document file support ([b43b672](https://github.com/EngDawood/download-media/commit/b43b672b684f6db162168c7f8a36e8ce519ba51e))
* Add Instagram story downloads, custom footers, and RSSHub support ([e64b36a](https://github.com/EngDawood/download-media/commit/e64b36aa1e25ea170daa3f6ad72edbd31c1e63e5))
* Add RSSHub dependency and remove commitlint packages ([70dc2c5](https://github.com/EngDawood/download-media/commit/70dc2c5ba2a574dfb54b4338a33de9aa1d0aaf03))
* add support for MediaFire, CapCut, and SnackVideo platforms with corresponding downloader implementations and update documentation ([6ac1ac1](https://github.com/EngDawood/download-media/commit/6ac1ac1572e56be08dbbfac9e54a951c39d926a0))
* add urls.json for platform URL configurations ([6f24674](https://github.com/EngDawood/download-media/commit/6f246743b0d6754374ddd490f87ed8ae3aa87db7))
* adult domain blocking, allowlist reporting, and document file support ([b8c9983](https://github.com/EngDawood/download-media/commit/b8c9983aa4fa9c3fa075bc07b66d256b4c5c817d))
* **api:** add documentation for download-media-bot API integration ([e53e4f7](https://github.com/EngDawood/download-media/commit/e53e4f7b607fabc841d4a7dbd89b16f43eeee9bc))
* block X posts flagged sensitive for guests ([#35](https://github.com/EngDawood/download-media/issues/35)) ([0dfbba7](https://github.com/EngDawood/download-media/commit/0dfbba78d91ea572a27baf98389dfe2d89df7b14))
* **capcut,snackvideo:** read the share page directly, keep btch/AIO as fallbacks ([53fb1d7](https://github.com/EngDawood/download-media/commit/53fb1d7665774c7a1157989c43dc05865f9dbc21))
* **claude:** Add code-searcher agent and initial settings ([773fe0a](https://github.com/EngDawood/download-media/commit/773fe0a1590a1879e1551a2be998ef802f79105c))
* **docs:** add SKILL.md and direct-downloaders.md for download-media MCP tools usage and fallback methods ([85350b8](https://github.com/EngDawood/download-media/commit/85350b81c5c493eb17a7ec895ddec3faf34ad74f))
* **download:** enhance too large file handling with detailed file inf ([3b554e6](https://github.com/EngDawood/download-media/commit/3b554e64c16f53eb6f97657c604efb9f5e13c06d))
* **downloader:** Add core interfaces and types for media downloader ([c818dcc](https://github.com/EngDawood/download-media/commit/c818dcc98edc3dd26f491f7bea8863831ee411ac))
* **downloader:** add Douyin, HEAD-probe direct media, reject Spotify albums ([d2fd5bc](https://github.com/EngDawood/download-media/commit/d2fd5bc0c76424c4249b66c979f6e44a90d69fbb))
* **downloader:** add support for rendering long-form content as Markdown in DownloaderResult ([11c07fd](https://github.com/EngDawood/download-media/commit/11c07fd721b5f2d2a3010a6034e502cc6272838e))
* **downloader:** bump default timeout + auto-retry on transient failures ([4ad09aa](https://github.com/EngDawood/download-media/commit/4ad09aa147393480760d10e773e6ee9ab575d89f))
* **downloader:** enhance error handling and media processing ([da46450](https://github.com/EngDawood/download-media/commit/da464502766a3a0449d67fa76e021952e939bf52))
* **downloader:** Implement AIO media parsing and btch client ([95d4133](https://github.com/EngDawood/download-media/commit/95d4133e4d89c6acfb62b7d889ad0722407204f0))
* **downloader:** implement quality ladder for video downloads and enhance media handling ([2163ae1](https://github.com/EngDawood/download-media/commit/2163ae1c6c1ca512e32244c4b6dabeadc6a4c206))
* Enhance admin tools, logging, and URL normalization ([3c6dc04](https://github.com/EngDawood/download-media/commit/3c6dc04e92fe5dabf4c91185a87996ba6ffeda21))
* enhance media handling by adding titles to responses and improving error handling ([d406c6c](https://github.com/EngDawood/download-media/commit/d406c6c982a1ba4571d272c1fe12ebdf78d23a45))
* enhance reply functionality for admin messages and update translations ([0adbb3c](https://github.com/EngDawood/download-media/commit/0adbb3ca48a5357998fed51610f0d8d3b985c671))
* enhance stats with download history and user blocking ([030cae5](https://github.com/EngDawood/download-media/commit/030cae5b87c77de19a8d7387efeb4c9628a83e1c))
* expose the downloader over a public API and an MCP server ([cfe4e99](https://github.com/EngDawood/download-media/commit/cfe4e999dec4d438e364905832e98d0fe216af5d))
* **facebook:** enhance Facebook extraction with share URL resolution and timeout adjustments ([04ab7a0](https://github.com/EngDawood/download-media/commit/04ab7a0fca591c2125fafc95ed52d8b559d48b80))
* **facebook:** offer an "Other quality" button after the send ([9bb8556](https://github.com/EngDawood/download-media/commit/9bb8556322c5dfa1424ac443ba2e12d864d99261))
* **facebook:** offer an "Other quality" button after the send ([d4b1382](https://github.com/EngDawood/download-media/commit/d4b138267612a18a74655060cb656ac07b99656b))
* **facebook:** try fdown extractor ahead of AIO ([9d6b0a2](https://github.com/EngDawood/download-media/commit/9d6b0a2f9ed7f354dcfcf351fbc4e570da89d338))
* **facebook:** try fdown extractor ahead of AIO ([a9dd511](https://github.com/EngDawood/download-media/commit/a9dd51156e484bddb1b4b3661ba40f6cae0bced1))
* **github:** fetch repo archive once and copy folder entries, removing the 50-file cap ([2c0bd77](https://github.com/EngDawood/download-media/commit/2c0bd77a035a1d483df860b97bb2e25e871c2aeb))
* **github:** optional GITHUB_TOKEN auth and honest rate-limit errors for folder downloads ([4aa06e3](https://github.com/EngDawood/download-media/commit/4aa06e3677492135cda13f7b36965372875212ab))
* **github:** optional GITHUB_TOKEN auth and honest rate-limit errors for folder downloads ([b234947](https://github.com/EngDawood/download-media/commit/b23494772663e40119392e05585da25c5fcd47da))
* **google-drive:** add PDF export option for Google Docs/Slides and implement related tests ([aaf9566](https://github.com/EngDawood/download-media/commit/aaf95662bc4be3a12b50931b80012c62ec172c45))
* **google-drive:** implement Google Drive provider for media downloads and add related tests ([d59746d](https://github.com/EngDawood/download-media/commit/d59746d2b79c86caddace15b885cb979d67434d0))
* **i18n:** add browser download hint to Arabic and English translations ([cf3f41d](https://github.com/EngDawood/download-media/commit/cf3f41d976f65e1825d06341132053715faebb3b))
* **i18n:** add retry messages for download delays and busy servers in Arabic and English translations ([a3a567f](https://github.com/EngDawood/download-media/commit/a3a567f12cea9416943d5fb1044f04650e804c09))
* implement article parsing and rendering for FxTwitter articles ([45c9bfa](https://github.com/EngDawood/download-media/commit/45c9bfac70d7553bbc9e19c448ae7a435958a90b))
* improve UX, fix Twitter captions, YouTube URL normalization, and guest MP3 ([#5](https://github.com/EngDawood/download-media/issues/5)) ([7c90d4a](https://github.com/EngDawood/download-media/commit/7c90d4aab8568cb5795d96173f797b64e1b5d8b1))
* **internet-archive:** download PDFs from archive.org item pages ([986231a](https://github.com/EngDawood/download-media/commit/986231a1440600a773ed6c0daeb0da008f47bbd8))
* Introduce OpenCommit CI workflow and project TODO list ([60bf947](https://github.com/EngDawood/download-media/commit/60bf947cda8bb86583827f11887aefa23f92064b))
* **mcp:** enhance MCP server to accept API key via URL path segment for compatibility with custom connectors ([7cbce01](https://github.com/EngDawood/download-media/commit/7cbce01406e4069da37165d9f8be9632f0b83a93))
* **media-downloader:** Improve BTCH API resilience and TikTok parsing ([e657052](https://github.com/EngDawood/download-media/commit/e657052be60cd4b2187893600b797adb3116c2aa))
* **pinterest:** fetch the pin page directly, keep AIO and btch as fallbacks ([154d4a9](https://github.com/EngDawood/download-media/commit/154d4a9dcd0373d620fa8993b6d94a0e445418b6))
* **readme:** update supported platforms and add new commands for Instagram stories and admin functionalities ([aae4a2e](https://github.com/EngDawood/download-media/commit/aae4a2e947de56d1e3f1e9ea7a66276601045290))
* **skills:** add improve-claude-md skill for enhancing CLAUDE.md files with conditional relevance ([d664668](https://github.com/EngDawood/download-media/commit/d6646684582c6c8f8f50c81f5d2cd1721c1bb5ae))
* **stats:** add /stats admin command with KV-based usage tracking ([2cd864f](https://github.com/EngDawood/download-media/commit/2cd864f9f7d5958c7877c39d714f85c74fbd5559))
* **stats:** add platform breakdown for error statistics and enhance failure reporting ([cefe254](https://github.com/EngDawood/download-media/commit/cefe254b7573c113e09106043bd056b7f1248eb1))
* **stats:** Enhance statistics with new gate, hourly, and user views ([56e95f1](https://github.com/EngDawood/download-media/commit/56e95f1883274001bd00e8c1b22883d707ec414f))
* **stats:** implement canonical platform function and improve stats handling ([89c5250](https://github.com/EngDawood/download-media/commit/89c525026e75504ba420f4c15addbf4a57424162))
* **telegram-bot:** Add admin retry for failed downloads and report deduplication ([609cd08](https://github.com/EngDawood/download-media/commit/609cd08ae5e628a668e826a822958a3c6babdc92))
* **telegraph:** add fullText support for long-form posts and improve entityMap handling ([7c642c5](https://github.com/EngDawood/download-media/commit/7c642c559a6366c34e237208b0d88e6a667b9a60))
* **tiktok:** enhance decodeTiktokDirectUrl to ensure valid URL extraction and handle incomplete decodes ([bc33223](https://github.com/EngDawood/download-media/commit/bc33223ab726da8d807d71b114149894c0e09f9c))
* **twitter:** add parseTwimgVariants function and corresponding tests for media variant parsing ([bbbcc45](https://github.com/EngDawood/download-media/commit/bbbcc459c79539f02d5d62d9240fa2e3a627dc81))
* **twitter:** add support for publishing Twitter articles to Telegraph via FxTwitter API ([84ab691](https://github.com/EngDawood/download-media/commit/84ab691d70066650a7b1f6116d9e7df0b0353e06))
* **twitter:** add support for text-only tweets via FxTwitter API ([84ab691](https://github.com/EngDawood/download-media/commit/84ab691d70066650a7b1f6116d9e7df0b0353e06))
* **twitter:** enhance media handling and add follow-up messages for threads ([1d8fc76](https://github.com/EngDawood/download-media/commit/1d8fc76223b8080ce1cf67f108fc7ad82e69f380))
* update telegram bot logic, i18n, and project configuration ([f3749c2](https://github.com/EngDawood/download-media/commit/f3749c270ed19053fbe10f14a1b466b4b7d80ed2))
* **url-detector:** download any non-page file, not just media ([1a4caf0](https://github.com/EngDawood/download-media/commit/1a4caf041b5736bfaa16c20ab2e76d31b4c4219a))


### Bug Fixes

* **captions:** apply bold formatting consistently across all platforms ([88b1658](https://github.com/EngDawood/download-media/commit/88b165894c95367d1a00a70336e4c8f31efd5cc0))
* **downloader:** address top runtime error classes from D1 stats ([1a0ee5d](https://github.com/EngDawood/download-media/commit/1a0ee5d5b3991d4330e4ca75f4bea958008be5cc))
* **downloader:** address top runtime error classes from D1 stats ([269e843](https://github.com/EngDawood/download-media/commit/269e84357b2962ebca8b0fe79fc677355da2da05))
* make recordError/recordSuccess absorb KV failures silently ([a0c2942](https://github.com/EngDawood/download-media/commit/a0c2942bf4036553ba9ec127c6e0743931e55dcd))
* prevent uncaught exceptions when error display fails in downloadAndSendMedia ([008b6fc](https://github.com/EngDawood/download-media/commit/008b6fcb955b6a8416a9f7d39e56d73bfc12620c))
* resolve YouTube hang, remove download lock, and support protocol-less URLs ([eb52d93](https://github.com/EngDawood/download-media/commit/eb52d93af7f2850e0264be792948ed261cc9ba91))
* restore status message for YouTube and all no-statusMessageId downloads ([8bbc37f](https://github.com/EngDawood/download-media/commit/8bbc37f135eb54821d95e43a4ea349a13b1a8c98))
* **stats:** enhance error handling in stats writing and update user stats logic ([89c5250](https://github.com/EngDawood/download-media/commit/89c525026e75504ba420f4c15addbf4a57424162))
* **telegram:** change update handling to await instead of waitUntil to prevent download cancellations ([b014355](https://github.com/EngDawood/download-media/commit/b014355ec591dedff001af077ab4fea14082edd5))
* **twitter:** collect full thread when the first tweet is shared ([763667a](https://github.com/EngDawood/download-media/commit/763667ae08f6c0d20059b75117f1d43733135340))
* **twitter:** collect full thread when the first tweet is shared ([de50316](https://github.com/EngDawood/download-media/commit/de503169520d6f105eca1a19e8ed651e1e51536d))
* **twitter:** fix duplicate video from fallback endpoint ([d2ec7f5](https://github.com/EngDawood/download-media/commit/d2ec7f5d25ade7dac5c3f6e85b342044ce979636))
* **twitter:** improve error handling for FxTwitter API responses ([84ab691](https://github.com/EngDawood/download-media/commit/84ab691d70066650a7b1f6116d9e7df0b0353e06))
* **twitter:** prevent duplicate video send ([f5ce62d](https://github.com/EngDawood/download-media/commit/f5ce62d022c0b5c972dfcc81bc6adfc4f1fc87c3))
* **wrangler:** ensure workers_dev remains true to maintain Telegram webhook functionality ([6a7749a](https://github.com/EngDawood/download-media/commit/6a7749af29bc708149be326555d23713a9803b75))
* **youtube:** retry empty extractions, log refused media fetches ([bf010f9](https://github.com/EngDawood/download-media/commit/bf010f9bad88892827ef69b357d14c4a35800d4b))
* **youtube:** skip empty btch responses, shorten AIO fallback, cap au… ([cb96d31](https://github.com/EngDawood/download-media/commit/cb96d31b03f18357d0bfcd2ab051e960363e1a1e))
* **youtube:** skip empty btch responses, shorten AIO fallback, cap auto-retry ([5ed31c1](https://github.com/EngDawood/download-media/commit/5ed31c1a248847788cf144032e21bf18d1f8a3f7))

## 0.0.0 (2026-03-16)


### Bug Fixes

* **captions:** apply bold formatting consistently across all platforms ([88b1658](https://github.com/EngDawood/download-media/commit/88b165894c95367d1a00a70336e4c8f31efd5cc0))
* **twitter:** fix duplicate video from fallback endpoint ([d2ec7f5](https://github.com/EngDawood/download-media/commit/d2ec7f5d25ade7dac5c3f6e85b342044ce979636))
* **twitter:** prevent duplicate video send ([f5ce62d](https://github.com/EngDawood/download-media/commit/f5ce62d022c0b5c972dfcc81bc6adfc4f1fc87c3))


### Features

* add /allowlist command and admin bypass for blocked domains ([f8498a7](https://github.com/EngDawood/download-media/commit/f8498a708b8775f02d7fb188a6c70a0d0fd81377))
* add adult domain blocking, domain allowlist/reporting, and document file support ([b43b672](https://github.com/EngDawood/download-media/commit/b43b672b684f6db162168c7f8a36e8ce519ba51e))
* enhance stats with download history and user blocking ([030cae5](https://github.com/EngDawood/download-media/commit/030cae5b87c77de19a8d7387efeb4c9628a83e1c))
* improve UX, fix Twitter captions, YouTube URL normalization, and guest MP3 ([#5](https://github.com/EngDawood/download-media/issues/5)) ([7c90d4a](https://github.com/EngDawood/download-media/commit/7c90d4aab8568cb5795d96173f797b64e1b5d8b1))
* **stats:** add /stats admin command with KV-based usage tracking ([2cd864f](https://github.com/EngDawood/download-media/commit/2cd864f9f7d5958c7877c39d714f85c74fbd5559))
