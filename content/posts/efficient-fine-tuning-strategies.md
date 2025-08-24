---
title: "Efficient Fine‑Tuning: When Full Training Is Overkill"
excerpt: "PEFT, LoRA, QLoRA & retrieval over brute‑force full model retraining."
---

Not every improvement requires end‑to‑end retraining. Modern efficiency stacks let you adapt large foundation models with minimal compute.

Core levers:

- Parameter‑Efficient Fine‑Tuning (PEFT): Freeze >99% of base weights.
- LoRA / QLoRA: Low‑rank adapters + quantized base = big savings.
- Prompt / Instruction Layering: Sometimes _no_ weight updates required.
- Retrieval Augmentation: Externalize fresh knowledge instead of baking it in.
- Guardrails + Format Enforcement: Reduce hallucination via constrained decoding.

Decision heuristic:

| Goal                 | Start With                   |
| -------------------- | ---------------------------- |
| Add domain knowledge | RAG prototype                |
| Style / tone change  | Prompt templates             |
| Structured output    | Grammar constrained decoding |
| Long‑tail factuality | Retriever + reranker         |
| Latency reduction    | Quantization + early exit    |

Measure:

- Token efficiency (output tokens / useful tokens)
- Adapter parameter % vs. baseline
- Task delta vs. zero‑shot baseline
- Memory footprint (GPU VRAM)

More deep dives coming (adapter merging, multi‑task layering, distillation).
