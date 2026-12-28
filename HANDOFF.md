# Alum Gever: handoff from the cloud session (stopped 2026-12-28 at the user's request)

## What the user asked for
One premium, industrial-looking website for his first client, the aluminium fabricator אלום גבר (0522323241), built around the supplied logo (site/assets/logo.jpg):
- detailed personal catalogue (windows, showers, profiles...), taking "all profiles" from https://www.leshem-m.co.il, with the RAL colours from https://www.leshem-m.co.il/wp-content/uploads/2021/06/LSMRALbig.jpg
- calculator: type an opening (e.g. 200*180) and get exact cut lengths, how much to cut and how much material is needed
- measuring with the iPhone camera
- "something like" https://aluworksapp.com/#/quote/8sLMH25708HJbtK7FQEd7zEgHxO0YbLf and https://www.instagram.com/reel/DfMM6S8AwUF/
- at the end the customer chooses what they like; everything fixed in place and easy to use
- Arabic / Hebrew / English; a search bar for everything
- marketing video touring the site ("our work, me & you"), creative, with chill house music
- he asked for Fable 5.2 for the design, and for subagents and skills to be used

## Done (site/, plain files, no build; open through a local web server)
Home, catalogue (27 items), 215 RAL Classic colours with live preview, photo and tape measuring, cutting (list, bars to buy, bar plan, glass, hardware, price), choices + quote + WhatsApp, three languages, global search (also "200x180"), light/dark. State is in localStorage only.
Logic tests passed (`node tests/test.js`). `tests/ui.js` needs Playwright; its last run had no script errors, page overflow or missing translations.

## Not done / facts to know
- NOT published anywhere, NOT pushed to any repo.
- Leshem, AluWorks and Instagram were blocked by the cloud network and were never opened. So all catalogue items and deductions are generic samples marked "דוגמה". Search results show Leshem (ל.ש.מ מתכות) as a street-furniture and metalwork company; no window or shower profile catalogue turned up. Check the site itself.
- The colours come from the npm package ral-colors (MIT), not from the linked chart.
- Fable 5.2 failed: the account needs usage credits for it. The design was made with Opus instead.
- iPhone Safari gives web pages no live AR measuring, so a photo with an A4 sheet is used. Simulated error is about 1.5 to 3 cm; never tested on a real iPhone. A tape must confirm.
- Video: video/film.html + render.js + music.py (original synthesised music, music.wav is ready). Only still frames were checked; the full film was NOT rendered and the music was NOT listened to. Render, then mux:
  `node render.js wide out-wide && ffmpeg -framerate 30 -i out-wide/%05d.jpg -i music.wav -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest tour-4k.mp4` (same with `tall` for a 1080x1920 reel). Needs Playwright and ffmpeg.
- github.com/issajber30-arch/alum-gever is PUBLIC (seen 2026-12-28). Another session had described it as private.

## Review findings, reported by a review agent, NOT fixed yet (fix before anyone cuts metal)
Cutting, engine.js
1. Casement/fixed: beads and glass cannot both fit. Horizontal bead should be iW + 2*bead, vertical iH; require rebate < bead.
2. Leftover per bar ignores kerf and trims (230 shown, about 178 usable). Add `left` = room - sum - kerf*pieces and show that.
3. Pieces longer than the bar are missing from the copied list and the price. Warn in cutText; leave price blank when anything is unplaced.
4. 4-panel sliding arrows wrong: should be right, left, right, left.
5. 4-panel sliding: no centre meeting profile, one handle for two centre leaves. Confirm with the fabricator.
6. Shower glass has no bite into the wall profile. Add a parameter, glass only.
7. 45° cuts use kerf*√2 along the bar.
8. Round hardware quantities (32.099999...).
App, app.js
9. Enter in width/height changes the colour: colour dots need type="button".
10. Undo of settings reset can hit the wrong system: capture the system id.
11. Changing a line's size keeps its old price: clear it.
12. Typed tape measurements are lost when the reference sheet or language changes.
13. Single hinged door opens as 2 panels: needs 1.
14. Phone 00972... becomes 9720972...: strip the leading 00.
15. Changing unit/system closes the open settings and price sections.
Wording (Arabic should be confirmed by a local fabricator)
- Hebrew home text: מדויקת -> מפורטת (app.js and the i18n.js key)
- برواز زجاج -> باركلوز; كابينة/كبائن حمّام -> كابينة/كبائن دوش; بمقبض ألمنيوم (railing) -> مع كوبستة ألمنيوم; نافذة قلّاب ومفصلي -> نافذة قلّابة ومفصلية

## Suggested next steps
Fix the list above, open the Leshem site and load real items, get the client's real profile deductions, render the video, then publish.
