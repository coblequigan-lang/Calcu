
const weightIds = [
    "quizWeight",
    "activityWeight",
    "projectWeight",
    "examWeight"
];

const scoreIds = [
    "quizScore",
    "activityScore",
    "projectScore",
    "examScore"
];

const assessmentNames = ["Quiz", "Activity", "Project", "Exam"];

function updateOptions() {
    const system = document.getElementById("gradingSystem").value;

    document.getElementById("decimalOptions")
        .classList.toggle("hidden", system !== "decimal");

    document.getElementById("percentageClassification")
        .classList.toggle("hidden", system !== "percentage");

    document.getElementById("decimalClassification")
        .classList.toggle("hidden", system !== "decimal");

    document.getElementById("resultSection").classList.add("hidden");

    updateDecimalTable();
    updateScoreInstructions();
}

function updateDecimalTable() {
    const type = document.getElementById("decimalType").value;

    document.getElementById("descendingTable")
        .classList.toggle("hidden", type !== "descending");

    document.getElementById("ascendingTable")
        .classList.toggle("hidden", type !== "ascending");
}

function updateScoreInstructions() {
    const system = document.getElementById("gradingSystem").value;
    const type = document.getElementById("decimalType").value;
    const instructions = document.getElementById("scoreInstructions");

    if (system === "percentage") {
        instructions.textContent =
            "Enter your score as a percentage from 0 to 100. Example: 20 out of 30 = 66.67%.";
        scoreIds.forEach(id => {
            document.getElementById(id).placeholder = "Enter score (0-100)";
        });
    } else {
        instructions.textContent = type === "descending"
            ? "Enter decimal grades from 1.00 to 5.00. A lower grade is better."
            : "Enter decimal grades from 1.00 to 5.00. A higher grade is better.";

        scoreIds.forEach(id => {
            document.getElementById(id).placeholder = "Enter decimal grade (1.00-5.00)";
        });
    }

    document.getElementById("resultSection").classList.add("hidden");
}

function getWeights() {
    return weightIds.map(id => {
        const value = document.getElementById(id).value;
        return value.trim() === "" ? NaN : Number(value);
    });
}

function updateWeightTotal() {
    const weights = getWeights();

    const total = weights.reduce((sum, weight) =>
        sum + (Number.isFinite(weight) ? weight : 0), 0
    );

    document.getElementById("weightTotal").textContent = total + "%";

    const valid = weights.every(weight =>
        Number.isFinite(weight) && weight >= 0 && weight <= 100
    ) && total === 100;

    const message = document.getElementById("weightMessage");
    const button = document.getElementById("calculateBtn");

    if (valid) {
        message.textContent = "Total weight is valid.";
        message.className = "success-message";
        button.disabled = false;
    } else {
        message.textContent = "The total assessment weight must equal exactly 100%.";
        message.className = "error-message";
        button.disabled = true;
    }

    return valid;
}

function getClassification(grade, system, type) {
    if (system === "percentage") {
        if (grade >= 98) return ["With High Honors", "Excellent"];
        if (grade >= 95) return ["With Honors", "Very Good"];
        if (grade >= 75) return ["Passed", "Good"];
        return ["Failed", "Needs Improvement"];
    }

    if (type === "descending") {
        if (grade <= 1.25) return ["With High Honors", "Excellent"];
        if (grade <= 1.50) return ["With Honors", "Very Good"];
        if (grade <= 3.00) return ["Passed", "Good"];
        return ["Failed", "Needs Improvement"];
    }

    if (grade >= 4.75) return ["With High Honors", "Excellent"];
    if (grade >= 4.50) return ["With Honors", "Very Good"];
    if (grade >= 3.00) return ["Passed", "Good"];
    return ["Failed", "Needs Improvement"];
}

function getRecommendations(scores, system, type) {
    const container = document.getElementById("recommendations");

    const sorted = scores.map((score, index) => ({
        name: assessmentNames[index],
        score: score
    }));

    // Sort from weakest performance to strongest.
    sorted.sort((a, b) => {
        return system === "decimal"
            ? (type === "descending" ? b.score - a.score : a.score - b.score)
            : a.score - b.score;
    });

    const recommendations = sorted.map((item, index) => {
        let level;
        let message;
        let cssClass;

        if (system === "percentage") {
            if (item.score < 75) {
                level = "Needs Improvement";
                message = "Focus on reviewing the lessons, practicing more exercises, and asking for help with difficult topics.";
                cssClass = "priority";
            } else if (item.score < 90) {
                level = "Good, but Can Improve";
                message = "Continue practicing and review mistakes to improve your performance.";
                cssClass = "warning";
            } else {
                level = "Excellent";
                message = "Maintain your good performance and continue preparing for future assessments.";
                cssClass = "good";
            }
        } else {
            const poor = type === "descending"
                ? item.score > 3
                : item.score < 3;

            const excellent = type === "descending"
                ? item.score <= 1.5
                : item.score >= 4.5;

            if (poor) {
                level = "Needs Improvement";
                message = "Review the topics covered in this assessment and spend more time practicing.";
                cssClass = "priority";
            } else if (excellent) {
                level = "Excellent";
                message = "Maintain your current performance and continue reviewing.";
                cssClass = "good";
            } else {
                level = "Good, but Can Improve";
                message = "Continue studying and focus on the topics where you made mistakes.";
                cssClass = "warning";
            }
        }

        return `
            <div class="recommendation ${cssClass}">
                <strong>${index === 0 ? "Priority for Improvement: " : ""}${item.name} — ${level}</strong>
                Score: ${item.score.toFixed(2)}${system === "percentage" ? "%" : ""}<br>
                ${message}
            </div>
        `;
    });

    container.innerHTML = recommendations.join("");
}

function calculateGrade() {
    if (!updateWeightTotal()) {
        alert("Assessment weights must total exactly 100%.");
        return;
    }

    const system = document.getElementById("gradingSystem").value;
    const type = document.getElementById("decimalType").value;

    const scores = scoreIds.map(id => {
        const value = document.getElementById(id).value;
        return value.trim() === "" ? NaN : Number(value);
    });

    const min = system === "percentage" ? 0 : 1;
    const max = system === "percentage" ? 100 : 5;

    if (!scores.every(score =>
        Number.isFinite(score) && score >= min && score <= max
    )) {
        alert(system === "percentage"
            ? "Enter valid scores between 0 and 100."
            : "Enter valid decimal grades between 1.00 and 5.00.");
        return;
    }

    const weights = getWeights();
    let finalGrade = 0;
    let rows = "";

    scores.forEach((score, index) => {
        const weightedScore = score * (weights[index] / 100);
        finalGrade += weightedScore;

        rows += `
            <tr>
                <td>${assessmentNames[index]}</td>
                <td>${score.toFixed(2)}${system === "percentage" ? "%" : ""}</td>
                <td>${weights[index]}%</td>
                <td>${weightedScore.toFixed(2)}${system === "percentage" ? "%" : ""}</td>
            </tr>
        `;
    });

    const [classification, remark] =
        getClassification(finalGrade, system, type);

    document.getElementById("finalGrade").textContent =
        finalGrade.toFixed(2) + (system === "percentage" ? "%" : "");

    document.getElementById("classification").textContent =
        classification;

    document.getElementById("remark").textContent = remark;

    document.getElementById("resultTable").innerHTML = rows;

    getRecommendations(scores, system, type);

    document.getElementById("resultSection").classList.remove("hidden");
    document.getElementById("resultSection").scrollIntoView({
        behavior: "smooth"
    });
}

function resetCalculator() {
    document.getElementById("gradingSystem").value = "percentage";
    document.getElementById("decimalType").value = "descending";

    weightIds.forEach((id, index) => {
        document.getElementById(id).value = [20, 20, 30, 30][index];
    });

    scoreIds.forEach(id => {
        document.getElementById(id).value = "";
    });

    document.getElementById("resultSection").classList.add("hidden");

    updateOptions();
    updateWeightTotal();
}

updateOptions();
updateWeightTotal();
