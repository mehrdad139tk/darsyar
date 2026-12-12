/* =========================================
   DarsYar - Lessons Manager
   File: assets/js/lessons.js
========================================= */

(function () {
    "use strict";

    const storage = () => window.DarsYarStorage;
    const grades = () => window.DarsYarGrades;
    const subjects = () => window.DarsYarSubjects;

    let currentFilters = {
        grade: "",
        field: "",
        subject: "",
        search: ""
    };

    let selectedLessonId = null;

    /**
     * دریافت همه درس‌های ذخیره‌شده
     */
    function getAllLessons() {
        if (!storage()) return [];

        return storage().getLessons();
    }

    /**
     * دریافت درس با شناسه
     */
    function getLessonById(id) {
        return getAllLessons().find(
            lesson => String(lesson.id) === String(id)
        ) || null;
    }

    /**
     * دریافت درس‌های یک پایه
     */
    function getLessonsByGrade(gradeId) {
        return getAllLessons().filter(
            lesson => Number(lesson.grade) === Number(gradeId)
        );
    }

    /**
     * دریافت درس‌های یک موضوع
     */
    function getLessonsBySubject(subjectName) {
        const name = String(subjectName || "").trim();

        return getAllLessons().filter(
            lesson => lesson.subject === name
        );
    }

    /**
     * فیلتر کردن درس‌ها
     */
    function filterLessons(filters = {}) {
        const allLessons = getAllLessons();

        const grade = filters.grade ?? currentFilters.grade;
        const field = filters.field ?? currentFilters.field;
        const subject = filters.subject ?? currentFilters.subject;
        const search = String(
            filters.search ?? currentFilters.search
        ).trim().toLowerCase();

        return allLessons.filter(lesson => {
            const matchesGrade =
                !grade ||
                Number(lesson.grade) === Number(grade);

            const matchesField =
                !field ||
                lesson.field === field;

            const matchesSubject =
                !subject ||
                lesson.subject === subject;

            const searchableText = [
                lesson.title,
                lesson.subject,
                lesson.chapter,
                lesson.content
            ].join(" ").toLowerCase();

            const matchesSearch =
                !search ||
                searchableText.includes(search);

            return (
                matchesGrade &&
                matchesField &&
                matchesSubject &&
                matchesSearch
            );
        });
    }

    /**
     * تغییر فیلترها
     */
    function setFilters(filters = {}) {
        currentFilters = {
            ...currentFilters,
            ...filters
        };

        return filterLessons();
    }

    /**
     * پاک کردن فیلترها
     */
    function clearFilters() {
        currentFilters = {
            grade: "",
            field: "",
            subject: "",
            search: ""
        };

        return filterLessons();
    }

    /**
     * تبدیل متن به متن امن HTML
     */
    function escapeHTML(value) {
        return String(value ?? "").replace(
            /[&<>"']/g,
            character => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            })[character]
        );
    }

    /**
     * تبدیل متن ساده آموزشی به HTML امن
     *
     * فقط پاراگراف و خط جدید پشتیبانی می‌شود.
     * HTML واردشده توسط مدیر اجرا نخواهد شد.
     */
    function formatLessonContent(content) {
        const safeText = escapeHTML(content);

        return safeText
            .split(/\n{2,}/)
            .map(paragraph =>
                `<p>${paragraph.replace(/\n/g, "<br>")}</p>`
            )
            .join("");
    }

    /**
     * نمایش کارت یک درس
     */
    function createLessonCard(lesson) {
        const completed = storage() &&
            storage().isLessonCompleted(lesson.id);

        const card = document.createElement("article");
        card.className = "lesson-card";
        card.dataset.lessonId = lesson.id;

        const title = document.createElement("h3");
        title.textContent = lesson.title || "بدون عنوان";

        const subject = document.createElement("p");
        subject.textContent = lesson.subject || "درس نامشخص";

        const chapter = document.createElement("span");
        chapter.className = "lesson-chapter";
        chapter.textContent = lesson.chapter || "بدون فصل مشخص";

        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn btn-primary";
        button.textContent = "مشاهده آموزش";

        button.addEventListener("click", () => {
            openLesson(lesson.id);
        });

        card.append(title, subject, chapter, button);

        if (completed) {
            const status = document.createElement("span");
            status.className = "lesson-completed";
            status.textContent = "تکمیل‌شده";
            card.appendChild(status);
        }

        return card;
    }

    /**
     * نمایش فهرست درس‌ها در صفحه
     */
    function renderLessons(container) {
        const target = typeof container === "string"
            ? document.querySelector(container)
            : container;

        if (!target) return;

        const lessons = filterLessons();

        target.replaceChildren();

        if (lessons.length === 0) {
            const empty = document.createElement("p");
            empty.className = "empty-state";
            empty.textContent =
                "هنوز درسی برای این بخش ثبت نشده است.";

            target.appendChild(empty);
            return;
        }

        const fragment = document.createDocumentFragment();

        lessons.forEach(lesson => {
            fragment.appendChild(createLessonCard(lesson));
        });

        target.appendChild(fragment);
    }

    /**
     * نمایش جزئیات یک درس
     */
    function openLesson(lessonId) {
        const lesson = getLessonById(lessonId);

        if (!lesson) {
            showMessage("درس موردنظر پیدا نشد.");
            return null;
        }

        selectedLessonId = lesson.id;

        const titleElement = document.querySelector(
            "#lessonTitle"
        );

        const subjectElement = document.querySelector(
            "#lessonSubject"
        );

        const contentElement = document.querySelector(
            "#lessonContent"
        );

        const pdfElement = document.querySelector(
            "#lessonPdf"
        );

        if (titleElement) {
            titleElement.textContent = lesson.title || "";
        }

        if (subjectElement) {
            subjectElement.textContent = [
                lesson.subject,
                lesson.chapter
            ].filter(Boolean).join(" - ");
        }

        if (contentElement) {
            contentElement.innerHTML =
                formatLessonContent(lesson.content || "");
        }

        if (pdfElement) {
            pdfElement.replaceChildren();

            if (isSafePdfUrl(lesson.pdfUrl)) {
                const link = document.createElement("a");

                link.href = lesson.pdfUrl;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.textContent = "مشاهده فایل PDF";

                pdfElement.appendChild(link);
            }
        }

        showLessonReader();
        return lesson;
    }

    /**
     * بررسی امن بودن آدرس PDF
     */
    function isSafePdfUrl(value) {
        if (!value) return false;

        try {
            const url = new URL(value, window.location.href);

            return (
                url.protocol === "https:" ||
                url.protocol === "http:"
            );
        } catch (error) {
            return false;
        }
    }

    /**
     * نمایش صفحه مطالعه
     */
    function showLessonReader() {
        const reader = document.querySelector(
            "#lessonReader"
        );

        if (reader) {
            reader.hidden = false;
            reader.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    }

    /**
     * بستن صفحه مطالعه
     */
    function closeLessonReader() {
        const reader = document.querySelector(
            "#lessonReader"
        );

        if (reader) {
            reader.hidden = true;
        }

        selectedLessonId = null;
    }

    /**
     * تکمیل کردن درس انتخاب‌شده
     */
    function completeSelectedLesson() {
        if (!selectedLessonId || !storage()) {
            return false;
        }

        const success = storage().markLessonCompleted(
            selectedLessonId
        );

        if (success) {
            showMessage("درس با موفقیت تکمیل شد.");
        }

        return success;
    }

    /**
     * دریافت تعداد درس‌های ثبت‌شده
     */
    function getLessonCount() {
        return getAllLessons().length;
    }

    /**
     * دریافت تعداد درس‌های یک پایه
     */
    function getCompletedLessonCount() {
        if (!storage()) return 0;

        const progress = storage().getProgress();

        return Array.isArray(progress.completedLessons)
            ? progress.completedLessons.length
            : 0;
    }

    /**
     * نمایش پیام
     */
    function showMessage(message) {
        const messageBox = document.querySelector(
            "#lessonMessage"
        );

        if (!messageBox) {
            console.info(message);
            return;
        }

        messageBox.textContent = message;
        messageBox.hidden = false;
    }

    /**
     * اتصال فیلترها به صفحه
     */
    function bindFilters() {
        const gradeSelect = document.querySelector(
            "#lessonGradeFilter"
        );

        const fieldSelect = document.querySelector(
            "#lessonFieldFilter"
        );

        const subjectSelect = document.querySelector(
            "#lessonSubjectFilter"
        );

        const searchInput = document.querySelector(
            "#lessonSearch"
        );

        const list = document.querySelector(
            "#lessonsList"
        );

        const update = () => {
            setFilters({
                grade: gradeSelect?.value || "",
                field: fieldSelect?.value || "",
                subject: subjectSelect?.value || "",
                search: searchInput?.value || ""
            });

            if (list) {
                renderLessons(list);
            }
        };

        [
            gradeSelect,
            fieldSelect,
            subjectSelect
        ].forEach(element => {
            element?.addEventListener("change", update);
        });

        searchInput?.addEventListener("input", update);
    }

    /**
     * پر کردن فهرست پایه‌ها
     */
    function populateGradeFilter() {
        const select = document.querySelector(
            "#lessonGradeFilter"
        );

        if (!select || !grades()) return;

        const firstOption = document.createElement("option");
        firstOption.value = "";
        firstOption.textContent = "همه پایه‌ها";

        select.replaceChildren(firstOption);

        grades().getAllGrades().forEach(grade => {
            const option = document.createElement("option");

            option.value = grade.id;
            option.textContent = grade.title;

            select.appendChild(option);
        });
    }

    /**
     * اتصال دکمه‌های مطالعه
     */
    function bindReaderButtons() {
        document.querySelector(
            "#closeLessonReader"
        )?.addEventListener("click", closeLessonReader);

        document.querySelector(
            "#completeLessonButton"
        )?.addEventListener(
            "click",
            completeSelectedLesson
        );
    }

    /**
     * راه‌اندازی بخش درس‌ها
     */
    function init() {
        populateGradeFilter();
        bindFilters();
        bindReaderButtons();

        const list = document.querySelector(
            "#lessonsList"
        );

        if (list) {
            renderLessons(list);
        }
    }

    /**
     * خروجی عمومی
     */
    window.DarsYarLessons = {
        getAllLessons,
        getLessonById,
        getLessonsByGrade,
        getLessonsBySubject,
        filterLessons,
        setFilters,
        clearFilters,
        renderLessons,
        openLesson,
        closeLessonReader,
        completeSelectedLesson,
        getLessonCount,
        getCompletedLessonCount,
        init
    };

})();
