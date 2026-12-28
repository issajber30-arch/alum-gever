# Series and quotes: data contract (engine, server, UI, PDF)

All lengths are in mm inside data, and the UI shows cm where the owner types cm.
Text the owner types is plain text. Render it with `esc()`/`textContent`, never as HTML.

## Series (owner's own profile system + deductions, private)
```js
{
  id: "s-7000-2",            // server-made: "s-" + [a-z0-9-]{1,40}
  name: "7000",              // 1–40 chars
  supplier: "קליל",          // 0–60 chars
  kind: "sliding",           // sliding | casement | fixed | door | tilt | shower
  tracks: 2,                 // sliding only: 2 | 2.5 | 3 | 4 | 5, else null
  panels: [2, 3, 4],         // allowed panel counts, integers 1..8, unique, 1..8 entries
  verified: false,           // owner ticks after cutting one real unit
  profiles: [                // 0..60: the real profiles of this series
    { code: "7001",          // 1–20 chars [A-Za-z0-9 ./-], unique within the series
      name: "משקוף",         // 1–60
      barLen: 6000,          // stock bar length, mm, 1000..7500 (used by optimize() per profile; default 6000)
      img: "abcd1234…"|null, // media key of a cross-section photo the owner uploaded (POST /api/owner/upload-item-photo)
      public: true }         // show in the public catalogue and in client PDFs
  ],
  parts: [                   // 1..40 rows; each becomes one cut line
    { name: "משקוף עליון", code: "7001", base: "W", mode: "sub", ded: 10, per: "1", angle: "45" }
  ],
  glass: [                   // 0..10 rows; each becomes one glass line
    { name: "זכוכית כנף", w: { base: "W", mode: "subdiv", ded: 120 }, h: { base: "H", mode: "sub", ded: 140 }, per: "n" }
  ],
  hardware: [                // 0..20 rows
    { name: "גלגלים", qty: 2, per: "n", unit: "pcs" }
  ],
  notes: ""                  // 0..1000 chars
}
```
Row fields:
- `base`: "W" or "H". The **opening** width or height in mm, as typed (the unit's outer size), with no extra gap applied.
- `mode` sets how the length L is computed (`b` = base, `n` = panels, `d` = ded in mm, signed, -1000..1000):
  - `"sub"`: L = b − d
  - `"subdiv"`: L = (b − d) / n
  - `"divsub"`: L = b / n − d
- `per`: how many pieces per unit. `"1"`, `"2"`, `"3"`, `"4"` = fixed count; `"n"` = panels; `"2n"` = 2 × panels; `"n-1"` = panels − 1 (row skipped when 0).
- `code` on a part row should match a `profiles[].code`. The part then uses that profile's `barLen` in the cut plan, and the profile name in lists.
- `angle`: "45" or "90". It maps to the engine's cut angle string "45/45" or "90/90".
- hardware `per`: "1" (qty per unit) or "n" (qty per panel); `unit`: "pcs" | "m".

## Engine: `AGEngine.calcSeries(series, { w, h, panels, qty })`
- w and h are the opening in mm, qty is units (1..999), and panels must be in `series.panels`.
- It returns the same shape as `calc()`: `{ ok, errors, warnings, cuts, glass, hardware, panels: [], outer: {w,h}, area }`.
  - `cuts[i]` = `{ id, profile: code || name, he: name, len, qty, angle: "45/45"|"90/90", pos: "p<i>" }`, with `len = floor(L + 1e-9)` (whole mm, never longer).
  - `glass[i]` = `{ he: name, w: floor, h: floor, qty, area }` (the same as `pane()` today).
- Errors: a computed length ≤ 0 or > 20000, NaN, w or h out of 1..20000, panels not allowed, or qty not an integer 1..999. A part row with `per` resolving to 0 is skipped, not an error.
- Warnings: `!verified` gives "סדרה לא מאומתת: יש לחתוך יחידה אחת ולבדוק לפני עבודה מלאה."
- `optimize()` and `price()` take the result unchanged.

## Quote
```js
{
  id, number: "2027-0012",   // server-made, sequential per calendar year (Asia/Jerusalem), unique
  status: "draft",           // draft | sent | approved
  lang: "he",                // he | ar | en: language of the PDF
  client: { name, phone, address },   // 0–120, 0–30, 0–200 chars
  title: "כתב כמויות לעבודות אלומיניום", // 0–80, default per language
  subtitle: "בקשה להצעת מחיר",           // 0–80 (or "הצעת מחיר")
  color: "צבע איירון - גוון לבחירה",    // 0–80 chars, free text line under the subtitle
  notes: "כל המידות בסנטימטרים. תוספת 30 בגובה היא עבור ארגז התריס.", // 0–1000, line above the table
  terms: ["המחירים כוללים מדידה, ייצור, הובלה, הרכבה וזגוג", "…"],   // 0..20 numbered "הערות:" after the table, each 0–300
  showPrices: true, vatPct: 18,          // vat 0..50
  lines: [                   // 1..60
    { loc: "סלון",            // 0–120, may contain line breaks (shown multi-line, e.g. "חדרים\nרטובים\nקרקע")
      itemNo: "1",           // מס׳ פרט, 0–10, default = row number
      seriesId: "s-…"|null, seriesName: "7100",   // free text shown in סדרה (e.g. "7100", "4100", "תריס הזזה", "כללי")
      kind: "sliding",       // sliding | casement | fixed | door | tilt | shower | shutter (sliding shutter leaves) | special (no drawing, no sizes)
      panels: 4, tracks: 2,
      fixedBottom: 0,        // tilt/casement: height of a fixed lower panel, mm (0 = none)
      w: 4300, h: 2300,      // opening, mm (null for kind "special": the size cells stay empty)
      box: 300,              // roller-shutter box height added on top, mm (0 = none)
      net: true, meeting: true, glass: "טריפלקס שקוף 4+4", shutter: "תריס גלגלה - תריס אור F.IRON 61", motor: true, boxType: "OPEN ART",
      desc: "…",             // final description text (auto-written, then editable), 0–600
      qty: 1, price: 0 }     // price per unit, ILS, 0..1e7
  ]
}
```

## Drawing: `elevation(spec, opts)` in draw.js
- `spec` = `{ kind, panels, tracks, w, h, box, net, meeting, fixedBottom }`, all sizes in mm. For kind "special" there is no drawing (empty string).
- `opts` = `{ unit: "cm", lang }`.
- It returns a self-contained black-on-white SVG string, scaled to fit, with dimension lines for W and H in cm. When `box > 0` the H label reads "230 + 30".

## Document layout (match the owner's example, `כתב כמויות אלומיניום - ללא מחירים.pdf`)
- A4 portrait. Every page repeats: the page number "x / y" (top-left), the title (bold, centred), the subtitle, the colour line and the notes line, then the table header.
- Table columns, right to left in Hebrew: מס׳ | מס׳ פרט / מיקום | סדרה | (drawing under the series/location cells in the same row) | תאור | גובה ס״מ | רוחב ס״מ | כמות, then מחיר ליחידה | סה״כ when `showPrices`.
- About 4 rows per page; a row is never split across pages.
- Height shows `h/10` and, when box>0, a second line "+box/10" (e.g. 230 / +30). Kind "special" leaves the drawing and size cells empty.
- After the last row: totals (when `showPrices`), then the "הערות:" numbered `terms`, then the signature line.

## Profiles in public and in the PDF
- `GET /api/catalog` adds `profiles: [{ series: name, supplier, code, name, img }]` built from the profiles with `public: true` only. It **never** includes parts, deductions, glass or hardware rows.
- In the PDF, after the table and before "הערות:", a section "פרופילים" lists the public profiles of every series used in the quote: code, name, series and the cross-section photo, in a grid of 4–6 per row.
