/* =========================================
   DarsYar - Grades Manager
   File: assets/js/grades.js
========================================= */

(function () {
    "use strict";

    const GRADES = [
        {
            id: 1,
            title: "پایه اول ابتدایی",
            level: "elementary",
            levelTitle: "ابتدایی",
            fields: []
        },
        {
            id: 2,
            title: "پایه دوم ابتدایی",
            level: "elementary",
            levelTitle: "ابتدایی",
            fields: []
        },
        {
            id: 3,
            title: "پایه سوم ابتدایی",
            level: "elementary",
            levelTitle: "ابتدایی",
            fields: []
        },
        {
            id: 4,
            title: "پایه چهارم ابتدایی",
            level: "elementary",
            levelTitle: "ابتدایی",
            fields: []
        },
        {
            id: 5,
            title: "پایه پنجم ابتدایی",
            level: "elementary",
            levelTitle: "ابتدایی",
            fields: []
        },
        {
            id: 6,
            title: "پایه ششم ابتدایی",
            level: "elementary",
            levelTitle: "ابتدایی",
            fields: []
        },
        {
            id: 7,
            title: "پایه هفتم متوسطه اول",
            level: "middle",
            levelTitle: "متوسطه اول",
            fields: []
        },
        {
            id: 8,
            title: "پایه هشتم متوسطه اول",
            level: "middle",
            levelTitle: "متوسطه اول",
            fields: []
        },
        {
            id: 9,
            title: "پایه نهم متوسطه اول",
            level: "middle",
            levelTitle: "متوسطه اول",
            fields: []
        },
        {
            id: 10,
            title: "پایه دهم متوسطه دوم",
            level: "high",
            levelTitle: "متوسطه دوم",
            fields: [
                "ریاضی",
                "تجربی",
                "انسانی",
                "فنی‌وحرفه‌ای",
                "کاردانش"
            ]
        },
        {
            id: 11,
            title: "پایه یازدهم متوسطه دوم",
            level: "high",
            levelTitle: "متوسطه دوم",
            fields: [
                "ریاضی",
                "تجربی",
                "انسانی",
                "فنی‌وحرفه‌ای",
                "کاردانش"
            ]
        },
        {
            id: 12,
            title: "پایه دوازدهم متوسطه دوم",
            level: "high",
            levelTitle: "متوسطه دوم",
            fields: [
                "ریاضی",
                "تجربی",
                "انسانی",
                "فنی‌وحرفه‌ای",
                "کاردانش"
            ]
        }
    ];

    /**
     * دریافت همه پایه‌ها
     */
    function getAllGrades() {
        return GRADES.map(grade => ({
            ...grade,
            fields: [...grade.fields]
        }));
    }

    /**
     * دریافت پایه با شماره
     */
    function getGrade(gradeId) {
        const id = Number(gradeId);

        const grade = GRADES.find(item => item.id === id);

        if (!grade) {
            return null;
        }

        return {
            ...grade,
            fields: [...grade.fields]
        };
    }

    /**
     * دریافت پایه‌های یک مقطع
     */
    function getGradesByLevel(level) {
        return GRADES
            .filter(grade => grade.level === level)
            .map(grade => ({
                ...grade,
                fields: [...grade.fields]
            }));
    }

    /**
     * دریافت نام مقطع
     */
    function getLevelTitle(level) {
        const titles = {
            elementary: "ابتدایی",
            middle: "متوسطه اول",
            high: "متوسطه دوم"
        };

        return titles[level] || "نامشخص";
    }

    /**
     * دریافت رشته‌های یک پایه
     */
    function getFields(gradeId) {
        const grade = getGrade(gradeId);

        return grade ? [...grade.fields] : [];
    }

    /**
     * بررسی معتبر بودن شماره پایه
     */
    function isValidGrade(gradeId) {
        const id = Number(gradeId);

        return Number.isInteger(id) &&
            id >= 1 &&
            id <= 12;
    }

    /**
     * دریافت عنوان پایه
     */
    function getGradeTitle(gradeId) {
        const grade = getGrade(gradeId);

        return grade ? grade.title : "پایه نامشخص";
    }

    /**
     * دریافت شناسه مقطع
     */
    function getGradeLevel(gradeId) {
        const grade = getGrade(gradeId);

        return grade ? grade.level : null;
    }

    /**
     * جست‌وجوی پایه‌ها
     */
    function searchGrades(query) {
        const normalizedQuery = String(query || "")
            .trim()
            .toLowerCase();

        if (!normalizedQuery) {
            return getAllGrades();
        }

        return GRADES
            .filter(grade =>
                grade.title.toLowerCase().includes(normalizedQuery) ||
                String(grade.id).includes(normalizedQuery) ||
                grade.levelTitle.includes(normalizedQuery)
            )
            .map(grade => ({
                ...grade,
                fields: [...grade.fields]
            }));
    }

    /**
     * تعداد پایه‌ها
     */
    function getGradeCount() {
        return GRADES.length;
    }

    /**
     * دریافت اطلاعات مقاطع
     */
    function getLevels() {
        return [
            {
                id: "elementary",
                title: "ابتدایی",
                description: "پایه‌های اول تا ششم",
                grades: [1, 2, 3, 4, 5, 6]
            },
            {
                id: "middle",
                title: "متوسطه اول",
                description: "پایه‌های هفتم تا نهم",
                grades: [7, 8, 9]
            },
            {
                id: "high",
                title: "متوسطه دوم",
                description: "پایه‌های دهم تا دوازدهم",
                grades: [10, 11, 12]
            }
        ];
    }

    /**
     * خروجی عمومی
     */
    window.DarsYarGrades = {
        getAllGrades,
        getGrade,
        getGradesByLevel,
        getLevelTitle,
        getFields,
        isValidGrade,
        getGradeTitle,
        getGradeLevel,
        searchGrades,
        getGradeCount,
        getLevels
    };

})();
