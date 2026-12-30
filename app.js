/**
 * Self-Paced CS University - Application Logic
 * State Management, Prerequisite Engine, Quiz Engine, LocalStorage & JSON Backup
 */

const STORAGE_KEY = "cs_uni_state_v1";

function getLocalTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const DEFAULT_STATE = {
  currentSemester: 1,
  startDate: getLocalTodayISO(),
  isPaused: false,
  pausedAt: null,
  totalPausedMs: 0,
  activeCourses: ["cs102", "cs103"],
  completedCourses: [],
  completedLessons: [],
  completedAssignments: [],
  examDates: {}, // { "cs101_midterm": "2026-11-15", "cs101_final": "2026-12-20" }
  quizScores: {}, // { "cs101_midterm": { score: 2, total: 2, percent: 100 } }
  tasks: [...DEFAULT_TASKS]
};

let state = loadState();
let currentCourseId = null;
let currentLessonIndex = 0;
let currentQuizType = null; // "midterm" | "final"
let catalogFilter = "all";

// ==================== PERSISTENCE ====================
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return { ...structuredClone(DEFAULT_STATE), ...parsed };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ==================== PREREQUISITE ENGINE ====================
function isCourseUnlocked(course) {
  if (!course.prerequisites || course.prerequisites.length === 0) return true;
  return course.prerequisites.every((reqId) => state.completedCourses.includes(reqId));
}

function getMissingPrereqs(course) {
  if (!course.prerequisites) return [];
  return course.prerequisites
    .filter((reqId) => !state.completedCourses.includes(reqId))
    .map((reqId) => COURSES.find((c) => c.id === reqId))
    .filter(Boolean);
}

// ==================== NAVIGATION ====================
function switchView(viewId) {
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.getElementById(`view-${viewId}`).classList.add("active");

  document.querySelectorAll(".nav-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.view === viewId);
  });

  if (viewId === "dashboard") renderDashboard();
  if (viewId === "catalog") renderCatalog();
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.add("hidden"), 3000);
}

// ==================== DASHBOARD ====================
function renderDashboard() {
  // 1. Current Semester Card
  const selectSem = document.getElementById("select-semester");
  selectSem.innerHTML = SEMESTERS.map(
    (s) => `<option value="${s.id}" ${s.id === state.currentSemester ? "selected" : ""}>${s.name}</option>`
  ).join("");

  const semObj = SEMESTERS.find((s) => s.id === state.currentSemester);
  document.getElementById("semester-desc").textContent = semObj ? semObj.description : "";
  const todayISO = getLocalTodayISO();
  const startDateInput = document.getElementById("input-start-date");
  startDateInput.min = todayISO;
  startDateInput.value = state.startDate || "";

  // Actual Study Days (self-paced, subtracting total paused duration)
  const studyDaysEl = document.getElementById("stat-study-days");
  if (!state.startDate || state.startDate > todayISO) {
    studyDaysEl.textContent = "0 (لم تبدأ بعد)";
  } else {
    const startMs = new Date(`${state.startDate}T00:00:00`).getTime();
    const refMs = state.isPaused && state.pausedAt ? state.pausedAt : Date.now();
    const pausedMs = state.totalPausedMs || 0;
    const elapsedMs = Math.max(0, refMs - startMs - pausedMs);
    const studyDays = Math.floor(elapsedMs / (1000 * 60 * 60 * 24)) + 1;
    studyDaysEl.textContent = state.isPaused ? `${studyDays} يوم (متوقف)` : `اليوم ${studyDays}`;
  }

  // Pause / Resume UI
  const badge = document.getElementById("study-status-badge");
  const statusText = document.getElementById("study-status-text");
  const pauseIcon = document.getElementById("pause-icon");
  const pauseLabel = document.getElementById("pause-label");

  badge.classList.toggle("paused", state.isPaused);
  statusText.textContent = state.isPaused ? "الدراسة متوقفة مؤقتاً" : "الدراسة نشطة";
  pauseIcon.textContent = state.isPaused ? "play_arrow" : "pause";
  pauseLabel.textContent = state.isPaused ? "استئناف" : "إيقاف مؤقت";

  // 2. Progress Card
  const totalCourses = COURSES.length;
  const completedTotal = state.completedCourses.length;
  const totalPct = Math.round((completedTotal / totalCourses) * 100);

  document.getElementById("text-total-progress").textContent = `${completedTotal} / ${totalCourses} مادة`;
  document.getElementById("bar-total-progress").style.width = `${totalPct}%`;
  document.getElementById("badge-total-percent").textContent = `${totalPct}%`;

  const semCourses = COURSES.filter((c) => c.semester === state.currentSemester);
  const semCompleted = semCourses.filter((c) => state.completedCourses.includes(c.id)).length;
  const semPct = semCourses.length ? Math.round((semCompleted / semCourses.length) * 100) : 0;

  document.getElementById("text-semester-progress").textContent = `${semCompleted} / ${semCourses.length} مادة`;
  document.getElementById("bar-semester-progress").style.width = `${semPct}%`;
  document.getElementById("stat-active-count").textContent = state.activeCourses.length;
  document.getElementById("stat-completed-count").textContent = completedTotal;

  // 3. Exams & Schedule Card
  renderExamsList();

  // 4. Tasks Card
  renderTasksList();
}

function getExamUnlockStatus(course, type) {
  const lessons = course.lessons || [];
  const totalLessons = lessons.length;
  const phaseMidterm = lessons.filter((l) => l.phase === "midterm").length;
  const preMidtermCount = phaseMidterm > 0 ? phaseMidterm : Math.ceil(totalLessons / 2);
  const completedInCourse = lessons.filter((l) => state.completedLessons.includes(l.id)).length;

  const midScore = state.quizScores[`${course.id}_midterm`];
  const finScore = state.quizScores[`${course.id}_final`];
  const midPassed = Boolean(midScore && midScore.percent >= 60);
  const finPassed = Boolean(finScore && finScore.percent >= 60);

  if (type === "midterm") {
    if (!course.quizzes?.midterm?.length) {
      return { unlocked: false, passed: false, reason: "لا يوجد اختبار نصفي" };
    }
    if (completedInCourse < preMidtermCount) {
      const rem = preMidtermCount - completedInCourse;
      return { unlocked: false, passed: midPassed, reason: `باقي ${rem} دروس لفتح النصفي` };
    }
    return { unlocked: true, passed: midPassed, reason: "" };
  }

  if (!course.quizzes?.final?.length) {
    return { unlocked: false, passed: false, reason: "لا يوجد اختبار نهائي" };
  }
  const remLessons = Math.max(0, totalLessons - completedInCourse);
  if (remLessons > 0 && !midPassed) {
    return { unlocked: false, passed: finPassed, reason: `باقي ${remLessons} دروس + اجتياز النصفي` };
  }
  if (remLessons > 0) {
    return { unlocked: false, passed: finPassed, reason: `باقي ${remLessons} دروس لفتح النهائي` };
  }
  if (!midPassed) {
    return { unlocked: false, passed: finPassed, reason: "يجب اجتياز النصفي (60%+) أولاً" };
  }
  return { unlocked: true, passed: finPassed, reason: "" };
}

function calculateAutoExamDate(type) {
  const todayISO = getLocalTodayISO();
  if (!state.startDate || state.startDate > todayISO) return null;
  const d = new Date(`${state.startDate}T00:00:00`);
  d.setDate(d.getDate() + (type === "midterm" ? 42 : 84));
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function renderExamsList() {
  const container = document.getElementById("exams-list");
  const active = state.activeCourses
    .map((id) => COURSES.find((c) => c.id === id))
    .filter(Boolean);

  document.getElementById("badge-exams-count").textContent = `${active.length} نشط`;

  if (active.length === 0) {
    container.innerHTML = `<p class="card-hint">لا توجد مقررات نشطة حالياً. أضف مقررات من تبويب "المقررات".</p>`;
    return;
  }

  const rows = [];
  active.forEach((course) => {
    if (course.hasMidterm) {
      rows.push(createExamRow(course, "منتصف الفصل (Midterm)", "midterm"));
    }
    if (course.hasFinal) {
      rows.push(createExamRow(course, "الاختبار النهائي (Final)", "final"));
    }
  });

  container.innerHTML = rows.join("");
}

function createExamRow(course, label, type) {
  const status = getExamUnlockStatus(course, type);
  const autoDate = calculateAutoExamDate(type);
  const dateText = autoDate ? `الموعد التلقائي: ${autoDate}` : "يتحدد تلقائياً عند اختيار تاريخ البداية";
  const score = state.quizScores[`${course.id}_${type}`];

  let badgeHtml = `<span class="badge badge-warning">مغلق — ${status.reason}</span>`;
  if (status.passed && score) {
    badgeHtml = `<span class="badge badge-success">تم الاجتياز (${score.percent}%)</span>`;
  } else if (status.unlocked) {
    badgeHtml = `<span class="badge badge-info">متاح الآن</span>`;
  }

  return `
    <div class="exam-item">
      <div class="exam-info">
        <strong>${course.code} — ${course.title}</strong>
        <small>${label} • ${dateText}</small>
      </div>
      ${badgeHtml}
    </div>
  `;
}

function renderTasksList() {
  const list = document.getElementById("tasks-list");
  if (!Array.isArray(state.completedAssignments)) state.completedAssignments = [];

  // Auto-sync assignments from active courses
  const syncedAssignments = [];
  state.activeCourses.forEach((cid) => {
    const course = COURSES.find((c) => c.id === cid);
    if (!course || !course.lessons) return;
    course.lessons.forEach((lesson) => {
      if (lesson.assignment) {
        syncedAssignments.push({
          id: lesson.assignment.id,
          title: lesson.assignment.title,
          courseCode: course.code,
          lessonTitle: lesson.title,
          done: state.completedAssignments.includes(lesson.assignment.id)
        });
      }
    });
  });

  const totalCount = syncedAssignments.length + state.tasks.length;
  const doneCount =
    syncedAssignments.filter((a) => a.done).length + state.tasks.filter((t) => t.done).length;
  document.getElementById("badge-tasks-count").textContent = `${doneCount} / ${totalCount}`;

  if (totalCount === 0) {
    list.innerHTML = `<li class="card-hint">لا توجد واجبات أو مهام حالياً.</li>`;
    return;
  }

  const syncedHtml = syncedAssignments
    .map(
      (a) => `
      <li class="task-item ${a.done ? "done" : ""}">
        <label>
          <input type="checkbox" class="assignment-sync-checkbox" data-assignment-id="${a.id}" ${a.done ? "checked" : ""} />
          <span>
            <span class="task-course-tag">${a.courseCode}</span>
            ${a.title}
          </span>
        </label>
      </li>
    `
    )
    .join("");

  const customHtml = state.tasks
    .map(
      (t) => `
      <li class="task-item ${t.done ? "done" : ""}">
        <label class="task-left">
          <input type="checkbox" ${t.done ? "checked" : ""} data-task-id="${t.id}" />
          <span class="task-text">${escapeHtml(t.text)}</span>
        </label>
        <button class="task-delete" data-delete-id="${t.id}" title="حذف">
          <span class="material-icons-outlined">delete_outline</span>
        </button>
      </li>
    `
    )
    .join("");

  list.innerHTML = syncedHtml + customHtml;

  list.querySelectorAll(".assignment-sync-checkbox").forEach((cb) => {
    cb.addEventListener("change", (e) => {
      const id = e.target.dataset.assignmentId;
      if (e.target.checked) {
        if (!state.completedAssignments.includes(id)) state.completedAssignments.push(id);
      } else {
        state.completedAssignments = state.completedAssignments.filter((x) => x !== id);
      }
      saveState();
      renderTasksList();
      if (currentCourseId) renderLessonContent(COURSES.find((c) => c.id === currentCourseId));
    });
  });

  list.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener("change", (e) => {
      const task = state.tasks.find((t) => t.id === e.target.dataset.taskId);
      if (task) {
        task.done = e.target.checked;
        saveState();
        renderTasksList();
      }
    });
  });

  list.querySelectorAll(".task-delete").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = e.currentTarget.dataset.deleteId;
      state.tasks = state.tasks.filter((t) => t.id !== id);
      saveState();
      renderTasksList();
    });
  });
}

// ==================== COURSE CATALOG ====================
function renderCatalog() {
  const container = document.getElementById("catalog-container");
  container.innerHTML = SEMESTERS.map((sem) => {
    const semCourses = COURSES.filter((c) => c.semester === sem.id).filter((c) => {
      const unlocked = isCourseUnlocked(c);
      const completed = state.completedCourses.includes(c.id);
      const active = state.activeCourses.includes(c.id);
      if (catalogFilter === "unlocked") return unlocked && !completed;
      if (catalogFilter === "active") return active;
      if (catalogFilter === "completed") return completed;
      return true;
    });

    if (semCourses.length === 0) return "";

    return `
      <section class="semester-section">
        <div class="semester-heading">
          <h3>${sem.name}</h3>
          <span class="badge">${semCourses.length} مقرر</span>
        </div>
        <div class="courses-grid">
          ${semCourses.map(renderCourseCard).join("")}
        </div>
      </section>
    `;
  }).join("");

  container.querySelectorAll(".course-card").forEach((card) => {
    card.addEventListener("click", () => {
      const id = card.dataset.courseId;
      const course = COURSES.find((c) => c.id === id);
      if (!isCourseUnlocked(course)) {
        showToast("هذا المقرر مقفل. أكمل المتطلبات السابقة أولاً.");
        return;
      }
      openCourseDetail(id);
    });
  });
}

function renderCourseCard(course) {
  const unlocked = isCourseUnlocked(course);
  const completed = state.completedCourses.includes(course.id);
  const active = state.activeCourses.includes(course.id);
  const missing = getMissingPrereqs(course);

  let statusIcon = "lock_open";
  let statusClass = "";
  if (!unlocked) {
    statusIcon = "lock";
    statusClass = "locked";
  } else if (completed) {
    statusIcon = "verified";
    statusClass = "completed";
  } else if (active) {
    statusIcon = "bookmark";
  }

  return `
    <article class="course-card ${statusClass}" data-course-id="${course.id}">
      <div>
        <div class="course-card-top">
          <span class="course-code">${course.code}</span>
          <span class="material-icons-outlined" style="color: ${
            completed ? "var(--success)" : !unlocked ? "var(--text-muted)" : "var(--primary)"
          }">${statusIcon}</span>
        </div>
        <h4 style="margin-top:0.5rem">${course.title}</h4>
        <p style="margin-top:0.3rem">${course.description}</p>
      </div>
      ${
        !unlocked
          ? `<div class="prereq-note">
               <span class="material-icons-outlined">lock</span>
               <span>يتطلب إتمام: ${missing.map((m) => m.code).join("، ")}</span>
             </div>`
          : `<div style="display:flex;justify-content:space-between;align-items:center;font-size:0.8rem;color:var(--text-secondary)">
               <span>${course.lessons.length} دروس</span>
               <span>${completed ? "مكتمل" : active ? "في الدراسة النشطة" : "متاح للتسجيل"}</span>
             </div>`
      }
    </article>
  `;
}

// ==================== COURSE DETAIL & LESSONS ====================
function openCourseDetail(courseId) {
  currentCourseId = courseId;
  currentLessonIndex = 0;
  switchView("course");
  renderCourseDetail();
}

function renderCourseDetail() {
  const course = COURSES.find((c) => c.id === currentCourseId);
  if (!course) return;

  const isCompleted = state.completedCourses.includes(course.id);
  const isActive = state.activeCourses.includes(course.id);

  document.getElementById("course-detail-code").textContent = course.code;
  document.getElementById("course-detail-semester").textContent = `الفصل ${course.semester}`;
  document.getElementById("course-detail-title").textContent = course.title;
  document.getElementById("course-detail-desc").textContent = course.description;
  document.getElementById("course-detail-completed-badge").classList.toggle("hidden", !isCompleted);

  const enrollBtn = document.getElementById("btn-course-enroll");
  enrollBtn.innerHTML = isActive
    ? `<span class="material-icons-outlined">bookmark_remove</span><span>إزالة من النشطة</span>`
    : `<span class="material-icons-outlined">bookmark_add</span><span>إضافة للدراسة النشطة</span>`;

  const completeBtn = document.getElementById("btn-course-complete");
  completeBtn.disabled = isCompleted;
  completeBtn.innerHTML = isCompleted
    ? `<span class="material-icons-outlined">verified</span><span>تم إتمام المقرر</span>`
    : `<span class="material-icons-outlined">check_circle</span><span>إتمام المقرر</span>`;

  // Quiz pills & strict exam lock
  const midStatus = getExamUnlockStatus(course, "midterm");
  const finStatus = getExamUnlockStatus(course, "final");
  const midScore = state.quizScores[`${course.id}_midterm`];
  const finScore = state.quizScores[`${course.id}_final`];

  const midBtn = document.getElementById("btn-open-midterm");
  const finBtn = document.getElementById("btn-open-final");
  midBtn.disabled = !midStatus.unlocked;
  finBtn.disabled = !finStatus.unlocked;
  midBtn.title = midStatus.reason || "بدء اختبار منتصف الفصل";
  finBtn.title = finStatus.reason || "بدء الاختبار النهائي";

  document.getElementById("pill-midterm-score").textContent = midScore
    ? `${midScore.percent}%`
    : midStatus.unlocked
      ? "متاح"
      : `🔒 ${midStatus.reason}`;

  document.getElementById("pill-final-score").textContent = finScore
    ? `${finScore.percent}%`
    : finStatus.unlocked
      ? "متاح"
      : `🔒 ${finStatus.reason}`;

  renderLessonsSidebar(course);
  renderLessonContent(course);
}

function renderLessonsSidebar(course) {
  const list = document.getElementById("lessons-nav-list");
  if (!course.lessons || course.lessons.length === 0) {
    list.innerHTML = `<li class="card-hint">لا توجد دروس مضافة بعد.</li>`;
    return;
  }

  list.innerHTML = course.lessons
    .map((lesson, idx) => {
      const done = state.completedLessons.includes(lesson.id);
      return `
        <li class="lesson-nav-item ${idx === currentLessonIndex ? "active" : ""}" data-idx="${idx}">
          <span>${idx + 1}. ${lesson.title}</span>
          ${done ? `<span class="material-icons-outlined" style="color:var(--success);font-size:1.1rem">check_circle</span>` : ""}
        </li>
      `;
    })
    .join("");

  list.querySelectorAll(".lesson-nav-item").forEach((item) => {
    item.addEventListener("click", () => {
      currentLessonIndex = Number(item.dataset.idx);
      renderLessonsSidebar(course);
      renderLessonContent(course);
    });
  });
}

function renderLessonContent(course) {
  const area = document.getElementById("lesson-content-area");
  if (!course.lessons || course.lessons.length === 0) {
    area.innerHTML = `
      <div style="text-align:center;padding:2rem">
        <span class="material-icons-outlined" style="font-size:3rem;color:var(--text-muted)">menu_book</span>
        <h3 style="margin-top:0.5rem">محتوى هذا المقرر قيد الإعداد</h3>
        <p class="card-hint">يمكنك إضافة الدروس والاختبارات بسهولة في ملف <code>data.js</code>.</p>
      </div>
    `;
    return;
  }

  const lesson = course.lessons[currentLessonIndex];
  const isDone = state.completedLessons.includes(lesson.id);

  area.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;margin-bottom:1.25rem;flex-wrap:wrap">
      <h3>${lesson.title}</h3>
      <button class="btn ${isDone ? "btn-success" : "btn-outline"} btn-sm" id="btn-mark-lesson">
        <span class="material-icons-outlined">${isDone ? "check_circle" : "radio_button_unchecked"}</span>
        <span>${isDone ? "تم إتمام الدرس" : "تحديد الدرس كمكتمل"}</span>
      </button>
    </div>

    <div class="lesson-section">
      <h4><span class="material-icons-outlined">help_outline</span> 1. المشكلة التي يحلها المفهوم</h4>
      <p>${lesson.problem}</p>
    </div>

    <div class="lesson-section">
      <h4><span class="material-icons-outlined">lightbulb</span> 2. آلية العمل والشرح الأساسي</h4>
      <p>${lesson.explanation}</p>
    </div>

    <div class="lesson-section">
      <h4><span class="material-icons-outlined">balance</span> 3. القيود والمقايضات (Trade-offs)</h4>
      <p>${lesson.tradeoffs}</p>
    </div>

    <div class="lesson-section">
      <h4><span class="material-icons-outlined">code</span> 4. مثال عملي / برمجي</h4>
      <pre class="lesson-code"><code>${escapeHtml(lesson.example)}</code></pre>
    </div>

    ${
      lesson.assignment
        ? (() => {
            if (!Array.isArray(state.completedAssignments)) state.completedAssignments = [];
            const aDone = state.completedAssignments.includes(lesson.assignment.id);
            return `
              <div class="lesson-assignment-card ${aDone ? "done" : ""}">
                <div class="assignment-header">
                  <h4><span class="material-icons-outlined">assignment</span> الواجب العملي للدرس: ${lesson.assignment.title}</h4>
                  <button class="btn btn-sm ${aDone ? "btn-success" : "btn-outline"}" id="btn-toggle-assignment" data-assignment-id="${lesson.assignment.id}">
                    <span class="material-icons-outlined">${aDone ? "check_circle" : "radio_button_unchecked"}</span>
                    <span>${aDone ? "تم إنجاز الواجب" : "تحديد الواجب كمنجز"}</span>
                  </button>
                </div>
                <p>${lesson.assignment.description}</p>
                ${lesson.assignment.hint ? `<p class="assignment-hint"><strong>تلميح:</strong> ${lesson.assignment.hint}</p>` : ""}
              </div>
            `;
          })()
        : ""
    }
    ${
      lesson.resources && lesson.resources.length
        ? `
          <div class="lesson-resources-card">
            <h4><span class="material-icons-outlined">library_books</span> مصادر إضافية للاستزادة</h4>
            <ul class="lesson-resources-list">
              ${lesson.resources
                .map(
                  (r) => `
                  <li>
                    <a href="${r.url}" target="_blank" rel="noopener noreferrer" class="resource-link">
                      <span class="material-icons-outlined">open_in_new</span>
                      <span>${r.title}</span>
                      <span class="badge badge-info">${r.type}</span>
                    </a>
                  </li>
                `
                )
                .join("")}
            </ul>
          </div>
        `
        : ""
    }
  `;

  const assignBtn = document.getElementById("btn-toggle-assignment");
  if (assignBtn) {
    assignBtn.addEventListener("click", () => {
      const aid = assignBtn.dataset.assignmentId;
      if (!Array.isArray(state.completedAssignments)) state.completedAssignments = [];
      if (state.completedAssignments.includes(aid)) {
        state.completedAssignments = state.completedAssignments.filter((x) => x !== aid);
        showToast("تم إلغاء إنجاز الواجب");
      } else {
        state.completedAssignments.push(aid);
        showToast("تم إنجاز الواجب العملي!");
      }
      saveState();
      renderLessonContent(course);
      renderTasksList();
    });
  }

  document.getElementById("btn-mark-lesson").addEventListener("click", () => {
    if (isDone) {
      state.completedLessons = state.completedLessons.filter((id) => id !== lesson.id);
    } else {
      state.completedLessons.push(lesson.id);
    }
    saveState();
    renderLessonsSidebar(course);
    renderLessonContent(course);
  });
}

// ==================== QUIZ ENGINE ====================
function openQuiz(type) {
  currentQuizType = type;
  const course = COURSES.find((c) => c.id === currentCourseId);
  const questions = course.quizzes[type] || [];

  switchView("quiz");
  document.getElementById("quiz-type-badge").textContent = type === "midterm" ? "Midterm" : "Final";
  document.getElementById("quiz-title").textContent = `${course.code}: ${
    type === "midterm" ? "اختبار منتصف الفصل" : "الاختبار النهائي"
  }`;
  document.getElementById("quiz-subtitle").textContent = `عدد الأسئلة: ${questions.length}`;
  document.getElementById("quiz-result-banner").classList.add("hidden");
  document.getElementById("btn-submit-quiz").classList.remove("hidden");
  document.getElementById("btn-retry-quiz").classList.add("hidden");

  const form = document.getElementById("quiz-form");
  form.innerHTML = questions
    .map(
      (q, qIdx) => `
      <div class="quiz-question" data-qidx="${qIdx}">
        <h4>${qIdx + 1}. ${q.q}</h4>
        <div class="quiz-options">
          ${q.options
            .map(
              (opt, oIdx) => `
              <label class="quiz-option">
                <input type="radio" name="q_${qIdx}" value="${oIdx}" />
                <span>${opt}</span>
              </label>
            `
            )
            .join("")}
        </div>
        <div class="quiz-explanation hidden" id="exp_${qIdx}">${q.explanation}</div>
      </div>
    `
    )
    .join("");

  list.innerHTML = syncedHtml + customHtml;

  list.querySelectorAll(".assignment-sync-checkbox").forEach((cb) => {
    cb.addEventListener("change", (e) => {
      const id = e.target.dataset.assignmentId;
      if (e.target.checked) {
        if (!state.completedAssignments.includes(id)) state.completedAssignments.push(id);
      } else {
        state.completedAssignments = state.completedAssignments.filter((x) => x !== id);
      }
      saveState();
      renderTasksList();
      if (currentCourseId) renderLessonContent(COURSES.find((c) => c.id === currentCourseId));
    });
  });
}

function gradeQuiz() {
  const course = COURSES.find((c) => c.id === currentCourseId);
  const questions = course.quizzes[currentQuizType] || [];
  let score = 0;

  questions.forEach((q, qIdx) => {
    const selected = document.querySelector(`input[name="q_${qIdx}"]:checked`);
    const qEl = document.querySelector(`.quiz-question[data-qidx="${qIdx}"]`);
    const options = qEl.querySelectorAll(".quiz-option");

    options.forEach((optEl, oIdx) => {
      optEl.classList.remove("correct", "wrong");
      if (oIdx === q.answer) optEl.classList.add("correct");
      else if (selected && Number(selected.value) === oIdx) optEl.classList.add("wrong");
    });

    if (selected && Number(selected.value) === q.answer) score++;
    document.getElementById(`exp_${qIdx}`).classList.remove("hidden");
  });

  const percent = Math.round((score / questions.length) * 100);
  state.quizScores[`${course.id}_${currentQuizType}`] = { score, total: questions.length, percent };
  saveState();

  const banner = document.getElementById("quiz-result-banner");
  banner.classList.remove("hidden", "pass", "fail");
  banner.classList.add(percent >= 60 ? "pass" : "fail");
  banner.innerHTML = `
    <span>النتيجة: ${score} من ${questions.length} (${percent}%)</span>
    <span>${percent >= 60 ? "ناجح" : "يحتاج مراجعة"}</span>
  `;

  document.getElementById("btn-submit-quiz").classList.add("hidden");
  document.getElementById("btn-retry-quiz").classList.remove("hidden");
}

// ==================== IMPORT / EXPORT JSON ====================
function exportProgress() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `cs-university-backup-${new Date().toISOString().split("T")[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("تم تصدير ملف التقدم بنجاح");
}

function importProgress(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (typeof parsed !== "object" || !Array.isArray(parsed.completedCourses)) {
        throw new Error("Invalid format");
      }
      state = { ...structuredClone(DEFAULT_STATE), ...parsed };
      saveState();
      renderDashboard();
      showToast("تم استيراد التقدم بنجاح");
    } catch {
      showToast("ملف JSON غير صالح");
    }
  };
  reader.readAsText(file);
}

// ==================== HELPERS & INIT ====================
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function initEvents() {
  document.getElementById("nav-home-brand").addEventListener("click", () => switchView("dashboard"));
  document.getElementById("btn-nav-dashboard").addEventListener("click", () => switchView("dashboard"));
  document.getElementById("btn-nav-catalog").addEventListener("click", () => switchView("catalog"));

  document.getElementById("select-semester").addEventListener("change", (e) => {
    state.currentSemester = Number(e.target.value);
    saveState();
    renderDashboard();
  });

  document.getElementById("input-start-date").addEventListener("change", (e) => {
    const val = e.target.value;
    const todayISO = getLocalTodayISO();
    if (val && val < todayISO) {
      showToast("لا يمكن اختيار تاريخ بدء في الماضي");
      e.target.value = state.startDate || todayISO;
      return;
    }
    state.startDate = val;
    state.totalPausedMs = 0;
    state.pausedAt = state.isPaused ? Date.now() : null;
    saveState();
    renderDashboard();
  });

  document.getElementById("btn-toggle-pause").addEventListener("click", () => {
    if (!state.isPaused) {
      state.isPaused = true;
      state.pausedAt = Date.now();
    } else {
      if (state.pausedAt) {
        state.totalPausedMs = (state.totalPausedMs || 0) + Math.max(0, Date.now() - state.pausedAt);
      }
      state.pausedAt = null;
      state.isPaused = false;
    }
    saveState();
    renderDashboard();
    showToast(state.isPaused ? "تم إيقاف الدراسة مؤقتاً" : "تم استئناف الدراسة");
  });

  document.getElementById("form-add-task").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("input-new-task");
    const text = input.value.trim();
    if (!text) return;
    state.tasks.unshift({ id: `t_${Date.now()}`, text, done: false });
    input.value = "";
    saveState();
    renderTasksList();
  });

  document.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      catalogFilter = chip.dataset.filter;
      renderCatalog();
    });
  });

  document.getElementById("btn-back-catalog").addEventListener("click", () => switchView("catalog"));
  document.getElementById("btn-back-course").addEventListener("click", () => {
    switchView("course");
    renderCourseDetail();
  });

  document.getElementById("btn-course-enroll").addEventListener("click", () => {
    if (state.activeCourses.includes(currentCourseId)) {
      state.activeCourses = state.activeCourses.filter((id) => id !== currentCourseId);
      showToast("تمت الإزالة من الدراسة النشطة");
    } else {
      state.activeCourses.push(currentCourseId);
      showToast("تمت الإضافة للدراسة النشطة");
    }
    saveState();
    renderCourseDetail();
  });

  document.getElementById("btn-course-complete").addEventListener("click", () => {
    if (!state.completedCourses.includes(currentCourseId)) {
      const course = COURSES.find((c) => c.id === currentCourseId);
      const lessonsDone = (course?.lessons || []).every((l) => state.completedLessons.includes(l.id));
      const midOk = !course?.hasMidterm || (state.quizScores[`${currentCourseId}_midterm`]?.percent >= 60);
      const finOk = !course?.hasFinal || (state.quizScores[`${currentCourseId}_final`]?.percent >= 60);
      if (!lessonsDone || !midOk || !finOk) {
        const proceed = confirm("لم تكمل جميع الدروس أو تجتز الاختبارات (60%+) بعد. هل تريد إتمام المقرر على أي حال؟");
        if (!proceed) return;
      }
      state.completedCourses.push(currentCourseId);
      state.activeCourses = state.activeCourses.filter((id) => id !== currentCourseId);
      saveState();
      renderCourseDetail();
      showToast("تهانينا! تم إتمام المقرر وفتح المقررات المعتمدة عليه.");
    }
  });

  document.getElementById("btn-open-midterm").addEventListener("click", () => openQuiz("midterm"));
  document.getElementById("btn-open-final").addEventListener("click", () => openQuiz("final"));
  document.getElementById("btn-submit-quiz").addEventListener("click", gradeQuiz);
  document.getElementById("btn-retry-quiz").addEventListener("click", () => openQuiz(currentQuizType));

  document.getElementById("btn-export-json").addEventListener("click", exportProgress);
  document.getElementById("input-import-json").addEventListener("change", (e) => {
    if (e.target.files[0]) importProgress(e.target.files[0]);
    e.target.value = "";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initEvents();
  renderDashboard();
});
