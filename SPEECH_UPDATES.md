# 30 November 2026 — Practice for working conversations

The existing vocabulary course, reading, negotiation scenarios and storage keys remain in place. `practice.html` adds a separate practice flow with its own `rukovoditel-practice-v1` key.

- Six skills, twelve situations and a follow-up objection for each situation.
- Independent first response before criteria and optional model answer.
- Specific rule-based observations (vague wording, verbosity, unsupported numbers), explicitly distinguished from semantic assessment.
- Revision, task-specific self-checks, side-by-side history and optional audio clips via the existing voice module.
- Three-scenario daily plan in Moscow time, prioritising self-identified gaps and less-practised scenarios.
- Personal work-message practice, draft recovery, text report and JSON backup. Audio remains in IndexedDB and is not included in these exports.
- Existing course now counts retention evidence only at or after the scheduled interval. Early practice does not increase the retention counter or move the due date. Historical attempts, course levels, coins and purchases remain intact; `verifiedRecalls` starts with new evidence.
- Explicit input normalisation accepts typographic dashes and spelling variants without fuzzy matching of unrelated terms.
- Service-worker cache includes the new screens. GitHub checks now target the current speech app rather than the CRM interface that it replaced earlier.

Validation:

```
node tests/speech-shell.cjs
node --test tests/speech-learning.cjs
npm install --no-save --ignore-scripts --no-audit --no-fund happy-dom@15.11.7
node tests/speech-ui.mjs
```

UI tests exercise drafts, reload, criteria, revision, follow-up, reports, escaping, existing progress, storage quota failure and corrupt-data protection. These DOM tests do not validate real microphone permissions, speech-recognition accuracy or rendered layout.
