// Application state persisted in localStorage
let tasks = JSON.parse(localStorage.getItem('myTasks')) || [];
Object.defineProperty(window, 'tasks', { configurable: true, get: () => tasks });
let customToneUrl = localStorage.getItem('customTone') || '';
let activePreset = localStorage.getItem('pingdoPresetTone') || 'aurora';
let activeTheme = localStorage.getItem('pingdoTheme') || 'dark';
let activeVolume = Number(localStorage.getItem('pingdoVolume') || 80);

let activeFilter = 'all';
let searchQuery = '';
let selectedPriority = 'medium';
let editingTaskId = null;
let ringingTaskId = null;

// DOM references
const alarmAudio = document.getElementById('alarmAudio');
const addBtn = document.getElementById('addBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const editingBadge = document.getElementById('editingBadge');
const stopAlarmBtn = document.getElementById('stopAlarmBtn');
const ringtoneInput = document.getElementById('ringtoneInput');
const presetToneSelect = document.getElementById('presetToneSelect');
const previewToneBtn = document.getElementById('previewToneBtn');
const alarmPopup = document.getElementById('alarmPopup');
const themeToggleBtn = document.getElementById('themeToggleBtn');
const notifyPermBtn = document.getElementById('notifyPermBtn');
const volumeSlider = document.getElementById('volumeSlider');
const volumeLabel = document.getElementById('volumeLabel');
const repeatSelect = document.getElementById('repeatSelect');
const searchInput = document.getElementById('searchInput');
const exportPdfBtn = document.getElementById('exportPdfBtn');
const exportJsonBtn = document.getElementById('exportJsonBtn');
const importJsonInput = document.getElementById('importJsonInput');
const clearDoneBtn = document.getElementById('clearDoneBtn');
const printSheet = document.getElementById('printSheet');
const progressCircle = document.getElementById('progressCircle');
const progressPercent = document.getElementById('progressPercent');

// Theme initialization
function applyTheme(theme) {
    const isMint = theme === 'mint';
    document.body.classList.toggle('theme-mint', isMint);
    themeToggleBtn.textContent = isMint ? 'Ocean Deep' : 'Light Mint';
    localStorage.setItem('pingdoTheme', theme);
}

applyTheme(activeTheme);

themeToggleBtn.addEventListener('click', () => {
    activeTheme = activeTheme === 'mint' ? 'dark' : 'mint';
    applyTheme(activeTheme);
});

// Browser Notification Permission
notifyPermBtn.addEventListener('click', async () => {
    if (!('Notification' in window)) {
        alert('Browser notifications are not supported on this device.');
        return;
    }
    const perm = await Notification.requestPermission();
    notifyPermBtn.textContent = perm === 'granted' ? 'Notify On' : 'Notify';
});

if ('Notification' in window && Notification.permission === 'granted') {
    notifyPermBtn.textContent = 'Notify On';
}

// Volume initialization
volumeSlider.value = activeVolume;
volumeLabel.textContent = `${activeVolume}%`;
alarmAudio.volume = activeVolume / 100;

volumeSlider.addEventListener('input', () => {
    activeVolume = Number(volumeSlider.value);
    volumeLabel.textContent = `${activeVolume}%`;
    alarmAudio.volume = activeVolume / 100;
    localStorage.setItem('pingdoVolume', String(activeVolume));
});

// Priority pills
function setPriorityUI(prio) {
    selectedPriority = prio;
    document.querySelectorAll('.prio-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.prio === prio);
    });
}

document.querySelectorAll('.prio-btn').forEach(btn => {
    btn.addEventListener('click', () => setPriorityUI(btn.dataset.prio));
});

// 12 built-in synthesized ringtones
const BUILTIN_TONES = {
    aurora:  { wave: 'sine',     notes: [523.25, 659.25, 783.99, 1046.5], step: 0.16, repeat: 1500 },
    ocean:   { wave: 'sine',     notes: [392.00, 493.88, 587.33, 739.99], step: 0.22, repeat: 1700 },
    sunrise: { wave: 'triangle', notes: [440.00, 554.37, 659.25, 880.00], step: 0.18, repeat: 1500 },
    crystal: { wave: 'sine',     notes: [1046.5, 1318.5, 1567.98],        step: 0.13, repeat: 1300 },
    classic: { wave: 'triangle', notes: [880.00, 698.46, 880.00, 698.46], step: 0.14, repeat: 1200 },
    marimba: { wave: 'sine',     notes: [587.33, 739.99, 880.00, 739.99], step: 0.15, repeat: 1400 },
    radar:   { wave: 'square',   notes: [987.77, 987.77, 1318.51],        step: 0.12, repeat: 1200 },
    zen:     { wave: 'sine',     notes: [329.63, 493.88, 659.25],         step: 0.30, repeat: 2000 },
    cascade: { wave: 'triangle', notes: [523.25, 587.33, 659.25, 783.99, 987.77], step: 0.12, repeat: 1500 },
    pulse:   { wave: 'sawtooth', notes: [659.25, 880.00, 659.25, 1174.66], step: 0.13, repeat: 1300 },
    harp:    { wave: 'triangle', notes: [440.00, 523.25, 659.25, 783.99], step: 0.17, repeat: 1600 },
    urgent:  { wave: 'square',   notes: [1046.5, 783.99, 1046.5, 783.99], step: 0.11, repeat: 1000 }
};

let audioCtx = null;
let presetTimer = null;
presetToneSelect.value = activePreset;

function getAudioContext() {
    if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    return audioCtx;
}

function playToneOnce(toneKey) {
    const tone = BUILTIN_TONES[toneKey] || BUILTIN_TONES.aurora;
    const ctx = getAudioContext();
    const start = ctx.currentTime;
    const peak = Math.max(0.02, (activeVolume / 100) * 0.22);

    tone.notes.forEach((freq, idx) => {
        const t0 = start + idx * tone.step;
        const t1 = t0 + tone.step * 0.9;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = tone.wave;
        osc.frequency.setValueAtTime(freq, t0);

        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t1);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t0);
        osc.stop(t1 + 0.01);
    });
}

function startToneLoop(toneKey) {
    stopToneLoop();
    const tone = BUILTIN_TONES[toneKey] || BUILTIN_TONES.aurora;
    playToneOnce(toneKey);
    presetTimer = setInterval(() => playToneOnce(toneKey), tone.repeat);
}

function stopToneLoop() {
    if (presetTimer) {
        clearInterval(presetTimer);
        presetTimer = null;
    }
}

presetToneSelect.addEventListener('change', function() {
    activePreset = this.value;
    localStorage.setItem('pingdoPresetTone', activePreset);
    previewSelectedTone();
});

previewToneBtn.addEventListener('click', previewSelectedTone);

function previewSelectedTone() {
    alarmAudio.pause();
    alarmAudio.currentTime = 0;
    stopToneLoop();

    if (activePreset === 'custom') {
        if (!customToneUrl) {
            alert('Please upload an audio file first!');
            return;
        }
        alarmAudio.src = customToneUrl;
        alarmAudio.volume = activeVolume / 100;
        alarmAudio.play().catch(() => {});
        setTimeout(() => {
            alarmAudio.pause();
            alarmAudio.currentTime = 0;
        }, 2000);
        return;
    }

    playToneOnce(activePreset);
}

ringtoneInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(event) {
        customToneUrl = event.target.result;
        localStorage.setItem('customTone', customToneUrl);
        activePreset = 'custom';
        localStorage.setItem('pingdoPresetTone', 'custom');
        presetToneSelect.value = 'custom';
        alarmAudio.src = customToneUrl;
        alert('Custom ringtone saved!');
    };
    reader.readAsDataURL(file);
});

// Calendar Picker State
const calendarModal = document.getElementById('calendarModal');
const calendarGrid = document.getElementById('calendarGrid');
const calendarMonthLabel = document.getElementById('calendarMonthLabel');
const selectedDateLabel = document.getElementById('selectedDateLabel');

const today = new Date();
let viewYear = today.getFullYear();
let viewMonth = today.getMonth();
let pickedDate = null;
let tempDate = null;

// Analog Clock Picker State
const clockModal = document.getElementById('clockModal');
const clockNumbers = document.getElementById('clockNumbers');
const clockHand = document.getElementById('clockHand');
const hourTab = document.getElementById('hourTab');
const minuteTab = document.getElementById('minuteTab');
const amBtn = document.getElementById('amBtn');
const pmBtn = document.getElementById('pmBtn');
const selectedTimeLabel = document.getElementById('selectedTimeLabel');

let clockMode = 'hour';
let tempHour12 = 9;
let tempMinute = 0;
let tempPeriod = 'AM';
let pickedTime24 = null;

function parseTaskDate(dateStr, timeStr) {
    if (!dateStr || !timeStr) return null;
    const [y, m, d] = dateStr.split('-').map(Number);
    const [hr, min] = timeStr.split(':').map(Number);
    if (!y || !m || !d || Number.isNaN(hr) || Number.isNaN(min)) return null;
    const dt = new Date(y, m - 1, d, hr, min, 0, 0);
    return Number.isNaN(dt.getTime()) ? null : dt;
}

function toDateStr(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function to24Hour(hour12, minute, period) {
    let hr = hour12 % 12;
    if (period === 'PM') hr += 12;
    return `${String(hr).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function apply24HourToClock(time24) {
    const [hr24, min] = time24.split(':').map(Number);
    tempPeriod = hr24 >= 12 ? 'PM' : 'AM';
    tempHour12 = hr24 % 12 || 12;
    tempMinute = min;
    pickedTime24 = time24;
    selectedTimeLabel.textContent = `${String(tempHour12).padStart(2, '0')}:${String(tempMinute).padStart(2, '0')} ${tempPeriod}`;
}

// Calendar Controls
document.getElementById('openCalendarBtn').addEventListener('click', () => {
    tempDate = pickedDate ? new Date(pickedDate) : new Date();
    viewYear = tempDate.getFullYear();
    viewMonth = tempDate.getMonth();
    renderCalendar();
    calendarModal.classList.add('open');
});

document.getElementById('prevMonthBtn').addEventListener('click', () => {
    viewMonth--;
    if (viewMonth < 0) {
        viewMonth = 11;
        viewYear--;
    }
    renderCalendar();
});

document.getElementById('nextMonthBtn').addEventListener('click', () => {
    viewMonth++;
    if (viewMonth > 11) {
        viewMonth = 0;
        viewYear++;
    }
    renderCalendar();
});

document.getElementById('closeCalendarBtn').addEventListener('click', () => {
    calendarModal.classList.remove('open');
});

document.getElementById('confirmDateBtn').addEventListener('click', () => {
    pickedDate = tempDate ? new Date(tempDate) : new Date();
    selectedDateLabel.textContent = pickedDate.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
    calendarModal.classList.remove('open');
});

function renderCalendar() {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();

    calendarMonthLabel.textContent = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric'
    });

    calendarGrid.innerHTML = '';

    for (let i = 0; i < firstDay; i++) {
        const blank = document.createElement('button');
        blank.type = 'button';
        blank.className = 'day-btn empty';
        calendarGrid.appendChild(blank);
    }

    for (let day = 1; day <= totalDays; day++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'day-btn';
        btn.textContent = day;

        if (
            tempDate &&
            tempDate.getFullYear() === viewYear &&
            tempDate.getMonth() === viewMonth &&
            tempDate.getDate() === day
        ) {
            btn.classList.add('selected');
        }

        btn.addEventListener('click', () => {
            tempDate = new Date(viewYear, viewMonth, day);
            renderCalendar();
        });

        calendarGrid.appendChild(btn);
    }
}

// Clock Controls
document.getElementById('openClockBtn').addEventListener('click', () => {
    clockMode = 'hour';
    syncClockTabs();
    renderClockDial();
    clockModal.classList.add('open');
});

hourTab.addEventListener('click', () => {
    clockMode = 'hour';
    syncClockTabs();
    renderClockDial();
});

minuteTab.addEventListener('click', () => {
    clockMode = 'minute';
    syncClockTabs();
    renderClockDial();
});

amBtn.addEventListener('click', () => {
    tempPeriod = 'AM';
    syncClockTabs();
});

pmBtn.addEventListener('click', () => {
    tempPeriod = 'PM';
    syncClockTabs();
});

document.getElementById('closeClockBtn').addEventListener('click', () => {
    clockModal.classList.remove('open');
});

document.getElementById('confirmTimeBtn').addEventListener('click', () => {
    pickedTime24 = to24Hour(tempHour12, tempMinute, tempPeriod);
    selectedTimeLabel.textContent = `${String(tempHour12).padStart(2, '0')}:${String(tempMinute).padStart(2, '0')} ${tempPeriod}`;
    clockModal.classList.remove('open');
});

function syncClockTabs() {
    hourTab.textContent = String(tempHour12).padStart(2, '0');
    minuteTab.textContent = String(tempMinute).padStart(2, '0');
    hourTab.classList.toggle('active', clockMode === 'hour');
    minuteTab.classList.toggle('active', clockMode === 'minute');
    amBtn.classList.toggle('active', tempPeriod === 'AM');
    pmBtn.classList.toggle('active', tempPeriod === 'PM');
}

function renderClockDial() {
    clockNumbers.innerHTML = '';
    const radius = 88;
    const center = 115;

    if (clockMode === 'hour') {
        for (let h = 1; h <= 12; h++) {
            const angleDeg = h * 30;
            const rad = ((angleDeg - 90) * Math.PI) / 180;
            const x = center + radius * Math.cos(rad);
            const y = center + radius * Math.sin(rad);

            const num = document.createElement('div');
            num.className = 'clock-num' + (tempHour12 === h ? ' active' : '');
            num.textContent = h;
            num.style.left = `${x}px`;
            num.style.top = `${y}px`;
            num.addEventListener('click', () => {
                tempHour12 = h;
                clockMode = 'minute';
                syncClockTabs();
                renderClockDial();
            });
            clockNumbers.appendChild(num);
        }
        clockHand.style.transform = `translateX(-50%) rotate(${tempHour12 * 30}deg)`;
    } else {
        for (let m = 0; m < 60; m += 5) {
            const angleDeg = m * 6;
            const rad = ((angleDeg - 90) * Math.PI) / 180;
            const x = center + radius * Math.cos(rad);
            const y = center + radius * Math.sin(rad);

            const num = document.createElement('div');
            num.className = 'clock-num' + (tempMinute === m ? ' active' : '');
            num.textContent = String(m).padStart(2, '0');
            num.style.left = `${x}px`;
            num.style.top = `${y}px`;
            num.addEventListener('click', () => {
                tempMinute = m;
                syncClockTabs();
                renderClockDial();
            });
            clockNumbers.appendChild(num);
        }
        clockHand.style.transform = `translateX(-50%) rotate(${tempMinute * 6}deg)`;
    }
}

// Create or Update Task
addBtn.addEventListener('click', () => {
    const title = document.getElementById('taskTitle').value.trim();
    const dateStr = pickedDate ? toDateStr(pickedDate) : '';
    const timeStr = pickedTime24 || '';

    if (!title || !dateStr || !timeStr) {
        alert('Please enter title, pick a date, and set time on the clock!');
        return;
    }

    if (editingTaskId) {
        tasks = tasks.map(t => t.id === editingTaskId ? {
            ...t,
            title,
            date: dateStr,
            time: timeStr,
            repeat: repeatSelect.value,
            priority: selectedPriority,
            tone: activePreset,
            triggered: false
        } : t);
        resetComposerMode();
    } else {
        tasks.unshift({
            id: Date.now(),
            title,
            date: dateStr,
            time: timeStr,
            repeat: repeatSelect.value,
            priority: selectedPriority,
            tone: activePreset,
            completed: false,
            triggered: false
        });
    }

    saveAndRender();
    document.getElementById('taskTitle').value = '';
});

function startEditTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    editingTaskId = id;
    document.getElementById('taskTitle').value = task.title;

    const dt = parseTaskDate(task.date, task.time);
    if (dt) {
        pickedDate = dt;
        selectedDateLabel.textContent = dt.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    }

    apply24HourToClock(task.time);
    repeatSelect.value = task.repeat || 'none';
    setPriorityUI(task.priority || 'medium');

    activePreset = task.tone || 'aurora';
    presetToneSelect.value = activePreset;

    editingBadge.hidden = false;
    cancelEditBtn.hidden = false;
    addBtn.textContent = 'Save Changes';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetComposerMode() {
    editingTaskId = null;
    editingBadge.hidden = true;
    cancelEditBtn.hidden = true;
    addBtn.textContent = '+ Add Task';
}

cancelEditBtn.addEventListener('click', () => {
    resetComposerMode();
    document.getElementById('taskTitle').value = '';
});

// Reorder Tasks Up / Down
function moveTask(id, direction) {
    const idx = tasks.findIndex(t => t.id === id);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= tasks.length) return;

    const copy = [...tasks];
    [copy[idx], copy[targetIdx]] = [copy[targetIdx], copy[idx]];
    tasks = copy;
    saveAndRender();
}

function toggleComplete(id) {
    tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed, completedAt: !t.completed ? new Date().toISOString() : null } : t);
    saveAndRender();
}

function deleteTask(id) {
    if (editingTaskId === id) resetComposerMode();
    tasks = tasks.filter(t => t.id !== id);
    saveAndRender();
}

clearDoneBtn.addEventListener('click', () => {
    tasks = tasks.filter(t => !t.completed);
    saveAndRender();
});

// Search & Filter Listeners
searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value.trim().toLowerCase();
    saveAndRender();
});

document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter;
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        saveAndRender();
    });
});

function getVisibleTasks() {
    return tasks.filter(task => {
        const matchesFilter =
            activeFilter === 'active' ? !task.completed :
            activeFilter === 'done' ? task.completed : true;

        const matchesSearch =
            !searchQuery ||
            task.title.toLowerCase().includes(searchQuery) ||
            (task.priority || 'medium').toLowerCase().includes(searchQuery);

        return matchesFilter && matchesSearch;
    });
}

function formatDateTime(dateStr, timeStr) {
    const dt = parseTaskDate(dateStr, timeStr);
    if (!dt) return 'Check date/time';
    return dt.toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function updateProgressRing() {
    const total = tasks.length;
    const done = tasks.filter(t => t.completed).length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    const circumference = 113.1;
    progressCircle.style.strokeDashoffset = circumference - (pct / 100) * circumference;
    progressPercent.textContent = `${pct}%`;
    document.getElementById('taskCounter').textContent = `${done} of ${total} completed`;
}

function saveAndRender() {
    localStorage.setItem('myTasks', JSON.stringify(tasks));
    updateProgressRing();

    const list = document.getElementById('taskList');
    list.innerHTML = '';

    const visibleTasks = getVisibleTasks();

    visibleTasks.forEach(task => {
        const prio = task.priority || 'medium';
        const repeatLabel = task.repeat && task.repeat !== 'none' ? ` • ${task.repeat}` : '';

        list.innerHTML += `
            <div class="task-item ${task.completed ? 'completed' : ''}" data-prio="${prio}">
                <div class="task-left">
                    <input
                        type="checkbox"
                        class="task-checkbox"
                        ${task.completed ? 'checked' : ''}
                        onchange="toggleComplete(${task.id})"
                    >
                    <div class="task-info">
                        <h4>${escapeHtml(task.title)}</h4>
                        <div class="meta-badges">
                            <span class="badge-chip">${formatDateTime(task.date, task.time)}${repeatLabel}</span>
                            <span class="badge-chip">${prio.toUpperCase()}</span>
                            <span class="badge-chip">${escapeHtml(task.tone || 'aurora')}</span>
                        </div>
                    </div>
                </div>
                <div class="task-actions">
                    <div class="action-row">
                        <button type="button" class="icon-mini-btn" onclick="moveTask(${task.id}, -1)" title="Move Up">&uarr;</button>
                        <button type="button" class="icon-mini-btn" onclick="moveTask(${task.id}, 1)" title="Move Down">&darr;</button>
                        <button type="button" class="icon-mini-btn" onclick="startEditTask(${task.id})">Edit</button>
                    </div>
                    <div class="action-row">
                        <button type="button" class="icon-mini-btn" onclick="openGoogleCalendar(${task.id})">G-Cal</button>
                        <button type="button" class="icon-mini-btn" onclick="exportToCalendar(${task.id})">.ICS</button>
                        <button type="button" class="icon-mini-btn danger" onclick="deleteTask(${task.id})">Del</button>
                    </div>
                </div>
            </div>
        `;
    });
    if (typeof window.refreshProductivityViews === 'function') window.refreshProductivityViews();
}

// Google Calendar Web URL + .ICS File Export
function openGoogleCalendar(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const startDate = parseTaskDate(task.date, task.time);
    if (!startDate) return;

    const endDate = new Date(startDate.getTime() + 30 * 60000);
    const start = startDate.toISOString().replace(/-|:|\.\d+/g, '');
    const end = endDate.toISOString().replace(/-|:|\.\d+/g, '');

    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(task.title)}&dates=${start}/${end}`;
    window.open(url, '_blank', 'noopener');
}

function exportToCalendar(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const startDate = parseTaskDate(task.date, task.time);
    if (!startDate) return;

    const endDate = new Date(startDate.getTime() + 30 * 60000);
    const start = startDate.toISOString().replace(/-|:|\.\d+/g, '');
    const end = endDate.toISOString().replace(/-|:|\.\d+/g, '');

    const icsContent =
`BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:${task.title}
DTSTART:${start}
DTEND:${end}
BEGIN:VALARM
TRIGGER:-PT0M
ACTION:DISPLAY
DESCRIPTION:Task Reminder
END:VALARM
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${task.title}.ics`;
    link.click();
}

// PDF Export
exportPdfBtn.addEventListener('click', () => {
    const exportList = getVisibleTasks();
    if (exportList.length === 0) {
        alert('No tasks available to export!');
        return;
    }

    const generatedAt = new Date().toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });

    const rowsHtml = exportList.map((task, idx) => `
        <tr>
            <td>${idx + 1}</td>
            <td class="${task.completed ? 'pdf-done' : ''}">${escapeHtml(task.title)}</td>
            <td>${formatDateTime(task.date, task.time)}</td>
            <td>${(task.priority || 'medium').toUpperCase()}</td>
            <td>${escapeHtml(task.tone || 'aurora')}</td>
            <td>${task.completed ? 'Done' : 'Pending'}</td>
        </tr>
    `).join('');

    printSheet.innerHTML = `
        <div class="pdf-header">
            <div>
                <h1>PingDo — Task Schedule</h1>
                <p>Filter: ${activeFilter.toUpperCase()} (${exportList.length} items)</p>
            </div>
            <div>Generated: ${generatedAt}</div>
        </div>
        <table class="pdf-table">
            <thead>
                <tr>
                    <th>#</th>
                    <th>Task Title</th>
                    <th>Date &amp; Time</th>
                    <th>Priority</th>
                    <th>Ringtone</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
        </table>
    `;

    window.print();
});

// JSON Backup & Restore
exportJsonBtn.addEventListener('click', () => {
    const payload = JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), tasks }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `pingdo-backup-${toDateStr(new Date())}.json`;
    link.click();
});

importJsonInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
        try {
            const parsed = JSON.parse(ev.target.result);
            const importedTasks = Array.isArray(parsed) ? parsed : parsed.tasks;
            if (!Array.isArray(importedTasks)) throw new Error('Invalid format');
            tasks = importedTasks;
            saveAndRender();
            alert('Tasks restored successfully!');
        } catch {
            alert('Invalid PingDo backup JSON file.');
        }
    };
    reader.readAsText(file);
});

// Recurring Task Next Date Helper
function getNextRecurringDate(dateObj, repeatType) {
    const next = new Date(dateObj);
    if (repeatType === 'daily') {
        next.setDate(next.getDate() + 1);
    } else if (repeatType === 'weekly') {
        next.setDate(next.getDate() + 7);
    } else if (repeatType === 'weekdays') {
        do {
            next.setDate(next.getDate() + 1);
        } while (next.getDay() === 0 || next.getDay() === 6);
    }
    return toDateStr(next);
}

// Alarm Checker Loop
setInterval(() => {
    const now = new Date();
    tasks.forEach(task => {
        const taskTime = parseTaskDate(task.date, task.time);
        if (!taskTime) return;

        if (!task.completed && !task.triggered && now >= taskTime && (now - taskTime) < 60000) {
            if (task.repeat && task.repeat !== 'none') {
                task.date = getNextRecurringDate(taskTime, task.repeat);
                task.triggered = false;
            } else {
                task.triggered = true;
            }
            saveAndRender();
            triggerAlarm(task);
        }
    });
}, 1000);

function triggerAlarm(task) {
    ringingTaskId = task.id;
    document.getElementById('alarmTaskName').textContent = task.title;
    document.getElementById('alarmTaskMeta').textContent = `${formatDateTime(task.date, task.time)} • ${(task.priority || 'medium').toUpperCase()}`;
    alarmPopup.classList.add('open');

    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('PingDo Reminder', { body: task.title });
    }

    const toneKey = task.tone || activePreset;
    if (toneKey === 'custom' && customToneUrl) {
        alarmAudio.src = customToneUrl;
        alarmAudio.volume = activeVolume / 100;
        alarmAudio.play().catch(err => console.log('Audio blocked:', err));
    } else {
        startToneLoop(toneKey);
    }
}

function dismissAlarmSound() {
    alarmAudio.pause();
    alarmAudio.currentTime = 0;
    stopToneLoop();
    alarmPopup.classList.remove('open');
}

// Snooze 5m / 10m
document.querySelectorAll('.snooze-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const mins = Number(btn.dataset.mins || 5);
        if (ringingTaskId) {
            const snoozeTarget = new Date(Date.now() + mins * 60000);
            const newDate = toDateStr(snoozeTarget);
            const newTime = `${String(snoozeTarget.getHours()).padStart(2, '0')}:${String(snoozeTarget.getMinutes()).padStart(2, '0')}`;
            tasks = tasks.map(t => t.id === ringingTaskId ? {
                ...t,
                date: newDate,
                time: newTime,
                triggered: false
            } : t);
            saveAndRender();
        }
        dismissAlarmSound();
    });
});

stopAlarmBtn.addEventListener('click', dismissAlarmSound);

// Register Service Worker if available
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
}

saveAndRender();
