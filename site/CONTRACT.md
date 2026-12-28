# Alum Gever: contract between UI (index.html, styles.css, app.js) and logic (catalog.js, engine.js)
Plain scripts, no build. Load order: catalog.js, engine.js, app.js. All lengths mm, integers unless stated. UI Hebrew, RTL; numbers LTR.

## window.AG_CATALOG
categories: [{id, he, desc}]
items: [{id, cat, code|null, he, desc, dims|null, barLen|null, img|null, draw, verified:boolean}]
  draw = key of a drawing the UI renders in SVG, tinted with the chosen colour:
  sliding, casement, tilt, fixed, door, shower-front, shower-corner, shower-walkin, pergola, railing, shutter, screen, kitchen, facade, profile-frame, profile-sash, profile-mullion, profile-bead, profile-track, profile-tube, profile-angle, profile-u, handle, roller, seal
  verified=false means a generic item not from the supplier; UI shows a small "דוגמה" tag.
colors: [{id, ral|null, he, hex, finish}]
systems: [{id, he, kind, draw, panels:[allowed numbers], defaultPanels, params:[{key, he, value, min, max, step, unit}], verified:boolean}]
The items/colors/systems lists WILL be replaced and grow (maybe hundreds): render generically, with search and category filter.

## window.AGEngine (pure)
calc({systemId, w, h, qty, panels, params:{key:value}}) ->
 {ok, errors:[he], warnings:[he],
  cuts:[{id, profile, he, len, qty, angle:'45/45'|'90/90', pos:'top'|'bottom'|'side'|'mid'|'sash-h'|'sash-v'}],
  glass:[{he,w,h,qty,area}], hardware:[{he,qty,unit}],
  panels:[{x,y,w,h,opens:'left'|'right'|'fixed'}]  // drawing geometry in mm, relative to outer frame
  outer:{w,h}, area}
optimize(cuts, {barLen, kerf, trim}) ->
 [{profile, he, barLen, bars:[{pieces:[{id,len}], used, waste}], unplaced:[{id,len}], totalWastePct}]
price(result, plan, {barPrice, glassPerM2, hardware, labour, marginPct, vatPct}) -> {materials,labour,margin,net,vat,total}
measurePhoto({ref:[4 {x,y}], refW, refH, target:[4 {x,y}], imgW, imgH}) -> {ok, w, h, errMm, errors:[he]}
  points in image pixels, clockwise from top-left; ref lies in the SAME plane as the opening

Update: names are [he, ar, en] arrays in `name`/`desc`; colors have popular, fam, family.
