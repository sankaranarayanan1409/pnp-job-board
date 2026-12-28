# Eval report

Written by `npm run eval`. Do not edit by hand.

## Tuning set

Parser rules were changed to pass these, so read the numbers as optimistic.

| Case | Role count exact | Role fields | Basics | Education | Projects | Skills | Fully right |
| --- | --- | --- | --- | --- | --- | --- | --- |
| All | 29/30 | 97.1% | 100.0% | 98.9% | 100.0% | 100.0% | 26/30 |
| jake | 11/12 | 94.8% | 100.0% | 97.2% | 100.0% | 100.0% | 10/12 |
| several-roles | 9/9 | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 9/9 |
| odd-headings | 3/4 | 80.0% | 100.0% | 91.7% | - | 100.0% | 3/4 |
| renamed-company | 4/4 | 97.1% | 100.0% | 100.0% | 100.0% | 100.0% | 3/4 |
| two-column | 9/9 | 98.3% | 100.0% | 100.0% | 100.0% | 100.0% | 8/9 |
| overlap-internship-gap | 4/4 | 100.0% | 100.0% | 100.0% | - | 100.0% | 4/4 |
| docx | 9/9 | 99.0% | 100.0% | 100.0% | - | 100.0% | 8/9 |

Resumes with a mistake: jake-10, jake-11, two-09, docx-08.

## Held-out set

Not measured yet: no files in `eval/holdout/`. See the README there.
