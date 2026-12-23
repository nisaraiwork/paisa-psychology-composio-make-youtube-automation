# STATUS (honest)

| Item | State | Evidence |
|---|---|---|
| Content validator | Implemented | tests/validator.test.js |
| PKT -> UTC schedule | Implemented | tests/schedule.test.js |
| Workflow guards (approval, --watched, verify) | Implemented | tests/workflow.test.js |
| FFmpeg 1080x1920 render + QC | Implemented | tests/render.test.js |
| Claude script generation | Code written, NOT run live | needs ANTHROPIC_API_KEY |
| YouTube Node uploader | Code written, NOT run live | needs OAuth + one private test upload |
| Make.com scenarios | Documented only | build + run once, keep execution log |
| Voice generation | Not included | choose a tool |
| Analytics report | Report from register only | YouTube stats call exists (getStats), not wired |

Rule: a row becomes DONE only after you have seen the proof.

## Python version (`main.py` + `scripts/`)

| Item | State | Evidence |
|---|---|---|
| Script, voice, video, upload | Code written, NOT run | needs API keys + FFmpeg + one test Short |
