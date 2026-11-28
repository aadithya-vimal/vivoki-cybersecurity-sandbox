# Frontend feature modules

Feature modules own user-facing workflows. Route files under `app/` compose them; `components/` contains cross-feature primitives only.

- `assessment/`: scenario task runner, task interactions and scenario cards.
- `evidence/`: evidence vault and evidence reading experience.
- `triage/`: finding classification and response-decision workspace.
- `inbox/`: stakeholder message review and written-response experience.
- `results/`: competency breakdown, score report and evaluator feedback view.

Keep domain-specific UI and types inside the relevant feature. Promote a component into `components/ui/` only when it is genuinely shared by multiple features.
