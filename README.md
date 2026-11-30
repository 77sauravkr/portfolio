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

Deploy on Vercel and set `MONGODB_URI` (Production). Messages are stored in the `portfolio.messages` collection.
Without the variable the form offers to send an email instead.

Content lives in `src/data.ts`; design rules in `design.md`.
