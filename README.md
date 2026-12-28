# pnp-job-board
Plug and play job boards. A single application that companies can use to come up with their own job boards, cheaper alternative to using external job boards.

Blog: https://pnp-job-board.blogspot.com/

## Development

The first piece of the candidate side is a resume parser that runs in the browser. It turns a PDF or DOCX
resume into a portable candidate package. Resumes never leave the device.

```sh
npm ci
npx playwright install chromium   # once, to render the test resumes
npm run typecheck
npm test
```

Only made-up resumes go in this repo. To try your own, put it in `local-samples/` (git-ignored).
