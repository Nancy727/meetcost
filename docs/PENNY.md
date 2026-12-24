# Penny

Penny is a round gold coin with a face, two small arms and two small feet. She stands beside a glass jar and reacts to what a meeting costs. She is built from simple shapes in code, with no downloaded models.

## Tools
- three and @react-three/fiber for the 3D scene, gsap for movement. No physics library.
- Colours come from docs/DESIGN.md: gold coins, ink eyes, a pale mint jar rim, a cream background.

## The live meeting scene (PennyStage)
- One coin falls into the jar for each Rs 25 of cost. A small caption says "1 coin = Rs 25", using the rupee sign.
- The jar holds 60 coins. After that it stays full.
- Coins land in fixed places worked out in advance, so they pile up neatly and never pass through the glass.
- After a refresh, coins already earned are in the jar at once. Only new ones fall.

| Cost so far | Mood | Penny |
| --- | --- | --- |
| Below Rs 500 | Calm | Smiles, blinks, sways slowly |
| Rs 500 to Rs 1,499 | Worried | Raised brows, small frown, looks at the jar |
| Rs 1,500 or more | Panicking | Wide eyes, open mouth, arms up, quick shake |

| When the meeting ends | Penny |
| --- | --- |
| High rating | Jumps, with a short burst of confetti |
| Medium rating | Smiles and nods |
| Low rating | Falls asleep, with the caption "This could have been an email" |

## The dashboard
- A small Penny beside the heading waves once when the page opens.
- The four card numbers count up in under 1 second when they change. Screen readers hear only the final number.

## Rules
- The 3D code loads separately, after the page is usable. The timer, forms and buttons never wait for it.
- If 3D is not available or fails, show a flat drawing of Penny with the same mood. The page must never break.
- With "reduce motion" on, nothing falls, shakes or counts up. Penny's mood and the coins still change.
- Stop drawing when the tab is hidden, limit the pixel ratio to 2, and free the 3D memory when leaving the page.
- The scene is decoration, so it is hidden from screen readers. Everything it shows is also on the page as text.
- Mood, coin count and landing places are plain functions with tests.
