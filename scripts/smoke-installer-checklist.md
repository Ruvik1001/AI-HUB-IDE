# Clean-VM installer smoke checklist (required before claiming)

Copy into `build-metadata/SMOKE_RESULT-<platform>.md` and fill with evidence (screenshots/logs optional).

| Step | Result (PASS/FAIL/NOT RUN) | Notes |
|------|----------------------------|-------|
| Clean OS image (no prior AI-HUB IDE) | | |
| Install without unnecessary admin/root | | |
| First launch / branding AI-HUB IDE | | |
| Configure Hub URL | | |
| Auth storage (SecretStorage / keychain) | | |
| Extension `ai-hub` activates | | |
| File open/save | | |
| Integrated terminal | | |
| Protocol handler `aihub-ide://` (if registered) | | |
| Update check (same channel) | | |
| Downgrade refusal | | |
| Rollback / reinstall prior | | |
| Uninstall | | |
| User data preserved under `.aihub-ide` where expected | | |
| No secrets / dev endpoints in tree | | |
| Unsigned preview OS warning documented | | |

**Claim rule:** all critical rows PASS on disposable VM → then add platform to `build/platforms.json` `desktop_installers.claimed`.
