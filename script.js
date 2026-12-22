// Load saved tasks and custom ringtone from localStorage
let tasks = JSON.parse(localStorage.getItem('myTasks')) || [];
let customToneUrl = localStorage.getItem('customTone') || '';

const alarmAudio = document.getElementById('alarmAudio');
const addBtn = document.getElementById('addBtn');
const stopAlarmBtn = document.getElementById('stopAlarmBtn');
const ringtoneInput = document.getElementById('ringtoneInput');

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
const clockFace = document.getElementById('clockFace');
const clockNumbers = document.getElementById('clockNumbers');
const clockHand = document.getElementById('clockHand');
const hourTab = document.getElementById('hourTab');
const minuteTab = document.getElementById('minuteTab');
const amBtn = document.getElementById('amBtn');
const pmBtn = document.getElementById('pmBtn');
const selectedTimeLabel = document.getElementById('selectedTimeLabel');

let clockMode = 'hour'; // 'hour' or 'minute'
let tempHour12 = 9;
let tempMinute = 0;
let tempPeriod = 'AM';
let pickedTime24 = null;

// Fallback alarm sound
const defaultBeep = "https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg";
alarmAudio.src = customToneUrl || defaultBeep;

// Parse YYYY-MM-DD and HH:MM safely into local Date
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
    calendarModal.style.display = 'flex';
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
    calendarModal.style.display = 'none';
});

document.getElementById('confirmDateBtn').addEventListener('click', () => {
    pickedDate = tempDate ? new Date(tempDate) : new Date();
    selectedDateLabel.textContent = pickedDate.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
    calendarModal.style.display = 'none';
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
    clockModal.style.display = 'flex';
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
    clockModal.style.display = 'none';
});

document.getElementById('confirmTimeBtn').addEventListener('click', () => {
    pickedTime24 = to24Hour(tempHour12, tempMinute, tempPeriod);
    selectedTimeLabel.textContent = `${String(tempHour12).padStart(2, '0')}:${String(tempMinute).padStart(2, '0')} ${tempPeriod}`;
    clockModal.style.display = 'none';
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

// Ringtone upload handler
ringtoneInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            customToneUrl = event.target.result;
            localStorage.setItem('customTone', customToneUrl);
            alarmAudio.src = customToneUrl;
            alert("Custom ringtone saved!");
        };
        reader.readAsDataURL(file);
    }
});

// Add task
addBtn.addEventListener('click', function() {
    const title = document.getElementById('taskTitle').value.trim();
    const dateStr = pickedDate ? toDateStr(pickedDate) : '';
    const timeStr = pickedTime24 || '';

    if (!title || !dateStr || !timeStr) {
        alert("Please enter title, pick a date from calendar, and set time on the clock!");
        return;
    }

    tasks.push({
        id: Date.now(),
        title,
        date: dateStr,
        time: timeStr,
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
    if (!dt) return "Check date/time";
    return dt.toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
}

function saveAndRender() {
    localStorage.setItem('myTasks', JSON.stringify(tasks));
    const list = document.getElementById('taskList');
    list.innerHTML = '';

    tasks.forEach(task => {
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
                        <h4>${task.title}</h4>
                        <small>${formatDateTime(task.date, task.time)}</small>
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
        alert("Invalid date or time for calendar export!");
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
            triggerAlarm(task.title);
        }
    });
}, 1000);

function triggerAlarm(title) {
    document.getElementById('alarmTaskName').innerText = title;
    document.getElementById('alarmPopup').style.display = 'flex';
    alarmAudio.play().catch(err => console.log("Audio blocked until user interaction:", err));
}

stopAlarmBtn.addEventListener('click', function() {
    alarmAudio.pause();
    alarmAudio.currentTime = 0;
    document.getElementById('alarmPopup').style.display = 'none';
});

saveAndRender();
