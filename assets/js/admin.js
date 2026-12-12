/* =========================================
   DarsYar - Admin Manager
   File: assets/js/admin.js
========================================= */

(function () {
    "use strict";

    const storage = () => window.DarsYarStorage;

    let editingLessonId = null;

    /**
     * انتخاب امن عناصر صفحه
     */
    function $(selector, parent = document) {
        return parent.querySelector(selector);
    }

    /**
     * دریافت مقدار یک فیلد از فرم
     */
    function getField(form, names) {
        for (const name of names) {
            const element =
                form.elements.namedItem(name) ||
                form.querySelector(`#${name}`);

            if (element && "value" in element) {
                return String(element.value).trim();
            }
        }

        return "";
    }

    /**
     * پاک کردن فرم
     */
    function resetForm(form) {
        if (form) {
            form.reset();
        }

        editingLessonId = null;

        const submitButton = form?.querySelector(
            '[type="submit"]'
        );

        if (submitButton) {
            submitButton.textContent = "ذخیره اطلاعات";
        }
    }

    /**
     * نمایش پیام
     */
    function showMessage(message, type = "success") {
        const messageBox =
            $("#adminMessage") ||
            $("#lessonAdminMessage") ||
            $("#questionAdminMessage");

        if (!messageBox) {
            console.info(message);
            return;
        }

        messageBox.textContent = message;
        messageBox.className = `admin-message ${type}`;
        messageBox.hidden = false;
    }

    /**
     * بررسی آدرس فایل PDF
     */
    function isValidPdfUrl(value) {
        if (!value) return true;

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
     * بررسی اطلاعات اولیه درس
     */
    function validateLesson(lesson) {
        if (!lesson.title) {
            return "عنوان درس را وارد کنید.";
        }

        if (!lesson.subject) {
            return "نام درس را وارد کنید.";
        }

        const grade = Number(lesson.grade);

        if (
            !Number.isInteger(grade) ||
            grade < 1 ||
            grade > 12
        ) {
            return "پایه تحصیلی معتبر انتخاب کنید.";
        }

        if (!isValidPdfUrl(lesson.pdfUrl)) {
            return "آدرس فایل PDF معتبر نیست.";
        }

        return null;
    }

    /**
     * دریافت اطلاعات فرم درس
     */
    function readLessonForm(form) {
        return {
            title: getField(form, [
                "lessonTitle",
                "title"
            ]),

            grade: getField(form, [
                "lessonGrade",
                "grade"
            ]),

            field: getField(form, [
                "lessonField",
                "field"
            ]),

            subject: getField(form, [
                "lessonSubject",
                "subject"
            ]),

            chapter: getField(form, [
                "lessonChapter",
                "chapter"
            ]),

            content: getField(form, [
                "lessonContent",
                "content"
            ]),

            pdfUrl: getField(form, [
                "lessonPdf",
                "pdfUrl",
                "pdf"
            ])
        };
    }

    /**
     * ثبت یا ویرایش درس
     */
    function saveLesson(event) {
        event.preventDefault();

        if (!storage()) {
            showMessage(
                "سیستم ذخیره‌سازی در دسترس نیست.",
                "error"
            );
            return;
        }

        const form = event.currentTarget;
        const lesson = readLessonForm(form);

        const validationError = validateLesson(lesson);

        if (validationError) {
            showMessage(validationError, "error");
            return;
        }

        let success = false;

        if (editingLessonId) {
            success = storage().updateLesson(
                editingLessonId,
                lesson
            );
        } else {
            success = Boolean(storage().addLesson(lesson));
        }

        if (!success) {
            showMessage(
                "ذخیره اطلاعات انجام نشد. فضای ذخیره‌سازی را بررسی کنید.",
                "error"
            );
            return;
        }

        resetForm(form);
        renderAdminContent();

        if (window.DarsYarLessons) {
            window.DarsYarLessons.renderLessons("#lessonsList");
        }

        showMessage(
            editingLessonId
                ? "درس ویرایش شد."
                : "درس جدید با موفقیت اضافه شد."
        );
    }

    /**
     * خواندن گزینه‌های سؤال
     */
    function readQuestionOptions(form) {
        const directOptions = [
            getField(form, ["option1", "answer1"]),
            getField(form, ["option2", "answer2"]),
            getField(form, ["option3", "answer3"]),
            getField(form, ["option4", "answer4"])
        ];

        if (directOptions.every(Boolean)) {
            return directOptions;
        }

        const optionElements = form.querySelectorAll(
            '[name="options[]"], [name="option"]'
        );

        if (optionElements.length === 4) {
            return Array.from(optionElements).map(
                element => String(element.value).trim()
            );
        }

        return directOptions;
    }

    /**
     * دریافت اطلاعات فرم سؤال
     */
    function readQuestionForm(form) {
        const rawCorrectAnswer = getField(form, [
            "correctAnswer",
            "correct",
            "answer"
        ]);

        return {
            title: getField(form, [
                "questionTitle",
                "question",
                "title"
            ]),

            grade: getField(form, [
                "questionGrade",
                "grade"
            ]),

            subject: getField(form, [
                "questionSubject",
                "subject"
            ]),

            options: readQuestionOptions(form),

            correctAnswer: Number(rawCorrectAnswer),

            explanation: getField(form, [
                "explanation",
                "questionExplanation"
            ])
        };
    }

    /**
     * اعتبارسنجی سؤال
     */
    function validateQuestion(question) {
        if (!question.title) {
            return "متن سؤال را وارد کنید.";
        }

        if (!question.subject) {
            return "نام درس را وارد کنید.";
        }

        if (
            !Number.isInteger(Number(question.grade)) ||
            Number(question.grade) < 1 ||
            Number(question.grade) > 12
        ) {
            return "پایه تحصیلی را درست انتخاب کنید.";
        }

        if (
            !Array.isArray(question.options) ||
            question.options.length !== 4 ||
            question.options.some(option => !option)
        ) {
            return "هر چهار گزینه سؤال را کامل کنید.";
        }

        if (
            !Number.isInteger(question.correctAnswer) ||
            question.correctAnswer < 0 ||
            question.correctAnswer > 3
        ) {
            return "گزینه صحیح را انتخاب کنید.";
        }

        return null;
    }

    /**
     * ذخیره سؤال جدید
     */
    function saveQuestion(event) {
        event.preventDefault();

        if (!storage()) {
            showMessage(
                "سیستم ذخیره‌سازی در دسترس نیست.",
                "error"
            );
            return;
        }

        const form = event.currentTarget;
        const question = readQuestionForm(form);

        const validationError = validateQuestion(question);

        if (validationError) {
            showMessage(validationError, "error");
            return;
        }

        const result = storage().addQuestion(question);

        if (!result) {
            showMessage(
                "ذخیره سؤال انجام نشد.",
                "error"
            );
            return;
        }

        form.reset();
        renderAdminContent();

        showMessage("سؤال جدید با موفقیت ثبت شد.");
    }

    /**
     * ساخت عنصر متنی امن
     */
    function createTextElement(tag, text, className = "") {
        const element = document.createElement(tag);

        element.textContent = String(text || "");

        if (className) {
            element.className = className;
        }

        return element;
    }

    /**
     * ساخت دکمه عملیاتی
     */
    function createActionButton(text, className, callback) {
        const button = document.createElement("button");

        button.type = "button";
        button.className = className;
        button.textContent = text;

        button.addEventListener("click", callback);

        return button;
    }

    /**
     * ساخت ردیف درس در پنل مدیریت
     */
    function createLessonAdminItem(lesson) {
        const item = document.createElement("article");
        item.className = "admin-list-item";

        const info = document.createElement("div");
        info.className = "admin-list-item-info";

        info.append(
            createTextElement("strong", lesson.title),
            createTextElement(
                "span",
                `پایه ${lesson.grade} | ${lesson.subject} | ${lesson.chapter || "بدون فصل"}`
            )
        );

        const actions = document.createElement("div");
        actions.className = "admin-list-item-actions";

        const editButton = createActionButton(
            "ویرایش",
            "admin-edit-button",
            () => editLesson(lesson.id)
        );

        const deleteButton = createActionButton(
            "حذف",
            "admin-delete-button",
            () => deleteLesson(lesson.id)
        );

        actions.append(editButton, deleteButton);
        item.append(info, actions);

        return item;
    }

    /**
     * ساخت ردیف سؤال در پنل مدیریت
     */
    function createQuestionAdminItem(question) {
        const item = document.createElement("article");
        item.className = "admin-list-item";

        const info = document.createElement("div");
        info.className = "admin-list-item-info";

        info.append(
            createTextElement("strong", question.title),
            createTextElement(
                "span",
                `پایه ${question.grade} | ${question.subject}`
            )
        );

        const actions = document.createElement("div");
        actions.className = "admin-list-item-actions";

        const deleteButton = createActionButton(
            "حذف سؤال",
            "admin-delete-button",
            () => deleteQuestion(question.id)
        );

        actions.appendChild(deleteButton);
        item.append(info, actions);

        return item;
    }

    /**
     * نمایش محتوای مدیریت
     */
    function renderAdminContent() {
        const container =
            $("#adminContentList") ||
            $("#adminList");

        if (!container || !storage()) return;

        container.replaceChildren();

        const lessons = storage().getLessons();
        const questions = storage().getQuestions();

        const heading = createTextElement(
            "h3",
            "درس‌های ثبت‌شده"
        );

        container.appendChild(heading);

        if (!lessons.length) {
            container.appendChild(
                createTextElement(
                    "p",
                    "هنوز درسی ثبت نشده است.",
                    "admin-empty"
                )
            );
        } else {
            lessons.forEach(lesson => {
                container.appendChild(
                    createLessonAdminItem(lesson)
                );
            });
        }

        const questionHeading = createTextElement(
            "h3",
            "سؤال‌های ثبت‌شده"
        );

        questionHeading.style.marginTop = "24px";
        container.appendChild(questionHeading);

        if (!questions.length) {
            container.appendChild(
                createTextElement(
                    "p",
                    "هنوز سؤالی ثبت نشده است.",
                    "admin-empty"
                )
            );
        } else {
            questions.forEach(question => {
                container.appendChild(
                    createQuestionAdminItem(question)
                );
            });
        }
    }

    /**
     * ویرایش درس
     */
    function editLesson(id) {
        if (!storage()) return;

        const lesson = storage().getLessons().find(
            item => item.id === id
        );

        if (!lesson) {
            showMessage("درس پیدا نشد.", "error");
            return;
        }

        const form = $("#lessonForm");

        if (!form) {
            showMessage(
                "فرم ویرایش درس در صفحه پیدا نشد.",
                "error"
            );
            return;
        }

        const values = {
            lessonTitle: lesson.title,
            title: lesson.title,
            lessonGrade: lesson.grade,
            grade: lesson.grade,
            lessonField: lesson.field,
            field: lesson.field,
            lessonSubject: lesson.subject,
            subject: lesson.subject,
            lessonChapter: lesson.chapter,
            chapter: lesson.chapter,
            lessonContent: lesson.content,
            content: lesson.content,
            lessonPdf: lesson.pdfUrl,
            pdfUrl: lesson.pdfUrl,
            pdf: lesson.pdfUrl
        };

        Object.entries(values).forEach(([name, value]) => {
            const element =
                form.elements.namedItem(name) ||
                form.querySelector(`#${name}`);

            if (element && "value" in element) {
                element.value = value ?? "";
            }
        });

        editingLessonId = id;

        const submitButton = form.querySelector(
            '[type="submit"]'
        );

        if (submitButton) {
            submitButton.textContent = "ذخیره ویرایش";
        }

        form.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }

    /**
     * حذف درس
     */
    function deleteLesson(id) {
        if (!storage()) return;

        const confirmed = window.confirm(
            "آیا از حذف این درس مطمئن هستید؟"
        );

        if (!confirmed) return;

        const success = storage().deleteLesson(id);

        if (!success) {
            showMessage("حذف درس انجام نشد.", "error");
            return;
        }

        if (editingLessonId === id) {
            resetForm($("#lessonForm"));
        }

        renderAdminContent();

        if (window.DarsYarLessons) {
            window.DarsYarLessons.renderLessons("#lessonsList");
        }

        showMessage("درس حذف شد.");
    }

    /**
     * حذف سؤال
     */
    function deleteQuestion(id) {
        if (!storage()) return;

        const confirmed = window.confirm(
            "آیا از حذف این سؤال مطمئن هستید؟"
        );

        if (!confirmed) return;

        const success = storage().deleteQuestion(id);

        if (!success) {
            showMessage("حذف سؤال انجام نشد.", "error");
            return;
        }

        renderAdminContent();
        showMessage("سؤال حذف شد.");
    }

    /**
     * اتصال فرم‌ها
     */
    function bindForms() {
        const lessonForm = $("#lessonForm");
        const questionForm = $("#questionForm");

        lessonForm?.addEventListener(
            "submit",
            saveLesson
        );

        questionForm?.addEventListener(
            "submit",
            saveQuestion
        );
    }

    /**
     * راه‌اندازی پنل مدیریت
     */
    function init() {
        bindForms();
        renderAdminContent();
    }

    /**
     * خروجی عمومی
     */
    window.DarsYarAdmin = {
        init,
        saveLesson,
        saveQuestion,
        editLesson,
        deleteLesson,
        deleteQuestion,
        renderAdminContent
    };

})();
