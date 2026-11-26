(function () {
  "use strict";

  // =========================================================================
  // 1. VERIFIED DATA FROM PML_Heart_Disease_Corrected.ipynb (SEED = 2026)
  // =========================================================================
  const STAGE_NAMES = [
    "Overview",
    "Stage 1 / 7",
    "Stage 2 / 7",
    "Stage 3 / 7",
    "Stage 4 / 7",
    "Stage 5 / 7",
    "Stage 6 / 7",
    "Stage 7 / 7"
  ];

  const ROADMAP_STAGES = [
    {
      stage: 1, num: "STAGE 01", stat: "303 → 302 rows", title: "Provenance & Split",
      desc: "Verify SHA-256 hashes, fix inverted labels, and seal 61 test rows before exploration.",
      svg: `<svg viewBox="0 0 120 42" width="120" height="42"><rect x="2" y="12" width="28" height="18" rx="3" fill="var(--surface-subtle)" stroke="var(--primary)" stroke-width="1.4"/><line x1="30" y1="21" x2="48" y2="21" stroke="var(--border)" stroke-width="1.8"/><rect x="48" y="12" width="28" height="18" rx="3" fill="var(--surface-subtle)" stroke="var(--warning)" stroke-width="1.4"/><path d="M76 21 C86 21 86 10 96 10" stroke="var(--chart-1)" stroke-width="1.8" fill="none"/><path d="M76 21 C86 21 86 32 96 32" stroke="var(--chart-2)" stroke-width="1.8" stroke-dasharray="3 2" fill="none"/><rect x="96" y="4" width="22" height="12" rx="2" fill="var(--chart-1)" fill-opacity="0.25" stroke="var(--chart-1)"/><rect x="96" y="26" width="22" height="12" rx="2" fill="var(--chart-2)" fill-opacity="0.25" stroke="var(--chart-2)"/></svg>`
    },
    {
      stage: 2, num: "STAGE 02", stat: "241 dev rows", title: "EDA & Schema Rules",
      desc: "Inspect numeric ranges, test fixed schema rules, and map Spearman and Cramér's V links.",
      svg: `<svg viewBox="0 0 120 42" width="120" height="42"><rect x="4" y="4" width="12" height="12" rx="2" fill="var(--chart-2)" fill-opacity="0.8"/><rect x="18" y="4" width="12" height="12" rx="2" fill="var(--chart-1)" fill-opacity="0.3"/><rect x="32" y="4" width="12" height="12" rx="2" fill="var(--chart-1)" fill-opacity="0.7"/><rect x="4" y="18" width="12" height="12" rx="2" fill="var(--chart-1)" fill-opacity="0.3"/><rect x="18" y="18" width="12" height="12" rx="2" fill="var(--chart-2)" fill-opacity="0.8"/><rect x="32" y="18" width="12" height="12" rx="2" fill="var(--chart-2)" fill-opacity="0.4"/><rect x="58" y="6" width="56" height="6" rx="2" fill="var(--chart-2)"/><rect x="58" y="16" width="44" height="6" rx="2" fill="var(--chart-1)"/><rect x="58" y="26" width="32" height="6" rx="2" fill="var(--chart-3)"/></svg>`
    },
    {
      stage: 3, num: "STAGE 03", stat: "6 model families", title: "Ablation & 6 Models",
      desc: "Test 3 feature sets across 6 models and inspect visual decision boundaries.",
      svg: `<svg viewBox="0 0 120 42" width="120" height="42"><rect x="8" y="6" width="12" height="30" rx="2" fill="var(--chart-1)"/><rect x="23" y="9" width="12" height="27" rx="2" fill="var(--chart-3)" fill-opacity="0.75"/><rect x="38" y="18" width="12" height="18" rx="2" fill="var(--chart-2)" fill-opacity="0.8"/><rect x="64" y="8" width="12" height="28" rx="2" fill="var(--chart-1)"/><rect x="79" y="10" width="12" height="26" rx="2" fill="var(--chart-3)" fill-opacity="0.75"/><rect x="94" y="20" width="12" height="16" rx="2" fill="var(--chart-2)" fill-opacity="0.8"/><line x1="2" y1="36" x2="116" y2="36" stroke="var(--border)"/></svg>`
    },
    {
      stage: 4, num: "STAGE 04", stat: "t = 0.215", title: "Tuning & Threshold Lab",
      desc: "Run 3×3 nested CV, apply the simplicity rule, and move the live cutoff slider.",
      svg: `<svg viewBox="0 0 120 42" width="120" height="42"><path d="M6 8 Q45 10 112 36" fill="none" stroke="var(--chart-1)" stroke-width="2"/><path d="M6 36 Q45 30 112 6" fill="none" stroke="var(--chart-4)" stroke-width="2"/><line x1="36" y1="4" x2="36" y2="38" stroke="var(--text)" stroke-width="1.5" stroke-dasharray="3 2"/><circle cx="36" cy="11" r="3.5" fill="var(--chart-1)"/><circle cx="36" cy="27" r="3.5" fill="var(--chart-4)"/></svg>`
    },
    {
      stage: 5, num: "STAGE 05", stat: "0.967 Test AP", title: "Sealed Final Test",
      desc: "Open 61 sealed rows once and inspect 1,000-bootstrap 95% intervals and ROC curves.",
      svg: `<svg viewBox="0 0 120 42" width="120" height="42"><line x1="8" y1="10" x2="108" y2="10" stroke="var(--border)"/><line x1="58" y1="10" x2="106" y2="10" stroke="var(--chart-1)" stroke-width="3"/><circle cx="88" cy="10" r="4" fill="var(--chart-1)"/><line x1="8" y1="22" x2="108" y2="22" stroke="var(--border)"/><line x1="52" y1="22" x2="106" y2="22" stroke="var(--chart-3)" stroke-width="3"/><circle cx="84" cy="22" r="4" fill="var(--chart-3)"/><line x1="8" y1="34" x2="108" y2="34" stroke="var(--border)"/><line x1="44" y1="34" x2="102" y2="34" stroke="var(--chart-2)" stroke-width="3"/><circle cx="76" cy="34" r="4" fill="var(--chart-2)"/></svg>`
    },
    {
      stage: 6, num: "STAGE 06", stat: "Top: ca, cp, thal", title: "Explain & Bias Audit",
      desc: "Review held-out feature importance, subgroup Wilson intervals, and test failure cases.",
      svg: `<svg viewBox="0 0 120 42" width="120" height="42"><rect x="28" y="5" width="76" height="7" rx="2" fill="var(--chart-2)"/><rect x="28" y="16" width="54" height="7" rx="2" fill="var(--chart-1)"/><rect x="28" y="27" width="44" height="7" rx="2" fill="var(--chart-2)"/><line x1="28" y1="3" x2="28" y2="38" stroke="var(--text)"/></svg>`
    },
    {
      stage: 7, num: "STAGE 07", stat: "6-Question Quiz", title: "Pipeline & Quiz",
      desc: "Trace the saved production bundle and check your mastery with six questions.",
      svg: `<svg viewBox="0 0 120 42" width="120" height="42"><rect x="4" y="12" width="24" height="18" rx="3" fill="var(--surface-subtle)" stroke="var(--border)"/><line x1="28" y1="21" x2="40" y2="21" stroke="var(--primary)" stroke-width="1.8"/><rect x="40" y="12" width="30" height="18" rx="3" fill="var(--surface-subtle)" stroke="var(--primary)"/><line x1="70" y1="21" x2="82" y2="21" stroke="var(--primary)" stroke-width="1.8"/><rect x="82" y="12" width="32" height="18" rx="3" fill="var(--success)" fill-opacity="0.2" stroke="var(--success)"/></svg>`
    }
  ];

  const FUNNEL_NOTES = {
    acquire: {
      title: "1. Acquire and Hash",
      text: "The code checks Kaggle heart.csv (7c301436...3d859) and UCI processed.cleveland.data (a74b7efa...427c8) against fixed SHA-256 digests. If one byte changes, the notebook stops immediately."
    },
    audit: {
      title: "2. UCI Record-Linkage Audit",
      text: "All 303 Kaggle rows match UCI Cleveland on 8 shared measurements without using the target in the match key. Result: 138 raw target=0 rows have disease present and 165 raw target=1 rows have disease absent."
    },
    dedup: {
      title: "3. Remove Exact Copy",
      text: "The code removes one exact 14-field duplicate row before splitting. This rule prevents one copied row from getting double weight or appearing in both train and test sets (303 → 302 rows)."
    },
    dev: {
      title: "4A. Development Set (241 Rows, 80%)",
      text: "Contains 110 disease-present rows (45.6%) and 131 disease-absent rows (54.4%). All EDA, 5-fold feature ablation, 3×3 nested tuning, feature importance, and threshold selection happen inside these 241 rows."
    },
    test: {
      title: "4B. Sealed Final Test (61 Rows, 20%)",
      text: "Contains 28 disease-present rows (45.9%) and 33 disease-absent rows (54.1%). The code writes these rows to sealed_final_test.csv and removes them from Python memory until Stage 5."
    }
  };

  const NUMERIC_STATS = [
    { name: "age", unit: "yr", min: 29, q1: 47, med: 56, mean: 54.3, q3: 61, max: 77 },
    { name: "trestbps", unit: "mmHg", min: 94, q1: 120, med: 130, mean: 131.0, q3: 140, max: 200 },
    { name: "chol", unit: "mg/dL", min: 131, q1: 210, med: 241, mean: 246.3, q3: 275, max: 564 },
    { name: "thalach", unit: "bpm", min: 71, q1: 138, med: 153, mean: 150.7, q3: 166, max: 202 },
    { name: "oldpeak", unit: "ST", min: 0.0, q1: 0.0, med: 0.8, mean: 1.02, q3: 1.6, max: 5.6 }
  ];

  const SPEARMAN_VARS = ["age", "trestbps", "chol", "thalach", "oldpeak", "disease_present"];
  const SPEARMAN_SHORT = ["age", "trestbps", "chol", "thalach", "oldpeak", "disease"];
  const SPEARMAN_MATRIX = [
    [ 1.00,  0.30,  0.21, -0.39,  0.29,  0.25],
    [ 0.30,  1.00,  0.12, -0.04,  0.16,  0.16],
    [ 0.21,  0.12,  1.00, -0.02,  0.06,  0.14],
    [-0.39, -0.04, -0.02,  1.00, -0.46, -0.43],
    [ 0.29,  0.16,  0.06, -0.46,  1.00,  0.41],
    [ 0.25,  0.16,  0.14, -0.43,  0.41,  1.00]
  ];

  const CRAMERS_V = [
    { feature: "thal", v: 0.52, specialist: true, note: "Cardiac test defect category" },
    { feature: "cp", v: 0.48, specialist: false, note: "Chest-pain category (0–3)" },
    { feature: "ca", v: 0.44, specialist: true, note: "Major vessels colored by fluoroscopy" },
    { feature: "exang", v: 0.41, specialist: true, note: "Exercise-induced angina indicator" },
    { feature: "slope", v: 0.37, specialist: true, note: "Peak-exercise ST segment slope" },
    { feature: "sex", v: 0.23, specialist: false, note: "Recorded sex category (0 / 1)" },
    { feature: "restecg", v: 0.15, specialist: true, note: "Resting ECG category" },
    { feature: "fbs", v: 0.00, specialist: false, note: "Fasting blood sugar > 120 mg/dL" }
  ];

  const DATA_DICTIONARY = [
    { field: "age", type: "numeric", missing: "0 (0%)", reduced: true, specialist: false, meaning: "Age at recording in years. Dev: min 29, median 56, max 77." },
    { field: "sex", type: "categorical", missing: "0 (0%)", reduced: true, specialist: false, meaning: "0 = female (78 dev rows); 1 = male (163 dev rows)." },
    { field: "cp", type: "categorical", missing: "0 (0%)", reduced: true, specialist: false, meaning: "0 asymptomatic; 1 atypical angina; 2 non-anginal pain; 3 typical angina." },
    { field: "trestbps", type: "numeric", missing: "0 (0%)", reduced: true, specialist: false, meaning: "Resting blood pressure (mmHg). Dev: min 94, median 130, max 200." },
    { field: "chol", type: "numeric", missing: "0 (0%)", reduced: true, specialist: false, meaning: "Serum cholesterol (mg/dL, not HDL). Dev: min 131, median 241, max 564." },
    { field: "fbs", type: "categorical", missing: "0 (0%)", reduced: true, specialist: false, meaning: "1 = fasting blood sugar > 120 mg/dL; 0 = otherwise." },
    { field: "restecg", type: "categorical", missing: "0 (0%)", reduced: false, specialist: true, meaning: "0 probable/definite LV hypertrophy; 1 normal; 2 ST-T abnormality." },
    { field: "thalach", type: "numeric", missing: "0 (0%)", reduced: false, specialist: true, meaning: "Maximum heart rate in exercise test (bpm). Dev: min 71, median 153, max 202." },
    { field: "exang", type: "categorical", missing: "0 (0%)", reduced: false, specialist: true, meaning: "1 = exercise-induced angina present; 0 = absent." },
    { field: "oldpeak", type: "numeric", missing: "0 (0%)", reduced: false, specialist: true, meaning: "Exercise ST depression relative to rest. Dev: min 0.0, median 0.8, max 5.6." },
    { field: "slope", type: "categorical", missing: "0 (0%)", reduced: false, specialist: true, meaning: "Peak-exercise ST segment slope: 0 downsloping; 1 flat; 2 upsloping." },
    { field: "ca", type: "categorical", missing: "4 (1.66%)", reduced: false, specialist: true, meaning: "Vessel count 0–3 documented; raw code 4 is recoded to NaN." },
    { field: "thal", type: "categorical", missing: "1 (0.41%)", reduced: false, specialist: true, meaning: "Test defect category: 1 fixed; 2 normal; 3 reversible; raw 0 is NaN." },
    { field: "disease_present", type: "target", missing: "0 (0%)", reduced: false, specialist: false, meaning: "Verified label: 1 = coronary disease present (raw 0); 0 = absent (raw 1)." }
  ];

  const ABLATION_DATA = [
    { model: "Logistic Regression", short: "LogReg", original: 0.905, interactions: 0.894, reduced: 0.764, chosen: "original", finalist: true },
    { model: "Random Forest", short: "RandForest", original: 0.890, interactions: 0.886, reduced: 0.754, chosen: "original", finalist: true },
    { model: "RBF SVM", short: "RBF SVM", original: 0.885, interactions: 0.871, reduced: 0.737, chosen: "original", finalist: true },
    { model: "XGBoost", short: "XGBoost", original: 0.863, interactions: 0.864, reduced: 0.759, chosen: "original", finalist: false },
    { model: "KNN", short: "KNN", original: 0.850, interactions: 0.831, reduced: 0.678, chosen: "original", finalist: false },
    { model: "Decision Tree", short: "DecTree", original: 0.726, interactions: 0.741, reduced: 0.674, chosen: "interactions", finalist: false }
  ];

  const CV_LEADERBOARD = [
    {
      key: "lr", model: "Logistic Regression", variant: "original", ap: 0.905, ap_sd: 0.039, auc: 0.907, recall: 0.755, spec: 0.870, f2: 0.766, brier: 0.125,
      finalist: 1, cm: { tn: 114, fp: 17, fn: 27, tp: 83 },
      how: "Adds weighted feature values and maps the total through a smooth sigmoid curve to get a probability.",
      limit: "A straight linear boundary can miss complex nonlinear patterns."
    },
    {
      key: "rf", model: "Random Forest", variant: "original", ap: 0.890, ap_sd: 0.041, auc: 0.889, recall: 0.745, spec: 0.825, f2: 0.748, brier: 0.140,
      finalist: 2, cm: { tn: 108, fp: 23, fn: 28, tp: 82 },
      how: "Trains 150 randomized decision trees on bootstrap fold samples and averages their probabilities.",
      limit: "Harder to explain than one tree or a linear model. Tuning takes longer."
    },
    {
      key: "svm", model: "RBF SVM", variant: "original", ap: 0.885, ap_sd: 0.053, auc: 0.886, recall: 0.764, spec: 0.854, f2: 0.771, brier: 0.135,
      finalist: 3, cm: { tn: 112, fp: 19, fn: 26, tp: 84 },
      how: "Draws a smooth curved boundary from radial similarities between scaled records.",
      limit: "Depends strongly on feature scaling and C/gamma tuning. Needs an extra probability step."
    },
    {
      key: "xgb", model: "XGBoost", variant: "original", ap: 0.863, ap_sd: 0.064, auc: 0.868, recall: 0.755, spec: 0.847, f2: 0.762, brier: 0.147,
      finalist: 0, cm: { tn: 111, fp: 20, fn: 27, tp: 83 },
      how: "Adds shallow trees one by one. Each new tree corrects errors made by earlier trees.",
      limit: "Needs careful regularization on a small 241-row dataset to prevent overfitting."
    },
    {
      key: "knn", model: "KNN", variant: "original", ap: 0.850, ap_sd: 0.044, auc: 0.870, recall: 0.736, spec: 0.855, f2: 0.745, brier: 0.145,
      finalist: 0, cm: { tn: 112, fp: 19, fn: 29, tp: 81 },
      how: "Finds the 11 closest training rows in scaled space and averages their class labels.",
      limit: "Sensitive to distance formulas, scaling, and higher feature counts."
    },
    {
      key: "dt", model: "Decision Tree", variant: "interactions", ap: 0.741, ap_sd: 0.077, auc: 0.751, recall: 0.627, spec: 0.740, f2: 0.633, brier: 0.215,
      finalist: 0, cm: { tn: 97, fp: 34, fn: 41, tp: 69 },
      how: "Splits the data with a short chain of if/else rules (maximum depth 4, minimum leaf 4).",
      limit: "Small changes in training rows can change the top splits and produce coarse scores."
    },
    {
      key: "dummy", model: "Dummy baseline", variant: "original", ap: 0.456, ap_sd: 0.004, auc: 0.500, recall: 0.000, spec: 1.000, f2: 0.000, brier: 0.248,
      finalist: -1, cm: { tn: 131, fp: 0, fn: 110, tp: 0 },
      how: "Ignores all features and outputs the training class prevalence (0.456) for every row.",
      limit: "Has zero predictive skill. Acts only as a minimum sanity check."
    }
  ];

  const THRESHOLD_MODELS = {
    lr: {
      name: "Logistic Regression", chosen: 0.215,
      pts: [
        [0.05, 0.982, 0.282], [0.10, 0.964, 0.412], [0.15, 0.945, 0.511], [0.18, 0.945, 0.565],
        [0.215, 0.927, 0.603], [0.25, 0.900, 0.626], [0.30, 0.864, 0.687], [0.35, 0.827, 0.733],
        [0.40, 0.809, 0.756], [0.45, 0.800, 0.786], [0.50, 0.764, 0.817], [0.55, 0.764, 0.863],
        [0.60, 0.755, 0.878], [0.65, 0.755, 0.885], [0.70, 0.736, 0.916], [0.75, 0.700, 0.931],
        [0.80, 0.664, 0.969], [0.85, 0.600, 0.977], [0.90, 0.500, 0.977], [0.95, 0.391, 0.992]
      ]
    },
    rf: {
      name: "Random Forest", chosen: 0.330,
      pts: [
        [0.05, 0.991, 0.069], [0.10, 0.991, 0.145], [0.15, 0.982, 0.282], [0.20, 0.973, 0.389],
        [0.25, 0.964, 0.450], [0.30, 0.927, 0.550], [0.33, 0.909, 0.626], [0.38, 0.873, 0.664],
        [0.42, 0.827, 0.725], [0.46, 0.791, 0.779], [0.50, 0.727, 0.840], [0.55, 0.718, 0.901],
        [0.60, 0.636, 0.947], [0.65, 0.564, 0.977], [0.70, 0.482, 0.985], [0.75, 0.436, 0.985],
        [0.80, 0.273, 0.992], [0.85, 0.200, 0.992], [0.90, 0.127, 1.000], [0.95, 0.018, 1.000]
      ]
    },
    svm: {
      name: "RBF SVM", chosen: 0.260,
      pts: [
        [0.05, 0.991, 0.145], [0.10, 0.973, 0.351], [0.15, 0.955, 0.489], [0.20, 0.936, 0.550],
        [0.26, 0.900, 0.603], [0.30, 0.873, 0.656], [0.35, 0.845, 0.679], [0.40, 0.827, 0.725],
        [0.45, 0.809, 0.763], [0.50, 0.782, 0.832], [0.55, 0.736, 0.870], [0.60, 0.700, 0.870],
        [0.65, 0.655, 0.924], [0.70, 0.645, 0.947], [0.75, 0.591, 0.962], [0.80, 0.555, 0.969],
        [0.85, 0.509, 0.985], [0.90, 0.382, 0.992], [0.95, 0.209, 0.992]
      ]
    }
  };

  const BOOTSTRAP_DATA = {
    average_precision: [
      { model: "Logistic Regression ★", est: 0.967, lo: 0.921, hi: 0.998, color: "var(--chart-1)" },
      { model: "RBF SVM", est: 0.962, lo: 0.911, hi: 1.000, color: "var(--chart-3)" },
      { model: "Random Forest", est: 0.947, lo: 0.881, hi: 0.993, color: "var(--chart-2)" }
    ],
    roc_auc: [
      { model: "Logistic Regression ★", est: 0.970, lo: 0.924, hi: 0.998, color: "var(--chart-1)" },
      { model: "RBF SVM", est: 0.963, lo: 0.911, hi: 1.000, color: "var(--chart-3)" },
      { model: "Random Forest", est: 0.955, lo: 0.895, hi: 0.992, color: "var(--chart-2)" }
    ],
    recall: [
      { model: "Logistic Regression ★", est: 0.929, lo: 0.821, hi: 1.000, color: "var(--chart-1)" },
      { model: "RBF SVM", est: 0.929, lo: 0.821, hi: 1.000, color: "var(--chart-3)" },
      { model: "Random Forest", est: 0.964, lo: 0.893, hi: 1.000, color: "var(--chart-2)" }
    ],
    specificity: [
      { model: "Logistic Regression ★", est: 0.758, lo: 0.606, hi: 0.909, color: "var(--chart-1)" },
      { model: "RBF SVM", est: 0.758, lo: 0.606, hi: 0.909, color: "var(--chart-3)" },
      { model: "Random Forest", est: 0.697, lo: 0.545, hi: 0.848, color: "var(--chart-2)" }
    ],
    accuracy: [
      { model: "Logistic Regression ★", est: 0.836, lo: 0.738, hi: 0.918, color: "var(--chart-1)" },
      { model: "RBF SVM", est: 0.836, lo: 0.738, hi: 0.918, color: "var(--chart-3)" },
      { model: "Random Forest", est: 0.820, lo: 0.738, hi: 0.902, color: "var(--chart-2)" }
    ],
    brier: [
      { model: "Logistic Regression ★", est: 0.073, lo: 0.042, hi: 0.114, color: "var(--chart-1)" },
      { model: "RBF SVM", est: 0.078, lo: 0.044, hi: 0.120, color: "var(--chart-3)" },
      { model: "Random Forest", est: 0.105, lo: 0.078, hi: 0.139, color: "var(--chart-2)" }
    ]
  };

  const BOOT_NOTES = {
    average_precision: "Test AP (0.967) is higher than nested CV AP (0.884). On 61 rows, the 95% interval spans 0.921 to 0.998. Do not expect higher performance in deployment from one small split.",
    roc_auc: "All three ROC-AUC intervals overlap strongly between 0.90 and 1.00. Small ranking gaps on 61 rows do not prove one model beats another.",
    recall: "Fixed thresholds produced 92.9% to 96.4% recall (1 or 2 missed cases out of 28 positives). High recall reflects the F2 threshold rule.",
    specificity: "Specificity has a wide 30-point interval (60.6% to 90.9% for Logistic Regression). High recall carries a real false-alarm trade-off.",
    accuracy: "Accuracy (83.6%) is much lower than ROC-AUC (0.970). Ranking across thresholds and decisions at one threshold measure different things.",
    brier: "Logistic Regression achieved the lowest Brier score (0.073; 95% interval 0.042 to 0.114), showing cleaner probabilities than Random Forest (0.105)."
  };

  const TEST_CURVES = {
    roc: {
      xLabel: "False Positive Rate", yLabel: "True Positive Rate", diag: true,
      note: "ROC curves show how well model scores rank disease-present rows above disease-absent rows across all thresholds. Logistic Regression reached ROC-AUC 0.970.",
      series: [
        { name: "Logistic Reg (0.970)", color: "var(--chart-1)", pts: [[0,0],[0,0.607],[0.03,0.607],[0.03,0.893],[0.091,0.893],[0.091,0.929],[0.242,0.929],[0.242,0.964],[0.273,0.964],[0.273,1.0],[1,1]] },
        { name: "RBF SVM (0.963)", color: "var(--chart-3)", pts: [[0,0],[0,0.571],[0.03,0.571],[0.03,0.929],[0.303,0.929],[0.303,0.964],[0.424,0.964],[0.424,1.0],[1,1]] },
        { name: "Random Forest (0.955)", color: "var(--chart-2)", pts: [[0,0],[0,0.429],[0.03,0.429],[0.03,0.857],[0.061,0.857],[0.061,0.893],[0.242,0.893],[0.242,0.964],[0.303,0.964],[0.303,1.0],[1,1]] }
      ]
    },
    pr: {
      xLabel: "Recall", yLabel: "Precision", diag: false, prevalence: 0.459,
      note: "Precision–Recall curves focus on positive-case retrieval above the 0.459 test prevalence line. All three models keep precision above 0.90 past 0.85 recall.",
      series: [
        { name: "Logistic Reg (AP 0.967)", color: "var(--chart-1)", pts: [[0,1],[0.607,1],[0.607,0.944],[0.893,0.962],[0.893,0.893],[0.929,0.897],[0.929,0.765],[0.964,0.771],[0.964,0.750],[1.0,0.757],[1.0,0.459]] },
        { name: "RBF SVM (AP 0.962)", color: "var(--chart-3)", pts: [[0,1],[0.571,1],[0.571,0.941],[0.929,0.963],[0.929,0.722],[0.964,0.730],[0.964,0.659],[1.0,0.667],[1.0,0.459]] },
        { name: "Random Forest (AP 0.947)", color: "var(--chart-2)", pts: [[0,1],[0.429,1],[0.429,0.923],[0.857,0.960],[0.857,0.923],[0.893,0.926],[0.893,0.758],[1.0,0.737],[1.0,0.459]] }
      ]
    },
    cal: {
      xLabel: "Mean Model Probability", yLabel: "Observed Disease Fraction", diag: true, dots: true,
      note: "Five quantile bins hold only about 12 rows each. Calibration curves on 61 rows are noisy. Logistic Regression tracks the ideal diagonal closest.",
      series: [
        { name: "Logistic Reg (Brier 0.073)", color: "var(--chart-1)", pts: [[0.08,0.00],[0.17,0.08],[0.37,0.33],[0.80,0.92],[0.97,1.00]] },
        { name: "RBF SVM (Brier 0.078)", color: "var(--chart-3)", pts: [[0.06,0.00],[0.16,0.17],[0.36,0.25],[0.77,0.92],[0.97,1.00]] },
        { name: "Random Forest (Brier 0.105)", color: "var(--chart-2)", pts: [[0.14,0.00],[0.27,0.17],[0.42,0.25],[0.67,0.92],[0.86,1.00]] }
      ]
    }
  };

  const SPECIALIST_SET = new Set(["ca", "thal", "exang", "slope", "oldpeak", "thalach", "restecg"]);

  const IMPORTANCE_DATA = {
    lr: [
      { f: "ca", mean: 0.0627, sd: 0.0248 }, { f: "cp", mean: 0.0425, sd: 0.0294 },
      { f: "thal", mean: 0.0352, sd: 0.0220 }, { f: "sex", mean: 0.0175, sd: 0.0167 },
      { f: "exang", mean: 0.0130, sd: 0.0118 }, { f: "slope", mean: 0.0120, sd: 0.0127 },
      { f: "oldpeak", mean: 0.0058, sd: 0.0084 }, { f: "thalach", mean: 0.0032, sd: 0.0138 },
      { f: "trestbps", mean: 0.0031, sd: 0.0101 }, { f: "restecg", mean: 0.0012, sd: 0.0068 },
      { f: "age", mean: 0.0010, sd: 0.0032 }, { f: "chol", mean: 0.0009, sd: 0.0075 },
      { f: "fbs", mean: -0.0015, sd: 0.0039 }
    ],
    rf: [
      { f: "thal", mean: 0.0460, sd: 0.0300 }, { f: "ca", mean: 0.0310, sd: 0.0190 },
      { f: "cp", mean: 0.0310, sd: 0.0150 }, { f: "oldpeak", mean: 0.0120, sd: 0.0140 },
      { f: "exang", mean: 0.0100, sd: 0.0200 }, { f: "slope", mean: 0.0080, sd: 0.0120 },
      { f: "sex", mean: 0.0030, sd: 0.0080 }, { f: "chol", mean: 0.0030, sd: 0.0050 },
      { f: "restecg", mean: 0.0020, sd: 0.0030 }, { f: "fbs", mean: 0.0000, sd: 0.0020 },
      { f: "thalach", mean: -0.0010, sd: 0.0150 }, { f: "trestbps", mean: -0.0010, sd: 0.0040 },
      { f: "age", mean: -0.0010, sd: 0.0050 }
    ],
    svm: [
      { f: "ca", mean: 0.0470, sd: 0.0260 }, { f: "thal", mean: 0.0400, sd: 0.0230 },
      { f: "cp", mean: 0.0270, sd: 0.0120 }, { f: "exang", mean: 0.0170, sd: 0.0160 },
      { f: "oldpeak", mean: 0.0160, sd: 0.0240 }, { f: "sex", mean: 0.0110, sd: 0.0100 },
      { f: "slope", mean: 0.0100, sd: 0.0140 }, { f: "thalach", mean: 0.0080, sd: 0.0190 },
      { f: "trestbps", mean: 0.0000, sd: 0.0120 }, { f: "chol", mean: 0.0000, sd: 0.0120 },
      { f: "fbs", mean: -0.0010, sd: 0.0020 }, { f: "restecg", mean: -0.0010, sd: 0.0030 },
      { f: "age", mean: -0.0030, sd: 0.0080 }
    ]
  };

  const SUBGROUP_DATA = {
    dev: {
      warning: "Development OOF metrics are selection estimates because threshold 0.215 was tuned on these rows. Specificity is lower for males (49.3%) and age 55 or older (46.2%).",
      rows: [
        { attr: "Recorded Sex", group: "Female", n: 78, pos: 22, neg: 56, recall: 0.955, spec: 0.750, prec: 0.600, wLo: 0.782, wHi: 0.992 },
        { attr: "Recorded Sex", group: "Male", n: 163, pos: 88, neg: 75, recall: 0.920, spec: 0.493, prec: 0.681, wLo: 0.845, wHi: 0.961 },
        { attr: "Age Band", group: "Under 55", n: 112, pos: 33, neg: 79, recall: 0.939, spec: 0.696, prec: 0.564, wLo: 0.804, wHi: 0.983 },
        { attr: "Age Band", group: "55 or Older", n: 129, pos: 77, neg: 52, recall: 0.922, spec: 0.462, prec: 0.717, wLo: 0.840, wHi: 0.964 }
      ]
    },
    test: {
      warning: "Small-sample caution: the final test set has only 2 positive female rows. A 100% recall score carries a wide 95% Wilson interval from 34.2% to 100.0%. Always check support counts.",
      rows: [
        { attr: "Recorded Sex", group: "Female", n: 18, pos: 2, neg: 16, recall: 1.000, spec: 0.750, prec: 0.333, wLo: 0.342, wHi: 1.000 },
        { attr: "Recorded Sex", group: "Male", n: 43, pos: 26, neg: 17, recall: 0.923, spec: 0.765, prec: 0.857, wLo: 0.759, wHi: 0.979 },
        { attr: "Age Band", group: "Under 55", n: 31, pos: 11, neg: 20, recall: 1.000, spec: 0.800, prec: 0.733, wLo: 0.741, wHi: 1.000 },
        { attr: "Age Band", group: "55 or Older", n: 30, pos: 17, neg: 13, recall: 0.882, spec: 0.692, prec: 0.789, wLo: 0.657, wHi: 0.967 }
      ]
    }
  };

  const FAILURE_CASES = [
    { id: 286, age: 59, sex: "Male", cp: "3 (Typical)", bp: 134, chol: 204, actual: 1, prob: 0.208, pred: 0, type: "False negative" },
    { id: 254, age: 59, sex: "Male", cp: "3 (Typical)", bp: 160, chol: 273, actual: 1, prob: 0.198, pred: 0, type: "False negative" },
    { id: 40,  age: 51, sex: "Female", cp: "2 (Non-ang.)", bp: 140, chol: 308, actual: 0, prob: 0.348, pred: 1, type: "False positive" },
    { id: 70,  age: 54, sex: "Male", cp: "2 (Non-ang.)", bp: 120, chol: 258, actual: 0, prob: 0.449, pred: 1, type: "False positive" },
    { id: 95,  age: 53, sex: "Male", cp: "0 (Asympt.)", bp: 142, chol: 226, actual: 0, prob: 0.831, pred: 1, type: "False positive" }
  ];

  const QUIZ_QUESTIONS = [
    {
      q: "1. Why must you check which numeric code means disease present before you compute recall?",
      options: [
        "Scikit-learn stops if labels use 0 and 1",
        "Without a check, recall can measure healthy rows instead of disease rows",
        "Reversing labels increases ROC-AUC automatically"
      ],
      correct: 1,
      explain: "In this verified Kaggle file, raw target=0 means disease present. Without verification, recall evaluates the wrong class."
    },
    {
      q: "2. Why must you fit the imputer and scaler inside each CV training fold?",
      options: [
        "Validation rows must never influence learned fill values or means",
        "It makes single-thread Python code run faster",
        "StandardScaler fails on datasets smaller than 300 rows"
      ],
      correct: 0,
      explain: "Fitting preprocessing on all development rows leaks validation statistics into training folds and inflates CV scores."
    },
    {
      q: "3. Why does a high Average Precision (0.967) not prove that probabilities are calibrated?",
      options: [
        "Average Precision checks only the top 10 predictions",
        "Ranking order and probability accuracy are different properties",
        "Average Precision requires at least 10,000 test records"
      ],
      correct: 1,
      explain: "A model can rank positive rows cleanly above negative rows while still outputting poorly calibrated probability numbers."
    },
    {
      q: "4. Why must a different final-test AP leader not replace the preselected champion?",
      options: [
        "A 61-row test set is noisy; picking from it creates new model selection",
        "Logistic Regression always beats Random Forest on every dataset",
        "Saved joblib files cannot be replaced after creation"
      ],
      correct: 0,
      explain: "Choosing a winner after reading test outcomes leaks test data into model selection and breaks test independence."
    },
    {
      q: "5. Why does removing specialist tests (ca, thal, exercise ECG) change the practical problem?",
      options: [
        "It breaks scikit-learn ColumnTransformer syntax",
        "Model inputs must exist at the exact time a decision is made",
        "Smaller feature sets always overfit more than full feature sets"
      ],
      correct: 1,
      explain: "A screening tool cannot use fluoroscopy or stress-test defect codes if those tests do not exist during initial screening."
    },
    {
      q: "6. Why does reshuffling the 80/20 split after viewing test scores not create a fresh test?",
      options: [
        "Python random seeds work only one time",
        "Those rows already shaped our knowledge and design choices",
        "Stratified splitting works only once per CSV file"
      ],
      correct: 1,
      explain: "Once test records inform our analysis, reusing them in a new split is not independent validation. New data are required."
    }
  ];

  const GLOSSARY = [
    ["Leakage", "Information from a validation or test set enters training, preprocessing, feature choice, or threshold tuning."],
    ["Out-of-Fold (OOF)", "Predictions where each development row is scored by a model that did not train on that row."],
    ["Average Precision (AP)", "Summarizes the precision–recall curve across all cutoffs. Primary ranking metric in this notebook."],
    ["ROC-AUC", "Chance that a random disease-present row gets a higher score than a random disease-absent row."],
    ["Recall (Sensitivity)", "TP / (TP + FN). Share of actual disease-present rows flagged as positive."],
    ["Specificity", "TN / (TN + FP). Share of actual disease-absent rows left negative."],
    ["F2 Score", "Combines precision and recall while giving recall twice the weight (beta = 2)."],
    ["Brier Score", "Mean squared error of probability predictions. Lower values are better (0 is perfect)."],
    ["Nested CV", "Inner CV selects hyperparameters. Outer CV scores the chosen pipeline on held-out folds."],
    ["Wilson Interval", "A 95% confidence interval for proportions that stays reliable on small subgroup counts."],
    ["Pipeline (.joblib)", "One saved object that bundles schema rules, imputation, scaling, encoding, and the classifier."],
    ["ASD-STE100", "Simplified Technical English standard using short active sentences, approved words, and zero contractions."]
  ];

  // =========================================================================
  // 2. THEME TOGGLE, STAGE NAVIGATION & GLOSSARY DRAWER
  // =========================================================================
  const rootEl = document.documentElement;
  const themeBtn = document.getElementById("themeToggleBtn");
  const themeLbl = document.getElementById("themeToggleLabel");

  function setTheme(theme) {
    rootEl.setAttribute("data-theme", theme);
    themeLbl.textContent = theme === "dark" ? "Light Theme" : "Dark Theme";
    try { localStorage.setItem("pml_theme", theme); } catch (_) {}
  }
  try {
    const savedTheme = localStorage.getItem("pml_theme");
    if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
  } catch (_) {}

  themeBtn.addEventListener("click", () => {
    setTheme(rootEl.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  let currentStage = 0;
  function setStage(stageNum) {
    currentStage = Math.max(0, Math.min(7, Number(stageNum)));
    document.querySelectorAll(".stage-panel").forEach((el) => {
      el.classList.toggle("active", el.id === `stage-${currentStage}`);
    });
    document.querySelectorAll(".nav-pill").forEach((btn) => {
      const active = Number(btn.dataset.stage) === currentStage;
      btn.classList.toggle("active", active);
      if (active) btn.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
    });
    document.getElementById("stageProgressBadge").textContent = STAGE_NAMES[currentStage];
    const prevBtn = document.getElementById("prevStageBtn");
    const nextBtn = document.getElementById("nextStageBtn");
    prevBtn.disabled = currentStage === 0;
    nextBtn.disabled = currentStage === 7;
    prevBtn.textContent = currentStage === 1 ? "← Overview" : "← Previous Stage";
    nextBtn.textContent = currentStage === 0 ? "Start Stage 1 →" : (currentStage === 7 ? "Completed" : "Next Stage →");
    window.dispatchEvent(new Event("resize"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll(".nav-pill").forEach((btn) => {
    btn.addEventListener("click", () => setStage(btn.dataset.stage));
  });
  document.getElementById("brandHomeBtn").addEventListener("click", () => setStage(0));
  document.getElementById("brandHomeBtn").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setStage(0); }
  });
  document.getElementById("heroStartBtn").addEventListener("click", () => setStage(1));
  document.getElementById("heroLabBtn").addEventListener("click", () => setStage(4));
  document.getElementById("prevStageBtn").addEventListener("click", () => setStage(currentStage - 1));
  document.getElementById("nextStageBtn").addEventListener("click", () => setStage(currentStage + 1));

  // Glossary Drawer
  const glossaryOverlay = document.getElementById("glossaryOverlay");
  document.getElementById("openGlossaryBtn").addEventListener("click", () => glossaryOverlay.classList.add("open"));
  document.getElementById("closeGlossaryBtn").addEventListener("click", () => glossaryOverlay.classList.remove("open"));
  glossaryOverlay.addEventListener("click", (e) => {
    if (e.target === glossaryOverlay) glossaryOverlay.classList.remove("open");
  });
  document.getElementById("glossaryList").innerHTML = GLOSSARY.map(([term, def]) => `
    <div class="glossary-item">
      <strong>${term}</strong>
      <p class="text-muted" style="margin:3px 0 0;">${def}</p>
    </div>
  `).join("");

  // =========================================================================
  // 3. STAGE 0 (HERO): ROADMAP CARDS & SUMMARY BAR GRAPHIC
  // =========================================================================
  document.getElementById("heroRoadmapGrid").innerHTML = ROADMAP_STAGES.map((s) => `
    <button type="button" class="roadmap-card" data-jump-stage="${s.stage}">
      <div>
        <div class="roadmap-top">
          <span class="roadmap-num">${s.num}</span>
          <span class="roadmap-stat tabular">${s.stat}</span>
        </div>
        <div style="margin:10px 0 6px;">${s.svg}</div>
        <h3 class="roadmap-title">${s.title}</h3>
        <p class="roadmap-desc">${s.desc}</p>
      </div>
      <div class="text-primary" style="font-size:12px;font-weight:600;">Open ${s.num} →</div>
    </button>
  `).join("");

  document.querySelectorAll("[data-jump-stage]").forEach((btn) => {
    btn.addEventListener("click", () => setStage(btn.dataset.jumpStage));
  });

  function renderHeroSummary() {
    const svg = document.getElementById("heroSummarySvg");
    const items = [
      { lbl: "Dummy Baseline (Dev)", val: 0.456, col: "var(--text-soft)" },
      { lbl: "Reduced Panel (6 feat)", val: 0.764, col: "var(--chart-2)" },
      { lbl: "Nested CV (LogReg)", val: 0.884, col: "var(--chart-3)" },
      { lbl: "Sealed Final Test (61)", val: 0.967, col: "var(--chart-1)" }
    ];
    const W = 460, H = 190, padL = 165, padR = 54, padT = 14, padB = 26;
    const xScale = (v) => padL + (W - padL - padR) * v;
    let html = "";
    [0, 0.25, 0.5, 0.75, 1.0].forEach((t) => {
      const x = xScale(t);
      html += `<line x1="${x}" y1="${padT}" x2="${x}" y2="${H - padB}" stroke="var(--border-subtle)" />`;
      html += `<text x="${x}" y="${H - 8}" text-anchor="middle" fill="var(--text-muted)" class="mono">${t.toFixed(2)}</text>`;
    });
    items.forEach((it, i) => {
      const y = padT + 14 + i * 36;
      const bw = Math.max(4, xScale(it.val) - padL);
      html += `<text x="${padL - 10}" y="${y + 13}" text-anchor="end" fill="var(--text)" font-weight="${i === 3 ? 700 : 500}">${it.lbl}</text>`;
      html += `<rect x="${padL}" y="${y}" width="${bw}" height="18" rx="4" fill="${it.col}" />`;
      html += `<text x="${padL + bw + 6}" y="${y + 13}" fill="var(--text)" class="mono" font-weight="700">${it.val.toFixed(3)}</text>`;
    });
    svg.innerHTML = html;
  }
  renderHeroSummary();

  // =========================================================================
  // 4. STAGE 1: FUNNEL & LABEL AUDIT TOGGLE
  // =========================================================================
  document.querySelectorAll(".funnel-node").forEach((node) => {
    node.addEventListener("click", () => {
      const info = FUNNEL_NOTES[node.dataset.node];
      document.querySelectorAll(".funnel-node rect").forEach((r) => r.setAttribute("stroke-width", "1.5"));
      node.querySelector("rect").setAttribute("stroke-width", "2.5");
      document.getElementById("funnelDetailBox").innerHTML =
        `<strong>${info.title}:</strong> <span class="text-muted">${info.text}</span>`;
    });
  });

  function renderLabelAudit(mode) {
    const isCorrected = mode === "corrected";
    document.getElementById("labelModeCorrected").classList.toggle("active", isCorrected);
    document.getElementById("labelModeNaive").classList.toggle("active", !isCorrected);

    const rows = isCorrected ? [
      { raw: "0", uci: "1 (Disease)", n: 138, interp: "disease_present = 1 (Positive)", cls: "text-success" },
      { raw: "1", uci: "0 (Absent)",  n: 165, interp: "disease_present = 0 (Negative)", cls: "text-muted" }
    ] : [
      { raw: "0", uci: "1 (Disease)", n: 138, interp: "Wrongly labeled Healthy (0)", cls: "text-error" },
      { raw: "1", uci: "0 (Absent)",  n: 165, interp: "Wrongly labeled Diseased (1)", cls: "text-error" }
    ];

    document.getElementById("labelAuditRows").innerHTML = rows.map((r) => `
      <tr>
        <td class="mono" style="font-weight:700;">${r.raw}</td>
        <td>${r.uci}</td>
        <td class="mono">${r.n}</td>
        <td class="${r.cls}" style="font-weight:600;">${r.interp}</td>
      </tr>
    `).join("");

    document.getElementById("labelAuditCallout").innerHTML = isCorrected
      ? `<strong class="text-success">Verified Labels:</strong> Recoding <code class="mono">disease_present = 1 - target</code> makes recall and precision measure disease detection across the 138 positive rows.`
      : `<strong class="text-error">Label Inversion Error:</strong> Assuming <code class="mono">target = 1</code> means disease flips both classes. High recall would mean detecting healthy rows while missing disease.`;
  }
  document.getElementById("labelModeCorrected").addEventListener("click", () => renderLabelAudit("corrected"));
  document.getElementById("labelModeNaive").addEventListener("click", () => renderLabelAudit("naive"));
  renderLabelAudit("corrected");

  // =========================================================================
  // 5. STAGE 2: EDA BALANCE, BOX PLOTS, SCHEMA CLEANER, SPEARMAN, CRAMER'S V
  // =========================================================================
  function renderEdaBalance() {
    const svg = document.getElementById("edaBalanceSvg");
    const total = 241, absW = (131 / total) * 420, presW = (110 / total) * 420;
    svg.innerHTML = `
      <text x="16" y="20" fill="var(--text)" font-weight="700">Verified Development Classes (n = 241)</text>
      <rect x="16" y="30" width="${absW.toFixed(1)}" height="32" rx="4" fill="var(--chart-1)" />
      <rect x="${(16 + absW + 2).toFixed(1)}" y="30" width="${(presW - 2).toFixed(1)}" height="32" rx="4" fill="var(--chart-2)" />
      <text x="${(16 + absW / 2).toFixed(1)}" y="50" text-anchor="middle" fill="#ffffff" font-weight="700">Absent: 131 (54.4%)</text>
      <text x="${(16 + absW + presW / 2).toFixed(1)}" y="50" text-anchor="middle" fill="#ffffff" font-weight="700">Present: 110 (45.6%)</text>

      <line x1="16" y1="84" x2="438" y2="84" stroke="var(--border-subtle)" />
      <text x="16" y="106" fill="var(--text)" font-weight="700">Missing Values After Fixed Schema Rules</text>

      <text x="16" y="132" fill="var(--text)" class="mono" font-weight="600">ca (raw code 4 → NaN)</text>
      <rect x="190" y="119" width="160" height="16" rx="3" fill="var(--chart-2)" />
      <text x="358" y="132" fill="var(--text)" class="mono" font-weight="700">4 rows (1.66%)</text>

      <text x="16" y="160" fill="var(--text)" class="mono" font-weight="600">thal (raw code 0 → NaN)</text>
      <rect x="190" y="147" width="40" height="16" rx="3" fill="var(--chart-4)" />
      <text x="238" y="160" fill="var(--text)" class="mono" font-weight="700">1 row (0.41%)</text>

      <text x="16" y="185" fill="var(--text-muted)">All other 11 predictors have 0 missing values. Incomplete rows stay in the dataset.</text>
    `;
  }
  renderEdaBalance();

  function renderBoxPlots() {
    const svg = document.getElementById("boxPlotSvg");
    const padL = 78, padR = 104, W = 460;
    const trackW = W - padL - padR;
    let html = "";
    NUMERIC_STATS.forEach((s, i) => {
      const y = 24 + i * 35;
      const sc = (v) => padL + ((v - s.min) / (s.max - s.min)) * trackW;
      html += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="var(--text)" class="mono" font-weight="600">${s.name}</text>`;
      // Min-Max whisker
      html += `<line x1="${sc(s.min)}" y1="${y}" x2="${sc(s.max)}" y2="${y}" stroke="var(--text-muted)" stroke-width="1.6" />`;
      html += `<line x1="${sc(s.min)}" y1="${y - 5}" x2="${sc(s.min)}" y2="${y + 5}" stroke="var(--text-muted)" stroke-width="1.6" />`;
      html += `<line x1="${sc(s.max)}" y1="${y - 5}" x2="${sc(s.max)}" y2="${y + 5}" stroke="var(--text-muted)" stroke-width="1.6" />`;
      // IQR Box
      const bx = sc(s.q1), bw = Math.max(4, sc(s.q3) - bx);
      html += `<rect x="${bx}" y="${y - 8}" width="${bw}" height="16" rx="3" fill="var(--chart-1)" fill-opacity="0.28" stroke="var(--chart-1)" stroke-width="1.5" />`;
      // Median line
      html += `<line x1="${sc(s.med)}" y1="${y - 9}" x2="${sc(s.med)}" y2="${y + 9}" stroke="var(--chart-1)" stroke-width="2.5" />`;
      // Mean diamond
      const mx = sc(s.mean);
      html += `<polygon points="${mx},${y - 4.5} ${mx + 4.5},${y} ${mx},${y + 4.5} ${mx - 4.5},${y}" fill="var(--chart-2)" />`;
      // Range label
      html += `<text x="${W - padR + 8}" y="${y + 4}" fill="var(--text-muted)" class="mono">${s.min}–${s.max} (${s.med})</text>`;
    });
    svg.innerHTML = html;
  }
  renderBoxPlots();

  function evaluateSchema() {
    const age = Number(document.getElementById("sc_age").value);
    const cp = Number(document.getElementById("sc_cp").value);
    const chol = Number(document.getElementById("sc_chol").value);
    const ca = Number(document.getElementById("sc_ca").value);
    const thal = Number(document.getElementById("sc_thal").value);
    const box = document.getElementById("schemaResultBox");

    const errors = [];
    if (!(age > 0)) errors.push("ValueError: age must be positive.");
    if (!(chol > 0)) errors.push("ValueError: chol must be positive.");
    if (![0, 1, 2, 3].includes(cp)) errors.push(`ValueError: Unsupported cp code {${cp}}. Allowed: 0, 1, 2, 3.`);

    const notes = [];
    let caOut = ca, thalOut = thal;
    if (ca === 4) { caOut = "NaN"; notes.push("ca=4 converted to NaN for fold-level mode imputation."); }
    else if (![0, 1, 2, 3].includes(ca)) errors.push(`ValueError: Unsupported ca code {${ca}}. Allowed: 0–3 or 4 (missing).`);

    if (thal === 0) { thalOut = "NaN"; notes.push("thal=0 converted to NaN for fold-level mode imputation."); }
    else if (![1, 2, 3].includes(thal)) errors.push(`ValueError: Unsupported thal code {${thal}}. Allowed: 1–3 or 0 (missing).`);

    if (errors.length) {
      box.innerHTML = `<div class="text-error" style="font-weight:700;">Schema Check Failed (Fail-Fast Guardrail)</div><div style="margin-top:4px;">${errors.join("<br/>")}</div>`;
    } else {
      const msg = chol >= 450
        ? `High positive value (chol = ${chol}) kept. Do not clip valid measurements automatically.`
        : (notes.length ? notes.join(" ") : "All input codes match the schema. Zero statistics were learned.");
      box.innerHTML = `<div class="text-success" style="font-weight:700;">Schema Passed → { age: ${age}, cp: ${cp}, chol: ${chol}, ca: ${caOut}, thal: ${thalOut} }</div><div class="text-muted" style="margin-top:4px;font-family:var(--font-sans);">${msg}</div>`;
    }
  }
  const SCHEMA_PRESETS = {
    valid:   { age: 55, cp: 0, chol: 327, ca: 0, thal: 2 },
    missing: { age: 52, cp: 2, chol: 233, ca: 4, thal: 0 },
    outlier: { age: 67, cp: 2, chol: 564, ca: 0, thal: 3 },
    badcode: { age: 55, cp: 9, chol: 240, ca: 0, thal: 2 }
  };
  document.querySelectorAll(".schema-preset").forEach((btn) => {
    btn.addEventListener("click", () => {
      Object.entries(SCHEMA_PRESETS[btn.dataset.preset]).forEach(([k, v]) => {
        document.getElementById("sc_" + k).value = v;
      });
      evaluateSchema();
    });
  });
  ["sc_age", "sc_cp", "sc_chol", "sc_ca", "sc_thal"].forEach((id) => {
    document.getElementById(id).addEventListener("input", evaluateSchema);
  });
  evaluateSchema();

  // Spearman Matrix SVG
  function renderSpearman() {
    const svg = document.getElementById("spearmanSvg");
    const n = SPEARMAN_VARS.length, padL = 78, padT = 14, cell = 48;
    let html = "";
    for (let r = 0; r < n; r++) {
      html += `<text x="${padL - 8}" y="${padT + r * cell + cell / 2 + 4}" text-anchor="end" fill="var(--text-muted)" class="mono">${SPEARMAN_SHORT[r]}</text>`;
      html += `<text x="${padL + r * cell + cell / 2}" y="${padT + n * cell + 20}" text-anchor="middle" fill="var(--text-muted)" class="mono">${SPEARMAN_SHORT[r]}</text>`;
      for (let c = 0; c < n; c++) {
        const val = SPEARMAN_MATRIX[r][c], abs = Math.abs(val);
        const fill = val >= 0 ? "var(--chart-2)" : "var(--chart-1)";
        const op = (0.08 + abs * 0.72).toFixed(2);
        const x = padL + c * cell, y = padT + r * cell;
        html += `<g class="sp-cell" data-r="${r}" data-c="${c}" style="cursor:pointer;">
          <rect x="${x + 2}" y="${y + 2}" width="${cell - 4}" height="${cell - 4}" rx="4" fill="${fill}" fill-opacity="${op}" stroke="var(--border-subtle)" />
          <text x="${x + cell / 2}" y="${y + cell / 2 + 4}" text-anchor="middle" fill="var(--text)" class="mono" font-weight="${abs >= 0.35 ? 700 : 500}">${val.toFixed(2)}</text>
        </g>`;
      }
    }
    svg.innerHTML = html;
    svg.querySelectorAll(".sp-cell").forEach((g) => {
      const show = () => {
        const r = Number(g.dataset.r), c = Number(g.dataset.c), v = SPEARMAN_MATRIX[r][c];
        const dir = v === 1 ? "self-correlation" : (v > 0.25 ? "moderate positive" : v < -0.25 ? "moderate negative" : "weak");
        document.getElementById("spearmanInsight").innerHTML =
          `<strong class="mono">${SPEARMAN_VARS[r]}</strong> and <strong class="mono">${SPEARMAN_VARS[c]}</strong>: Spearman ρ = <strong class="mono">${v >= 0 ? "+" : ""}${v.toFixed(2)}</strong> (${dir} link on 241 dev rows).`;
      };
      g.addEventListener("mouseenter", show);
      g.addEventListener("click", show);
    });
  }
  renderSpearman();

  // Cramér's V Bars
  document.getElementById("cramersContainer").innerHTML = CRAMERS_V.map((item) => `
    <div>
      <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;gap:8px;">
        <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
          <strong class="mono">${item.feature}</strong> <span class="text-muted">— ${item.note}</span>
        </span>
        <strong class="mono tabular">${item.v.toFixed(2)}</strong>
      </div>
      <div class="bar-track">
        <div class="bar-fill" style="width:${Math.max(2, Math.round((item.v / 0.6) * 100))}%;background:${item.specialist ? 'var(--chart-2)' : 'var(--chart-1)'};"></div>
      </div>
    </div>
  `).join("");

  // Dictionary Table
  function renderDict(filter) {
    const rows = DATA_DICTIONARY.filter((d) => filter === "all" ? true : (filter === "specialist" ? d.specialist : d.type === filter));
    document.getElementById("dictTableBody").innerHTML = rows.map((d) => `
      <tr>
        <td class="mono" style="font-weight:700;">${d.field}</td>
        <td class="text-muted">${d.type}</td>
        <td class="mono tabular ${d.missing !== '0 (0%)' ? 'text-warning' : 'text-muted'}" style="${d.missing !== '0 (0%)' ? 'font-weight:700;' : ''}">${d.missing}</td>
        <td>${d.type === 'target' ? '—' : (d.reduced ? '<span class="text-success" style="font-weight:600;">Yes (Basic)</span>' : '<span class="text-muted">No (Specialist)</span>')}</td>
        <td class="text-muted">${d.meaning}</td>
      </tr>
    `).join("");
  }
  document.querySelectorAll(".dict-filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".dict-filter").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderDict(btn.dataset.dictFilter);
    });
  });
  renderDict("all");

  // =========================================================================
  // 6. STAGE 3: FEATURE ABLATION, LEADERBOARD & VISUAL DECISION BOUNDARIES
  // =========================================================================
  function renderAblation() {
    const svg = document.getElementById("ablationSvg");
    const W = 880, H = 310, padL = 54, padR = 24, padT = 24, padB = 56;
    const chartW = W - padL - padR, chartH = H - padT - padB;
    const yMin = 0.4, yMax = 1.0;
    const yScale = (v) => padT + chartH * (1 - (v - yMin) / (yMax - yMin));
    let html = "";

    [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0].forEach((t) => {
      const y = yScale(t);
      html += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--border-subtle)" />`;
      html += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="var(--text-muted)" class="mono">${t.toFixed(1)}</text>`;
    });

    const dummyY = yScale(0.456);
    html += `<line x1="${padL}" y1="${dummyY}" x2="${W - padR}" y2="${dummyY}" stroke="var(--text-muted)" stroke-width="1.5" stroke-dasharray="5 4" />`;
    html += `<text x="${W - padR - 4}" y="${dummyY - 6}" text-anchor="end" fill="var(--text-muted)">Dummy baseline (0.456 prevalence)</text>`;

    const groupW = chartW / ABLATION_DATA.length, barW = 28, gap = 6;
    const colors = { original: "var(--chart-1)", interactions: "var(--chart-3)", reduced: "var(--chart-2)" };

    ABLATION_DATA.forEach((d, i) => {
      const gx = padL + i * groupW + groupW / 2;
      const startX = gx - (barW * 3 + gap * 2) / 2;
      ["original", "interactions", "reduced"].forEach((k, ki) => {
        const val = d[k], x = startX + ki * (barW + gap), y = yScale(val), h = yScale(yMin) - y;
        const chosen = d.chosen === k;
        html += `<rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="3" fill="${colors[k]}" fill-opacity="${chosen ? 0.95 : 0.68}" />`;
        html += `<text x="${x + barW / 2}" y="${y - 6}" text-anchor="middle" fill="var(--text)" class="mono" font-weight="${chosen ? 700 : 400}">${val.toFixed(2)}</text>`;
      });
      html += `<text x="${gx}" y="${H - 28}" text-anchor="middle" fill="var(--text)" font-weight="${d.finalist ? 700 : 500}">${d.short}</text>`;
      if (d.finalist) html += `<text x="${gx}" y="${H - 12}" text-anchor="middle" fill="var(--success)" font-weight="700">Finalist</text>`;
    });
    svg.innerHTML = html;
  }
  renderAblation();

  function renderModelBoundary(key) {
    const svg = document.getElementById("modelBoundarySvg");
    // Shared illustrative 2D clinical space (Disease Present = filled coral, Absent = hollow teal)
    const posPts = [[210,30],[245,42],[275,26],[230,66],[262,74],[290,54],[198,52],[260,96],[225,88]];
    const negPts = [[42,88],[66,102],[92,76],[55,54],[118,96],[145,86],[82,42],[112,62],[152,108]];
    let bg = "";
    if (key === "lr") {
      bg = `<polygon points="0,0 198,0 132,128 0,128" fill="var(--chart-1)" fill-opacity="0.10" />
            <polygon points="198,0 320,0 320,128 132,128" fill="var(--chart-2)" fill-opacity="0.12" />
            <line x1="198" y1="0" x2="132" y2="128" stroke="var(--text)" stroke-width="2" />`;
    } else if (key === "dt") {
      bg = `<rect x="0" y="0" width="174" height="128" fill="var(--chart-1)" fill-opacity="0.10" />
            <rect x="174" y="0" width="146" height="128" fill="var(--chart-2)" fill-opacity="0.12" />
            <line x1="174" y1="0" x2="174" y2="128" stroke="var(--text)" stroke-width="2" />
            <line x1="174" y1="78" x2="320" y2="78" stroke="var(--text)" stroke-width="1.5" stroke-dasharray="4 3" />`;
    } else if (key === "rf") {
      bg = `<path d="M180,0 L180,38 L164,38 L164,78 L194,78 L194,104 L172,104 L172,128 L320,128 L320,0 Z" fill="var(--chart-2)" fill-opacity="0.13" />
            <path d="M180,0 L180,38 L164,38 L164,78 L194,78 L194,104 L172,104 L172,128" fill="none" stroke="var(--text)" stroke-width="2" />`;
    } else if (key === "xgb") {
      bg = `<path d="M192,0 L192,32 L170,32 L170,66 L186,66 L186,98 L206,98 L206,128 L320,128 L320,0 Z" fill="var(--chart-2)" fill-opacity="0.13" />
            <path d="M192,0 L192,32 L170,32 L170,66 L186,66 L186,98 L206,98 L206,128" fill="none" stroke="var(--chart-3)" stroke-width="2" />`;
    } else if (key === "svm") {
      bg = `<path d="M210,0 C175,30 160,62 188,92 C202,108 190,120 175,128 L320,128 L320,0 Z" fill="var(--chart-2)" fill-opacity="0.13" />
            <path d="M210,0 C175,30 160,62 188,92 C202,108 190,120 175,128" fill="none" stroke="var(--text)" stroke-width="2" />
            <path d="M226,0 C191,30 176,62 204,92" fill="none" stroke="var(--text-muted)" stroke-width="1" stroke-dasharray="3 3" />`;
    } else if (key === "knn") {
      bg = `<circle cx="230" cy="66" r="46" fill="var(--chart-2)" fill-opacity="0.14" stroke="var(--text)" stroke-width="1.6" stroke-dasharray="4 3" />
            <circle cx="230" cy="66" r="6" fill="none" stroke="var(--text)" stroke-width="2" />`;
    } else {
      bg = `<rect x="0" y="0" width="320" height="128" fill="var(--text-soft)" fill-opacity="0.09" />
            <text x="160" y="68" text-anchor="middle" fill="var(--text-muted)" font-weight="600">Constant P = 0.456 everywhere (no boundary)</text>`;
    }
    const dots = posPts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="var(--chart-2)" />`).join("")
      + negPts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="var(--surface)" stroke="var(--chart-1)" stroke-width="2" />`).join("");
    svg.innerHTML = `<rect x="0" y="0" width="320" height="128" rx="4" fill="var(--surface)" stroke="var(--border-subtle)" />${bg}${dots}`;
  }

  let selectedCvIdx = 0;
  function renderCvLeaderboard() {
    document.getElementById("cvLeaderboardBody").innerHTML = CV_LEADERBOARD.map((m, idx) => {
      const badge = m.finalist > 0 ? `<span class="text-success" style="margin-left:5px;">★</span>` : "";
      return `
        <tr data-cv-idx="${idx}" class="clickable ${idx === selectedCvIdx ? 'selected' : ''}">
          <td style="font-weight:600;">${m.model}${badge}</td>
          <td class="mono" style="font-weight:700;">${m.ap.toFixed(3)} <span class="text-muted" style="font-weight:400;">±${m.ap_sd.toFixed(3)}</span></td>
          <td class="mono">${m.auc.toFixed(3)}</td>
          <td class="mono">${(m.recall * 100).toFixed(1)}%</td>
          <td class="mono">${(m.spec * 100).toFixed(1)}%</td>
          <td class="mono">${m.brier.toFixed(3)}</td>
        </tr>
      `;
    }).join("");

    document.querySelectorAll("#cvLeaderboardBody tr").forEach((tr) => {
      tr.addEventListener("click", () => {
        selectedCvIdx = Number(tr.dataset.cvIdx);
        renderCvLeaderboard();
      });
    });

    const m = CV_LEADERBOARD[selectedCvIdx];
    document.getElementById("modelCardBadge").textContent =
      m.finalist > 0 ? `SHORTLISTED FINALIST #${m.finalist}` : (m.finalist === -1 ? "PREVALENCE BASELINE" : "NOT SHORTLISTED");
    document.getElementById("modelCardTitle").textContent = m.model;
    document.getElementById("modelCardVariant").textContent = m.variant;
    document.getElementById("modelCardHow").textContent = m.how;
    document.getElementById("modelCardLimit").textContent = m.limit;
    document.getElementById("modelCardAcc").textContent = `OOF Acc: ${((m.cm.tn + m.cm.tp) / 241 * 100).toFixed(1)}%`;
    renderModelBoundary(m.key);
    if (window.PML3D) window.PML3D.setModelSurface(m.key);
    document.getElementById("oofCmGrid").innerHTML = `
      <div class="cm-cell"><div class="cm-cell-label">True Negative</div><div class="cm-cell-val">${m.cm.tn}</div></div>
      <div class="cm-cell"><div class="cm-cell-label">False Positive</div><div class="cm-cell-val text-warning">${m.cm.fp}</div></div>
      <div class="cm-cell"><div class="cm-cell-label">False Negative</div><div class="cm-cell-val text-error">${m.cm.fn}</div></div>
      <div class="cm-cell"><div class="cm-cell-label">True Positive</div><div class="cm-cell-val text-success">${m.cm.tp}</div></div>
    `;
  }
  renderCvLeaderboard();

  // =========================================================================
  // 7. STAGE 4: 3×3 NESTED CV GRID, PARSIMONY BAND & THRESHOLD LAB
  // =========================================================================
  function renderNestedGrid() {
    const svg = document.getElementById("nestedGridSvg");
    const folds = [
      { lbl: "Outer 1", valIdx: 2, ap: "0.934" },
      { lbl: "Outer 2", valIdx: 1, ap: "0.909" },
      { lbl: "Outer 3", valIdx: 0, ap: "0.809" }
    ];
    let html = `<text x="8" y="16" fill="var(--text-muted)" font-weight="600">241 Dev Rows Split into 3 Outer Folds (LogReg AP)</text>`;
    folds.forEach((f, r) => {
      const y = 30 + r * 54;
      html += `<text x="8" y="${y + 22}" fill="var(--text)" font-weight="600">${f.lbl}</text>`;
      for (let c = 0; c < 3; c++) {
        const x = 68 + c * 74;
        const isVal = c === f.valIdx;
        html += `<rect x="${x}" y="${y}" width="68" height="36" rx="5" fill="${isVal ? 'var(--chart-2)' : 'var(--chart-1)'}" fill-opacity="${isVal ? 0.22 : 0.16}" stroke="${isVal ? 'var(--chart-2)' : 'var(--chart-1)'}" stroke-width="1.4" />`;
        html += `<text x="${x + 34}" y="${y + 16}" text-anchor="middle" fill="var(--text)" font-weight="600">${isVal ? 'Held Out' : 'Inner 3-CV'}</text>`;
        html += `<text x="${x + 34}" y="${y + 30}" text-anchor="middle" fill="var(--text-muted)">${isVal ? 'Score' : '20 draws'}</text>`;
      }
      html += `<text x="296" y="${y + 22}" fill="var(--text)" class="mono" font-weight="700">${f.ap}</text>`;
    });
    html += `<text x="8" y="204" fill="var(--text-muted)">Outer mean: 0.884 ± 0.066 SD across all 3 held-out splits.</text>`;
    svg.innerHTML = html;
  }
  renderNestedGrid();

  function renderNestedCv() {
    const svg = document.getElementById("nestedCvSvg");
    const data = [
      { name: "Random Forest", train: 0.960, val: 0.887, sd: 0.061, champ: false },
      { name: "Logistic Reg ★", train: 0.939, val: 0.884, sd: 0.066, champ: true },
      { name: "RBF SVM", train: 0.931, val: 0.874, sd: 0.047, champ: false }
    ];
    const W = 560, H = 215, padL = 116, padR = 52, padT = 28, padB = 32;
    const xMin = 0.70, xMax = 1.02;
    const xScale = (v) => padL + (W - padL - padR) * ((v - xMin) / (xMax - xMin));
    let html = "";

    [0.75, 0.80, 0.85, 0.90, 0.95, 1.00].forEach((t) => {
      const x = xScale(t);
      html += `<line x1="${x}" y1="${padT}" x2="${x}" y2="${H - padB}" stroke="var(--border-subtle)" />`;
      html += `<text x="${x}" y="${H - 10}" text-anchor="middle" fill="var(--text-muted)" class="mono">${t.toFixed(2)}</text>`;
    });

    const xLo = xScale(0.877), xHi = xScale(0.887);
    html += `<rect x="${xLo}" y="${padT}" width="${xHi - xLo}" height="${H - padT - padB}" fill="var(--success)" fill-opacity="0.14" />`;
    html += `<text x="${xHi}" y="${padT - 8}" text-anchor="middle" fill="var(--success)" font-weight="700">0.010 parsimony zone</text>`;

    data.forEach((d, i) => {
      const cy = padT + 26 + i * 48;
      html += `<text x="${padL - 10}" y="${cy + 4}" text-anchor="end" fill="var(--text)" font-weight="${d.champ ? 700 : 500}">${d.name}</text>`;
      html += `<rect x="${xScale(xMin)}" y="${cy - 14}" width="${xScale(d.train) - xScale(xMin)}" height="11" rx="3" fill="var(--chart-3)" fill-opacity="0.38" />`;
      html += `<text x="${xScale(d.train) + 5}" y="${cy - 5}" fill="var(--text-muted)" class="mono">${d.train.toFixed(3)}</text>`;
      html += `<rect x="${xScale(xMin)}" y="${cy + 2}" width="${xScale(d.val) - xScale(xMin)}" height="14" rx="3" fill="${d.champ ? 'var(--chart-1)' : 'var(--chart-2)'}" />`;
      const wL = xScale(Math.max(xMin, d.val - d.sd)), wR = xScale(Math.min(xMax, d.val + d.sd));
      html += `<line x1="${wL}" y1="${cy + 9}" x2="${wR}" y2="${cy + 9}" stroke="var(--text)" stroke-width="1.6" />`;
      html += `<text x="${wR + 6}" y="${cy + 13}" fill="var(--text)" class="mono" font-weight="700">${d.val.toFixed(3)}</text>`;
    });
    svg.innerHTML = html;
  }
  renderNestedCv();

  // Threshold Lab
  let activeThModel = "lr";
  function interpolateCurve(pts, t) {
    if (t <= pts[0][0]) return { recall: pts[0][1], spec: pts[0][2] };
    for (let i = 1; i < pts.length; i++) {
      if (t <= pts[i][0]) {
        const [t0, r0, s0] = pts[i - 1], [t1, r1, s1] = pts[i];
        const f = (t - t0) / (t1 - t0);
        return { recall: r0 + f * (r1 - r0), spec: s0 + f * (s1 - s0) };
      }
    }
    const last = pts[pts.length - 1];
    return { recall: last[1], spec: last[2] };
  }

  function computeMetricsAtT(modelKey, t) {
    const { recall, spec } = interpolateCurve(THRESHOLD_MODELS[modelKey].pts, t);
    const P = 110, N = 131;
    const tp = Math.round(recall * P), fn = P - tp;
    const tn = Math.round(spec * N), fp = N - tn;
    const rec = tp / P, sp = tn / N;
    const prec = (tp + fp) > 0 ? tp / (tp + fp) : 0;
    const f2 = (4 * prec + rec) > 0 ? (5 * prec * rec) / (4 * prec + rec) : 0;
    return { tp, fn, tn, fp, recall: rec, spec: sp, prec, f2 };
  }

  function renderThresholdLab() {
    const t = Number(document.getElementById("thresholdSlider").value);
    document.getElementById("thresholdReadout").textContent = t.toFixed(3);
    if (window.PML3D) window.PML3D.setThresholdPlane(t);
    const cfg = THRESHOLD_MODELS[activeThModel];
    const m = computeMetricsAtT(activeThModel, t);

    document.getElementById("thRecall").textContent = (m.recall * 100).toFixed(1) + "%";
    document.getElementById("thSpec").textContent = (m.spec * 100).toFixed(1) + "%";
    document.getElementById("thPrec").textContent = (m.prec * 100).toFixed(1) + "%";
    document.getElementById("thF2").textContent = m.f2.toFixed(3);

    document.getElementById("feasibilityStatus").innerHTML = m.spec >= 0.60
      ? `<span class="text-success">● Allowed Operating Point</span> (Specificity ≥ 60% floor met)`
      : `<span class="text-error">● Below Specificity Floor</span> (${(m.spec * 100).toFixed(1)}% &lt; 60% limit)`;

    document.getElementById("thCmGrid").innerHTML = `
      <div class="cm-cell"><div class="cm-cell-label">TN</div><div class="cm-cell-val">${m.tn}</div></div>
      <div class="cm-cell"><div class="cm-cell-label">FP</div><div class="cm-cell-val text-warning">${m.fp}</div></div>
      <div class="cm-cell"><div class="cm-cell-label">FN</div><div class="cm-cell-val text-error">${m.fn}</div></div>
      <div class="cm-cell"><div class="cm-cell-label">TP</div><div class="cm-cell-val text-success">${m.tp}</div></div>
    `;

    const svg = document.getElementById("thresholdSvg");
    const W = 620, H = 295, padL = 48, padR = 20, padT = 26, padB = 42;
    const xScale = (v) => padL + (W - padL - padR) * ((v - 0.05) / 0.90);
    const yScale = (v) => padT + (H - padT - padB) * (1 - v);

    const ts = [];
    for (let x = 0.05; x <= 0.951; x += 0.015) ts.push(Number(x.toFixed(3)));
    const curvePts = ts.map((tv) => ({ t: tv, ...computeMetricsAtT(activeThModel, tv) }));
    const firstFeasible = curvePts.find((p) => p.spec >= 0.60);

    let html = "";
    if (firstFeasible) {
      const fx = xScale(firstFeasible.t);
      html += `<rect x="${fx}" y="${padT}" width="${W - padR - fx}" height="${H - padT - padB}" fill="var(--success)" fill-opacity="0.07" />`;
      html += `<text x="${W - padR - 6}" y="${padT + 14}" text-anchor="end" fill="var(--success)" font-weight="600">Allowed zone (Spec ≥ 0.60)</text>`;
    }

    [0, 0.2, 0.4, 0.6, 0.8, 1.0].forEach((tk) => {
      const y = yScale(tk);
      html += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${tk === 0.6 ? 'var(--text-muted)' : 'var(--border-subtle)'}" ${tk === 0.6 ? 'stroke-dasharray="4 3"' : ''} />`;
      html += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="var(--text-muted)" class="mono">${tk.toFixed(1)}</text>`;
    });
    [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].forEach((tk) => {
      html += `<text x="${xScale(tk)}" y="${H - 20}" text-anchor="middle" fill="var(--text-muted)" class="mono">${tk.toFixed(1)}</text>`;
    });
    html += `<text x="${(padL + W - padR) / 2}" y="${H - 3}" text-anchor="middle" fill="var(--text-muted)">Decision Threshold</text>`;

    const makePath = (key) => curvePts.map((p, i) => `${i === 0 ? "M" : "L"} ${xScale(p.t).toFixed(1)} ${yScale(p[key]).toFixed(1)}`).join(" ");
    html += `<path d="${makePath('recall')}" fill="none" stroke="var(--chart-1)" stroke-width="2.5" />`;
    html += `<path d="${makePath('spec')}" fill="none" stroke="var(--chart-4)" stroke-width="2.5" />`;
    html += `<path d="${makePath('prec')}" fill="none" stroke="var(--chart-3)" stroke-width="2" />`;
    html += `<path d="${makePath('f2')}" fill="none" stroke="var(--chart-2)" stroke-width="2.5" />`;

    const cx = xScale(cfg.chosen);
    html += `<line x1="${cx}" y1="${padT}" x2="${cx}" y2="${H - padB}" stroke="var(--text-muted)" stroke-width="1.5" stroke-dasharray="4 3" />`;
    html += `<text x="${cx}" y="${padT - 8}" text-anchor="middle" fill="var(--text-muted)" class="mono">chosen ${cfg.chosen.toFixed(3)}</text>`;

    const ax = xScale(t);
    html += `<line x1="${ax}" y1="${padT}" x2="${ax}" y2="${H - padB}" stroke="var(--text)" stroke-width="2" />`;
    [["recall", "var(--chart-1)"], ["spec", "var(--chart-4)"], ["prec", "var(--chart-3)"], ["f2", "var(--chart-2)"]].forEach(([k, col]) => {
      html += `<circle cx="${ax}" cy="${yScale(m[k])}" r="4.5" fill="${col}" stroke="var(--surface)" stroke-width="1.5" />`;
    });

    [["Recall", "var(--chart-1)"], ["Spec", "var(--chart-4)"], ["Prec", "var(--chart-3)"], ["F2", "var(--chart-2)"]].forEach(([lbl, col], i) => {
      const lx = padL + 10 + i * 74;
      html += `<rect x="${lx}" y="${padT + 5}" width="10" height="3" fill="${col}" />`;
      html += `<text x="${lx + 14}" y="${padT + 10}" fill="var(--text)">${lbl}</text>`;
    });

    svg.innerHTML = html;
  }

  document.getElementById("thresholdSlider").addEventListener("input", renderThresholdLab);
  document.getElementById("snapChosenBtn").addEventListener("click", () => {
    document.getElementById("thresholdSlider").value = THRESHOLD_MODELS[activeThModel].chosen;
    renderThresholdLab();
  });
  document.getElementById("snapDefaultBtn").addEventListener("click", () => {
    document.getElementById("thresholdSlider").value = 0.50;
    renderThresholdLab();
  });
  document.querySelectorAll(".th-model-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeThModel = btn.dataset.thModel;
      document.querySelectorAll(".th-model-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("thresholdSlider").value = THRESHOLD_MODELS[activeThModel].chosen;
      renderThresholdLab();
    });
  });
  renderThresholdLab();

  // =========================================================================
  // 8. STAGE 5: BOOTSTRAP FOREST PLOT & TEST CURVES
  // =========================================================================
  function renderBootstrap(metricKey) {
    const svg = document.getElementById("bootstrapSvg");
    const rows = BOOTSTRAP_DATA[metricKey];
    const isBrier = metricKey === "brier";
    const xMin = isBrier ? 0.0 : 0.50, xMax = isBrier ? 0.20 : 1.02;
    const W = 460, H = 210, padL = 148, padR = 24, padT = 22, padB = 34;
    const xScale = (v) => padL + (W - padL - padR) * ((v - xMin) / (xMax - xMin));
    let html = "";

    (isBrier ? [0.00, 0.05, 0.10, 0.15, 0.20] : [0.5, 0.6, 0.7, 0.8, 0.9, 1.0]).forEach((tk) => {
      const x = xScale(tk);
      html += `<line x1="${x}" y1="${padT}" x2="${x}" y2="${H - padB}" stroke="var(--border-subtle)" />`;
      html += `<text x="${x}" y="${H - 12}" text-anchor="middle" fill="var(--text-muted)" class="mono">${tk.toFixed(2)}</text>`;
    });

    rows.forEach((r, i) => {
      const y = padT + 30 + i * 48;
      html += `<text x="${padL - 10}" y="${y + 4}" text-anchor="end" fill="var(--text)" font-weight="${i === 0 ? 700 : 500}">${r.model}</text>`;
      html += `<line x1="${xScale(r.lo)}" y1="${y}" x2="${xScale(r.hi)}" y2="${y}" stroke="${r.color}" stroke-width="3.5" stroke-linecap="round" />`;
      html += `<line x1="${xScale(r.lo)}" y1="${y - 6}" x2="${xScale(r.lo)}" y2="${y + 6}" stroke="${r.color}" stroke-width="2" />`;
      html += `<line x1="${xScale(r.hi)}" y1="${y - 6}" x2="${xScale(r.hi)}" y2="${y + 6}" stroke="${r.color}" stroke-width="2" />`;
      html += `<circle cx="${xScale(r.est)}" cy="${y}" r="5.5" fill="${r.color}" stroke="var(--surface)" stroke-width="1.5" />`;
      html += `<text x="${xScale(r.est)}" y="${y - 11}" text-anchor="middle" fill="var(--text)" class="mono" font-weight="600">${r.est.toFixed(3)} [${r.lo.toFixed(3)}–${r.hi.toFixed(3)}]</text>`;
    });
    svg.innerHTML = html;
    document.getElementById("bootTakeaway").textContent = BOOT_NOTES[metricKey];
  }
  document.getElementById("bootMetricSelect").addEventListener("change", (e) => renderBootstrap(e.target.value));
  renderBootstrap("average_precision");

  function renderTestCurve(kind) {
    const svg = document.getElementById("testCurveSvg");
    const cfg = TEST_CURVES[kind];
    const W = 460, H = 245, padL = 50, padR = 18, padT = 16, padB = 42;
    const xScale = (v) => padL + (W - padL - padR) * v;
    const yScale = (v) => padT + (H - padT - padB) * (1 - v);
    let html = "";

    [0, 0.25, 0.5, 0.75, 1.0].forEach((t) => {
      const x = xScale(t), y = yScale(t);
      html += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--border-subtle)" />`;
      html += `<line x1="${x}" y1="${padT}" x2="${x}" y2="${H - padB}" stroke="var(--border-subtle)" />`;
      html += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="var(--text-muted)" class="mono">${t.toFixed(2)}</text>`;
      html += `<text x="${x}" y="${H - 22}" text-anchor="middle" fill="var(--text-muted)" class="mono">${t.toFixed(2)}</text>`;
    });
    html += `<text x="${(padL + W - padR) / 2}" y="${H - 4}" text-anchor="middle" fill="var(--text-muted)">${cfg.xLabel}</text>`;

    if (cfg.diag) html += `<line x1="${xScale(0)}" y1="${yScale(0)}" x2="${xScale(1)}" y2="${yScale(1)}" stroke="var(--text-muted)" stroke-width="1.2" stroke-dasharray="4 4" />`;
    if (cfg.prevalence) {
      const py = yScale(cfg.prevalence);
      html += `<line x1="${padL}" y1="${py}" x2="${W - padR}" y2="${py}" stroke="var(--text-muted)" stroke-width="1.2" stroke-dasharray="4 4" />`;
      html += `<text x="${padL + 6}" y="${py - 5}" fill="var(--text-muted)">Test prevalence (0.459)</text>`;
    }

    cfg.series.forEach((s) => {
      const d = s.pts.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${xScale(x).toFixed(1)} ${yScale(y).toFixed(1)}`).join(" ");
      html += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.4" />`;
      if (cfg.dots) s.pts.forEach(([x, y]) => {
        html += `<circle cx="${xScale(x)}" cy="${yScale(y)}" r="4" fill="${s.color}" stroke="var(--surface)" stroke-width="1.2" />`;
      });
    });

    const legX = kind === "cal" ? padL + 10 : W - 188, legY = kind === "cal" ? padT + 8 : H - padB - 66;
    html += `<rect x="${legX}" y="${legY}" width="174" height="58" rx="5" fill="var(--surface)" fill-opacity="0.94" stroke="var(--border)" />`;
    cfg.series.forEach((s, i) => {
      html += `<line x1="${legX + 10}" y1="${legY + 15 + i * 16}" x2="${legX + 24}" y2="${legY + 15 + i * 16}" stroke="${s.color}" stroke-width="2.5" />`;
      html += `<text x="${legX + 30}" y="${legY + 19 + i * 16}" fill="var(--text)">${s.name}</text>`;
    });

    svg.innerHTML = html;
    document.getElementById("curveNote").textContent = cfg.note;
  }
  document.querySelectorAll(".curve-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".curve-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderTestCurve(btn.dataset.curve);
    });
  });
  renderTestCurve("roc");

  // =========================================================================
  // 9. STAGE 6: PERMUTATION IMPORTANCE SHARE, SUBGROUPS & FAILURE CASES
  // =========================================================================
  function renderImportance(modelKey) {
    const rows = IMPORTANCE_DATA[modelKey];
    let specSum = 0, basicSum = 0;
    rows.forEach((r) => {
      if (r.mean > 0) {
        if (SPECIALIST_SET.has(r.f)) specSum += r.mean;
        else basicSum += r.mean;
      }
    });
    const specPct = Math.round((specSum / (specSum + basicSum)) * 100);
    const basicPct = 100 - specPct;

    document.getElementById("importanceShareBox").innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;font-size:12px;gap:8px;">
        <strong>Share of Positive Permutation AP Drop</strong>
        <span class="mono tabular"><span style="color:var(--chart-2);font-weight:700;">Specialist tests: ${specPct}%</span> · <span style="color:var(--chart-1);font-weight:700;">Basic features: ${basicPct}%</span></span>
      </div>
      <div style="display:flex;height:12px;border-radius:6px;overflow:hidden;gap:2px;">
        <div style="width:${specPct}%;background:var(--chart-2);"></div>
        <div style="width:${basicPct}%;background:var(--chart-1);"></div>
      </div>
    `;

    const svg = document.getElementById("importanceSvg");
    const W = 820, H = 380, padL = 88, padR = 72, padT = 14, padB = 34;
    const xMin = -0.02, xMax = 0.095;
    const xScale = (v) => padL + (W - padL - padR) * ((v - xMin) / (xMax - xMin));
    const rowH = (H - padT - padB) / rows.length;
    let html = "";

    [-0.02, 0.00, 0.02, 0.04, 0.06, 0.08].forEach((tk) => {
      const x = xScale(tk);
      html += `<line x1="${x}" y1="${padT}" x2="${x}" y2="${H - padB}" stroke="${tk === 0 ? 'var(--text)' : 'var(--border-subtle)'}" stroke-width="${tk === 0 ? 1.5 : 1}" />`;
      html += `<text x="${x}" y="${H - 12}" text-anchor="middle" fill="var(--text-muted)" class="mono">${tk.toFixed(2)}</text>`;
    });

    const zeroX = xScale(0);
    rows.forEach((r, i) => {
      const y = padT + i * rowH + rowH / 2;
      const col = SPECIALIST_SET.has(r.f) ? "var(--chart-2)" : "var(--chart-1)";
      const bx = r.mean >= 0 ? zeroX : xScale(r.mean);
      const bw = Math.max(2, Math.abs(xScale(r.mean) - zeroX));
      html += `<text x="${padL - 10}" y="${y + 4}" text-anchor="end" fill="var(--text)" class="mono" font-weight="${i < 3 ? 700 : 500}">${r.f}</text>`;
      html += `<rect x="${bx}" y="${y - 8}" width="${bw}" height="16" rx="3" fill="${col}" fill-opacity="0.88" />`;
      const wL = xScale(Math.max(xMin, r.mean - r.sd)), wR = xScale(Math.min(xMax, r.mean + r.sd));
      html += `<line x1="${wL}" y1="${y}" x2="${wR}" y2="${y}" stroke="var(--text)" stroke-width="1.4" />`;
      html += `<line x1="${wL}" y1="${y - 4}" x2="${wL}" y2="${y + 4}" stroke="var(--text)" stroke-width="1.4" />`;
      html += `<line x1="${wR}" y1="${y - 4}" x2="${wR}" y2="${y + 4}" stroke="var(--text)" stroke-width="1.4" />`;
      html += `<text x="${wR + 6}" y="${y + 4}" fill="var(--text-muted)" class="mono">${r.mean >= 0 ? "+" : ""}${r.mean.toFixed(4)}</text>`;
    });
    svg.innerHTML = html;
  }
  document.querySelectorAll(".imp-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".imp-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderImportance(btn.dataset.impModel);
    });
  });
  renderImportance("lr");

  function renderSubgroups(partKey) {
    const data = SUBGROUP_DATA[partKey];
    document.getElementById("subgroupWarning").textContent = data.warning;
    document.getElementById("subgroupContainer").innerHTML = data.rows.map((r) => {
      const loPct = (r.wLo * 100).toFixed(1), hiPct = (r.wHi * 100).toFixed(1), recPct = (r.recall * 100).toFixed(1);
      const tiny = r.pos <= 5;
      return `
        <div class="card-subtle tabular" style="font-size:13px;">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;margin-bottom:8px;">
            <div><span class="text-muted">${r.attr}:</span> <strong>${r.group}</strong> <span class="mono text-muted" style="font-size:12px;">n=${r.n} (${r.pos}+ / ${r.neg}−)</span></div>
            <div class="mono" style="font-size:12px;">Recall <strong>${recPct}%</strong> · Spec ${(r.spec * 100).toFixed(1)}% · Prec ${(r.prec * 100).toFixed(1)}%</div>
          </div>
          <div style="position:relative;height:10px;border-radius:5px;background:var(--surface);border:1px solid var(--border-subtle);">
            <div style="position:absolute;top:0;bottom:0;left:${loPct}%;width:${(r.wHi - r.wLo) * 100}%;background:${tiny ? 'var(--warning)' : 'var(--chart-1)'};opacity:0.42;border-radius:4px;"></div>
            <div style="position:absolute;top:-2px;bottom:-2px;left:calc(${recPct}% - 2px);width:4px;background:${tiny ? 'var(--warning)' : 'var(--chart-1)'};border-radius:2px;"></div>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:5px;" class="mono text-muted">
            <span>95% Wilson Recall CI: [${loPct}% – ${hiPct}%]</span>
            ${tiny ? '<span class="text-warning" style="font-weight:700;">Small support (n = 2)!</span>' : ''}
          </div>
        </div>
      `;
    }).join("");
  }
  document.querySelectorAll(".audit-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".audit-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderSubgroups(btn.dataset.auditPart);
    });
  });
  renderSubgroups("dev");

  document.getElementById("failureCards").innerHTML = FAILURE_CASES.map((c) => {
    const isFN = c.type === "False negative";
    const pct = (c.prob * 100).toFixed(1);
    return `
      <div class="card-subtle tabular" style="font-size:12px;">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
          <strong class="mono">Row #${c.id} · Age ${c.age} · ${c.sex}</strong>
          <strong class="${isFN ? 'text-error' : 'text-warning'}">${c.type}</strong>
        </div>
        <div class="text-muted" style="margin-bottom:6px;">CP: ${c.cp} · BP ${c.bp} · Chol ${c.chol} · Actual: <strong>${c.actual}</strong></div>
        <div style="position:relative;height:8px;border-radius:4px;background:var(--surface);border:1px solid var(--border-subtle);">
          <div style="height:100%;width:${pct}%;background:${isFN ? 'var(--error)' : 'var(--warning)'};border-radius:4px;"></div>
          <div style="position:absolute;top:-3px;bottom:-3px;left:21.5%;width:2px;background:var(--text);" title="Cutoff 0.215"></div>
        </div>
        <div class="mono text-muted" style="display:flex;justify-content:space-between;margin-top:4px;">
          <span>Score = <strong style="color:var(--text);">${c.prob.toFixed(3)}</strong></span>
          <span>Cutoff 0.215 → Pred: ${c.pred}</span>
        </div>
      </div>
    `;
  }).join("");

  // =========================================================================
  // 10. STAGE 7: PRODUCTION ARCHITECTURE SVG & 6-QUESTION QUIZ
  // =========================================================================
  function renderInference(useSaved) {
    document.getElementById("inferUseSaved").classList.toggle("active", useSaved);
    document.getElementById("inferUseDefault").classList.toggle("active", !useSaved);
    const cutoff = useSaved ? "0.215" : "0.500";
    const gateCol = useSaved ? "var(--success)" : "var(--warning)";

    document.getElementById("pipelineArchSvg").innerHTML = `
      <rect x="6" y="24" width="176" height="104" rx="7" fill="var(--surface-subtle)" stroke="var(--border)" stroke-width="1.5" />
      <text x="18" y="46" fill="var(--text-muted)" font-weight="700">1. RAW RECORD #0</text>
      <text x="18" y="68" fill="var(--text)" class="mono">age=55, sex=0, cp=0</text>
      <text x="18" y="86" fill="var(--text)" class="mono">bp=180, chol=327</text>
      <text x="18" y="104" fill="var(--text)" class="mono">oldpeak=3.4, ca=0</text>

      <path d="M184 76 L214 76" stroke="var(--primary)" stroke-width="2" />
      <rect x="216" y="24" width="194" height="104" rx="7" fill="var(--surface-subtle)" stroke="var(--primary)" stroke-width="1.5" />
      <text x="228" y="46" fill="var(--primary)" font-weight="700">2. SAVED .JOBLIB</text>
      <text x="228" y="68" fill="var(--text)">heart_schema.py check</text>
      <text x="228" y="86" fill="var(--text)">Impute + Scale + OHE</text>
      <text x="228" y="104" fill="var(--text-muted)" class="mono">13 raw → 32 columns</text>

      <path d="M412 76 L442 76" stroke="var(--primary)" stroke-width="2" />
      <rect x="444" y="24" width="180" height="104" rx="7" fill="var(--surface-subtle)" stroke="var(--chart-1)" stroke-width="1.5" />
      <text x="456" y="46" fill="var(--chart-1)" font-weight="700">3. PROBABILITY</text>
      <text x="456" y="76" fill="var(--text)" class="mono" font-weight="700" style="font-size:18px;">P = 0.8789</text>
      <text x="456" y="104" fill="var(--text-muted)">Single = Batch (1e-12)</text>

      <path d="M626 76 L656 76" stroke="${gateCol}" stroke-width="2" />
      <rect x="658" y="24" width="216" height="104" rx="7" fill="var(--surface-subtle)" stroke="${gateCol}" stroke-width="2" />
      <text x="670" y="46" fill="${gateCol}" font-weight="700">${useSaved ? '4. SAVED JSON GATE' : '4. DEFAULT .predict()'}</text>
      <text x="670" y="72" fill="var(--text)" class="mono" font-weight="700">0.8789 ≥ ${cutoff} → 1</text>
      <text x="670" y="96" fill="var(--text-muted)">${useSaved ? 'Matches F2 policy' : 'Silently drops 0.215–0.499!'}</text>
    `;

    document.getElementById("inferDecisionBox").innerHTML = useSaved
      ? `<strong class="text-success">Correct Production Reuse:</strong> Load <code class="mono">logistic_regression.joblib</code> with <code class="mono">logistic_regression_final.json</code>. Apply the frozen 0.215 cutoff to predicted class-1 probabilities.`
      : `<strong class="text-warning">Silent Threshold Bug:</strong> Calling default <code class="mono">.predict()</code> uses 0.500. Any record scoring between 0.215 and 0.499 flips to negative and breaks the chosen F2 recall target.`;
  }
  document.getElementById("inferUseSaved").addEventListener("click", () => renderInference(true));
  document.getElementById("inferUseDefault").addEventListener("click", () => renderInference(false));
  renderInference(true);

  // Quiz
  const quizAnswers = {};
  function renderQuiz() {
    const correct = Object.entries(quizAnswers).filter(([qi, opt]) => QUIZ_QUESTIONS[qi].correct === opt).length;
    document.getElementById("quizScoreBadge").textContent = `Score: ${correct} / ${QUIZ_QUESTIONS.length}`;

    document.getElementById("quizContainer").innerHTML = QUIZ_QUESTIONS.map((item, qi) => {
      const picked = quizAnswers[qi], done = picked !== undefined;
      return `
        <div class="card-subtle stack-sm" style="font-size:13px;">
          <strong>${item.q}</strong>
          <div class="stack-sm" style="gap:6px;">
            ${item.options.map((opt, oi) => {
              let cls = "quiz-opt";
              let mark = "";
              if (done) {
                if (oi === item.correct) { cls += " is-correct"; mark = " ✓"; }
                else if (oi === picked) { cls += " is-wrong"; mark = " ✕"; }
                else { cls += " is-dim"; }
              }
              return `<button type="button" data-qi="${qi}" data-oi="${oi}" class="${cls}">${opt}${mark}</button>`;
            }).join("")}
          </div>
          ${done ? `<div class="text-muted"><strong class="${picked === item.correct ? 'text-success' : 'text-error'}">${picked === item.correct ? 'Correct:' : 'Review:'}</strong> ${item.explain}</div>` : ""}
        </div>
      `;
    }).join("");

    document.querySelectorAll(".quiz-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        quizAnswers[Number(btn.dataset.qi)] = Number(btn.dataset.oi);
        renderQuiz();
      });
    });
  }
  document.getElementById("resetQuizBtn").addEventListener("click", () => {
    Object.keys(quizAnswers).forEach((k) => delete quizAnswers[k]);
    renderQuiz();
  });
  renderQuiz();

  // =========================================================================
  // 11. INITIALIZE 3D VISUALIZERS & VIEW TOGGLES
  // =========================================================================
  const heroView3dBtn = document.getElementById("heroView3dBtn");
  const heroViewArtBtn = document.getElementById("heroViewArtBtn");
  const hero3dWrap = document.getElementById("hero3dWrap");
  const hero3dControls = document.getElementById("hero3dControls");
  const heroArtWrap = document.getElementById("heroArtWrap");
  if (heroView3dBtn && heroViewArtBtn) {
    heroView3dBtn.addEventListener("click", () => {
      heroView3dBtn.classList.add("active");
      heroViewArtBtn.classList.remove("active");
      hero3dWrap.classList.remove("hidden");
      hero3dControls.classList.remove("hidden");
      heroArtWrap.classList.add("hidden");
      window.dispatchEvent(new Event("resize"));
    });
    heroViewArtBtn.addEventListener("click", () => {
      heroViewArtBtn.classList.add("active");
      heroView3dBtn.classList.remove("active");
      hero3dWrap.classList.add("hidden");
      hero3dControls.classList.add("hidden");
      heroArtWrap.classList.remove("hidden");
    });
  }

  const modelView3dBtn = document.getElementById("modelView3dBtn");
  const modelView2dBtn = document.getElementById("modelView2dBtn");
  const model3dWrap = document.getElementById("model3dWrap");
  const model2dWrap = document.getElementById("model2dWrap");
  if (modelView3dBtn && modelView2dBtn) {
    modelView3dBtn.addEventListener("click", () => {
      modelView3dBtn.classList.add("active");
      modelView2dBtn.classList.remove("active");
      model3dWrap.classList.remove("hidden");
      model2dWrap.classList.add("hidden");
      window.dispatchEvent(new Event("resize"));
    });
    modelView2dBtn.addEventListener("click", () => {
      modelView2dBtn.classList.add("active");
      modelView3dBtn.classList.remove("active");
      model3dWrap.classList.add("hidden");
      model2dWrap.classList.remove("hidden");
    });
  }

  if (window.PML3D) {
    window.PML3D.initAll();
    window.PML3D.setModelSurface(CV_LEADERBOARD[selectedCvIdx].key);
    window.PML3D.setThresholdPlane(Number(document.getElementById("thresholdSlider").value));
  }
})();
