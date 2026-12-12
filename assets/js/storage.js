/* =========================================
   DarsYar - Local Storage Manager
   File: assets/js/storage.js
========================================= */

(function () {
    "use strict";

    const STORAGE_KEYS = {
        lessons: "darsyar_lessons",
        questions: "darsyar_questions",
        results: "darsyar_results",
        progress: "darsyar_progress",
        settings: "darsyar_settings"
    };

    /**
     * خواندن اطلاعات از localStorage
     */
    function read(key, fallback = []) {
        try {
            const value = localStorage.getItem(key);

            if (value === null) {
                return fallback;
            }

            return JSON.parse(value);
        } catch (error) {
            console.error("خطا در خواندن اطلاعات:", error);
            return fallback;
        }
    }

    /**
     * ذخیره اطلاعات در localStorage
     */
    function write(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error("خطا در ذخیره اطلاعات:", error);
            return false;
        }
    }

    /**
     * دریافت فهرست درس‌ها
     */
    function getLessons() {
        return read(STORAGE_KEYS.lessons, []);
    }

    /**
     * ذخیره فهرست درس‌ها
     */
    function saveLessons(lessons) {
        if (!Array.isArray(lessons)) {
            return false;
        }

        return write(STORAGE_KEYS.lessons, lessons);
    }

    /**
     * افزودن درس
     */
    function addLesson(lesson) {
        const lessons = getLessons();

        const newLesson = {
            id: createId(),
            title: String(lesson.title || "").trim(),
            grade: String(lesson.grade || ""),
            field: String(lesson.field || ""),
            subject: String(lesson.subject || "").trim(),
            chapter: String(lesson.chapter || "").trim(),
            content: String(lesson.content || ""),
            pdfUrl: String(lesson.pdfUrl || "").trim(),
            createdAt: new Date().toISOString()
        };

        if (!newLesson.title || !newLesson.subject) {
            return null;
        }

        lessons.push(newLesson);

        if (!saveLessons(lessons)) {
            return null;
        }

        return newLesson;
    }

    /**
     * ویرایش درس
     */
    function updateLesson(id, changes) {
        const lessons = getLessons();
        const index = lessons.findIndex(
            lesson => lesson.id === id
        );

        if (index === -1) {
            return false;
        }

        lessons[index] = {
            ...lessons[index],
            ...changes,
            id: lessons[index].id,
            updatedAt: new Date().toISOString()
        };

        return saveLessons(lessons);
    }

    /**
     * حذف درس
     */
    function deleteLesson(id) {
        const lessons = getLessons();
        const updated = lessons.filter(
            lesson => lesson.id !== id
        );

        if (updated.length === lessons.length) {
            return false;
        }

        return saveLessons(updated);
    }

    /**
     * دریافت سؤال‌ها
     */
    function getQuestions() {
        return read(STORAGE_KEYS.questions, []);
    }

    /**
     * ذخیره سؤال‌ها
     */
    function saveQuestions(questions) {
        if (!Array.isArray(questions)) {
            return false;
        }

        return write(STORAGE_KEYS.questions, questions);
    }

    /**
     * افزودن سؤال چهارگزینه‌ای
     */
    function addQuestion(question) {
        const questions = getQuestions();

        const newQuestion = {
            id: createId(),
            title: String(question.title || "").trim(),
            grade: String(question.grade || ""),
            subject: String(question.subject || "").trim(),
            options: Array.isArray(question.options)
                ? question.options.map(option => String(option))
                : [],
            correctAnswer: Number(question.correctAnswer),
            explanation: String(question.explanation || ""),
            createdAt: new Date().toISOString()
        };

        if (
            !newQuestion.title ||
            newQuestion.options.length !== 4 ||
            !Number.isInteger(newQuestion.correctAnswer) ||
            newQuestion.correctAnswer < 0 ||
            newQuestion.correctAnswer > 3
        ) {
            return null;
        }

        questions.push(newQuestion);

        if (!saveQuestions(questions)) {
            return null;
        }

        return newQuestion;
    }

    /**
     * حذف سؤال
     */
    function deleteQuestion(id) {
        const questions = getQuestions();
        const updated = questions.filter(
            question => question.id !== id
        );

        if (updated.length === questions.length) {
            return false;
        }

        return saveQuestions(updated);
    }

    /**
     * دریافت نتایج آزمون‌ها
     */
    function getResults() {
        return read(STORAGE_KEYS.results, []);
    }

    /**
     * ذخیره نتیجه آزمون
     */
    function saveResult(result) {
        const results = getResults();

        const newResult = {
            id: createId(),
            examTitle: String(result.examTitle || "آزمون"),
            score: Number(result.score) || 0,
            total: Number(result.total) || 0,
            correct: Number(result.correct) || 0,
            incorrect: Number(result.incorrect) || 0,
            unanswered: Number(result.unanswered) || 0,
            duration: Number(result.duration) || 0,
            date: new Date().toISOString()
        };

        results.unshift(newResult);

        if (!write(STORAGE_KEYS.results, results)) {
            return null;
        }

        return newResult;
    }

    /**
     * پاک کردن تاریخچه نتایج
     */
    function clearResults() {
        return write(STORAGE_KEYS.results, []);
    }

    /**
     * دریافت پیشرفت دانش‌آموز
     */
    function getProgress() {
        return read(STORAGE_KEYS.progress, {});
    }

    /**
     * ذخیره پیشرفت دانش‌آموز
     */
    function saveProgress(progress) {
        return write(STORAGE_KEYS.progress, progress);
    }

    /**
     * ثبت تکمیل یک درس
     */
    function markLessonCompleted(lessonId) {
        const progress = getProgress();

        if (!Array.isArray(progress.completedLessons)) {
            progress.completedLessons = [];
        }

        if (!progress.completedLessons.includes(lessonId)) {
            progress.completedLessons.push(lessonId);
        }

        progress.updatedAt = new Date().toISOString();

        return saveProgress(progress);
    }

    /**
     * بررسی تکمیل درس
     */
    function isLessonCompleted(lessonId) {
        const progress = getProgress();

        return Array.isArray(progress.completedLessons) &&
            progress.completedLessons.includes(lessonId);
    }

    /**
     * تنظیمات سایت
     */
    function getSettings() {
        return read(STORAGE_KEYS.settings, {
            theme: "light",
            language: "fa",
            direction: "rtl"
        });
    }

    /**
     * ذخیره تنظیمات
     */
    function saveSettings(settings) {
        const current = getSettings();

        return write(STORAGE_KEYS.settings, {
            ...current,
            ...settings
        });
    }

    /**
     * ساخت شناسه یکتا
     */
    function createId() {
        if (
            typeof crypto !== "undefined" &&
            typeof crypto.randomUUID === "function"
        ) {
            return crypto.randomUUID();
        }

        return (
            Date.now().toString(36) +
            Math.random().toString(36).slice(2, 10)
        );
    }

    /**
     * پاک کردن اطلاعات یک بخش
     */
    function clearStorageSection(section) {
        const key = STORAGE_KEYS[section];

        if (!key) {
            return false;
        }

        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error("خطا در پاک کردن اطلاعات:", error);
            return false;
        }
    }

    /**
     * بررسی در دسترس بودن localStorage
     */
    function isStorageAvailable() {
        try {
            const testKey = "__darsyar_storage_test__";

            localStorage.setItem(testKey, "test");
            localStorage.removeItem(testKey);

            return true;
        } catch (error) {
            return false;
        }
    }

    /**
     * خروجی عمومی توابع ذخیره‌سازی
     */
    window.DarsYarStorage = {
        getLessons,
        saveLessons,
        addLesson,
        updateLesson,
        deleteLesson,

        getQuestions,
        saveQuestions,
        addQuestion,
        deleteQuestion,

        getResults,
        saveResult,
        clearResults,

        getProgress,
        saveProgress,
        markLessonCompleted,
        isLessonCompleted,

        getSettings,
        saveSettings,

        clearStorageSection,
        isStorageAvailable
    };

})();
