# Restore with Confidence

Function: **RECOVER**  
Package: `recovery-business-continuity`

A critical service has been isolated after a ransomware simulation; the recovery team must validate backups, restoration integrity and business readiness.

This scenario is fictional and is designed for practical assessment. Its runtime manifest is `scenario.json`; evidence content is stored in `evidence/`; scenario-specific media belongs in `media/`.

## Package contents

- `scenario.json`: scenario metadata, task definitions, candidate prompts, answer keys and evaluator rubrics.
- `evidence/`: source records rendered in the Evidence Vault.
- `media/`: optional scenario-specific images/diagrams.

## Authoring requirements

- Preserve unique task, evidence and message IDs.
- Use the shared skill IDs: `evidence`, `risk` and `communication`.
- Maintain 30 evidence points, 40 risk points and 30 communication points (100 total).
- Keep candidate-facing facts in the manifest/evidence; keep answer keys, rubric criteria and rationales server-side.
- Cite evidence references from tasks and verify every referenced ID exists.
- Use fictional entities and data only.

See `docs/assessment/scoring-rubric.md` for the evaluation specification.
