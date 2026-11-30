# Sourav Kumar — portfolio

**Live:** https://souravkrr.vercel.app

React, TypeScript and Vite, with one Vercel serverless function that saves contact messages to MongoDB Atlas.

- `/` portfolio
- `/drowsiness` webcam drowsiness and yawn alert, running in the browser with MediaPipe
- `/api/contact` contact form endpoint

## Run

```bash
npm install
npm run dev
```

`npm test` runs the unit tests and `npm run build` type checks and builds. The contact function needs Vercel (`vercel dev`) to run locally.

## Deploy

Deploy on Vercel and set these Production variables. Either one is enough for the form to work.

- `RESEND_API_KEY`: emails each message to you through [Resend](https://resend.com). `CONTACT_TO` overrides the address.
- `CALLMEBOT_APIKEY` (optional): a WhatsApp nudge through [CallMeBot](https://www.callmebot.com) when a message arrives. It contains no visitor details. `WHATSAPP_PHONE` overrides the number.
- `MONGODB_URI`: stores messages in the `portfolio.messages` collection.

With neither, the form offers to send an email instead.

## Live numbers

`/api/stats` reads the public LeetCode, Take U Forward, GeeksforGeeks, Code360 and GitHub profiles. Vercel's CDN keeps the
answer for six hours, so changes show up the same day without a deploy. If a site cannot be read, the page shows the
values in `src/stats-snapshot.json`; refresh them with `npm run snapshot`. `GITHUB_TOKEN` is optional and only raises
GitHub's rate limit. LinkedIn and Naukri have no public source and are written by hand.

Content lives in `src/data.ts`; design rules in `design.md`.
