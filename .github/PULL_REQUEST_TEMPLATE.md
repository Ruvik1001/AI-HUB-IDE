## Summary

- Why / user impact
- Linked Issues

## Honesty checklist

- [ ] No Marketplace / Microsoft trademark / proprietary assets
- [ ] Does not claim desktop installers unless `desktop_installers.claimed` updated with evidence
- [ ] EN+RU docs updated if user-facing
- [ ] Hub contract JSON kept in sync if compatibility pins changed

## Test plan

- [ ] `node scripts/check-hub-ide-contract.mjs`
- [ ] `cd extensions/ai-hub && npm test` (if extension touched)
- [ ] Overlay / Electron steps (if applicable) — note **NOT RUN** honestly
