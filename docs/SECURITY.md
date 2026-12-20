# SECURITY

- Secrets only in `.env` (git-ignored) or Composio / Make connection vaults. Never in code, chat, screenshots or logs.
- `.env.example` has empty values only.
- OAuth scopes: least privilege (upload + read only).
- Logs (`data/logs.jsonl`) store step/result/error only. Error text is cut to 500 characters. Check it never contains a token before sharing.
- Uploader never sets `public`; it always uses `private` + `publishAt`.
- Upload requires: status APPROVED + QC pass + `--watched` flag + YouTube verification after upload.
- Content gate blocks income guarantees ("guaranteed", "risk-free", "double your money") and duplicate topics.
- AI voice is realistic: `YT_SYNTHETIC_DISCLOSURE=true` sets the YouTube synthetic-media disclosure. Keep it on.
- Original content only: no copied scripts, music or footage without a licence.
- If a token leaks: revoke it in Google Account -> Security -> Third-party access, then create a new one.
- Protect the `main` branch on GitHub and enable Secret Protection (secret scanning).
