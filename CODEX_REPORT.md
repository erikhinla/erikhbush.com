# Design A · Playbill

The home page uses a single edge-to-edge projection behind the opening, problem, cost and builds titles. A paper index of seven links crosses the screen. The fourth film returns under the scan. The reading and contact sections finish in normal flow. The stylesheet and page script are new. No shared engine files, other pages or npm dependencies changed.

## 1. Skill files and sources

The installed taste-skill 2.6 entry point links two Markdown references directly and names no individual `library/` file. Its kit guide applies to existing 2.5 kit projects. This page uses the 2.6 portfolio direction. I read both linked guides and the three designated subskills. These are the resolved paths, including the additional examples and font material I consulted.

```text
/root/.hermes/skills/design-skills/taste-skill/skills/taste-skill/SKILL.md
/root/.hermes/skills/design-skills/taste-skill/skills/taste-skill/references/kit.md
/root/.hermes/skills/design-skills/taste-skill/skills/taste-skill/references/writing.md
/root/.hermes/skills/design-skills/taste-skill/skills/taste-skill/subskills/index/SKILL.md
/root/.hermes/skills/design-skills/taste-skill/skills/taste-skill/subskills/type/SKILL.md
/root/.hermes/skills/design-skills/taste-skill/skills/taste-skill/subskills/photographic/SKILL.md
/root/.hermes/skills/design-skills/taste-skill/skills/taste-skill/assets/exemplars/README.md
/root/.hermes/skills/design-skills/taste-skill/skills/taste-skill/assets/fonts/figtree/font.css
/root/.hermes/skills/design-skills/taste-skill/skills/taste-skill/assets/fonts/figtree/OFL.txt
/root/.hermes/skills/design-skills/taste-skill/skills/taste-skill/assets/fonts/figtree/latin.woff2
```

I read scroll-craft and all twelve files in its reference directory, including the device guide and the phone diagnostic.

```text
/root/.hermes/skills/design-skills/scroll-craft/plugins/nateherk-design/skills/scroll-craft/SKILL.md
/root/.hermes/skills/design-skills/scroll-craft/plugins/nateherk-design/skills/scroll-craft/references/approved-collection.md
/root/.hermes/skills/design-skills/scroll-craft/plugins/nateherk-design/skills/scroll-craft/references/assets.md
/root/.hermes/skills/design-skills/scroll-craft/plugins/nateherk-design/skills/scroll-craft/references/device-diag.html
/root/.hermes/skills/design-skills/scroll-craft/plugins/nateherk-design/skills/scroll-craft/references/devices.md
/root/.hermes/skills/design-skills/scroll-craft/plugins/nateherk-design/skills/scroll-craft/references/feel.md
/root/.hermes/skills/design-skills/scroll-craft/plugins/nateherk-design/skills/scroll-craft/references/hero-depth.md
/root/.hermes/skills/design-skills/scroll-craft/plugins/nateherk-design/skills/scroll-craft/references/taste.md
/root/.hermes/skills/design-skills/scroll-craft/plugins/nateherk-design/skills/scroll-craft/references/template.html
/root/.hermes/skills/design-skills/scroll-craft/plugins/nateherk-design/skills/scroll-craft/references/uniqueness.md
/root/.hermes/skills/design-skills/scroll-craft/plugins/nateherk-design/skills/scroll-craft/references/verify.md
/root/.hermes/skills/design-skills/scroll-craft/plugins/nateherk-design/skills/scroll-craft/references/worldflight.md
/root/.hermes/skills/design-skills/scroll-craft/plugins/nateherk-design/skills/scroll-craft/references/worlds.md
```

The following helpers ran during preflight and direction selection. The generated Cinema study and temporary workspace were review inputs. They are excluded from the release.

```text
/root/.hermes/skills/design-skills/taste-skill/skills/taste-skill/scripts/look.mjs
/root/.hermes/skills/design-skills/taste-skill/skills/taste-skill/scripts/style.mjs
/root/.hermes/skills/design-skills/scroll-craft/plugins/nateherk-design/skills/scroll-craft/scripts/doctor.mjs
/root/.hermes/skills/design-skills/scroll-craft/plugins/nateherk-design/skills/scroll-craft/scripts/workspace.mjs
/root/.hermes/cache/scratch/ehb01-r3/design-a/.taste-skill/start/cinema/opening.html
/root/.hermes/cache/scratch/ehb01-r3/design-a/.taste-skill/start/cinema/opening.css
/root/.hermes/cache/scratch/ehb01-r3/design-a/.taste-skill/start/cinema/font.css
/root/.hermes/cache/scratch/ehb01-r3/design-a/.taste-skill/start/cinema/OFL.txt
/root/.hermes/cache/scratch/ehb01-r3/design-a/.taste-skill/story/cinema/sequence.txt
/root/.hermes/cache/scratch/ehb01-r3/design-a/.taste-skill/story/cinema/body.html
/root/.hermes/cache/scratch/ehb01-r3/design-a/.taste-skill/story/cinema/body.css
/root/.hermes/cache/scratch/ehb01-r3/design-a/.taste-skill/story/cinema/carry-template.html
/root/.hermes/cache/scratch/ehb01-r3/design-a/.taste-skill/story/cinema/carry.css
/root/.hermes/cache/scratch/ehb01-r3/design-a/.taste-skill/story/cinema/carry.js
/root/.hermes/cache/scratch/ehb01-r3/design-a/.taste-skill/story/cinema/transition.html
/root/.hermes/cache/scratch/ehb01-r3/design-a/.taste-skill/story/cinema/transition.css
/root/.hermes/cache/scratch/ehb01-r3/design-a/.taste-skill/story/cinema/transition.js
/root/.hermes/cache/scratch/ehb01-r3/design-a/.lab/scroll/FINGERPRINTS.md
/root/.hermes/cache/scratch/ehb01-r3/design-a/.lab/scroll/builds/playbill/BRIEF.md
```

I used the supplied `assets/MANIFEST.md`, the original `design-a/index.html`, and the B2C site’s own imagery. The style draw was Cinema, seed 3025801389. Erik’s follow-up fixed the title over the film and specified the four films. It superseded the initial title-below-film study. I authored the visual brief from these directions. The project-local fingerprint registry was empty, with zero preceding rows to compare.

## 2. Taste rules applied

References in this table are relative to the taste-skill paths above. Selectors are from `design-a/playbill.css`, markup from `design-a/index.html`, and handlers from `design-a/playbill.js`.

| Source and heading | Rule and implementation |
|---|---|
| `SKILL.md`, Direction, Public opening | “Let one subject or typographic idea dominate.” The opening pairs one film with one `h1`, one short `.lede` and one solid `.ts-button[href="/scan"]`. The secondary builds link is underlined. |
| `references/writing.md`, Taste Copywriting, Read the hero in three seconds | “Keep approved wording.” The masthead, chapter labels, scan wording and existing project descriptions remain selectable HTML. The original numbering remains because it is approved copy. |
| `SKILL.md`, Build, Portfolio | “Browse visually or by name. Change distance on project two.” The first `.lead` devotes 58% to RevAnew. The next `.card` changes to a 24% image, large title and smaller description. Each project is one native anchor. |
| `subskills/index/SKILL.md`, Collections and indexes | “Change scale between the group, one work and a detail.” The oversized `#builds h2` introduces the index. Showrunner uses `.detail img` to enlarge the script from the previous full Production Hub image. Phone rows put the image, name and description in DOM order. |
| `subskills/type/SKILL.md`, Typography as structure, and `SKILL.md`, Finish | “Adjust width and breaks before tightening.” Set measures on the actual headings and paragraphs. Use `text-wrap: balance` on headings, labels and the lead, `pretty` on prose and list items. Two short sentences own the two hero lines. No manual breaks. The short closing headings each fit one line at both target widths. |
| `subskills/photographic/SKILL.md`, Photography and film | “Crop for the phone. Protect faces, hands, products and credits.” Desktop offsets the couple toward the right. The portrait layout resets the offset, frames the couple above the copy, and moves the office crop to 68%. Poster images hold while footage loads and with motion off. |
| `SKILL.md`, Build, Interaction | “Keep native scroll, keys and touch.” The stage listens passively, preserves anchor jumps, brings a focused film control back to its chapter and supports keyboard play, pause and seeking. Project clips respond to focus and fine-pointer hover. |
| `SKILL.md`, Finish | “Take color from material or light.” The warm hallway light and cool shadow suggested the orange action and charcoal ground. The solid square action has no radius, shadow or gradient. Gradients only control photograph visibility and local text contrast. |

For comparison I opened three included exemplars at desktop and phone widths. Okan keeps a named index useful while pictures change. Valsbu creates depth by changing the visible aperture. Contour holds the working surface while its state advances. Those relationships informed the project links, doorway and persistent projection. No exemplar imagery or copy appears here.

## 3. Scroll score and static equivalents

The page uses local JavaScript and native sticky positioning. `configure()` moves four existing `.shot` elements onto one `.projection`. `paint()` reads chapter bounds once per animation frame and moves the image, title and mask independently. Ordinary links and the paper index stay in the document. The shared stage is scoped to the film sequence. This adapts the Worldflight seam to distinct scenes with a browsable interval. It does not claim a continuous camera flight or call the stock engine.

| Skill pattern and source heading | Beat, asset and scroll behavior | Reduced motion |
|---|---|---|
| `references/devices.md` §2 **pin** and §6 **parallax**, `references/hero-depth.md` **Choreograph restrained motion** and **Art-direct mobile separately** | `#cover` holds the title and scan action over `couple-fog.mp4`. Across the opening the film pushes up to 14% closer and travels left by up to 7% while the title moves much less. Phone framing drops the sideways travel. The film itself plays muted, with a pause button and desktop seek control. | The matching window poster stays in its own chapter. No pin, translation, scale change or transport. |
| `references/worldflight.md` §3 **The seam** and §4 **The copy contract** | From the couple to `#gap`, the desk film `desk-fog-loop.mp4` dissolves in on top of the opaque street. Its 1.14 scale settles to 1. The titles have a fully readable plateau and clear the image during the handoff. | Both posters and both text blocks appear in reading order at full opacity. |
| `references/devices.md` §4 **reveal** | From `#gap` to `#cost`, a right-to-left `clip-path: inset()` replaces the busy desk with `manifesto-hall-loop.mp4`. The text switches sides to leave the walker visible. | The hall poster is unmasked and the cost copy remains visible. |
| `references/uniqueness.md` §3 **The signature move**, `references/devices.md` §4 **reveal**, `references/feel.md` §2 **The peak** | The hall enlarges as a vertical opening grows from the corridor, first toward floor and ceiling, then to the edges. Its center moves from 35% on desktop to 50% on phones. It reveals `fog-story.mp4` under “Seven builds.” This beat gets 175svh, the longest controlled span. | The title sits over `fog-story.jpg`. There is no doorway motion or extra travel. |
| `references/devices.md` §1 **scrub**, **The playhead is lerped** | `seekStory()` advances `fog-story.mp4` from 2.50 to 4.80 seconds through the builds title, then to 5.50 as the scan appears. It moves 32% of the remaining distance per seek, skips differences below 20ms and waits for pending seeks. Moving backward reverses the playhead. The first three films use playback and scroll-driven transitions. Only the fourth uses scroll-driven time. | The fourth poster also backs the scan. No MP4 request, seek or delayed text. |
| `references/devices.md` §8 **flow + in**, `references/feel.md` §2 **The peak**, ending guidance | Seven linked works pass over the projection on paper. `.visual`, the writing and Erik’s portrait enter once with a 14px rise over 620ms. The closing links and footer stay in view. | All seven stills, the prose, Erik’s portrait poster and the links are visible immediately. |

The intended sequence was curiosity, recognition, unease, release, clarity, reflection and trust. The first scroll review showed distracting moving bands and an obscured closing passage. Holding the title closer to its film and ending the sticky stage at the scan restored the intended pause at the hall, the shift into the builds and a legible ending. The index needs real reading space, so its height follows the content.

## 4. Palette and type

| Role | Value | Reason |
|---|---|---|
| Film ground | `#101310`, with `#101713` under the street and screen | Green charcoal picks up the window shadows and avoids a blue field. |
| Paper and light lettering | `#f7f5ed` | Soft white carries the film titles into a bright printed programme. |
| Ink and secondary copy | `#161815`, `#484b44` | Dark ink makes titles dominant while keeping summaries readable. |
| Action and paper link | `#ff8153`, `#ab3510` | Two values of the hallway orange. Dark text sits on the bright action. The deeper color carries links on paper. |

Newsreader’s high contrast and compact lowercase keep the supplied name and large titles related. Figtree has open, even strokes for smaller text over moving detail. Both are self-hosted. The existing face is `design-a/fonts/newsreader.woff2`. I added Figtree Latin variable from taste-skill to `design-a/fonts/latin.woff2`, referenced as `./latin.woff2` by `./fonts/font.css`, with `design-a/fonts/OFL.txt`. Relative font and stylesheet URLs work at the release root and in the design directory. All editorial assets use root-relative URLs.

| Type role | 1440 × 900 | 390 × 844 | Purpose |
|---|---:|---:|---|
| Hero | 101.52px | 50.70px | Two complete sentences, 15ch cap |
| Film chapter | 95.04px | 40.95px | Read over the picture, 12 to 17ch |
| Builds title | 194.40px | 60.45px | Single largest change of scale |
| First work | 86.40px | 50.70px | One full spread |
| Other works | 44.64px | 33.54px, last 27.30px | Scan by name, fit the longest title intact |
| Closing headings | 79.20px | 31.20px | Keep each phrase together |
| Lead and body | 21.60px and 19.30px | 17px and 17px | 45ch lead, 55 to 62ch prose caps, 46ch captions |
| Labels and navigation | 16px and 17px | 15px and 13.85px | Secondary hierarchy without a collapsed menu |

## 5. Placed assets

Each pair below lists the film and its JPEG poster. All paths begin at `/assets/`.

| Placement | Files |
|---|---|
| Cover | `couple-fog.mp4`, `couple-fog.jpg` |
| The problem | `desk-fog-loop.mp4`, `desk-fog-loop.jpg` |
| What it costs | `manifesto-hall-loop.mp4`, `manifesto-hall-loop.jpg` |
| The builds and the scan | `fog-story.mp4`, `fog-story.jpg` |
| RevAnew | `revanew-hero-1600x1000.jpg` |
| Reddit Growth Kit | `reddit-growth-kit-case-1600x900.png`, `builds/reddit-kit.mp4`, `builds/reddit-kit.jpg` |
| Production Hub | `production-hub-case-1600x900.png`, `builds/hub.mp4`, `builds/hub.jpg` |
| Showrunner Suite | Detail of `production-hub-case-1600x900.png` per manifest |
| Voice Sales Assistant | `voice-sales-assistant-capture-1600x720.jpg`, `builds/voice.mp4`, `builds/voice.jpg` |
| Body & Brain Reboot | `brainbodyreboot-capture-1600x900.jpg` |
| Prompting Circumstance | `prompting-circumstance-pencils-down-1080x1350.png` |
| Work with me | `erik-portrait.mp4`, `erik-portrait.jpg` |

The requested fog-story pair was absent from the checkout. I restored the originals from erikhbush.com. Their Git blob IDs match repository history, `b98cb5e7c9b26fdbde7922f3938f90ab2edbbf77` for the film and `f1d4130c3211086e5c378dcd9d265db1d1399bf2` for the poster. The source includes embedded titles and PROOF branding outside the selected interval. The page confines the playhead to clean footage and holds the poster during the first seek. No banned manifest files are used. No generated artwork or derived `playbill-*.mp4` or `playbill-*.webp` files remain.

## 6. Verification

The required check printed **PASS**. I served the repository root on loopback and ran the unmodified gate.

```sh
/root/.venv/rec/bin/python /root/.hermes/skills/pm-orchestrator/scripts/page_check.py http://127.0.0.1:4811/design-a/ /tmp/out r3
```

| View | Overflow | Widow findings | Console errors | Failed requests | Media |
|---|---|---:|---:|---:|---|
| 1440 × 900 | No | 0 | 0 | 0 | 7 images, 8 videos |
| 390 × 844 | No | 0 | 0 | 0 | 7 images, 8 videos |

The gate groups word rectangles by line using DOM Range after scrolling. It flags one-word final lines, single-word heading lines and dangling articles or short heading words. I also checked labels, footer wording and actions, plus reduced motion. Nonbreaking spaces bind articles and “I” to their following words and preserve complete phrases. No `br` tags are used.

- Compared the original and new HTML. All 374 whitespace-separated visible tokens, 14 headings, six section IDs and 18 anchor destinations match in order after whitespace normalization and the requested `../revanew/` to `/revanew` change. Both Work with me links still go to `https://www.linkedin.com/in/erik-h-bush/`.
- Reviewed scroll contact sheets, including intermediate transitions, the build list, the scan and the closing view. Tested keyboard focus, both navigation jumps and pause/resume. The initial local range test stuck at zero. Blob-backed seeking then reached 0, 3.8, 6.9, 8.5 and 12.95 seconds.
- Verified at a separate local release-root mount with the assets at `/assets/`. Tested JavaScript disabled and reduced motion. Reduced-motion visits requested zero MP4s. Switching motion off also detached loaded sources.
- Sampled composited backgrounds with the text hidden at five settled positions per target width. The lowest sampled contrast for the film text was about 5.1 to 1 on desktop and 6.1 to 1 on mobile. This samples specific frames. It does not certify every video frame.
- Also checked layouts at 320, 360, 768, 820, 844, 1024, 1280 and 1366px. The skill’s Node Chrome helper did not launch here. I used the supplied Python Playwright environment, installed Chromium and FFmpeg for direct visual checks. No npm installation was needed.

Verification was local in Chromium. Real iPhone decoding, Low Power Mode, live deployment and external destination behavior remain unverified. The static posters preserve the page if playback is unavailable.
