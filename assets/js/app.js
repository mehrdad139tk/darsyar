/* =========================================
   DarsYar - Main Application
   File: assets/js/app.js
========================================= */

(function () {
    "use strict";

    const DarsYarApp = {
        currentPage: "dashboard",

        pageAliases: {
            dashboard: ["dashboard", "home", "داشبورد"],
            grades: ["grades", "grade", "پایه‌ها"],
            subjects: ["subjects", "subject", "درس‌ها"],
            lessons: ["lessons", "lesson", "آموزش", "جزوه‌ها"],
            exams: ["exams", "exam", "آزمون‌ها"],
            results: ["results", "result", "نتایج"],
            admin: ["admin", "management", "مدیریت", "مدیریت محتوا"]
        },

        pageSelectors: {
            dashboard: [
                "#dashboardPage",
                "#dashboard",
                '[data-page-content="dashboard"]'
            ],
            grades: [
                "#gradesPage",
                "#grades",
                '[data-page-content="grades"]'
            ],
            subjects: [
                "#subjectsPage",
                "#subjects",
                '[data-page-content="subjects"]'
            ],
            lessons: [
                "#lessonsPage",
                "#lessons",
                '[data-page-content="lessons"]'
            ],
            exams: [
                "#examsPage",
                "#exams",
                '[data-page-content="exams"]'
            ],
            results: [
                "#resultsPage",
                "#results",
                '[data-page-content="results"]'
            ],
            admin: [
                "#adminPage",
                "#admin",
                '[data-page-content="admin"]'
            ]
        },

        init: function () {
            this.setupNavigation();
            this.setupMobileMenu();
            this.setupFooter();
            this.setupDashboard();
            this.setupGrades();
            this.setupSearch();
            this.setupModuleEvents();
            this.initializeModules();
            this.restoreLastPage();

            console.info("DarsYar application initialized.");
        },

        /* ---------------------------------
           Helpers
        --------------------------------- */

        getElement: function (selectors, parent) {
            const root = parent || document;

            for (const selector of selectors) {
                const element = root.querySelector(selector);

                if (element) {
                    return element;
                }
            }

            return null;
        },

        getElements: function (selector, parent) {
            const root = parent || document;
            return Array.from(root.querySelectorAll(selector));
        },

        normalizeText: function (value) {
            return String(value || "")
                .trim()
                .toLowerCase();
        },

        safeNumber: function (value) {
            const number = Number(value);
            return Number.isFinite(number) ? number : 0;
        },

        /* ---------------------------------
           Navigation
        --------------------------------- */

        setupNavigation: function () {
            document.addEventListener("click", (event) => {
                const link = event.target.closest(
                    "[data-page], [data-target-page], [data-nav]"
                );

                if (!link) {
                    return;
                }

                const page =
                    link.dataset.page ||
                    link.dataset.targetPage ||
                    link.dataset.nav;

                if (!page) {
                    return;
                }

                const normalized = this.findPageName(page);

                if (!normalized) {
                    return;
                }

                event.preventDefault();
                this.showPage(normalized);
            });

            const hashPage = this.getPageFromHash();

            if (hashPage) {
                this.showPage(hashPage, false);
            }
        },

        findPageName: function (value) {
            const normalized = this.normalizeText(value);

            for (const [page, aliases] of Object.entries(
                this.pageAliases
            )) {
                if (
                    aliases.some(
                        alias =>
                            this.normalizeText(alias) === normalized
                    )
                ) {
                    return page;
                }
            }

            return null;
        },

        getPageFromHash: function () {
            const hash = window.location.hash.replace("#", "");

            if (!hash) {
                return null;
            }

            return this.findPageName(hash);
        },

        showPage: function (pageName, updateHash = true) {
            const page = this.findPageName(pageName);

            if (!page) {
                console.warn("Unknown page:", pageName);
                return;
            }

            this.currentPage = page;

            let foundPage = false;

            Object.entries(this.pageSelectors).forEach(
                ([name, selectors]) => {
                    const element = this.getElement(selectors);

                    if (!element) {
                        return;
                    }

                    foundPage = true;

                    element.hidden = name !== page;
                    element.classList.toggle(
                        "active",
                        name === page
                    );

                    element.setAttribute(
                        "aria-hidden",
                        name === page ? "false" : "true"
                    );
                }
            );

            this.updateNavigationState(page);
            this.closeMobileMenu();

            if (updateHash) {
                try {
                    history.replaceState(
                        null,
                        "",
                        "#" + page
                    );
                } catch (error) {
                    console.warn(
                        "Could not update page address.",
                        error
                    );
                }
            }

            if (!foundPage) {
                console.warn(
                    "Page containers were not found. Check index.html IDs."
                );
            }

            document.dispatchEvent(
                new CustomEvent("darsyar:pagechange", {
                    detail: { page: page }
                })
            );

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        },

        updateNavigationState: function (page) {
            const links = this.getElements(
                "[data-page], [data-target-page], [data-nav]"
            );

            links.forEach(link => {
                const target =
                    link.dataset.page ||
                    link.dataset.targetPage ||
                    link.dataset.nav;

                const normalized = this.findPageName(target);

                const active = normalized === page;

                link.classList.toggle("active", active);

                if (active) {
                    link.setAttribute("aria-current", "page");
                } else {
                    link.removeAttribute("aria-current");
                }
            });
        },

        restoreLastPage: function () {
            const hashPage = this.getPageFromHash();

            if (hashPage) {
                this.showPage(hashPage, false);
                return;
            }

            this.showPage("dashboard", false);
        },

        /* ---------------------------------
           Mobile Menu
        --------------------------------- */

        setupMobileMenu: function () {
            const toggle = this.getElement([
                "#menuToggle",
                "#mobileMenuToggle",
                "[data-menu-toggle]"
            ]);

            const sidebar = this.getElement([
                "#sidebar",
                ".sidebar",
                "[data-sidebar]"
            ]);

            if (!toggle || !sidebar) {
                return;
            }

            toggle.addEventListener("click", () => {
                const isOpen =
                    sidebar.classList.toggle("open");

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
            const sidebar = this.getElement([
                "#sidebar",
                ".sidebar",
                "[data-sidebar]"
            ]);

            const toggle = this.getElement([
                "#menuToggle",
                "#mobileMenuToggle",
                "[data-menu-toggle]"
            ]);

            if (sidebar) {
                sidebar.classList.remove("open");
            }

            if (toggle) {
                toggle.setAttribute("aria-expanded", "false");
            }
        },

        /* ---------------------------------
           Footer
        --------------------------------- */

        setupFooter: function () {
            const yearElements = this.getElements(
                "[data-current-year], #currentYear"
            );

            yearElements.forEach(element => {
                element.textContent =
                    new Date().getFullYear();
            });
        },

        /* ---------------------------------
           Dashboard
        --------------------------------- */

        setupDashboard: function () {
            this.updateDashboardStats();

            document.addEventListener(
                "darsyar:results-updated",
                () => this.updateDashboardStats()
            );

            document.addEventListener(
                "darsyar:lesson-completed",
                () => this.updateDashboardStats()
            );
        },

        updateDashboardStats: function () {
            const results = this.readStorage("results", []);
            const progress = this.readStorage("progress", {});

            const totalExams = Array.isArray(results)
                ? results.length
                : 0;

            let totalScore = 0;

            results.forEach(result => {
                totalScore += this.safeNumber(result.score);
            });

            const averageScore = totalExams
                ? Math.round(totalScore / totalExams)
                : 0;

            const completedLessons = Array.isArray(progress.completed)
                ? progress.completed.length
                : 0;

            this.setText("#totalExams", totalExams);
            this.setText("#averageScore", averageScore + "%");
            this.setText(
                "#completedLessons",
                completedLessons
            );

            const latestResult = results.length
                ? results[results.length - 1]
                : null;

            if (latestResult) {
                const title =
                    latestResult.title ||
                    latestResult.examTitle ||
                    "آخرین آزمون";

                this.setText("#latestResult", title);
            } else {
                this.setText(
                    "#latestResult",
                    "هنوز آزمونی ثبت نشده است"
                );
            }
        },

        readStorage: function (key, fallback) {
            try {
                if (
                    window.DarsYarStorage &&
                    typeof window.DarsYarStorage.get === "function"
                ) {
                    const value =
                        window.DarsYarStorage.get(key);

                    return value === undefined || value === null
                        ? fallback
                        : value;
                }

                const raw = localStorage.getItem(
                    "darsyar_" + key
                );

                return raw ? JSON.parse(raw) : fallback;
            } catch (error) {
                console.warn(
                    "Storage read failed:",
                    key,
                    error
                );

                return fallback;
            }
        },

        setText: function (selector, value) {
            const element =
                document.querySelector(selector);

            if (element) {
                element.textContent = String(value);
            }
        },

        /* ---------------------------------
           Grades
        --------------------------------- */

        setupGrades: function () {
            const container = this.getElement([
                "#gradesList",
                "#gradeCards",
                "[data-grades-list]"
            ]);

            if (!container) {
                return;
            }

            if (
                !window.DarsYarGrades ||
                typeof window.DarsYarGrades.getAllGrades !== "function"
            ) {
                return;
            }

            const grades =
                window.DarsYarGrades.getAllGrades();

            if (!Array.isArray(grades)) {
                return;
            }

            if (container.children.length > 0) {
                return;
            }

            grades.forEach(grade => {
                const button = document.createElement("button");

                button.type = "button";
                button.className = "grade-card";

                const title = document.createElement("span");
                title.className = "grade-card-title";
                title.textContent =
                    grade.name || grade.title || "پایه تحصیلی";

                const description =
                    document.createElement("span");

                description.className = "grade-card-description";
                description.textContent =
                    grade.level || grade.stage || "";

                button.appendChild(title);
                button.appendChild(description);

                button.addEventListener("click", () => {
                    this.selectGrade(grade.id || grade.number);
                });

                container.appendChild(button);
            });
        },

        selectGrade: function (gradeId) {
            try {
                localStorage.setItem(
                    "darsyar_selected_grade",
                    String(gradeId)
                );
            } catch (error) {
                console.warn("Could not save selected grade.");
            }

            document.dispatchEvent(
                new CustomEvent("darsyar:grade-selected", {
                    detail: { gradeId: gradeId }
                })
            );

            const filter = this.getElement([
                "#lessonGradeFilter",
                "#gradeFilter"
            ]);

            if (filter) {
                filter.value = String(gradeId);
                filter.dispatchEvent(
                    new Event("change", { bubbles: true })
                );
            }

            this.showPage("lessons");
        },

        /* ---------------------------------
           Search
        --------------------------------- */

        setupSearch: function () {
            const searchInputs = this.getElements(
                "[data-global-search], #globalSearch"
            );

            searchInputs.forEach(input => {
                input.addEventListener("input", () => {
                    const query =
                        this.normalizeText(input.value);

                    document.dispatchEvent(
                        new CustomEvent("darsyar:search", {
                            detail: { query: query }
                        })
                    );
                });
            });
        },

        /* ---------------------------------
           Module Initialization
        --------------------------------- */

        initializeModules: function () {
            const modules = [
                "DarsYarLessons",
                "DarsYarExams",
                "DarsYarResults",
                "DarsYarAdmin"
            ];

            modules.forEach(moduleName => {
                const module = window[moduleName];

                if (
                    module &&
                    typeof module.init === "function"
                ) {
                    try {
                        module.init();
                        console.info(
                            moduleName + " initialized."
                        );
                    } catch (error) {
                        console.error(
                            "Module initialization failed:",
                            moduleName,
                            error
                        );
                    }
                }
            });
        },

        /* ---------------------------------
           Global Events
        --------------------------------- */

        setupModuleEvents: function () {
            document.addEventListener(
                "darsyar:exam-completed",
                () => {
                    this.updateDashboardStats();
                }
            );

            document.addEventListener(
                "darsyar:result-added",
                () => {
                    this.updateDashboardStats();
                }
            );

            document.addEventListener(
                "darsyar:content-updated",
                () => {
                    this.updateDashboardStats();
                }
            );
        }
    };

    /* ---------------------------------
       Start Application
    --------------------------------- */

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            () => DarsYarApp.init()
        );
    } else {
        DarsYarApp.init();
    }

    window.DarsYarApp = DarsYarApp;

})();
