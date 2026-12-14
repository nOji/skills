# Author a questionnaire

Pass one JSON object to the CLI.
For example, from a shell with `ASK` pointing at the installed script:

```sh
node "$ASK" validate - <<'DECK'
{
  "title": "A late delivery",
  "questions": [{
    "id": "delivery",
    "title": "The parcel arrived a day late",
    "context": "Imagine a shopper paid extra for next-day shipping. The parcel arrived on the second day.",
    "prompt": "As a rule, what should we refund when we miss the deadline?",
    "kind": "single",
    "options": ["The extra fee", "All shipping costs", "Decide case by case"],
    "details": "Standard delivery costs $4 in this example. Next-day delivery adds $6."
  }]
}
DECK
```

A useful edit turns “Should subsequent mutations invalidate approval metadata?” into “Sam corrected a name after approval. Which changes should require another review?”
Keep implementation terms when the respondent actually needs them.
Do not invent product behavior, business policies or the owner's position.

## Deck

- `title` and a nonempty `questions` array are required.
  Use optional `by` only for an approved requester name.
- `intro` is optional shared context shown before the first question.
  Respondents can reopen it from any question or the review screen without leaving their place.
  Leave it out when one slide does the job.
- Set `lang` to a language tag and `strings` to the translated interface labels from [the English dictionary](../app/language.mjs).
  Translate all questions, options, descriptions and follow-ups too.
  Use `dir: "rtl"` or `"ltr"` for explicit direction.
  Arabic, Hebrew, Persian and Urdu default to RTL.
- Every slide needs a stable `id` (start with a letter, then letters, numbers, underscores or hyphens, at most 64 characters), `prompt` and `kind`.
  Optional `title`, `context` and collapsed `details` are available.
  Avoid repeating the title as the question.
- `intro`, `context` and `details` accept plain text or a sequence of blocks.
  Text blocks are literal strings with line breaks.
  Other blocks are objects such as `{"list":["First","Second"]}`, `{"callout":"A key distinction"}`, `{"table":[["Plan","Cost"],["Basic","$12"]]}` or `{"image":"sample.png","alt":"Short description","caption":"Optional caption"}`.
- Images use local PNG, JPEG, GIF or WebP files up to 20 MB.
  Paths resolve from the input file's directory or the working directory for stdin.
  Assets are copied privately and only their content IDs appear in the deck.
  Check for private details, including embedded metadata, before sharing.
- Optional `when: {"id":"earlier","equals":"Full refund"}` shows this slide only for a matching choice on a previous single, comparison or multiple-choice slide.
  Hidden answers remain in the draft but are excluded from submission.
  Changing a parent choice can change the total question count.

## Controls

Use option strings or objects like `{"label":"Until dispatch","detail":"After that, contact support."}`.
Option labels must be unique.
An option may also have an `image` path and should be understandable from its label and description.

| Kind | Configuration |
| --- | --- |
| `single`, `multi` | `options` for one or more selections |
| `compare` | `options` presented as cards with optional images |
| `text`, `long` | Short or multiline response |
| `number`, `currency`, `percent` | Optional `min`, `max`, `step`, `unit`. Specify the currency. Percent defaults to 0–100 |
| `date` | Calendar day |
| `range` | Lower and upper numeric values with optional bounds, step and unit |
| `rating` | `max` from 2 to 10, default 5. Explain the ends of the scale |
| `ranking` | `options` to put in priority order |
| `matrix` | `rows` of labels and shared `options`, one response per row |
| `fields` | `fields` array of related input labels |
| `files` | Request supporting files directly |
| `custom` | Isolated agent-authored `html` for unusual interactions |

Every question supports comments, multiple attachments, an alternative response, inability to answer and clarification.
The confirmation step requires a response or explicit decline for every visible question.
There is no editorial limit on respondent writing.
The transport bounds individual JSON requests to 8 MiB and transfers attachments separately.

## Custom interaction

Prefer standard controls.
For exceptional tasks, supply a self-contained HTML fragment with inline styles and scripts in `html`.
It runs inside a sandboxed frame with no same-origin access, external resources, form submissions or network APIs.
Use the inherited document language, direction and color scheme.
Work on narrow screens and support keyboard use.

- Restore the previous answer from `window.askOut.value` (string or null).
- Call `window.askOut.answer("readable result")` on changes.
  Only this slide's text response is returned.
  Keep it below 500,000 characters.
- Treat the saved value as untrusted text.
  Use `textContent` or form values, never interpolated markup or code.
  Never embed credentials, external links, navigation, remote dependencies or respondent-provided HTML.

## Ready-to-use examples

- [Design feedback](../examples/design.json)
- [Short business decision](../examples/policy.json)
- [Technical issue translated for a nontechnical respondent](../examples/approval.json)
- [Visual comparison](../examples/comparison.json)
- [Conditional questions](../examples/branching.json)
- [Numeric, ranking, matrix and file controls](../examples/controls.json)
- [Interactive pricing calculator](../examples/interactive.json)
- [Brazilian Portuguese](../examples/pt-BR.json)

Use the original example file path when validating a deck with relative image references.
