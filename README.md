# Heart Disease Machine Learning Showcase

An interactive instructional website based on `PML_Heart_Disease_Corrected.ipynb` (Kaggle `data855/heart-disease` cross-checked against UCI Cleveland, `SEED = 2026`).

**Live site:** https://adrianquek.github.io/pml-heart-disease-showcase/

## Scope

This site explains a leakage-free machine learning workflow on 303 historical clinical records. It predicts recorded coronary disease status. It does not predict future heart attacks and is not a clinical tool.

## Features

- **Hero landing page** with custom editorial artwork, three-pillar zero-leakage visual diagram, and clickable seven-stage roadmap.
- **ASD-STE100 Simplified Technical English** throughout instructions, callouts, glossary, and comprehension checks.
- **Interactive visual labs:**
  1. Zero-leakage data funnel, leaky vs. clean architecture comparison, and label-inversion toggle.
  2. Class balance graphic, numeric box-and-whisker ranges, `SourceSchemaCleaner` tester, Spearman heatmap, and Cramér's V chart.
  3. Three-variant feature ablation chart, six-model CV leaderboard, and dynamic 2D conceptual decision-boundary diagrams.
  4. 3×3 nested CV grid, simplicity parsimony band, and live operating threshold simulator (`0.05`–`0.95`).
  5. Sealed 61-record final test scorecards, 1,000-bootstrap 95% intervals, and switchable ROC / PR / calibration curves.
  6. Specialist vs. basic permutation importance share, subgroup Wilson intervals, and test failure-case cards.
  7. Production `.joblib` + `.json` bundle trace and a six-question self-check quiz.

## Local Preview

Open `index.html` directly in any modern browser. Zero build step or external CDN is required.
