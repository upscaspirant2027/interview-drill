# Devpost entry copy — Interview Drill (ForgeHacks December 2026 + Syntax Hacks)

## Project name
Interview Drill

## Tagline (max 100 chars)
Free AI mock interviews in your browser. Voice in, instant scored feedback, no sign-up.

## elevator-pitch / One-liner
A free mock interviewer that asks real questions out loud, listens to your spoken or typed
answers, and scores every answer with concrete fixes — no account, no install, no API key.

## About the project
Interview prep is mostly passive: people read question lists and never practice saying
answers out loud. Interview Drill turns the browser into a practice room. Pick a role
(software engineer, data analyst, product manager, and more), and the app asks five
questions by voice using the browser's built-in speech synthesis. You answer by speaking
(the Web Speech API transcribes you) or typing. Each answer gets scored on the spot with
a STAR-style rubric — specificity, structure, numbers, length — shown as a score out of
ten, "what worked", "what to fix", and a model point you could have made. A session report
at the end summarises scores, weaknesses and the full transcript, downloadable as a file.
Everything runs client-side on GitHub Pages: no sign-up, no server, no data leaves the
browser. An optional Gemini API key box upgrades the grading to interviewer-style LLM
feedback for users who want it, but the app is fully functional without it.

## Built with
- Vanilla HTML/CSS/JavaScript, no framework, no build step
- Web Speech API (SpeechRecognition for voice-in, SpeechSynthesis for voice-out)
- GitHub Pages for hosting (fully static)
- Optional Gemini API integration for LLM-grade feedback (user-supplied key, stays in-browser)

## Built during the event (to fill after the build window opens tonight)
- (list the improvements shipped after the Dec 20 12:00 PM EST window opens)

## What we learned
Speech I/O in the browser is uneven across platforms; fallbacks and a text mode matter.
Rubric-style heuristic feedback is surprisingly useful even without an LLM behind it.

## What's next
More role banks, a progress tracker across sessions, and mock-interview "Concierge" calls.

## Links (fill at submission — after the GitHub rename lands)
- Live demo: https://upscaspirant2027.github.io/interview-drill/ (redirects to the new handle)
- GitHub: https://github.com/upscaspirant2027/interview-drill (redirects to the new handle)
