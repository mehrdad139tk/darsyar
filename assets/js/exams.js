/* =========================================
   DarsYar - Exams Manager
   File: assets/js/exams.js
========================================= */

(function () {
    "use strict";

    let currentExam = null;
    let currentQuestionIndex = 0;
    let userAnswers = [];
    let remainingSeconds = 0;
    let timerInterval = null;
    let examStartedAt = null;
    let examFinished = false;

    const storage = () => window.DarsYarStorage;

    /**
     * دریافت سؤال‌های ذخیره‌شده
     */
    function getAllQuestions() {
        if (!storage()) return [];

        return storage().getQuestions();
    }

    /**
     * دریافت سؤال‌های یک پایه
     */
    function getQuestionsByGrade(gradeId) {
        return getAllQuestions().filter(
            question => Number(question.grade) === Number(gradeId)
        );
    }

    /**
     * دریافت سؤال‌های یک درس
     */
    function getQuestionsBySubject(subject) {
        const name = String(subject || "").trim();

        return getAllQuestions().filter(
            question => question.subject === name
        );
    }

    /**
     * ایجاد آزمون از سؤال‌های انتخاب‌شده
     */
    function createExam(options = {}) {
        const grade = options.grade || "";
        const subject = options.subject || "";
        const requestedCount = Number(options.count) || 10;

        let questions = getAllQuestions();

        if (grade) {
            questions = questions.filter(
                question => Number(question.grade) === Number(grade)
            );
        }

        if (subject) {
            questions = questions.filter(
                question => question.subject === subject
            );
        }

        if (!questions.length) {
            return null;
        }

        const shuffled = shuffleArray(questions);

        const selectedQuestions = shuffled.slice(
            0,
            Math.max(1, Math.min(requestedCount, shuffled.length))
        );

        return {
            id: createId(),
            title: options.title || "آزمون درس‌یار",
            grade,
            subject,
            questions: selectedQuestions,
            duration: normalizeDuration(options.duration),
            createdAt: new Date().toISOString()
        };
    }

    /**
     * مخلوط کردن ترتیب سؤال‌ها
     */
    function shuffleArray(items) {
        const result = [...items];

        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));

            [result[i], result[j]] = [
                result[j],
                result[i]
            ];
        }

        return result;
    }

    /**
     * ساخت شناسه
     */
    function createId() {
        if (
            typeof crypto !== "undefined" &&
            typeof crypto.randomUUID === "function"
        ) {
            return crypto.randomUUID();
        }

        return Date.now().toString(36) +
            Math.random().toString(36).slice(2);
    }

    /**
     * اعتبارسنجی مدت آزمون
     */
    function normalizeDuration(value) {
        const duration = Number(value);

        if (!Number.isFinite(duration) || duration <= 0) {
            return 0;
        }

        return Math.floor(duration * 60);
    }

    /**
     * شروع آزمون
     */
    function startExam(exam) {
        if (
            !exam ||
            !Array.isArray(exam.questions) ||
            exam.questions.length === 0
        ) {
            showMessage("سؤال مناسبی برای آزمون وجود ندارد.");
            return false;
        }

        stopTimer();

        currentExam = exam;
        currentQuestionIndex = 0;
        userAnswers = new Array(exam.questions.length).fill(null);
        remainingSeconds = Number(exam.duration) || 0;
        examStartedAt = Date.now();
        examFinished = false;

        const workspace = document.querySelector(
            "#examWorkspace"
        );

        if (workspace) {
            workspace.hidden = false;
        }

        const title = document.querySelector("#examTitle");

        if (title) {
            title.textContent = exam.title;
        }

        renderCurrentQuestion();
        updateProgress();

        if (remainingSeconds > 0) {
            startTimer();
        } else {
            updateTimerDisplay();
        }

        return true;
    }

    /**
     * نمایش سؤال فعلی
     */
    function renderCurrentQuestion() {
        if (!currentExam || examFinished) return;

        const question = currentExam.questions[
            currentQuestionIndex
        ];

        if (!question) return;

        const titleElement = document.querySelector(
            "#questionTitle"
        );

        const optionsElement = document.querySelector(
            "#questionOptions"
        );

        const numberElement = document.querySelector(
            "#questionNumber"
        );

        if (titleElement) {
            titleElement.textContent = question.title;
        }

        if (numberElement) {
            numberElement.textContent =
                `سؤال ${currentQuestionIndex + 1} از ${currentExam.questions.length}`;
        }

        if (optionsElement) {
            optionsElement.replaceChildren();

            question.options.forEach((option, index) => {
                const label = document.createElement("label");
                label.className = "exam-option";

                const input = document.createElement("input");

                input.type = "radio";
                input.name = "exam-answer";
                input.value = String(index);
                input.checked =
                    userAnswers[currentQuestionIndex] === index;

                input.addEventListener("change", () => {
                    selectAnswer(index);
                });

                const text = document.createElement("span");
                text.textContent = option;

                label.append(input, text);
                optionsElement.appendChild(label);
            });
        }

        updateNavigationButtons();
        updateProgress();
    }

    /**
     * ثبت پاسخ دانش‌آموز
     */
    function selectAnswer(optionIndex) {
        if (!currentExam || examFinished) return false;

        const question = currentExam.questions[
            currentQuestionIndex
        ];

        if (
            !question ||
            !Number.isInteger(optionIndex) ||
            optionIndex < 0 ||
            optionIndex >= question.options.length
        ) {
            return false;
        }

        userAnswers[currentQuestionIndex] = optionIndex;

        updateProgress();

        return true;
    }

    /**
     * رفتن به سؤال بعدی
     */
    function nextQuestion() {
        if (!currentExam || examFinished) return;

        if (
            currentQuestionIndex <
            currentExam.questions.length - 1
        ) {
            currentQuestionIndex++;
            renderCurrentQuestion();
        }
    }

    /**
     * رفتن به سؤال قبلی
     */
    function previousQuestion() {
        if (!currentExam || examFinished) return;

        if (currentQuestionIndex > 0) {
            currentQuestionIndex--;
            renderCurrentQuestion();
        }
    }

    /**
     * به‌روزرسانی دکمه‌های جابه‌جایی
     */
    function updateNavigationButtons() {
        const previousButton = document.querySelector(
            "#previousQuestion"
        );

        const nextButton = document.querySelector(
            "#nextQuestion"
        );

        const submitButton = document.querySelector(
            "#submitExam"
        );

        if (previousButton) {
            previousButton.disabled = currentQuestionIndex === 0;
        }

        if (nextButton) {
            const isLast =
                currentQuestionIndex ===
                currentExam.questions.length - 1;

            nextButton.hidden = isLast;
        }

        if (submitButton) {
            submitButton.hidden =
                currentQuestionIndex !==
                currentExam.questions.length - 1;
        }
    }

    /**
     * به‌روزرسانی نوار پیشرفت
     */
    function updateProgress() {
        if (!currentExam) return;

        const total = currentExam.questions.length;

        const answered = userAnswers.filter(
            answer => answer !== null
        ).length;

        const percentage = total
            ? Math.round((answered / total) * 100)
            : 0;

        const progressBar = document.querySelector(
            "#examProgress"
        );

        const progressText = document.querySelector(
            "#examProgressText"
        );

        if (progressBar) {
            progressBar.style.width = `${percentage}%`;
            progressBar.setAttribute(
                "aria-valuenow",
                String(percentage)
            );
        }

        if (progressText) {
            progressText.textContent =
                `${answered} از ${total} سؤال پاسخ داده شده`;
        }
    }

    /**
     * شروع زمان‌سنج
     */
    function startTimer() {
        stopTimer();

        updateTimerDisplay();

        timerInterval = window.setInterval(() => {
            if (examFinished) {
                stopTimer();
                return;
            }

            remainingSeconds--;

            updateTimerDisplay();

            if (remainingSeconds <= 0) {
                remainingSeconds = 0;
                stopTimer();

                finishExam(true);
            }
        }, 1000);
    }

    /**
     * توقف زمان‌سنج
     */
    function stopTimer() {
        if (timerInterval !== null) {
            window.clearInterval(timerInterval);
            timerInterval = null;
        }
    }

    /**
     * نمایش زمان باقی‌مانده
     */
    function updateTimerDisplay() {
        const timerElement = document.querySelector(
            "#examTimer"
        );

        if (!timerElement) return;

        const minutes = Math.floor(remainingSeconds / 60);
        const seconds = remainingSeconds % 60;

        timerElement.textContent =
            `${String(minutes).padStart(2, "0")}:` +
            `${String(seconds).padStart(2, "0")}`;
    }

    /**
     * محاسبه نتیجه آزمون
     */
    function calculateResult() {
        if (!currentExam) return null;

        let correct = 0;
        let incorrect = 0;
        let unanswered = 0;

        currentExam.questions.forEach((question, index) => {
            const answer = userAnswers[index];

            if (answer === null || answer === undefined) {
                unanswered++;
                return;
            }

            if (Number(answer) === Number(question.correctAnswer)) {
                correct++;
            } else {
                incorrect++;
            }
        });

        const total = currentExam.questions.length;

        const score = total
            ? Math.round((correct / total) * 100)
            : 0;

        const elapsedSeconds = examStartedAt
            ? Math.max(
                0,
                Math.floor((Date.now() - examStartedAt) / 1000)
            )
            : 0;

        return {
            examTitle: currentExam.title,
            score,
            total,
            correct,
            incorrect,
            unanswered,
            duration: elapsedSeconds
        };
    }

    /**
     * پایان آزمون
     */
    function finishExam(autoSubmitted = false) {
        if (!currentExam || examFinished) return null;

        examFinished = true;
        stopTimer();

        const result = calculateResult();

        if (!result) return null;

        if (storage()) {
            storage().saveResult(result);
        }

        renderExamResult(result, autoSubmitted);

        return result;
    }

    /**
     * نمایش نتیجه آزمون
     *
     * پاسخ صحیح و توضیحات فقط پس از پایان آزمون
     * نمایش داده می‌شوند.
     */
    function renderExamResult(result, autoSubmitted) {
        const workspace = document.querySelector(
            "#examWorkspace"
        );

        const resultContainer = document.querySelector(
            "#examResult"
        );

        if (workspace) {
            workspace.hidden = true;
        }

        if (!resultContainer) {
            showMessage(
                `آزمون تمام شد. نمره شما: ${result.score} درصد`
            );
            return;
        }

        resultContainer.replaceChildren();
        resultContainer.hidden = false;

        const heading = document.createElement("h2");
        heading.textContent = "نتیجه آزمون";

        const score = document.createElement("p");
        score.textContent = `نمره: ${result.score} از ۱۰۰`;

        const summary = document.createElement("p");
        summary.textContent =
            `درست: ${result.correct} | ` +
            `غلط: ${result.incorrect} | ` +
            `بی‌پاسخ: ${result.unanswered}`;

        const notice = document.createElement("p");
        notice.textContent = autoSubmitted
            ? "زمان آزمون به پایان رسید و آزمون ثبت شد."
            : "آزمون با موفقیت ثبت شد.";

        const answerHeading = document.createElement("h3");
        answerHeading.textContent = "بررسی پاسخ‌ها";

        const review = document.createElement("div");
        review.className = "exam-answer-review";

        currentExam.questions.forEach((question, index) => {
            const item = document.createElement("article");
            item.className = "answer-review-item";

            const questionTitle = document.createElement("h4");
            questionTitle.textContent =
                `${index + 1}. ${question.title}`;

            const chosen = userAnswers[index];

            const userAnswer = document.createElement("p");

            if (chosen === null || chosen === undefined) {
                userAnswer.textContent = "پاسخ شما: بی‌پاسخ";
            } else {
                userAnswer.textContent =
                    `پاسخ شما: ${question.options[chosen]}`;
            }

            const correctAnswer = document.createElement("p");

            const correctIndex = Number(question.correctAnswer);

            correctAnswer.textContent =
                `پاسخ صحیح: ${question.options[correctIndex]}`;

            const explanation = document.createElement("p");
            explanation.textContent =
                question.explanation
                    ? `توضیح: ${question.explanation}`
                    : "توضیحی برای این سؤال ثبت نشده است.";

            item.append(
                questionTitle,
                userAnswer,
                correctAnswer,
                explanation
            );

            review.appendChild(item);
        });

        const closeButton = document.createElement("button");
        closeButton.type = "button";
        closeButton.className = "btn btn-primary";
        closeButton.textContent = "بازگشت به آزمون‌ها";

        closeButton.addEventListener("click", () => {
            resultContainer.hidden = true;
            resultContainer.replaceChildren();

            currentExam = null;
            userAnswers = [];

            const examPage = document.querySelector("#examsPage");

            if (examPage) {
                examPage.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }

            if (window.DarsYarResults) {
                window.DarsYarResults.init();
            }
        });

        resultContainer.append(
            heading,
            score,
            summary,
            notice,
            answerHeading,
            review,
            closeButton
        );
    }

    /**
     * پیام به کاربر
     */
    function showMessage(message) {
        const element = document.querySelector(
            "#examMessage"
        );

        if (element) {
            element.textContent = message;
            element.hidden = false;
        } else {
            console.info(message);
        }
    }

    /**
     * اتصال دکمه‌ها
     */
    function bindButtons() {
        document.querySelector(
            "#previousQuestion"
        )?.addEventListener("click", previousQuestion);

        document.querySelector(
            "#nextQuestion"
        )?.addEventListener("click", nextQuestion);

        document.querySelector(
            "#submitExam"
        )?.addEventListener("click", () => {
            if (!currentExam || examFinished) return;

            const unanswered = userAnswers.filter(
                answer => answer === null
            ).length;

            const message = unanswered > 0
                ? `${unanswered} سؤال بی‌پاسخ دارید. آزمون ثبت شود؟`
                : "آیا می‌خواهید آزمون را ثبت کنید؟";

            if (window.confirm(message)) {
                finishExam(false);
            }
        });
    }

    /**
     * راه‌اندازی موتور آزمون
     */
    function init() {
        bindButtons();
    }

    /**
     * خروجی عمومی
     */
    window.DarsYarExams = {
        getAllQuestions,
        getQuestionsByGrade,
        getQuestionsBySubject,
        createExam,
        startExam,
        selectAnswer,
        nextQuestion,
        previousQuestion,
        calculateResult,
        finishExam,
        renderCurrentQuestion,
        startTimer,
        stopTimer,
        init
    };

})();
