/* =========================================
   DarsYar - Results Manager
   File: assets/js/results.js
========================================= */

(function () {
    "use strict";

    const storage = () => window.DarsYarStorage;

    /**
     * دریافت تمام نتایج
     */
    function getAllResults() {
        if (!storage()) return [];

        return storage().getResults();
    }

    /**
     * دریافت آخرین نتیجه
     */
    function getLatestResult() {
        const results = getAllResults();

        return results.length ? results[0] : null;
    }

    /**
     * محاسبه میانگین نمره‌ها
     */
    function getAverageScore() {
        const results = getAllResults();

        if (!results.length) return 0;

        const scores = results.map(result => {
            const total = Number(result.total) || 0;
            const score = Number(result.score) || 0;

            if (total <= 0) return 0;

            return (score / total) * 100;
        });

        const sum = scores.reduce(
            (total, score) => total + score,
            0
        );

        return Math.round(sum / scores.length);
    }

    /**
     * تعداد آزمون‌های انجام‌شده
     */
    function getExamCount() {
        return getAllResults().length;
    }

    /**
     * تعداد پاسخ‌های صحیح در همه آزمون‌ها
     */
    function getTotalCorrectAnswers() {
        return getAllResults().reduce(
            (sum, result) =>
                sum + (Number(result.correct) || 0),
            0
        );
    }

    /**
     * تعداد پاسخ‌های غلط در همه آزمون‌ها
     */
    function getTotalIncorrectAnswers() {
        return getAllResults().reduce(
            (sum, result) =>
                sum + (Number(result.incorrect) || 0),
            0
        );
    }

    /**
     * تعداد سؤال‌های بی‌پاسخ
     */
    function getTotalUnanswered() {
        return getAllResults().reduce(
            (sum, result) =>
                sum + (Number(result.unanswered) || 0),
            0
        );
    }

    /**
     * تبدیل تاریخ به فارسی
     */
    function formatDate(dateValue) {
        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "تاریخ نامشخص";
        }

        return new Intl.DateTimeFormat("fa-IR", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        }).format(date);
    }

    /**
     * محاسبه درصد نمره
     */
    function calculatePercentage(score, total) {
        const maximum = Number(total) || 0;
        const value = Number(score) || 0;

        if (maximum <= 0) return 0;

        return Math.max(
            0,
            Math.min(100, Math.round(
                (value / maximum) * 100
            ))
        );
    }

    /**
     * تعیین وضعیت نتیجه
     */
    function getResultStatus(percentage) {
        const value = Number(percentage) || 0;

        if (value >= 90) {
            return {
                title: "عالی",
                className: "excellent"
            };
        }

        if (value >= 75) {
            return {
                title: "خیلی خوب",
                className: "very-good"
            };
        }

        if (value >= 50) {
            return {
                title: "قابل قبول",
                className: "acceptable"
            };
        }

        return {
            title: "نیاز به تمرین بیشتر",
            className: "needs-practice"
        };
    }

    /**
     * ساخت کارت نتیجه
     */
    function createResultCard(result) {
        const card = document.createElement("article");
        card.className = "result-card";

        const title = document.createElement("h3");
        title.textContent = result.examTitle || "آزمون";

        const percentage = calculatePercentage(
            result.score,
            result.total
        );

        const score = document.createElement("p");
        score.className = "result-score";
        score.textContent =
            `نمره: ${result.score} از ${result.total}`;

        const percent = document.createElement("p");
        percent.className = "result-percentage";
        percent.textContent = `${percentage} درصد`;

        const status = getResultStatus(percentage);

        const statusElement = document.createElement("span");
        statusElement.className =
            `result-status ${status.className}`;
        statusElement.textContent = status.title;

        const date = document.createElement("time");
        date.className = "result-date";
        date.dateTime = result.date || "";
        date.textContent = formatDate(result.date);

        const details = document.createElement("div");
        details.className = "result-details";

        const correct = document.createElement("span");
        correct.textContent =
            `درست: ${Number(result.correct) || 0}`;

        const incorrect = document.createElement("span");
        incorrect.textContent =
            `غلط: ${Number(result.incorrect) || 0}`;

        const unanswered = document.createElement("span");
        unanswered.textContent =
            `بی‌پاسخ: ${Number(result.unanswered) || 0}`;

        details.append(correct, incorrect, unanswered);

        card.append(
            title,
            score,
            percent,
            statusElement,
            date,
            details
        );

        return card;
    }

    /**
     * نمایش تاریخچه آزمون‌ها
     */
    function renderResults(container) {
        const target = typeof container === "string"
            ? document.querySelector(container)
            : container;

        if (!target) return;

        target.replaceChildren();

        const results = getAllResults();

        if (!results.length) {
            const empty = document.createElement("p");
            empty.className = "empty-state";
            empty.textContent =
                "هنوز نتیجه‌ای برای نمایش وجود ندارد.";

            target.appendChild(empty);
            return;
        }

        const fragment = document.createDocumentFragment();

        results.forEach(result => {
            fragment.appendChild(createResultCard(result));
        });

        target.appendChild(fragment);
    }

    /**
     * نمایش آمار کلی
     */
    function renderStatistics() {
        const statistics = {
            examCount: getExamCount(),
            averageScore: getAverageScore(),
            correct: getTotalCorrectAnswers(),
            incorrect: getTotalIncorrectAnswers(),
            unanswered: getTotalUnanswered()
        };

        const elements = {
            examCount: "#totalExams",
            averageScore: "#averageScore",
            correct: "#totalCorrectAnswers",
            incorrect: "#totalIncorrectAnswers",
            unanswered: "#totalUnanswered"
        };

        Object.entries(elements).forEach(([key, selector]) => {
            const element = document.querySelector(selector);

            if (element) {
                element.textContent =
                    key === "averageScore"
                        ? `${statistics[key]}٪`
                        : String(statistics[key]);
            }
        });

        return statistics;
    }

    /**
     * نمایش آخرین نتیجه
     */
    function renderLatestResult(container) {
        const target = typeof container === "string"
            ? document.querySelector(container)
            : container;

        if (!target) return;

        target.replaceChildren();

        const result = getLatestResult();

        if (!result) {
            target.textContent = "هنوز آزمونی انجام نشده است.";
            return;
        }

        target.appendChild(createResultCard(result));
    }

    /**
     * پاک کردن تاریخچه
     */
    function clearHistory() {
        if (!storage()) return false;

        const confirmed = window.confirm(
            "آیا از پاک کردن تمام نتایج آزمون‌ها مطمئن هستید؟"
        );

        if (!confirmed) return false;

        const success = storage().clearResults();

        if (success) {
            renderResults("#resultsList");
            renderStatistics();
        }

        return success;
    }

    /**
     * راه‌اندازی صفحه نتایج
     */
    function init() {
        renderResults("#resultsList");
        renderStatistics();
        renderLatestResult("#latestResult");

        document.querySelector(
            "#clearResultsButton"
        )?.addEventListener("click", clearHistory);
    }

    /**
     * خروجی عمومی
     */
    window.DarsYarResults = {
        getAllResults,
        getLatestResult,
        getAverageScore,
        getExamCount,
        getTotalCorrectAnswers,
        getTotalIncorrectAnswers,
        getTotalUnanswered,
        formatDate,
        calculatePercentage,
        getResultStatus,
        renderResults,
        renderStatistics,
        renderLatestResult,
        clearHistory,
        init
    };

})();
