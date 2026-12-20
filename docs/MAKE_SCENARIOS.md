# Make.com scenarios (Sheet-based, human approval)

Register sheet: `PaisaPsychology_Register`, tabs `Videos` and `Logs`.
Status values: PENDING_APPROVAL, APPROVED, REJECTED, SCHEDULED, FAILED.

## Scenario 1 - Daily scripts (06:00 AM PKT)
1. Schedule: every day 06:00 (timezone Asia/Karachi)
2. Google Sheets - Search Rows: last 30 rows (topics)
3. Anthropic Claude module: use the prompt in `src/ai/script-generator.js` (insert recent topics)
4. Iterator: split the 3 scripts
5. Google Sheets - Search Rows: skip if same Topic or Title already exists (duplicate guard)
6. Google Sheets - Add Row: Status = PENDING_APPROVAL
7. Gmail - Send Email to you: title + script + "set Status to APPROVED in the sheet"
8. Google Sheets - Add Row in `Logs`: step, result

## Scenario 2 - Upload approved videos
1. Google Sheets - Watch Rows: Status = APPROVED and VideoFile is filled (you add the finished video link after watching it)
2. YouTube - Upload Video: Privacy = private, publishAt = UTC time (7AM PKT = 02:00Z, 2PM = 09:00Z, 7PM = 14:00Z)
3. Router: if no Video ID returned -> Status = FAILED + error in `Logs` + Gmail alert; stop
4. Else Google Sheets - Update Row: Status = SCHEDULED, VideoURL = https://youtu.be/<id>

## Scenario 3 - Daily report (10:00 PM PKT)
1. Sheets: read today's rows
2. Gmail: send COMPLETED / FAILED / PENDING lists (only what the sheet shows)

## Error handling in every scenario
- Add an error handler route: write to `Logs`, send Gmail alert, never retry an upload blindly (check the sheet for an existing VideoURL first to avoid duplicates).
- Turn the scenario OFF to roll back (see `docs/ROLLBACK.md`).
