# Design rules

Simple, neat and full of real data. Neutral greys, one green, plain words. No tinted backgrounds and no gradients behind content.

## Colours

| Name | Hex | Use |
|---|---|---|
| Brand | #0B3C2B | Main button, chart line, bars, selected outline |
| Brand hover | #14503A | Main button on hover |
| Brand soft | #DDEFE4 | Highlighted line in a document |
| Page | #FAFAFA | Behind everything, drop area |
| Surface | #FFFFFF | Main panel, cards |
| Fill | #F3F3F3 | Search, counts, bar tracks |
| Fill soft | #F7F7F7 | Document blocks, group rows |
| Line | #ECECEC | Borders and dividers |
| Text | #121212 | Main text |
| Text strong | #282828 | Buttons, menu items |
| Text muted | #707070 | Secondary text |
| Up | #0B6E3D | Increases, ticks |

| Status | Text | Background | Square |
|---|---|---|---|
| Verified | #0B6E3D | #E6F4EC | #0B3C2B |
| Estimated | #555555 | #F3F3F3 | #BDBDBD |
| Disputed | #A93226 | #FBEAE7 | #B3382C |
| Out of date | #855600 | #FBF1DC | #E0A93B |

Colour never works alone. Every status also has its word.

The design files use a few greys that are not in these tables. Don't add them. Use these instead:

| In the design files | Use | Where |
|---|---|---|
| #CFCFCF | #BDBDBD | Dashed border of the drop area |
| #5F5F5F | #555555 | Text on the filter buttons |
| #EDEDED | #ECECEC | Loading shapes |
| #F6F6F6 | #F7F7F7 | Loading shapes |
| #E4E4E4, #E6E6E6 | #ECECEC | Borders |

The loading shimmer is allowed. It is the only gradient besides the secondary button. It runs from #ECECEC to #F7F7F7 and stands still with reduced motion. Each shape takes exactly the space of the figure it stands for, and keeps the rounding of a pill or a bar.

On the empty Overview, £– uses #BDBDBD, not the design file's #B5B5B5.

In Choose a value, the stretch between the two dots is #B3382C at 40% opacity.

In Holdings, the No value square uses #ECECEC, not the design file's #E9E9E9.

On the Review list, the grey part of the How much is in doubt bar uses Fill #F3F3F3, like every bar track, not the design file's #E9E9E9.

In "How much is proven", a status with nothing in it keeps its row but shows "None" in muted text, with no percentage, and is left out of the coloured bar. Never show £0.00m or 0%.

## Type

- Sora Light 300 for big figures only: 32px, line height 1.15, spacing −4.5%. 24px on phone.
- Geist for everything else, tabular numbers on.
- Page title 18 Medium. Card title 16 Semibold. Body 14 Regular. Body strong 14 Medium. Small 13 Regular. Count 12 Medium. Letter spacing about −1%, titles and buttons −2%.

## Shape and spacing

- Main panel: 24px radius, 12px from the window edge, 1px line.
- Cards: 16px radius, 20px padding (16 on phone), 1px line, no shadow. 12px between cards, 16px between rows.
- Panel header: 18px by 28px. Panel body: 24px by 28px.
- Table rows: 13px above and below, 1px line between.
- Status pill: 4px by 10px, fully round, 13 Medium.

## Buttons

10px radius, 14 Medium, 36px high on desktop and 44px on tablet and phone.
- Main: brand green, white text, soft inner highlight and a small shadow. One per view.
- Secondary: white to #F7F7F7, 1px line, 1px shadow.
- Off: #F3F3F3 with #707070 text.

Exact shadows are in the `.btn`, `.pri` and `.sec` rules of any design file.

## Layout

- Sidebar 264px on desktop: family card, search, menu, Needs review, user at the bottom. The active item is a white card with a bold icon.
- The family card opens a small menu: white, 14px radius, 6px padding, the toast shadow with a #ECECEC line, rows 38px high (44px on tablet and phone) that turn #F3F3F3 on hover.
- Above 900px the page header stays still. The white panel fills the window height with its 24px radius and the 12px gap around it, and only the area under the header line scrolls, inside the panel. The header keeps its solid white background and line, with no blur, shadow or tint. The scrollbar is thin, #BDBDBD on a clear track, and its space is always kept so nothing shifts sideways. The sidebar stays still and only scrolls itself if the window is too short for it. Links to a card land with the card's title fully visible below the header. A new page starts at the top, and Back returns to where you were. At 900px and below the whole page scrolls, but the top bar (family card, search and menu) stays still at the top, on the Page colour with no line, blur, shadow or tint. The page title, its buttons and the content scroll under it. Links to a card, and keyboard focus, stop below the top bar.
- Messages: 480px wide above 900px, so "Net worth went from £137.00m to £136.20m" fits on one line. Above 900px they sit 12px under the page header line, so they never cover the header buttons. At 900px and below they sit at the bottom, clear of a home bar.
- On phone, a page's pair of buttons can move to a white bar fixed to the bottom, with a #ECECEC line above it, and the content gets room so nothing hides behind it.
- The search shortcut reads "⌘K" on a Mac and "Ctrl K" everywhere else.
- The command menu: white, 24px radius, 620px wide, 120px from the top, the panel's shadow over the dimmed page. A 60px search row with an Esc key, group labels in small muted capitals, rows 44px high that turn #F3F3F3 when chosen, and a #F7F7F7 footer with "↑↓ to move" and "Enter to open". At 560px and below it fills the screen, Cancel in brand green replaces Esc, and there is no footer.
- 1180px and below: four stat cards become two by two, side by side cards stack.
- 900px and below: the sidebar becomes a top bar with the family card, search and menu. Source and date move under the holding name.
- 560px and below: one column, full width buttons, status under each holding, Needs review above Holdings, side panels go full screen.

## Icons

Vuesax only, 18px. Linear by default, Bold for the active menu item and for ticks. The family card uses the Vuesax down arrow at 16px in #707070, not the up and down arrow in the design files.

## Motion

Short and calm, and off for people who ask for reduced motion. Panels slide in over 200ms, messages fade in over 160ms. When a saved choice changes net worth on the Overview, the figures count to the new value over about 700ms, after the content has scrolled to the top.

## Words

Plain English, short, no jargon and no dashes. "Time to cash", not liquidity. "Out of date", not stale.
