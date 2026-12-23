# MeetCost design guide

Soft and playful, but quick to use. Penny, a friendly coin, is the mascot. She is added after the screens work.

## Colours
| Name | Value | Use |
| --- | --- | --- |
| Cream | #FFF8EA | Page background |
| White | #FFFFFF | Cards |
| Ink | #2B2A33 | Main text |
| Muted ink | #625F6D | Secondary text |
| Gold | #F5B82E | Main buttons (with ink text), coins, running cost |
| Mint | #1B7A5A | Savings, High rating, links |
| Pale mint | #DDF3EA | Mint backgrounds |
| Coral | #B93B27 | Errors, Low rating, delete |
| Pale coral | #FCE4DF | Coral backgrounds |
| Line | #EBDFC6 | Borders |

## Type and shape
- Headings and large numbers: Fredoka. Everything else: Nunito. Install both with Fontsource.
- Numbers use tabular figures, so they do not jump while counting.
- Cards: 20px corners, 1px Line border, 24px padding, no heavy shadows. Buttons: 14px corners, at least 44px tall.
- Layout: at most 1100px wide, one column on phones.

## Screens
- **Dashboard (/)**: four number cards, department filter, meeting list.
- **New meeting (/new)**: a choice of "Start live" or "Log past meeting", then the form.
- **Live meeting (/live/:id)**: large running cost, elapsed time and End meeting. Leave a panel for Penny and the jar.

## Rules
- Money: Indian format, such as ₹2,925.00.
- Ratings show words as well as colour.
- Every input has a visible label. Errors appear under the field they belong to.
- Everything works with a keyboard, and focus is easy to see.
- Animations respect the "reduce motion" setting and never delay a click or typing.
- Friendly, short wording. Example of an empty list: "No meetings yet. Your wallet is safe."
