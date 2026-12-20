# ROLLBACK

1. Turn OFF the Make.com scenarios (toggle at the bottom-left of each scenario).
2. Stop any cron / scheduled job that runs the CLI.
3. In YouTube Studio, find scheduled (private) videos and set them to **Private** with no schedule, or delete them.
4. If a credential may be exposed: revoke it (Google Account -> Third-party access; Composio -> disconnect; rotate Anthropic key).
5. Restore data: copy the newest file from `data/backups/` over `data/register.json`.
6. Code: `git revert <bad-commit>` or `git checkout <last-good-commit>`.
7. Re-run `npm test` and one private test upload before turning anything back ON.
