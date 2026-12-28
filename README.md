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
npm run eval     # scores the parser on 30 made-up resumes
npm run dev      # the web app
```

Only made-up resumes go in this repo. To try your own, put it in `local-samples/` (git-ignored).

## Deploy

The web app is a static site with no backend. `vercel.json` has the settings: import this repo in Vercel and
it builds `apps/web`. Nothing needs to be configured, and there are no secrets.
