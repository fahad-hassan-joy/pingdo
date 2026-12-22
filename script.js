// Load saved tasks, theme, and ringtone preferences
let tasks = JSON.parse(localStorage.getItem('myTasks')) || [];
let customToneUrl = localStorage.getItem('customTone') || '';
let activePreset = localStorage.getItem('pingdoPresetTone') || 'aurora';
let activeTheme = localStorage.getItem('pingdoTheme') || 'dark';
let activeFilter = 'all';

const alarmAudio = document.getElementById('alarmAudio');
const addBtn = document.getElementById('addBtn');
const stopAlarmBtn = document.getElementById('stopAlarmBtn');
const ringtoneInput = document.getElementById('ringtoneInput');
const presetToneSelect = document.getElementById('presetToneSelect');
const previewToneBtn = document.getElementById('previewToneBtn');
const alarmPopup = document.getElementById('alarmPopup');
const themeToggleBtn = document.getElementById('themeToggleBtn');
const exportPdfBtn = document.getElementById('exportPdfBtn');
const printSheet = document.getElementById('printSheet');

// Apply saved theme (Ocean Dark vs Light Mint/White)
function applyTheme(theme) {
    const isMint = theme === 'mint';
    document.body.classList.toggle('theme-mint', isMint);
    themeToggleBtn.textContent = isMint ? 'Ocean Dark' : 'Light Mint';
    localStorage.setItem('pingdoTheme', theme);
}

applyTheme(activeTheme);

themeToggleBtn.addEventListener('click', () => {
    activeTheme = activeTheme === 'mint' ? 'dark' : 'mint';
    applyTheme(activeTheme);
});

// 12 built-in Web Audio synthesized ringtones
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

    tone.notes.forEach((freq, idx) => {
        const t0 = start + idx * tone.step;
        const t1 = t0 + tone.step * 0.9;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = tone.wave;
        osc.frequency.setValueAtTime(freq, t0);

        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.exponentialRampToValueAtTime(0.16, t0 + 0.02);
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

// Calendar picker state
const calendarModal = document.getElementById('calendarModal');
const calendarGrid = document.getElementById('calendarGrid');
const calendarMonthLabel = document.getElementById('calendarMonthLabel');
const selectedDateLabel = document.getElementById('selectedDateLabel');

const today = new Date();
let viewYear = today.getFullYear();
let viewMonth = today.getMonth();
let pickedDate = null;
let tempDate = null;

// Artificial analog clock state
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

// Calendar modal controls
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

// Artificial clock modal controls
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

// Filter pills
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter;
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        saveAndRender();
    });
});

// Add task
addBtn.addEventListener('click', function() {
    const title = document.getElementById('taskTitle').value.trim();
    const dateStr = pickedDate ? toDateStr(pickedDate) : '';
    const timeStr = pickedTime24 || '';

    if (!title || !dateStr || !timeStr) {
        alert('Please enter title, pick a date, and set time on the clock!');
        return;
    }

    tasks.push({
        id: Date.now(),
        title,
        date: dateStr,
        time: timeStr,
        tone: activePreset,
        completed: false,
        triggered: false
    });

    saveAndRender();
    document.getElementById('taskTitle').value = '';
});

function toggleComplete(id) {
    tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    saveAndRender();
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

function getVisibleTasks() {
    return tasks.filter(task => {
        if (activeFilter === 'active') return !task.completed;
        if (activeFilter === 'done') return task.completed;
        return true;
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Export filtered task list to PDF via clean print layout
exportPdfBtn.addEventListener('click', () => {
    const exportList = getVisibleTasks();
    if (exportList.length === 0) {
        alert('No tasks available to export in this view!');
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

    const rowsHtml = exportList.map((task, index) => `
        <tr>
            <td>${index + 1}</td>
            <td class="${task.completed ? 'pdf-done' : ''}">${escapeHtml(task.title)}</td>
            <td>${formatDateTime(task.date, task.time)}</td>
            <td>${escapeHtml(task.tone || 'aurora')}</td>
            <td>${task.completed ? 'Done' : 'Pending'}</td>
        </tr>
    `).join('');

    printSheet.innerHTML = `
        <div class="pdf-header">
            <div>
                <h1>PingDo — Task Schedule</h1>
                <p>Filter: ${activeFilter.toUpperCase()} (${exportList.length} ${exportList.length === 1 ? 'task' : 'tasks'})</p>
            </div>
            <div class="pdf-meta">
                Generated: ${generatedAt}
            </div>
        </div>
        <table class="pdf-table">
            <thead>
                <tr>
                    <th>#</th>
                    <th>Task Title</th>
                    <th>Date &amp; Time</th>
                    <th>Ringtone</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                ${rowsHtml}
            </tbody>
        </table>
    `;

    window.print();
});

function saveAndRender() {
    localStorage.setItem('myTasks', JSON.stringify(tasks));
    const list = document.getElementById('taskList');
    const counter = document.getElementById('taskCounter');
    list.innerHTML = '';

    const doneCount = tasks.filter(t => t.completed).length;
    counter.textContent = `${doneCount}/${tasks.length} done`;

    const visibleTasks = getVisibleTasks();

    visibleTasks.forEach(task => {
        list.innerHTML += `
            <div class="task-item ${task.completed ? 'completed' : ''}">
                <div class="task-left">
                    <input
                        type="checkbox"
                        class="task-checkbox"
                        ${task.completed ? 'checked' : ''}
                        onchange="toggleComplete(${task.id})"
                    >
                    <div class="task-info">
                        <h4>${escapeHtml(task.title)}</h4>
                        <small>${formatDateTime(task.date, task.time)}</small>
                        <span class="tone-pill">${escapeHtml(task.tone || 'aurora')}</span>
                    </div>
                </div>
                <div class="actions">
                    <button type="button" class="cal-btn" onclick="exportToCalendar(${task.id})">Calendar</button>
                    <button type="button" class="del-btn" onclick="deleteTask(${task.id})">Delete</button>
                </div>
            </div>
        `;
    });
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveAndRender();
}

function exportToCalendar(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const startDate = parseTaskDate(task.date, task.time);
    if (!startDate) {
        alert('Invalid date or time for calendar export!');
        return;
    }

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

setInterval(() => {
    const now = new Date();
    tasks.forEach(task => {
        const taskTime = parseTaskDate(task.date, task.time);
        if (!taskTime) return;
        if (!task.completed && !task.triggered && now >= taskTime && (now - taskTime) < 60000) {
            task.triggered = true;
            saveAndRender();
            triggerAlarm(task.title, task.tone || activePreset);
        }
    });
}, 1000);

function triggerAlarm(title, toneKey) {
    document.getElementById('alarmTaskName').innerText = title;
    alarmPopup.classList.add('open');

    if (toneKey === 'custom' && customToneUrl) {
        alarmAudio.src = customToneUrl;
        alarmAudio.play().catch(err => console.log('Audio blocked:', err));
    } else {
        startToneLoop(toneKey);
    }
}

stopAlarmBtn.addEventListener('click', function() {
    alarmAudio.pause();
    alarmAudio.currentTime = 0;
    stopToneLoop();
    alarmPopup.classList.remove('open');
});

saveAndRender();
