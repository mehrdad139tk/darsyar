/* =========================================
   DARSYAR - MAIN APPLICATION
   Main navigation and application controller
========================================= */

(function () {
    "use strict";

    const DarsYarApp = {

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
            this.setupGrades();
            this.setupDashboard();
            this.setupFooter();
            this.initializeModules();
            this.setupHashNavigation();

            this.showPage("dashboard", false);

            console.log("DarsYar is ready.");
        },

        /* =====================================
           NAVIGATION
        ===================================== */

        setupNavigation: function () {
            document.addEventListener("click", (event) => {

                const pageButton = event.target.closest("[data-page]");

                if (pageButton) {
                    const pageName = pageButton.dataset.page;

                    if (this.pages[pageName]) {
                        event.preventDefault();
                        this.showPage(pageName);
                    }

                    return;
                }

                const goButton = event.target.closest("[data-go]");

                if (goButton) {
                    const pageName = goButton.dataset.go;

                    if (this.pages[pageName]) {
                        event.preventDefault();
                        this.showPage(pageName);
                    }
                }
            });
        },

        showPage: function (pageName, updateHash = true) {
            const pageInfo = this.pages[pageName];

            if (!pageInfo) {
                console.warn("Unknown page:", pageName);
                return;
            }

            const target = document.getElementById(pageInfo.id);

            if (!target) {
                console.error("Page not found:", pageInfo.id);
                return;
            }

            Object.entries(this.pages).forEach(([name, info]) => {
                const section = document.getElementById(info.id);

                if (!section) return;

                const isActive = name === pageName;

                section.classList.toggle("active", isActive);
                section.hidden = !isActive;
                section.setAttribute(
                    "aria-hidden",
                    String(!isActive)
                );
            });

            this.currentPage = pageName;

            const title = document.getElementById("pageTitle");
            const subtitle = document.getElementById("pageSubtitle");

            if (title) {
                title.textContent = pageInfo.title;
            }

            if (subtitle) {
                subtitle.textContent = pageInfo.subtitle;
            }

            document.querySelectorAll("[data-page]").forEach(button => {
                const active = button.dataset.page === pageName;

                button.classList.toggle("active", active);

                if (active) {
                    button.setAttribute("aria-current", "page");
                } else {
                    button.removeAttribute("aria-current");
                }
            });

            if (updateHash) {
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

        setupHashNavigation: function () {
            window.addEventListener("hashchange", () => {
                const pageName = location.hash.replace("#", "");

                if (this.pages[pageName]) {
                    this.showPage(pageName, false);
                }
            });

            const initialPage = location.hash.replace("#", "");

            if (this.pages[initialPage]) {
                this.showPage(initialPage, false);
            }
        },

        /* =====================================
           MOBILE MENU
        ===================================== */

        setupMobileMenu: function () {
            const toggle = document.getElementById("menuToggle");
            const sidebar = document.getElementById("sidebar");

            if (!toggle || !sidebar) return;

            toggle.setAttribute("aria-expanded", "false");

            toggle.addEventListener("click", () => {
                const isOpen = sidebar.classList.toggle("open");

                toggle.setAttribute(
                    "aria-expanded",
                    String(isOpen)
                );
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

            if (sidebar) {
                sidebar.classList.remove("open");
            }

            if (toggle) {
                toggle.setAttribute("aria-expanded", "false");
            }
        },

        /* =====================================
           GRADES
        ===================================== */

        setupGrades: function () {
            const gradesModule = window.DarsYarGrades;

            if (
                !gradesModule ||
                typeof gradesModule.getAllGrades !== "function"
            ) {
                console.warn("Grades module not available.");
                return;
            }

            const grades = gradesModule.getAllGrades();

            if (!Array.isArray(grades)) return;

            this.fillGradeSelects(grades);
            this.renderGradeCards(
                document.getElementById("dashboardGrades"),
                grades
            );

            this.renderGradeCards(
                document.getElementById("allGrades"),
                grades
            );
        },

        fillGradeSelects: function (grades) {
            const selectIds = [
                "subjectGrade",
                "lessonGrade",
                "examGrade",
                "newLessonGrade",
                "newQuestionGrade"
            ];

            selectIds.forEach(id => {
                const select = document.getElementById(id);

                if (!select) return;

                const placeholder = select.querySelector("option");

                const placeholderText = placeholder
                    ? placeholder.textContent
                    : "انتخاب پایه";

                select.replaceChildren();

                const defaultOption = document.createElement("option");

                defaultOption.value = "";
                defaultOption.textContent = placeholderText;

                select.appendChild(defaultOption);

                grades.forEach(grade => {
                    const option = document.createElement("option");

                    option.value = grade.id || grade.number;
                    option.textContent =
                        grade.name ||
                        grade.title ||
                        "پایه " + option.value;

                    select.appendChild(option);
                });
            });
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
                    grade.name ||
                    grade.title ||
                    "پایه تحصیلی";

                const description = document.createElement("span");

                description.textContent =
                    grade.level ||
                    grade.stage ||
                    "";

                button.append(title, description);

                button.addEventListener("click", () => {
                    this.selectGrade(grade);
                });

                container.appendChild(button);
            });
        },

        selectGrade: function (grade) {
            const gradeId = grade.id || grade.number;

            try {
                localStorage.setItem(
                    "darsyar_selected_grade",
                    String(gradeId)
                );
            } catch (error) {
                console.warn("Could not save grade.");
            }

            const subjectSelect =
                document.getElementById("subjectGrade");

            if (subjectSelect) {
                subjectSelect.value = String(gradeId);

                subjectSelect.dispatchEvent(
                    new Event("change", { bubbles: true })
                );
            }

            document.dispatchEvent(
                new CustomEvent("darsyar:grade-selected", {
                    detail: { grade: grade }
                })
            );

            this.showPage("subjects");
        },

        /* =====================================
           DASHBOARD
        ===================================== */

        setupDashboard: function () {
            this.updateDashboard();

            document.addEventListener(
                "darsyar:results-updated",
                () => this.updateDashboard()
            );

            document.addEventListener(
                "darsyar:result-added",
                () => this.updateDashboard()
            );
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
                container.textContent =
                    "هنوز فعالیتی ثبت نشده است.";

                container.classList.add("empty-state");
                return;
            }

            container.classList.remove("empty-state");

            results.slice(-5).reverse().forEach(result => {
                const item = document.createElement("div");

                item.className = "activity-item";

                const title = document.createElement("strong");

                title.textContent =
                    result.title ||
                    result.examTitle ||
                    "آزمون";

                const score = document.createElement("span");

                score.textContent =
                    "نمره: " + Number(result.score || 0);

                item.append(title, score);
                container.appendChild(item);
            });
        },

        readStorage: function (key, fallback) {
            try {
                const raw = localStorage.getItem("darsyar_" + key);

                return raw ? JSON.parse(raw) : fallback;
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

        /* =====================================
           FOOTER
        ===================================== */

        setupFooter: function () {
            document.querySelectorAll("[data-current-year]").forEach(element => {
                element.textContent = new Date().getFullYear();
            });
        },

        /* =====================================
           MODULES
        ===================================== */

        initializeModules: function () {
            const moduleNames = [
                "DarsYarLessons",
                "DarsYarExams",
                "DarsYarResults",
                "DarsYarAdmin"
            ];

            moduleNames.forEach(name => {
                const module = window[name];

                if (
                    module &&
                    typeof module.init === "function"
                ) {
                    try {
                        module.init();
                        console.log(name + " initialized.");
                    } catch (error) {
                        console.error(
                            "Module error:",
                            name,
                            error
                        );
                    }
                }
            });
        }
    };

    window.DarsYarApp = DarsYarApp;

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            () => DarsYarApp.init()
        );
    } else {
        DarsYarApp.init();
    }

})();
