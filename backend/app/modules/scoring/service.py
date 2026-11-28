import re
from collections import defaultdict
from typing import Any

from app.modules.scenarios.service import SKILLS


def _normalise(value: str) -> str:
    return re.sub(r"\s+", " ", value.casefold()).strip()


def _score_task(task: dict[str, Any], answer: Any) -> tuple[float, dict[str, Any]]:
    max_points = float(task["maxPoints"])
    task_type = task["type"]
    detail: dict[str, Any] = {"rationale": task.get("rationale", ""), "criteria": []}
    if task_type == "single_choice":
        correct = answer == task["answerKey"]
        earned = max_points if correct else 0.0
        detail["correct"] = correct
        return earned, detail
    if task_type == "multi_select":
        expected = set(task["answerKey"])
        selected = set(answer if isinstance(answer, list) else [])
        true_positive = len(expected & selected)
        precision = true_positive / len(selected) if selected else 0.0
        recall = true_positive / len(expected) if expected else 0.0
        f1 = (2 * precision * recall / (precision + recall)) if precision + recall else 0.0
        earned = max_points * f1
        detail.update({"precision": round(precision, 2), "recall": round(recall, 2), "f1": round(f1, 2), "correct": expected == selected})
        return earned, detail
    if task_type == "classification":
        mapping = answer if isinstance(answer, dict) else {}
        expected = task["answerKey"]
        criteria = []
        correct_count = 0
        for item_id, expected_value in expected.items():
            actual = mapping.get(item_id)
            correct = actual == expected_value
            correct_count += int(correct)
            criteria.append({"id": item_id, "expected": expected_value, "given": actual, "correct": correct})
        earned = max_points * (correct_count / len(expected)) if expected else 0.0
        detail.update({"correct": correct_count == len(expected), "criteria": criteria})
        return earned, detail
    if task_type == "written":
        raw_text = answer if isinstance(answer, str) else ""
        response = _normalise(raw_text)
        words = [w for w in response.split() if w]
        word_count = len(words)
        sentence_count = len([s for s in re.split(r"[.!?\n]+", raw_text.strip()) if s.strip()]) if raw_text.strip() else 0
        matched = 0.0
        criteria = []
        for criterion in task.get("criteria", []):
            matched_keywords = []
            for word in criterion["keywords"]:
                norm_kw = _normalise(word)
                if not norm_kw:
                    continue
                if re.search(rf"(?<!\w){re.escape(norm_kw)}", response):
                    matched_keywords.append(word)
            criterion_max = float(criterion["points"])
            criterion_earned = criterion_max if matched_keywords else 0.0
            matched += criterion_earned
            criteria.append({
                "id": criterion["id"],
                "label": criterion["label"],
                "points": criterion_earned,
                "maxPoints": criterion_max,
                "matchedTerms": matched_keywords,
            })
        depth_factor = 1.0 if word_count >= 12 or word_count == 0 else max(0.5, round(word_count / 12, 2))
        earned = round(min(max_points, matched * depth_factor), 2)
        depth_note = (
            "No written response submitted."
            if word_count == 0
            else "Substantive response length met."
            if word_count >= 12
            else f"Brief response ({word_count} words) — proportional depth factor ({int(depth_factor * 100)}%) applied; provide >= 12 words for full credit."
        )
        detail.update({
            "criteria": criteria,
            "wordCount": word_count,
            "sentenceCount": sentence_count,
            "depthFactor": depth_factor,
            "depthNote": depth_note,
            "evaluationMode": "rudimentary_deterministic",
            "liveAiUsed": False,
            "humanReviewRecommended": True,
        })
        return earned, detail
    return 0.0, detail


def evaluate_assessment(scenario: dict[str, Any], answers: dict[str, Any], actions_count: int = 0) -> dict[str, Any]:
    skill_earned: dict[str, float] = defaultdict(float)
    skill_max: dict[str, float] = defaultdict(float)
    task_results = []
    strengths, weaknesses, recommendations = [], [], []

    for task in scenario["tasks"]:
        skill = task["skill"]
        max_points = float(task["maxPoints"])
        skill_max[skill] += max_points
        answer = answers.get(task["id"])
        earned, detail = _score_task(task, answer)
        skill_earned[skill] += earned
        task_results.append({
            "taskId": task["id"], "title": task["title"], "skill": skill,
            "earned": round(earned, 2), "maxPoints": max_points,
            "percentage": round((earned / max_points) * 100, 1) if max_points else 0,
            "detail": detail,
        })

    skill_results = {}
    weighted_total = 0.0
    for skill_id, meta in SKILLS.items():
        maximum = skill_max.get(skill_id, 0.0)
        earned = skill_earned.get(skill_id, 0.0)
        percentage = (earned / maximum * 100) if maximum else 0.0
        weighted = percentage * meta["weight"] / 100
        weighted_total += weighted
        skill_results[skill_id] = {
            "name": meta["name"], "weight": meta["weight"], "earned": round(earned, 2),
            "maxPoints": round(maximum, 2), "percentage": round(percentage, 1),
            "weightedContribution": round(weighted, 2),
        }
        if percentage >= 80:
            strengths.append(meta["name"])
        elif percentage < 65:
            weaknesses.append(meta["name"])
        if skill_id == "evidence" and percentage < 80:
            recommendations.append("Cite source records and separate observed facts from assumptions before drawing conclusions.")
        elif skill_id == "risk" and percentage < 80:
            recommendations.append("Practise severity prioritisation and choose reversible, proportionate risk-reduction actions.")
        elif skill_id == "communication" and percentage < 80:
            recommendations.append("Make updates more evidence-led, explicit about uncertainty, and clear about owners and next steps.")

    overall = round(weighted_total, 1)
    if overall >= 85:
        band = "Strong operational judgement"
    elif overall >= 70:
        band = "Capable with targeted development"
    elif overall >= 50:
        band = "Developing capability"
    else:
        band = "Foundational development required"

    return {
        "scenarioSlug": scenario["slug"], "scenarioTitle": scenario["title"],
        "overallScore": overall, "performanceBand": band, "skills": skill_results,
        "taskResults": task_results, "strengths": strengths, "weaknesses": weaknesses,
        "recommendations": recommendations,
        "incompleteTaskIds": [t["taskId"] for t in task_results if t["earned"] == 0 and answers.get(t["taskId"]) is None],
        "liveAiUsed": False,
        "evaluationNotice": "Live AI semantic grading is NOT enabled in this sandbox (reserved for production builds). Written responses undergo a rudimentary deterministic evaluation (word-boundary keyword coverage and response depth) and are flagged for human review.",
        "methodology": "Rudimentary deterministic rubric (no live AI): exact-match choice scoring, F1 partial credit for multi-select, per-item classification credit, and word-boundary keyword-criterion + depth evaluation for written responses. Live AI grading is reserved for production builds; written responses are flagged for human review.",
        "activity": {"trackedActions": actions_count, "answersSubmitted": len(answers)},
    }
