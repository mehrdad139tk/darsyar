/* =========================================
   DarsYar - Main Application
   Compatible with current index.html
========================================= */

(function () {
    "use strict";

    const App = {
        currentPage: "dashboard",

        pages: {
            dashboard: {
                id: "page-dashboard",
                title: "داشبورد",
                subtitle: "به فضای یادگیری درس‌یار خوش آمدی."
            },
            grades: {
                id: "page-grades",
                title: "پایه‌های تحصیلی",
                subtitle: "پایه تحصیلی خود را انتخاب کن."
            },
            subjects: {
                id: "page-subjects",
                title: "فهرست درس‌ها",
                subtitle: "درس موردنظر خود را پیدا کن."
            },
            lessons: {
                id: "page-lessons",
                title: "آموزش و جزوه‌ها",
                subtitle: "مطالب آموزشی را مطالعه کن."
            },
            exams: {
                id: "page-exams",
                title: "آزمون‌ها",
                subtitle: "دانسته‌هایت را بسنج."
            },
            results: {
                id: "page-results",
                title: "کارنامه و نتایج",
                subtitle: "گزارش عملکرد آموزشی تو."
            },
            admin: {
                id: "page-admin",
                title: "مدیریت محتوا",
                subtitle: "محتوای آموزشی را مدیریت کن."
            },
            about: {
                id: "page-about",
                title: "درباره درس‌یار",
                subtitle: "آشنایی با سامانه درس‌یار."
            }
        },

        init: function () {
            this.setupNavigation();
            this.setupMobileMenu();
            this.setupFooter();
            this.setupGrades();
            this.setupDashboard();
            this.setupGlobalSearch();
            this.initializeModules();

            this.showPage("dashboard", false);

            console.info("درس‌یار با موفقیت راه‌اندازی شد.");
        },

        /* Navigation */

        setupNavigation: function () {
            document.addEventListener("click", (event) => {
                const pageButton = event.target.closest("[data-page]");

                if (pageButton) {
                    const page = pageButton.dataset.page;

                    if (this.pages[page]) {
                        event.preventDefault();
                        this.showPage(page);
                    }
                }

                const goButton = event.target.closest("[data-go]");

                if (goButton) {
                    const page = goButton.dataset.go;

                    if (this.pages[page]) {
                        event.preventDefault();
                        this.showPage(page);
                    }
                }
            });
        },

        showPage: function (pageName, updateAddress = true) {
            const pageInfo = this.pages[pageName];

            if (!pageInfo) {
                console.warn("صفحه پیدا نشد:", pageName);
                return;
            }

            const target = document.getElementById(pageInfo.id);

            if (!target) {
                console.warn("بخش صفحه در HTML پیدا نشد:", pageInfo.id);
                return;
            }

            Object.entries(this.pages).forEach(([name, info]) => {
                const section = document.getElementById(info.id);

                if (!section) return;

                const active = name === pageName;

                section.classList.toggle("active", active);
                section.hidden = !active;
                section.setAttribute("aria-hidden", String(!active));
            });

            this.currentPage = pageName;

            const title = document.getElementById("pageTitle");
            const subtitle = document.getElementById("pageSubtitle");

            if (title) title.textContent = pageInfo.title;
            if (subtitle) subtitle.textContent = pageInfo.subtitle;

            document.querySelectorAll("[data-page]").forEach(button => {
                const active = button.dataset.page === pageName;

                button.classList.toggle("active", active);

                if (active) {
                    button.setAttribute("aria-current", "page");
                } else {
                    button.removeAttribute("aria-current");
                }
            });

            if (updateAddress) {
                history.replaceState(null, "", "#" + pageName);
            }

            this.closeMobileMenu();

            document.dispatchEvent(
                new CustomEvent("darsyar:pagechange", {
                    detail: { page: pageName }
                })
            );

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        },

        /* Mobile menu */

        setupMobileMenu: function () {
            const toggle = document.getElementById("menuToggle");
            const sidebar = document.getElementById("sidebar");

            if (!toggle || !sidebar) return;

            toggle.addEventListener("click", () => {
                const opened = sidebar.classList.toggle("open");

                toggle.setAttribute("aria-expanded", String(opened));
            });

            document.addEventListener("click", event => {
                if (
                    !sidebar.contains(event.target) &&
                    !toggle.contains(event.target)
                ) {
                    this.closeMobileMenu();
                }
            });
        },

        closeMobileMenu: function () {
            const sidebar = document.getElementById("sidebar");
            const toggle = document.getElementById("menuToggle");

            if (sidebar) sidebar.classList.remove("open");

            if (toggle) {
                toggle.setAttribute("aria-expanded", "false");
            }
        },

        /* Footer */

        setupFooter: function () {
            document.querySelectorAll("[data-current-year]").forEach(item => {
                item.textContent = new Date().getFullYear();
            });
        },

        /* Grades */

        setupGrades: function () {
            const dashboardContainer =
                document.getElementById("dashboardGrades");

            const allGradesContainer =
                document.getElementById("allGrades");

            const gradeSelects = [
                "subjectGrade",
                "lessonGrade",
                "examGrade",
                "newLessonGrade",
                "newQuestionGrade"
            ];

            if (
                !window.DarsYarGrades ||
                typeof window.DarsYarGrades.getAllGrades !== "function"
            ) {
                console.warn("ماژول پایه‌ها در دسترس نیست.");
                return;
            }

            const grades = window.DarsYarGrades.getAllGrades();

            if (!Array.isArray(grades)) return;

            gradeSelects.forEach(id => {
                const select = document.getElementById(id);

                if (!select) return;

                const firstOption = select.querySelector("option");
                const placeholder = firstOption
                    ? firstOption.textContent
                    : "انتخاب پایه";

                select.replaceChildren();

                const defaultOption = document.createElement("option");
                defaultOption.value = "";
                defaultOption.textContent = placeholder;

                select.appendChild(defaultOption);

                grades.forEach(grade => {
                    const option = document.createElement("option");

                    option.value = grade.id || grade.number;
                    option.textContent =
                        grade.name || grade.title || ("پایه " + option.value);

                    select.appendChild(option);
                });
            });

            this.renderGradeCards(dashboardContainer, grades);
            this.renderGradeCards(allGradesContainer, grades);
        },

        renderGradeCards: function (container, grades) {
            if (!container) return;

            container.replaceChildren();

            grades.forEach(grade => {
                const button = document.createElement("button");

                button.type = "button";
                button.className = "grade-card";

                const title = document.createElement("strong");
                title.textContent =
                    grade.name || grade.title || "پایه تحصیلی";

                const description = document.createElement("span");
                description.textContent =
                    grade.level || grade.stage || "";

                button.append(title, description);

                button.addEventListener("click", () => {
                    const gradeId = grade.id || grade.number;

                    const select = document.getElementById("subjectGrade");

                    if (select) {
                        select.value = String(gradeId);
                        select.dispatchEvent(new Event("change", {
                            bubbles: true
                        }));
                    }

                    this.showPage("subjects");
                });

                container.appendChild(button);
            });
        },

        /* Dashboard */

        setupDashboard: function () {
            this.updateDashboard();

            document.addEventListener("darsyar:results-updated", () => {
                this.updateDashboard();
            });

            document.addEventListener("darsyar:result-added", () => {
                this.updateDashboard();
            });
        },

        updateDashboard: function () {
            const results = this.readStorage("results", []);

            const subjects =
                window.DarsYarSubjects &&
                typeof window.DarsYarSubjects.getAllSubjects === "function"
                    ? window.DarsYarSubjects.getAllSubjects()
                    : [];

            const totalExams = Array.isArray(results)
                ? results.length
                : 0;

            const average = totalExams
                ? Math.round(
                    results.reduce((sum, item) => {
                        return sum + Number(item.score || 0);
                    }, 0) / totalExams
                )
                : 0;

            this.setText("dashboardExamCount", totalExams);
            this.setText("dashboardAverage", average);
            this.setText(
                "dashboardSubjectCount",
                Array.isArray(subjects) ? subjects.length : 0
            );

            this.renderRecentActivities(results);
        },

        renderRecentActivities: function (results) {
            const container =
                document.getElementById("recentActivities");

            if (!container) return;

            container.replaceChildren();

            if (!Array.isArray(results) || results.length === 0) {
                container.textContent = "هنوز فعالیتی ثبت نشده است.";
                container.classList.add("empty-state");
                return;
            }

            container.classList.remove("empty-state");

            results.slice(-5).reverse().forEach(result => {
                const item = document.createElement("div");
                item.className = "activity-item";

                const title = document.createElement("strong");
                title.textContent =
                    result.title || result.examTitle || "آزمون";

                const score = document.createElement("span");
                score.textContent = "نمره: " + Number(result.score || 0);

                item.append(title, score);
                container.appendChild(item);
            });
        },

        readStorage: function (key, fallback) {
            try {
                const raw = localStorage.getItem("darsyar_" + key);

                if (!raw) return fallback;

                return JSON.parse(raw);
            } catch (error) {
                return fallback;
            }
        },

        setText: function (id, value) {
            const element = document.getElementById(id);

            if (element) {
                element.textContent = String(value);
            }
        },

        /* Search */

        setupGlobalSearch: function () {
            const search = document.querySelector("[data-global-search]");

            if (!search) return;

            search.addEventListener("input", () => {
                document.dispatchEvent(
                    new CustomEvent("darsyar:search", {
                        detail: {
                            query: search.value.trim()
                        }
                    })
                );
            });
        },

        /* Initialize other modules */

        initializeModules: function () {
            const modules = [
                "DarsYarLessons",
                "DarsYarExams",
                "DarsYarResults",
                "DarsYarAdmin"
            ];

            modules.forEach(name => {
                const module = window[name];

                if (module && typeof module.init === "function") {
                    try {
                        module.init();
                    } catch (error) {
                        console.error("خطا در اجرای " + name, error);
                    }
                }
            });
        }
    };

    window.DarsYarApp = App;

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => App.init());
    } else {
        App.init();
    }

})();
