/* =========================================
   DarsYar - Subjects Manager
   File: assets/js/subjects.js
========================================= */

(function () {
    "use strict";

    /*
     * فهرست اولیه درس‌ها
     * grade: شماره پایه
     * field: رشته تحصیلی؛ برای درس‌های عمومی خالی است.
     */

    const SUBJECTS = [
        // پایه اول
        { id: "s1-fa", grade: 1, field: "", title: "فارسی" },
        { id: "s1-math", grade: 1, field: "", title: "ریاضی" },
        { id: "s1-science", grade: 1, field: "", title: "علوم تجربی" },
        { id: "s1-quran", grade: 1, field: "", title: "قرآن" },
        { id: "s1-art", grade: 1, field: "", title: "هنر" },

        // پایه دوم
        { id: "s2-fa", grade: 2, field: "", title: "فارسی" },
        { id: "s2-math", grade: 2, field: "", title: "ریاضی" },
        { id: "s2-science", grade: 2, field: "", title: "علوم تجربی" },
        { id: "s2-quran", grade: 2, field: "", title: "قرآن" },
        { id: "s2-art", grade: 2, field: "", title: "هنر" },

        // پایه سوم
        { id: "s3-fa", grade: 3, field: "", title: "فارسی" },
        { id: "s3-math", grade: 3, field: "", title: "ریاضی" },
        { id: "s3-science", grade: 3, field: "", title: "علوم تجربی" },
        { id: "s3-social", grade: 3, field: "", title: "مطالعات اجتماعی" },
        { id: "s3-quran", grade: 3, field: "", title: "قرآن" },

        // پایه چهارم
        { id: "s4-fa", grade: 4, field: "", title: "فارسی" },
        { id: "s4-math", grade: 4, field: "", title: "ریاضی" },
        { id: "s4-science", grade: 4, field: "", title: "علوم تجربی" },
        { id: "s4-social", grade: 4, field: "", title: "مطالعات اجتماعی" },
        { id: "s4-quran", grade: 4, field: "", title: "قرآن" },

        // پایه پنجم
        { id: "s5-fa", grade: 5, field: "", title: "فارسی" },
        { id: "s5-math", grade: 5, field: "", title: "ریاضی" },
        { id: "s5-science", grade: 5, field: "", title: "علوم تجربی" },
        { id: "s5-social", grade: 5, field: "", title: "مطالعات اجتماعی" },
        { id: "s5-quran", grade: 5, field: "", title: "قرآن" },

        // پایه ششم
        { id: "s6-fa", grade: 6, field: "", title: "فارسی" },
        { id: "s6-math", grade: 6, field: "", title: "ریاضی" },
        { id: "s6-science", grade: 6, field: "", title: "علوم تجربی" },
        { id: "s6-social", grade: 6, field: "", title: "مطالعات اجتماعی" },
        { id: "s6-quran", grade: 6, field: "", title: "قرآن" },

        // پایه هفتم
        { id: "s7-fa", grade: 7, field: "", title: "فارسی" },
        { id: "s7-math", grade: 7, field: "", title: "ریاضی" },
        { id: "s7-science", grade: 7, field: "", title: "علوم تجربی" },
        { id: "s7-arabic", grade: 7, field: "", title: "عربی" },
        { id: "s7-english", grade: 7, field: "", title: "زبان انگلیسی" },
        { id: "s7-social", grade: 7, field: "", title: "مطالعات اجتماعی" },
        { id: "s7-quran", grade: 7, field: "", title: "قرآن و پیام‌های آسمان" },

        // پایه هشتم
        { id: "s8-fa", grade: 8, field: "", title: "فارسی" },
        { id: "s8-math", grade: 8, field: "", title: "ریاضی" },
        { id: "s8-science", grade: 8, field: "", title: "علوم تجربی" },
        { id: "s8-arabic", grade: 8, field: "", title: "عربی" },
        { id: "s8-english", grade: 8, field: "", title: "زبان انگلیسی" },
        { id: "s8-social", grade: 8, field: "", title: "مطالعات اجتماعی" },
        { id: "s8-quran", grade: 8, field: "", title: "قرآن و پیام‌های آسمان" },

        // پایه نهم
        { id: "s9-fa", grade: 9, field: "", title: "فارسی" },
        { id: "s9-math", grade: 9, field: "", title: "ریاضی" },
        { id: "s9-science", grade: 9, field: "", title: "علوم تجربی" },
        { id: "s9-arabic", grade: 9, field: "", title: "عربی" },
        { id: "s9-english", grade: 9, field: "", title: "زبان انگلیسی" },
        { id: "s9-social", grade: 9, field: "", title: "مطالعات اجتماعی" },
        { id: "s9-quran", grade: 9, field: "", title: "قرآن و پیام‌های آسمان" },

        // درس‌های عمومی متوسطه دوم
        ...[10, 11, 12].flatMap(grade => [
            { id: `s${grade}-fa`, grade, field: "", title: "فارسی" },
            { id: `s${grade}-religion`, grade, field: "", title: "دین و زندگی" },
            { id: `s${grade}-english`, grade, field: "", title: "زبان انگلیسی" },
            { id: `s${grade}-health`, grade, field: "", title: "سلامت و بهداشت" }
        ]),

        // رشته ریاضی
        ...[10, 11, 12].flatMap(grade => [
            { id: `s${grade}-math-r`, grade, field: "ریاضی", title: "ریاضی" },
            { id: `s${grade}-physics-r`, grade, field: "ریاضی", title: "فیزیک" },
            { id: `s${grade}-chemistry-r`, grade, field: "ریاضی", title: "شیمی" }
        ]),

        // رشته تجربی
        ...[10, 11, 12].flatMap(grade => [
            { id: `s${grade}-math-e`, grade, field: "تجربی", title: "ریاضی" },
            { id: `s${grade}-physics-e`, grade, field: "تجربی", title: "فیزیک" },
            { id: `s${grade}-chemistry-e`, grade, field: "تجربی", title: "شیمی" },
            { id: `s${grade}-biology-e`, grade, field: "تجربی", title: "زیست‌شناسی" }
        ]),

        // رشته انسانی
        ...[10, 11, 12].flatMap(grade => [
            { id: `s${grade}-history-h`, grade, field: "انسانی", title: "تاریخ" },
            { id: `s${grade}-geography-h`, grade, field: "انسانی", title: "جغرافیا" },
            { id: `s${grade}-sociology-h`, grade, field: "انسانی", title: "جامعه‌شناسی" },
            { id: `s${grade}-philosophy-h`, grade, field: "انسانی", title: "فلسفه" },
            { id: `s${grade}-logic-h`, grade, field: "انسانی", title: "منطق" },
            { id: `s${grade}-psychology-h`, grade, field: "انسانی", title: "روان‌شناسی" }
        ]),

        // رشته فنی‌وحرفه‌ای و کاردانش
        ...[10, 11, 12].flatMap(grade => [
            {
                id: `s${grade}-technical`,
                grade,
                field: "فنی‌وحرفه‌ای",
                title: "دروس تخصصی رشته"
            },
            {
                id: `s${grade}-skill`,
                grade,
                field: "کاردانش",
                title: "دروس مهارتی رشته"
            }
        ])
    ];

    /**
     * دریافت همه درس‌ها
     */
    function getAllSubjects() {
        return SUBJECTS.map(subject => ({ ...subject }));
    }

    /**
     * دریافت درس‌های یک پایه
     */
    function getSubjectsByGrade(gradeId) {
        const grade = Number(gradeId);

        return SUBJECTS
            .filter(subject => subject.grade === grade)
            .map(subject => ({ ...subject }));
    }

    /**
     * دریافت درس‌های یک رشته
     */
    function getSubjectsByField(gradeId, field) {
        const grade = Number(gradeId);
        const selectedField = String(field || "").trim();

        return SUBJECTS
            .filter(subject =>
                subject.grade === grade &&
                subject.field === selectedField
            )
            .map(subject => ({ ...subject }));
    }

    /**
     * دریافت درس با شناسه
     */
    function getSubjectById(subjectId) {
        const subject = SUBJECTS.find(
            item => item.id === String(subjectId)
        );

        return subject ? { ...subject } : null;
    }

    /**
     * جست‌وجوی درس‌ها
     */
    function searchSubjects(query, gradeId = null) {
        const text = String(query || "").trim().toLowerCase();

        return SUBJECTS
            .filter(subject => {
                const matchesText =
                    !text ||
                    subject.title.toLowerCase().includes(text);

                const matchesGrade =
                    gradeId === null ||
                    gradeId === "" ||
                    subject.grade === Number(gradeId);

                return matchesText && matchesGrade;
            })
            .map(subject => ({ ...subject }));
    }

    /**
     * دریافت تعداد درس‌های یک پایه
     */
    function getSubjectCount(gradeId) {
        return getSubjectsByGrade(gradeId).length;
    }

    /**
     * دریافت نام رشته‌های متوسطه دوم
     */
    function getFields() {
        return [
            "ریاضی",
            "تجربی",
            "انسانی",
            "فنی‌وحرفه‌ای",
            "کاردانش"
        ];
    }

    /**
     * بررسی وجود درس در فهرست اولیه
     */
    function subjectExists(gradeId, title, field = "") {
        const grade = Number(gradeId);
        const normalizedTitle = String(title || "").trim();
        const normalizedField = String(field || "").trim();

        return SUBJECTS.some(subject =>
            subject.grade === grade &&
            subject.title === normalizedTitle &&
            subject.field === normalizedField
        );
    }

    /**
     * خروجی عمومی
     */
    window.DarsYarSubjects = {
        getAllSubjects,
        getSubjectsByGrade,
        getSubjectsByField,
        getSubjectById,
        searchSubjects,
        getSubjectCount,
        getFields,
        subjectExists
    };

})();
