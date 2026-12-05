/**
 * Student Management System - Vanilla JS Frontend
 * Organized into:
 *   1. State & DOM References
 *   2. Utilities (XSS escaping, initials, avatar colors, debounce, ripple)
 *   3. API Functions (fetch wrappers with try/catch)
 *   4. Validation & Server Error Mapping
 *   5. Render Functions (Stats count-up, Cards, Table, Filters)
 *   6. Modals (Focus trap, Esc close, Add/Edit, Delete confirmation)
 *   7. Toasts & Theme Toggle
 *   8. CSV Export & Event Initialization
 */

document.addEventListener('DOMContentLoaded', () => {
  // --------------------------------------------------------------------------
  // 1. State & DOM References
  // --------------------------------------------------------------------------
  const state = {
    allStudents: [],
    visibleStudents: [],
    viewMode: 'cards', // 'cards' | 'table'
    searchQuery: '',
    courseFilter: '',
    sortBy: 'newest',
    pendingDeleteId: null,
    lastFocusedEl: null
  };

  const els = {
    toastContainer: document.getElementById('toastContainer'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    exportCsvBtn: document.getElementById('exportCsvBtn'),
    heroAddBtn: document.getElementById('heroAddBtn'),
    fabAddBtn: document.getElementById('fabAddBtn'),
    emptyAddBtn: document.getElementById('emptyAddBtn'),
    statTotalStudents: document.getElementById('statTotalStudents'),
    statDistinctCourses: document.getElementById('statDistinctCourses'),
    statNewestStudent: document.getElementById('statNewestStudent'),
    searchInput: document.getElementById('searchInput'),
    courseFilter: document.getElementById('courseFilter'),
    sortSelect: document.getElementById('sortSelect'),
    cardViewBtn: document.getElementById('cardViewBtn'),
    tableViewBtn: document.getElementById('tableViewBtn'),
    resultsCount: document.getElementById('resultsCount'),
    clearFiltersBtn: document.getElementById('clearFiltersBtn'),
    skeletonLoader: document.getElementById('skeletonLoader'),
    emptyState: document.getElementById('emptyState'),
    emptyStateTitle: document.getElementById('emptyStateTitle'),
    emptyStateDesc: document.getElementById('emptyStateDesc'),
    cardsContainer: document.getElementById('cardsContainer'),
    tableContainer: document.getElementById('tableContainer'),
    tableBody: document.getElementById('tableBody'),
    studentModal: document.getElementById('studentModal'),
    studentModalTitle: document.getElementById('studentModalTitle'),
    closeStudentModal: document.getElementById('closeStudentModal'),
    cancelStudentModal: document.getElementById('cancelStudentModal'),
    studentForm: document.getElementById('studentForm'),
    studentId: document.getElementById('studentId'),
    fieldName: document.getElementById('fieldName'),
    fieldRollNo: document.getElementById('fieldRollNo'),
    fieldAge: document.getElementById('fieldAge'),
    fieldEmail: document.getElementById('fieldEmail'),
    fieldCourse: document.getElementById('fieldCourse'),
    saveStudentBtn: document.getElementById('saveStudentBtn'),
    deleteModal: document.getElementById('deleteModal'),
    deleteModalDesc: document.getElementById('deleteModalDesc'),
    cancelDeleteBtn: document.getElementById('cancelDeleteBtn'),
    confirmDeleteBtn: document.getElementById('confirmDeleteBtn')
  };

  // --------------------------------------------------------------------------
  // 2. Utilities (XSS escaping, Initials, Colors, Debounce, Ripple)
  // --------------------------------------------------------------------------
  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/);
    if (!parts[0]) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function getAvatarGradient(name) {
    const gradients = [
      'linear-gradient(135deg, #4F46E5, #06B6D4)',
      'linear-gradient(135deg, #2563EB, #38BDF8)',
      'linear-gradient(135deg, #0D9488, #22C55E)',
      'linear-gradient(135deg, #D97706, #F59E0B)',
      'linear-gradient(135deg, #7C3AED, #EC4899)',
      'linear-gradient(135deg, #E11D48, #FB7185)'
    ];
    let hash = 0;
    const str = String(name || '');
    for (let i = 0; i < str.length; i += 1) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return gradients[Math.abs(hash) % gradients.length];
  }

  function debounce(fn, delayMs = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delayMs);
    };
  }

  function attachRipple(button, event) {
    const circle = document.createElement('span');
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const rect = button.getBoundingClientRect();
    circle.style.width = `${diameter}px`;
    circle.style.height = `${diameter}px`;
    circle.style.left = `${event.clientX - rect.left - diameter / 2}px`;
    circle.style.top = `${event.clientY - rect.top - diameter / 2}px`;
    circle.classList.add('ripple-circle');

    const prev = button.querySelector('.ripple-circle');
    if (prev) prev.remove();
    button.appendChild(circle);
  }

  // --------------------------------------------------------------------------
  // 3. Toasts & Theme Toggle
  // --------------------------------------------------------------------------
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', 'status');

    const dot = document.createElement('span');
    dot.className = 'toast-dot';
    dot.setAttribute('aria-hidden', 'true');

    const text = document.createElement('span');
    text.className = 'toast-msg';
    text.textContent = message;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'toast-close';
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.textContent = '×';

    const dismiss = () => {
      toast.classList.add('is-hiding');
      setTimeout(() => toast.remove(), 220);
    };
    closeBtn.addEventListener('click', dismiss);

    toast.append(dot, text, closeBtn);
    els.toastContainer.appendChild(toast);
    setTimeout(dismiss, 4000);
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem('sms-theme');
    } catch (e) {
      saved = null;
    }
    const prefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved === 'dark' || saved === 'light' ? saved : (prefersDark ? 'dark' : 'light');
    applyTheme(theme, false);

    els.themeToggleBtn.addEventListener('click', () => {
      const next =
        document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
    });
  }

  function applyTheme(theme, persist) {
    document.documentElement.setAttribute('data-theme', theme);
    els.themeToggleBtn.setAttribute('aria-pressed', String(theme === 'dark'));
    if (persist) {
      try {
        localStorage.setItem('sms-theme', theme);
      } catch (e) {
        // Ignore storage restrictions
      }
    }
  }

  // --------------------------------------------------------------------------
  // 4. API Functions (try/catch + network error handling)
  // --------------------------------------------------------------------------
  async function apiRequest(url, options = {}) {
    try {
      const response = await fetch(url, {
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
        ...options
      });
      const payload = await response.json().catch(() => ({
        success: false,
        message: 'Unexpected server response.',
        errors: []
      }));
      return { ok: response.ok, status: response.status, payload };
    } catch (err) {
      return {
        ok: false,
        status: 0,
        payload: {
          success: false,
          message: 'Network error: unable to reach the server.',
          errors: []
        }
      };
    }
  }

  async function fetchStudents({ search = '', course = '' } = {}) {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (course) params.set('course', course);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return apiRequest(`/api/students${qs}`);
  }

  async function createStudent(data) {
    return apiRequest('/api/students', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async function updateStudent(id, data) {
    return apiRequest(`/api/students/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  async function removeStudent(id) {
    return apiRequest(`/api/students/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  }

  // --------------------------------------------------------------------------
  // 5. Validation & Server Error Mapping
  // --------------------------------------------------------------------------
  const fieldMap = {
    name: { input: els.fieldName, error: document.getElementById('errorName') },
    rollNo: { input: els.fieldRollNo, error: document.getElementById('errorRollNo') },
    age: { input: els.fieldAge, error: document.getElementById('errorAge') },
    email: { input: els.fieldEmail, error: document.getElementById('errorEmail') },
    course: { input: els.fieldCourse, error: document.getElementById('errorCourse') }
  };

  function clearFormErrors() {
    Object.values(fieldMap).forEach(({ input, error }) => {
      input.classList.remove('is-invalid');
      error.textContent = '';
    });
  }

  function setFieldError(field, message) {
    const target = fieldMap[field];
    if (!target) return;
    target.input.classList.add('is-invalid');
    target.error.textContent = message;
  }

  function validateStudentForm(values) {
    clearFormErrors();
    let valid = true;

    if (!values.name || values.name.length < 2 || values.name.length > 50) {
      setFieldError('name', 'Name must be between 2 and 50 characters.');
      valid = false;
    }
    if (!values.rollNo) {
      setFieldError('rollNo', 'Roll number is required.');
      valid = false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!values.email || !emailRegex.test(values.email)) {
      setFieldError('email', 'Please enter a valid email address.');
      valid = false;
    }
    if (!values.course) {
      setFieldError('course', 'Course name is required.');
      valid = false;
    }
    const ageNum = Number(values.age);
    if (values.age === '' || Number.isNaN(ageNum) || ageNum < 16 || ageNum > 60) {
      setFieldError('age', 'Age must be between 16 and 60.');
      valid = false;
    }

    return valid;
  }

  function mapServerErrors(errors = []) {
    if (!Array.isArray(errors)) return;
    errors.forEach((err) => {
      if (err && err.field && fieldMap[err.field]) {
        setFieldError(err.field, err.message || 'Invalid value.');
      }
    });
  }

  // --------------------------------------------------------------------------
  // 6. Render Functions (Stats Count-Up, Course Dropdown, Cards, Table)
  // --------------------------------------------------------------------------
  function animateCount(el, target) {
    const start = Number(el.textContent) || 0;
    if (start === target) return;
    const duration = 420;
    const t0 = performance.now();

    function step(now) {
      const progress = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(start + (target - start) * eased));
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = String(target);
    }
    requestAnimationFrame(step);
  }

  function renderStats(students) {
    const total = students.length;
    const courses = new Set(students.map((s) => s.course.trim()).filter(Boolean));
    const newest = students[0] ? students[0].name : '—';

    animateCount(els.statTotalStudents, total);
    animateCount(els.statDistinctCourses, courses.size);
    els.statNewestStudent.textContent = newest;
    els.statNewestStudent.title = newest;
  }

  function populateCourseDropdown(students) {
    const current = els.courseFilter.value;
    const courses = Array.from(new Set(students.map((s) => s.course.trim()).filter(Boolean))).sort(
      (a, b) => a.localeCompare(b)
    );

    els.courseFilter.innerHTML = '<option value="">All Courses</option>';
    courses.forEach((course) => {
      const opt = document.createElement('option');
      opt.value = course;
      opt.textContent = course;
      els.courseFilter.appendChild(opt);
    });
    if (courses.includes(current)) {
      els.courseFilter.value = current;
    }
  }

  function sortStudents(list) {
    const copy = [...list];
    if (state.sortBy === 'name-asc') {
      copy.sort((a, b) => a.name.localeCompare(b.name));
    } else if (state.sortBy === 'name-desc') {
      copy.sort((a, b) => b.name.localeCompare(a.name));
    } else {
      copy.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return copy;
  }

  function renderStudents() {
    const sorted = sortStudents(state.visibleStudents);
    const hasFilters = Boolean(state.searchQuery || state.courseFilter);

    els.resultsCount.textContent = `Showing ${sorted.length} student${sorted.length === 1 ? '' : 's'}`;
    els.clearFiltersBtn.hidden = !hasFilters;

    if (sorted.length === 0) {
      els.cardsContainer.hidden = true;
      els.tableContainer.hidden = true;
      els.emptyState.hidden = false;
      els.emptyStateTitle.textContent = hasFilters ? 'No matching students' : 'No students registered yet';
      els.emptyStateDesc.textContent = hasFilters
        ? 'Try a different search keyword or clear your course filter.'
        : 'Click "Add First Student" to create the first student record.';
      return;
    }

    els.emptyState.hidden = true;
    els.cardsContainer.hidden = state.viewMode !== 'cards';
    els.tableContainer.hidden = state.viewMode !== 'table';

    // Render Card View (all user values escaped via escapeHtml)
    els.cardsContainer.innerHTML = sorted
      .map((student) => {
        const initials = escapeHtml(getInitials(student.name));
        const bg = getAvatarGradient(student.name);
        return `
          <article class="glass-card student-card" data-id="${escapeHtml(student._id)}">
            <div class="student-card-head">
              <div class="avatar" style="background: ${bg}" aria-hidden="true">${initials}</div>
              <div>
                <h3 class="student-name">${escapeHtml(student.name)}</h3>
                <span class="student-roll">Roll No: ${escapeHtml(student.rollNo)}</span>
              </div>
            </div>

            <div class="student-meta">
              <div class="meta-row">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                <span>${escapeHtml(student.email)}</span>
              </div>
              <div>
                <span class="course-badge">${escapeHtml(student.course)}</span>
              </div>
            </div>

            <div class="student-card-footer">
              <span class="age-chip tabular">Age: ${escapeHtml(student.age)}</span>
              <div class="card-actions">
                <button type="button" class="btn btn-ghost btn-sm js-edit-btn" data-id="${escapeHtml(student._id)}">
                  Edit
                </button>
                <button type="button" class="btn btn-danger btn-sm js-delete-btn" data-id="${escapeHtml(student._id)}">
                  Delete
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    // Render Table View
    els.tableBody.innerHTML = sorted
      .map((student) => {
        const initials = escapeHtml(getInitials(student.name));
        const bg = getAvatarGradient(student.name);
        return `
          <tr>
            <td>
              <div class="table-student-cell">
                <div class="avatar avatar-sm" style="background: ${bg}" aria-hidden="true">${initials}</div>
                <strong>${escapeHtml(student.name)}</strong>
              </div>
            </td>
            <td class="tabular">${escapeHtml(student.rollNo)}</td>
            <td>${escapeHtml(student.email)}</td>
            <td><span class="course-badge">${escapeHtml(student.course)}</span></td>
            <td class="tabular">${escapeHtml(student.age)}</td>
            <td>
              <div class="card-actions">
                <button type="button" class="btn btn-ghost btn-sm js-edit-btn" data-id="${escapeHtml(student._id)}">Edit</button>
                <button type="button" class="btn btn-danger btn-sm js-delete-btn" data-id="${escapeHtml(student._id)}">Delete</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  async function loadAndRender({ refreshStats = true } = {}) {
    els.skeletonLoader.hidden = false;
    els.cardsContainer.hidden = true;
    els.tableContainer.hidden = true;
    els.emptyState.hidden = true;

    const result = await fetchStudents({
      search: state.searchQuery,
      course: state.courseFilter
    });

    els.skeletonLoader.hidden = true;

    if (!result.ok) {
      showToast(result.payload.message || 'Failed to load students.', 'error');
      state.visibleStudents = [];
      renderStudents();
      return;
    }

    const list = Array.isArray(result.payload.data) ? result.payload.data : [];
    state.visibleStudents = list;

    if (refreshStats && !state.searchQuery && !state.courseFilter) {
      state.allStudents = list;
      renderStats(state.allStudents);
      populateCourseDropdown(state.allStudents);
    }

    renderStudents();
  }

  // --------------------------------------------------------------------------
  // 7. Modal Handling (Focus Trap, Esc Close, Add/Edit, Delete)
  // --------------------------------------------------------------------------
  function getFocusableElements(container) {
    return Array.from(
      container.querySelectorAll(
        'button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );
  }

  function trapFocus(modal, event) {
    if (event.key !== 'Tab') return;
    const focusables = getFocusableElements(modal);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function openStudentModal(student = null) {
    state.lastFocusedEl = document.activeElement;
    clearFormErrors();

    if (student) {
      els.studentModalTitle.textContent = 'Edit Student';
      els.saveStudentBtn.querySelector('.btn-text').textContent = 'Update Student';
      els.studentId.value = student._id;
      els.fieldName.value = student.name;
      els.fieldRollNo.value = student.rollNo;
      els.fieldAge.value = student.age;
      els.fieldEmail.value = student.email;
      els.fieldCourse.value = student.course;
    } else {
      els.studentModalTitle.textContent = 'Add Student';
      els.saveStudentBtn.querySelector('.btn-text').textContent = 'Save Student';
      els.studentForm.reset();
      els.studentId.value = '';
    }

    els.studentModal.hidden = false;
    els.fieldName.focus();
  }

  function closeStudentModal() {
    els.studentModal.hidden = true;
    if (state.lastFocusedEl) {
      state.lastFocusedEl.focus();
      state.lastFocusedEl = null;
    }
  }

  function openDeleteModal(student) {
    state.lastFocusedEl = document.activeElement;
    state.pendingDeleteId = student._id;
    els.deleteModalDesc.textContent = `Are you sure you want to delete "${student.name}" (${student.rollNo})? This action cannot be undone.`;
    els.deleteModal.hidden = false;
    els.cancelDeleteBtn.focus();
  }

  function closeDeleteModal() {
    els.deleteModal.hidden = true;
    state.pendingDeleteId = null;
    if (state.lastFocusedEl) {
      state.lastFocusedEl.focus();
      state.lastFocusedEl = null;
    }
  }

  // --------------------------------------------------------------------------
  // 8. CSV Export & Event Listeners
  // --------------------------------------------------------------------------
  function exportVisibleToCsv() {
    if (!state.visibleStudents.length) {
      showToast('No visible students to export.', 'info');
      return;
    }
    const headers = ['Name', 'Roll No', 'Email', 'Course', 'Age', 'Created At'];
    const csvEscape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = state.visibleStudents.map((s) =>
      [s.name, s.rollNo, s.email, s.course, s.age, s.createdAt].map(csvEscape).join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'students.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${state.visibleStudents.length} student(s) to CSV.`, 'success');
  }

  // Modal open triggers
  [els.heroAddBtn, els.fabAddBtn, els.emptyAddBtn].forEach((btn) => {
    btn.addEventListener('click', () => openStudentModal(null));
  });

  // Ripple micro-interaction on .ripple-btn buttons
  document.addEventListener('click', (e) => {
    const rippleBtn = e.target.closest('.ripple-btn');
    if (rippleBtn) attachRipple(rippleBtn, e);

    const editBtn = e.target.closest('.js-edit-btn');
    if (editBtn) {
      const id = editBtn.getAttribute('data-id');
      const student = state.visibleStudents.find((s) => s._id === id);
      if (student) openStudentModal(student);
    }

    const deleteBtn = e.target.closest('.js-delete-btn');
    if (deleteBtn) {
      const id = deleteBtn.getAttribute('data-id');
      const student = state.visibleStudents.find((s) => s._id === id);
      if (student) openDeleteModal(student);
    }
  });

  // Form submit (Add / Edit)
  els.studentForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const payload = {
      name: els.fieldName.value.trim(),
      rollNo: els.fieldRollNo.value.trim(),
      age: els.fieldAge.value.trim(),
      email: els.fieldEmail.value.trim(),
      course: els.fieldCourse.value.trim()
    };

    if (!validateStudentForm(payload)) return;
    payload.age = Number(payload.age);

    els.saveStudentBtn.disabled = true;
    els.saveStudentBtn.classList.add('is-loading');

    const editingId = els.studentId.value;
    const res = editingId ? await updateStudent(editingId, payload) : await createStudent(payload);

    els.saveStudentBtn.disabled = false;
    els.saveStudentBtn.classList.remove('is-loading');

    if (!res.ok) {
      if (res.status === 400 || res.status === 409) {
        mapServerErrors(res.payload.errors);
      }
      showToast(res.payload.message || 'Could not save student.', 'error');
      return;
    }

    closeStudentModal();
    showToast(
      editingId ? 'Student updated successfully.' : 'Student added successfully.',
      'success'
    );

    // Refresh full dataset stats + current filter view
    const allRes = await fetchStudents();
    if (allRes.ok && Array.isArray(allRes.payload.data)) {
      state.allStudents = allRes.payload.data;
      renderStats(state.allStudents);
      populateCourseDropdown(state.allStudents);
    }
    await loadAndRender({ refreshStats: false });
  });

  // Delete confirm
  els.confirmDeleteBtn.addEventListener('click', async () => {
    if (!state.pendingDeleteId) return;

    els.confirmDeleteBtn.disabled = true;
    els.confirmDeleteBtn.classList.add('is-loading');

    const res = await removeStudent(state.pendingDeleteId);

    els.confirmDeleteBtn.disabled = false;
    els.confirmDeleteBtn.classList.remove('is-loading');

    if (!res.ok) {
      showToast(res.payload.message || 'Failed to delete student.', 'error');
      return;
    }

    closeDeleteModal();
    showToast('Student deleted.', 'success');

    const allRes = await fetchStudents();
    if (allRes.ok && Array.isArray(allRes.payload.data)) {
      state.allStudents = allRes.payload.data;
      renderStats(state.allStudents);
      populateCourseDropdown(state.allStudents);
    }
    await loadAndRender({ refreshStats: false });
  });

  // Modal close & accessibility (backdrop click, Esc key, focus trap)
  els.closeStudentModal.addEventListener('click', closeStudentModal);
  els.cancelStudentModal.addEventListener('click', closeStudentModal);
  els.cancelDeleteBtn.addEventListener('click', closeDeleteModal);

  els.studentModal.addEventListener('click', (e) => {
    if (e.target === els.studentModal) closeStudentModal();
  });
  els.deleteModal.addEventListener('click', (e) => {
    if (e.target === els.deleteModal) closeDeleteModal();
  });

  document.addEventListener('keydown', (e) => {
    if (!els.studentModal.hidden) {
      if (e.key === 'Escape') closeStudentModal();
      else trapFocus(els.studentModal, e);
    } else if (!els.deleteModal.hidden) {
      if (e.key === 'Escape') closeDeleteModal();
      else trapFocus(els.deleteModal, e);
    }
  });

  // Search (300ms debounce), Course Filter, Sort, View Toggle, CSV
  const debouncedSearch = debounce(() => {
    state.searchQuery = els.searchInput.value.trim();
    loadAndRender({ refreshStats: false });
  }, 300);

  els.searchInput.addEventListener('input', debouncedSearch);

  els.courseFilter.addEventListener('change', () => {
    state.courseFilter = els.courseFilter.value;
    loadAndRender({ refreshStats: false });
  });

  els.sortSelect.addEventListener('change', () => {
    state.sortBy = els.sortSelect.value;
    renderStudents();
  });

  els.clearFiltersBtn.addEventListener('click', () => {
    state.searchQuery = '';
    state.courseFilter = '';
    els.searchInput.value = '';
    els.courseFilter.value = '';
    loadAndRender({ refreshStats: true });
  });

  els.cardViewBtn.addEventListener('click', () => {
    state.viewMode = 'cards';
    els.cardViewBtn.classList.add('active');
    els.cardViewBtn.setAttribute('aria-pressed', 'true');
    els.tableViewBtn.classList.remove('active');
    els.tableViewBtn.setAttribute('aria-pressed', 'false');
    renderStudents();
  });

  els.tableViewBtn.addEventListener('click', () => {
    state.viewMode = 'table';
    els.tableViewBtn.classList.add('active');
    els.tableViewBtn.setAttribute('aria-pressed', 'true');
    els.cardViewBtn.classList.remove('active');
    els.cardViewBtn.setAttribute('aria-pressed', 'false');
    renderStudents();
  });

  els.exportCsvBtn.addEventListener('click', exportVisibleToCsv);

  // Boot
  initTheme();
  loadAndRender({ refreshStats: true });
});
