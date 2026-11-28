import json
from pathlib import Path

from app.modules.scenarios.service import SKILLS, get_scenario, public_scenario
from app.modules.scoring.service import evaluate_assessment

PROJECT_ROOT = Path(__file__).resolve().parents[2]
SCENARIO_ROOT = PROJECT_ROOT / "scenarios"
EXPECTED_SLUGS = {
    "governance-risk-compliance",
    "asset-exposure-assessment",
    "identity-security-controls",
    "threat-detection-analysis",
    "incident-response-coordination",
    "recovery-business-continuity",
}


def _perfect_answers(scenario: dict) -> dict:
    answers = {}
    for task in scenario["tasks"]:
        if task["type"] == "written":
            terms = []
            for criterion in task.get("criteria", []):
                terms.extend(criterion.get("keywords", [])[:1])
            answers[task["id"]] = (
                "Based on the reviewed evidence records and risk assessment findings, "
                + ", ".join(terms)
                + ". We recommend immediate owner assignment and clear next steps."
            )
        else:
            answers[task["id"]] = task["answerKey"]
    return answers


def test_all_six_scenario_packages_exist_and_are_complete():
    found = {path.parent.name for path in SCENARIO_ROOT.glob("*/scenario.json")}
    assert found == EXPECTED_SLUGS

    for slug in sorted(EXPECTED_SLUGS):
        scenario = get_scenario(slug)
        assert len(scenario["tasks"]) >= 5
        assert len(scenario["evidence"]) >= 4
        assert len(scenario["messages"]) >= 3
        assert len({task["id"] for task in scenario["tasks"]}) == len(scenario["tasks"])
        assert sum(task["maxPoints"] for task in scenario["tasks"]) == 100
        assert sum(task["maxPoints"] for task in scenario["tasks"] if task["skill"] == "evidence") == 30
        assert sum(task["maxPoints"] for task in scenario["tasks"] if task["skill"] == "risk") == 40
        assert sum(task["maxPoints"] for task in scenario["tasks"] if task["skill"] == "communication") == 30
        evidence_ids = {item["id"] for item in scenario["evidence"]}
        for task in scenario["tasks"]:
            assert task["workspace"] in {"evidence", "triage", "inbox"}
            assert task["maxPoints"] > 0
            assert set(task["evidenceRefs"]).issubset(evidence_ids)
            assert task["skill"] in SKILLS
            if task["type"] == "single_choice":
                option_ids = {item["id"] for item in task["options"]}
                assert task["answerKey"] in option_ids
            elif task["type"] == "multi_select":
                option_ids = {item["id"] for item in task["options"]}
                assert set(task["answerKey"]).issubset(option_ids)
            elif task["type"] == "classification":
                item_options = {item["id"]: set(item["options"]) for item in task["items"]}
                assert set(task["answerKey"]) == set(item_options)
                assert all(value in item_options[key] for key, value in task["answerKey"].items())
            elif task["type"] == "written":
                assert sum(criterion["points"] for criterion in task["criteria"]) == task["maxPoints"]
                assert all(criterion["keywords"] for criterion in task["criteria"])
            else:
                raise AssertionError(f"Unsupported task type: {task['type']}")


def test_candidate_scenario_redacts_answer_keys_and_rubrics_for_all_scenarios():
    for slug in EXPECTED_SLUGS:
        public = public_scenario(get_scenario(slug))
        for task in public["tasks"]:
            assert "answerKey" not in task
            assert "criteria" not in task
            assert "rationale" not in task


def test_every_scenario_scores_one_hundred_for_configured_perfect_answers():
    for manifest in SCENARIO_ROOT.glob("*/scenario.json"):
        scenario = get_scenario(manifest.parent.name)
        result = evaluate_assessment(scenario, _perfect_answers(scenario), actions_count=10)
        assert result["overallScore"] == 100
        assert result["skills"]["evidence"]["percentage"] == 100
        assert result["skills"]["risk"]["percentage"] == 100
        assert result["skills"]["communication"]["percentage"] == 100
        assert result["activity"]["trackedActions"] == 10
