# SETUP (A to Z)

Status rule: **No evidence -> No DONE.** Tick a box only after you saw proof.

## 1. Local setup
```sh
git clone https://github.com/nisaraiwork/paisa-psychology-composio-make-youtube-automation.git
cd paisa-psychology-composio-make-youtube-automation
npm install
cp .env.example .env     # fill ANTHROPIC_API_KEY (+ YouTube OAuth only if you run the uploader yourself)
npm test                 # all tests must pass
ffmpeg -version          # FFmpeg must be installed
```

## 2. Daily flow (CLI)
```sh
npm run generate -- 2026-12-22          # 3 scripts -> validator -> PENDING_APPROVAL
npm run approve  -- 2026-12-22-7AM      # YOU read the script, then approve (or: npm run reject -- <id>)
# make the voice file (see "Voice" below), then:
npm run render   -- 2026-12-22-7AM --audio voice-7AM.mp3   # 1080x1920 + subtitles + QC
# WATCH output/2026-12-22-7AM.mp4 yourself, then:
npm run upload   -- 2026-12-22-7AM --watched               # PRIVATE + publishAt, verified on YouTube
npm run report                                             # COMPLETED / FAILED / PENDING
```
The upload is always **private + scheduled**. The scheduled time (7 AM, 2 PM, 7 PM PKT) is when YouTube makes it public, so approval happens BEFORE upload.

## 3. Voice (not included yet)
Pick one tool for natural Urdu/English voice (for example ElevenLabs, or the free `edge-tts` with a Pakistani Urdu voice) and save an audio file per slot. Tool is your choice; the renderer only needs an audio file.

## 4. Subtitles
Subtitles are timed by estimate (text length vs audio length). For exact word timing, add a Whisper alignment step later.

## 5. YouTube OAuth (only for the Node uploader)
1. Google Cloud Console -> enable **YouTube Data API v3**.
2. Create OAuth client, get a refresh token with scope `https://www.googleapis.com/auth/youtube.upload` and `youtube.readonly`.
3. Put values in `.env` only. Never in chat, never in git.
4. First test: upload one tiny video, check in YouTube Studio that it is **Private**.
5. Quota: default 10,000 units/day, one upload costs about 1,600 -> max about 6 uploads/day. 3/day is fine.
6. If uploads stay locked private after the scheduled time, your Google API project may need an audit/verification.

## 6. Make.com + Composio route (no server)
See `docs/MAKE_SCENARIOS.md`.

### Claude Code MCP
The repository includes a project-level Claude Code MCP entry at `.mcp.json`
for the Composio endpoint. Open this repository with Claude Code, trust the
project configuration when prompted, then run `/mcp` and complete any
Composio authorization shown there. The endpoint URL alone does not grant
access; keep API keys and OAuth credentials out of `.mcp.json` and Git.

## 7. Verification checklist
- [ ] `npm test` passes
- [ ] FFmpeg render passes QC (1080x1920, <= 60s)
- [ ] Test upload private, video ID returned, confirmed in Studio
- [ ] Make scenario ran once successfully (execution log seen)
- [ ] Gmail report received
- [ ] Rollback steps read (`docs/ROLLBACK.md`)
