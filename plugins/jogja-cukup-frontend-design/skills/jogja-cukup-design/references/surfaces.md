# Guidance by surface

Dashboards and app screens follow what the product already does. There is no marketing page yet, so that section extends the identity; treat it as a starting point and revise it once a real page exists.

## Dashboards and data

Order: question, controls, answer in words, evidence, what it means, note on limits.

```
desktop                                phone
+--------+---------------------------+ +----------------+
| forest | Question as heading       | | tabs, scroll   |
| menu   | +---------+ Answer.       | | Question       |
|        | | inputs  | sentence      | | Answer.        |
| [tab]====| on panel| drawn object  | | drawn object   |
|        | +---------+ next step     | | inputs         |
| data   | Comparison across places  | | comparison     |
| status | Findings, note            | | findings       |
+--------+---------------------------+ +----------------+
```

- One question per page. A second question is a second page.
- Inputs update the answer at once, with no "Hitung" button. Start with a realistic default so the page is never blank.
- On phones the answer comes before the inputs.
- Let people compare with themselves: their district marked among five, their household on the staircase.
- Use a table when exact values matter more than the shape. Right-align numbers.
- Before choosing a line or bar, ask whether the statistic can be drawn as people, steps or shares. Keep the plain chart when it is clearer.
- Show data status, and mark any stored copy.

## Marketing pages

Job: get a resident to check their own situation. The primary action is "Cek penghasilanmu".

- **Open with the product.** Put a small working calculator or the staircase in the first screen, with one income already filled in and its verdict showing. Not a slogan over a gradient, and not a screenshot in a laptop frame.
- **Reverse the frame.** The forest gradient can fill the opening screen, with the white sheet carrying the calculator and rising into the page. Use the gradient once; the rest is white.
- **Follow with two or three real findings,** each a sentence with its figure, year and source, next to the drawing that shows it. Vary the layout to suit each drawing rather than repeating a card.
- **Earn trust with method.** Say where the figures come from, how forecasts were tested on past years, and what the tool cannot tell. This replaces testimonials and logo rows; never invent either.
- **One primary action,** worded the same each time. Secondary actions are text links.
- One motion moment at most: the person stepping to their stair on load.
- Type can go larger than in the app, using the verdict style for the opening line only.
- Link previews show the verdict or the question in Bricolage Grotesque on forest, with the logo, readable at thumbnail size.

## Product and app screens

- **Forms:** a visible label above each field, never only a placeholder. Group the inputs on one panel, one column. Show "Rp" as a fixed prefix, format thousands while typing, and use a numeric keyboard.
- **Money** gets a text field plus a slider and a few real presets, such as "Satu upah minimum 2027". Use a logarithmic slider when the range is wide.
- **Choices:** buttons for up to about six options, a select beyond that. Selected is forest with white text, and also `aria-pressed` or the matching role.
- **Buttons:** one forest button per area, quiet buttons for the rest. When a disabled button's reason is not obvious, say what is missing beside it.
- **Settings:** plain rows with a label, a short explanation and the control, split by thin rules. Not a grid of cards.
- **Errors** sit next to the field or area they concern and keep what the person entered.
- **Loading:** name what is being fetched ("Menghubungi BPS…") and keep showing stored data when there is some.
- **Confirm** only what cannot be undone. Otherwise act, then offer "Urungkan".
- **Motion** answers an action, in about .2 to .35 seconds: the tab slides, the bar grows, the person changes stairs.
- **Touch targets:** aim for 44px on phones. Some existing steppers are 34 to 40px, so enlarge them when you touch that code.
- **Privacy:** income is sensitive. Ask only for what the calculation needs. A custom income is written into the page address, so a shared link reveals it; say so next to the share button.
