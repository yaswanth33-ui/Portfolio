---
title: "Practical RAG Evaluation: Signal Over Vanity"
excerpt: "Latency, grounding, coverage & answer utility beat BLEU scores."
---

Retrieval‑Augmented Generation (RAG) lives or dies on retrieval quality _and_ how generation uses it.

Key evaluation pillars:

1. Grounding: Are cited chunks **actually** supporting claims?
2. Coverage: Does the retrieved context span the needed concepts?
3. Latency: End‑to‑end (query → answer) & breakdown (embed / retrieve / rerank / generate).
4. Faithfulness vs. Hallucination: Claim-level factual checks.
5. Answer Utility: Human eval on usefulness / actionability.

Useful quantitative hooks:

- Context hit rate (target facts present in top-k)
- Unique doc diversity (dedup ratio)
- Retrieval MRR / nDCG (if labeled)
- Generation grounded token %
- Citation correctness (span alignment)

Workflow suggestion:

- Start small: 25–50 gold Q/A pairs.
- Add templated adversarial queries (ambiguous, missing data, multi-hop).
- Run automatic metrics nightly; human audit weekly.
- Track drift: embedding model updates silently shift behavior.

Ship dashboards that tie _changes_ (index rebuild, model swap) to evaluation deltas.

Coming soon: lightweight synthetic data generation for stress cases.
