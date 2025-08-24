---
title: "Model Debugging Playbook: Fast Failure Triage"
excerpt: "From symptom to root cause: dataset, features, objective, distribution, infra."
---

When a model underperforms, structured triage saves hours.

Checklist hierarchy:

1. Data Sanity
   - Row counts, class balance, leakage, duplicates
   - Missing / extreme values (profile distributions)
2. Feature Integrity
   - Drift vs. training snapshot
   - Mutual information vs. target (unexpected drops?)
   - Correlated redundancy (prune noise)
3. Objective Alignment
   - Are you _optimizing_ the business metric? (Precision vs. recall trade)
   - Calibration vs. raw score thresholding
4. Error Slicing
   - Segment by geography, device, user cohort
   - Hard negative clusters → labeling gaps
5. Model Mechanics
   - Overfitting signals (gap train/val, variance in CV folds)
   - Underfitting (flat learning curves)
6. Infra / Serving
   - Feature parity (online vs. offline)
   - Latency regressions → missing caches / cold paths

Fast tools:

- Minimal reproducible notebook with failing case
- SHAP / permutation importance for top drifted features
- Partial dependence to sanity-check monotonicity assumptions

Exit criteria: Root cause categorized, mitigations logged, guardrail or test added to prevent recurrence.
