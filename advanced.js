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
document.querySelectorAll('.nav-tab').forEach(btn => btn.addEventListener('click', () => switchView(btn.dataset.view)));
    document.querySelectorAll('[data-go]').forEach(btn => btn.addEventListener('click', () => switchView(btn.dataset.go)));

    function taskDate(task) { return task.date || ''; }
    function taskTime(task) { return task.time || '23:59'; }
    function taskDateTime(task) { return new Date(`${taskDate(task)}T${taskTime(task)}:00`); }
    function renderDashboard() {
        const now = new Date(), today = dateKey(now);
        $('greetingTitle').textContent = `${now.getHours()<12?'Good morning':now.getHours()<18?'Good afternoon':'Good evening'} 👋`;
        $('todayLongLabel').textContent = now.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
        const todays = (window.tasks || []).filter(t => taskDate(t) === today);
        $('dashToday').textContent = todays.length;
        $('dashDone').textContent = (window.tasks || []).filter(t => t.completed).length;
        $('dashHabits').textContent = habits.length;
        const todayMinutes = sessions.filter(s => s.date === today && s.mode === 'focus').reduce((n,s)=>n+s.minutes,0);
        $('dashFocus').textContent = todayMinutes >= 60 ? `${Math.floor(todayMinutes/60)}h ${todayMinutes%60}m` : `${todayMinutes}m`;
        const agenda = todays.sort((a,b)=>taskTime(a).localeCompare(taskTime(b)));
        $('todayAgenda').innerHTML = agenda.length ? agenda.map(t=>`<div class="agenda-item"><span class="agenda-time">${safe(t.time || '—')}</span><span class="agenda-title ${t.completed?'is-done':''}">${safe(t.title)}</span><span class="agenda-state">${t.completed?'Done':(t.priority||'medium')}</span></div>`).join('') : '<p class="empty-state">Nothing scheduled for today. Enjoy the breathing room or add a task.</p>';
        $('dashboardHabits').innerHTML = habits.length ? habits.slice(0,5).map(h=>`<div class="habit-mini"><span>${safe(h.name)}</span><span class="habit-streak">🔥 ${streak(h)} day streak</span></div>`).join('') : '<p class="empty-state">Add a small daily habit to get started.</p>';
    }
