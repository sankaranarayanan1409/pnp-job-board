# Held-out set

The 30 resumes in `eval/fixtures/` are the tuning set: parser rules get changed to make them pass, so their
score says little about other resumes. This set is the check on that.

1. For each entry in `answers.ts`, type the resume by hand in Word, Google Docs or Overleaf. Use a different
   template for each, ideally one someone else designed. Only the fake data in that entry.
2. Save it here as `<id>.pdf` or `<id>.docx`, for example `holdout-01.pdf`.
3. Run `npm run eval`. These are scored in their own table.

Do not change the parser because of a result here. If you do, that resume is no longer held out: move it to
the tuning set and write a new one.
