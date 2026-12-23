/* PingDo Productivity Suite — local-first, no backend required. */
(() => {
    'use strict';
    const $ = (id) => document.getElementById(id);
    const STORE = { habits: 'pingdoHabits', sessions: 'pingdoFocusSessions' };
    const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
    const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
    let habits = read(STORE.habits, []);
    let sessions = read(STORE.sessions, []);
    let calendarDate = new Date();
    let selectedCalendarDate = dateKey(new Date());
    let timerMode = 'focus';
    let remaining = 25 * 60;
    let timerInterval = null;
    let timerRunning = false;
    const durations = { focus: 25, short: 5, long: 15 };
function dateKey(date) {
        return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
    }
    function parseKey(key) { const [y,m,d] = key.split('-').map(Number); return new Date(y,m-1,d); }
    function safe(text) { const el = document.createElement('span'); el.textContent = text ?? ''; return el.innerHTML; }
    function sameDay(a,b) { return a === b; }
    function switchView(view) {
        document.querySelectorAll('.nav-tab').forEach(b => b.classList.toggle('active', b.dataset.view === view));
        document.querySelectorAll('.feature-view').forEach(v => v.classList.toggle('active', v.id === `view-${view}` || (view === 'tasks' && v.id === 'tasksView')));
        if (view === 'calendar') renderFeatureCalendar();
        if (view === 'dashboard') renderDashboard();
        if (view === 'analytics') renderAnalytics();
        if (view === 'habits') renderHabits();
        if (view === 'focus') renderFocusHistory();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
