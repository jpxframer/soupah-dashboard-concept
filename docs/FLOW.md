# Flow

## The story

A family sees its net worth. One house has two values. Someone settles it and the total moves. A new statement arrives, one figure is hard to read, the app asks, and the total moves again.

## Screens

| Route | Design files | What it is |
|---|---|---|
| `/` | overview, value-updated | Overview |
| `/` with a panel | choose-a-value | Choose a value. Panel from the right on desktop and tablet, full screen on phone |
| `/changes` | what-changed | What moved net worth since October |
| `/add` | add-a-statement | Add a statement |
| `/add/check` | check-the-figures | Check the figures |
| `/review` | review-list | Review list |
| `/holdings` | holdings, statement-added | Holdings |
| `/?view=empty` | empty | Overview with no data |
| `/?view=loading` | loading | Overview while loading |

`overview-phone-menu` is the menu on phone and tablet.

## What each control does

**Everywhere**
- Family card (Soupah, Marlowe family): opens a small menu with Restart demo, See the empty state, See the loading state.
- Search (the sidebar field, the search button on phone and tablet, ⌘K and Ctrl K): opens a command menu. Actions: Add a statement, Find a holding, Choose a value for Harbour House (only while it is disputed), Restart demo. Pages: Overview, Holdings, Review list, What changed, Time to cash, Loans, Who owns what. Typing filters them and also lists matching holdings with their value; picking one opens Holdings with that name searched. Arrow keys move, Enter opens, Escape or a click outside closes and returns focus. On phone it is full screen with Cancel. In the empty state it never lists a Marlowe holding.
- Overview, Holdings: their pages. Statements: `/add`.
- Time to cash, Loans, Who owns what: go to the Overview and scroll to that card.
- Needs review heading: `/review`. Each item under it: `/review`, scrolled to that item.
- Settings: cut.
- Messages with Undo close when you go to another page, and by themselves after 8 seconds. The timer pauses only while a mouse is over the message, or while you are using the keyboard and focus is inside it. Focus the app moves into the message after a click or a tap does not pause it. If it closes with focus inside, focus moves to Choose a value if it is there, otherwise to the page title. A message that arrives with a page change, like Private funds on Holdings, gets its own 8 seconds there.

**Overview**
- "+£1.00m since October": `/changes`.
- Chart: hover, tap or focus a month to read its value.
- Add statement: `/add`. View all: `/holdings`. "3 things": `/review`.
- Choose a value: opens the panel.
- Add a valuation, Add a value: `/add?for=art` and `/add?for=boat`. See Add a statement.
- Date button: show it as plain text, not a button.

**Choose a value**
- Three options: Appraisal £8.20m, Lender valuation £7.40m, Leave it disputed. "What changes" updates as you pick.
- The button reads "Use £7.40m", "Use £8.20m" or "Leave as disputed".
- After saving, close the panel and show a message with Undo. Harbour House leaves the review list unless it was left disputed.
- The message has a second line in muted text, worked out from the state: "Net worth went from £137.00m to £136.20m". If net worth did not change, it says what did, for example "Status is now Estimated".
- On the Overview, the content scrolls smoothly to the top, then net worth counts from the old value to the new one over about 700ms. The chart's last point and the proven bar move with it. Undo does the same in reverse and stays at the top. With reduced motion, jump to the top and change the numbers at once. Screen readers hear only the final value. On other pages, nothing scrolls.
- Close with the X, Cancel, Escape or a click outside. Return focus to the button that opened it.
- The reason box is optional, up to 140 characters, and plain text only. It is kept for the session and shown on What changed, on the Harbour House card under "Chosen by Ruth, 3 Dec". The note under the box reads "Shown on What changed, next to your choice." Undo and Restart demo clear it.

**What changed**
- One bar per holding that moved, built from the state. The headline counts them.
- "Since October" is plain text. The Open buttons on the document cards are cut.
- A reason given with a choice shows under "Chosen by Ruth, 3 Dec": on the Harbour House document card with the lender value, or under Harbour House in "Did not move" when the appraisal was kept.

**Add a statement**
- Opened for a holding on the review list (`/add?for=art` or `/add?for=boat`), a note at the top says what that holding needs: "Art needs a new valuation" or "The sailing boat needs a value", then "This demo has one sample statement, and it is for Private funds. In the real product you would add the art valuation here." (or "the sailing boat's value"), with "Back to Review list". The sample statement still works below it. Any other value shows the normal page.
- Use the sample statement: starts the reading steps. Reading takes about 3 seconds and can be cancelled.
- Dropping or choosing a real file is cut, so the demo never touches anyone's documents. Keep the drop area look with one button. Its words say this: "Try it with a sample statement", and that the demo never opens files from your computer. No "Take a photo".
- Reading now only appears once reading starts. Each step shows as it finishes. Once read, Check the figures becomes the main button.
- Once added, the drop area says so and links to Holdings.
- Check the figures: `/add/check`.
- Once the statement is added, Private funds leaves Expected next and joins Added recently.
- When reading ends, "Checking that they add up" shows the amber mark with "1 to confirm", not a green tick, because one figure still needs confirming.

**Check the figures**
- Choosing a row highlights the same line on the page, and the other way round.
- £800,000: "Does not add up", a £100,000 gap, and Add stays off. Money returned and its line on the page turn red (#FBEAE7). They turn green only once the total adds up.
- £900,000: "All checked", and Add turns on.
- The two answers stay on screen, so the answer can be changed.
- Choosing a row or a line works by mouse, touch and keyboard.
- On phone, Cancel and Add to holdings sit in a bar fixed to the bottom, clear of a home bar, instead of at the top.
- "What this will change" comes from the current state, not fixed numbers.
- Add to holdings: goes to `/holdings` with the message "Private funds is now £32.10m", the net worth line under it, and Undo. The row shows "was £31.50m".
- If the statement was already added, `/add/check` says so and links to Holdings. If the sample statement has not been opened yet, it says so and offers "Use the sample statement".

**Review list**
- Choose a value opens the same panel. Add a valuation and Add a value go to `/add?for=art` and `/add?for=boat`.
- When only two items are left, the text and totals follow.
- Saving a value here does not scroll. The Harbour House card goes, and focus moves to the message, which has Undo.
- How much is in doubt: one block per item that has a value, each its true share of everything owned. The boat says Not counted.
- Settled recently: once a Harbour House value is chosen, it joins the top as "The lender value was chosen" or "The appraisal was kept", by Ruth, 3 Dec. Undo and Restart demo take it away.
- How old is each value: one row per counted value, the oldest first, with the three other properties as one row. A year fills 30% of the track. Green runs up to the limit, amber past it, and a black mark shows when a new one is needed. Less than a month old reads "Up to date".

**Holdings**
- Status filters, search and Kind or Owner grouping all work together. The bar, total and table follow.
- No match shows "No holding matches" with Clear.
- The bar: one block per counted holding, as wide as its true share of everything owned, coloured by status. The sailing boat has no block. Hover, focus or tap a block to read its name, value, share and status. Arrow keys, Home and End move between blocks. On touch, sliding a finger along the bar picks whatever block is under it, so thin blocks like Art are easy to reach. On phone the details always keep room for two lines, so tapping a block never moves the bar. Blocks the filter or search hides fade, and the label reads "Shown, of £146.00m owned" with the shown total.
- A status filter appears only while it has something in it, so Disputed goes once Harbour House is settled. Each shows its count.
- Search matches name, owner, source or kind as you type. Find a holding in the command menu opens Holdings with the search focused, also from Holdings itself.
- Each group row shows its subtotal. The subtotals add up to the total shown.
- Download saves the visible rows as a CSV file named with the date of the figures, holdings-2026-11-30.csv. It opens cleanly in Excel: the £ sign survives, dates read 2026-11-30, values are whole pounds, and the sailing boat says Not counted. Download is off when no rows show.
- Choose a value is not on the Harbour House row, because the design does not show it there. It stays on the Overview and the Review list.
- Add a holding: cut.

**Empty**
- `/?view=empty` turns the empty state on, and the plain Overview address turns it off. It is kept for the session beside the choices, so leaving it brings every choice back as it was. Restart demo clears it too.
- The Overview shows £– for every figure, never £0.00m. The sidebar has no counts and Needs review says "Nothing yet". Overview, Time to cash, Loans and Who owns what stay on the empty Overview.
- The sample statement belongs to the Marlowe family, so the drop area says so. Use the sample statement leaves the empty state and goes to `/add`. Back to the demo leaves it and shows the Overview. Enter a figure by hand: cut.
- Every other page shows what would be there, that this is the empty state, and Back to the demo. On Add a statement and Check the figures it says the sample is for the Marlowe family. No page shows a Marlowe figure.
- Browser Back from the empty Overview returns to the demo. Refresh keeps the empty state.

**Loading**
- Titles and buttons stay. Only figures become grey shapes. Sidebar counts stay hidden.
- Show it on its own view only. Don't add a fake delay to normal pages.
- From the family menu it lasts about 3 seconds, then the Overview replaces it at the plain address, so Back never returns into it. The shapes sit exactly where the figures go, so nothing moves when they arrive. Choices are untouched, and choosing it from the empty state ends in the demo.
- Screen readers hear "Loading the latest figures" once, then "Figures loaded".

**First load and refresh**
- The saved choices live in the browser, so the page stays hidden until they are applied. No wrong figure is ever shown.
