# Interview Drill

A free AI mock interviewer that runs entirely in your browser. It asks real interview questions, listens to your spoken answer through your microphone, grades it on a structured rubric, and tells you exactly what to fix — then hands you a full session report.

**Live app:** https://upscaspirant2027.github.io/interview-drill/

## Why

Mock interviews are one of the most expensive parts of interview prep — coaching sessions cost real money and most free tools just show you a static list of questions. Interview Drill is the practice loop: ask → listen → score → coach, repeatable, free, no account.

## What it does

- **Three tracks** — job interviews, HR & behavioral, and UPSC / civil-services personality-test style questions (India's civil services interview).
- **Speaks and listens** — questions are read aloud with the browser's speech synthesis; you answer out loud via the Web Speech API (Chrome), or type.
- **Grades like an interviewer** — with a Gemini API key, each answer is scored 1–10 on structure, specificity and delivery, with "what worked / what to fix / a model answer sketch" feedback and a per-question report at the end.
- **Fully usable without any key** — built-in question banks and a rule-based scorer (length, filler-word ratio, answer structure, use of specifics) mean the whole loop works offline-first.
- **Private by design** — the API key, if you add one, stays in your browser's localStorage. No server, no account, no tracking.

## Run it

It's a static site. Serve the folder with any static server, or open `index.html` after cloning:

```bash
git clone https://github.com/upscaspirant2027/interview-drill
cd interview-drill
python3 -m http.server 8000   # then open http://localhost:8000
```

Optional AI mode: paste a Gemini API key (free tier works) into the setup screen's collapsible section.

## Stack

Vanilla HTML/CSS/JS. No frameworks, no build step, no backend — everything happens in the page.

## License

MIT
