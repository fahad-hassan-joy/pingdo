// Load saved tasks and custom ringtone from localStorage
let tasks = JSON.parse(localStorage.getItem('myTasks')) || [];
let customToneUrl = localStorage.getItem('customTone') || '';

const alarmAudio = document.getElementById('alarmAudio');
const addBtn = document.getElementById('addBtn');
const stopAlarmBtn = document.getElementById('stopAlarmBtn');
const ringtoneInput = document.getElementById('ringtoneInput');

// Fallback alarm sound if no custom audio is uploaded
const defaultBeep = "https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg";
alarmAudio.src = customToneUrl || defaultBeep;

// Handle custom ringtone file upload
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

// Add a new task with user-selected date and time
addBtn.addEventListener('click', function() {
    const title = document.getElementById('taskTitle').value.trim();
    const date = document.getElementById('taskDate').value;
    const time = document.getElementById('taskTime').value;

    if (!title || !date || !time) {
        alert("Please enter task title, date, and time!");
        return;
    }

    const task = {
        id: Date.now(),
        title: title,
        date: date,
        time: time,
        completed: false,
        triggered: false
    };

    tasks.push(task);
    saveAndRender();

    // Reset title and time inputs
    document.getElementById('taskTitle').value = '';
    document.getElementById('taskTime').value = '';
});

// Toggle task completion tick mark
function toggleComplete(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });
    saveAndRender();
}

// Format date and time into readable display text
function formatDateTime(dateStr, timeStr) {
    const dateObj = new Date(`${dateStr}T${timeStr}`);
    return dateObj.toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
}

// Save tasks to localStorage and render the task list
function saveAndRender() {
    localStorage.setItem('myTasks', JSON.stringify(tasks));
    const list = document.getElementById('taskList');
    list.innerHTML = '';

    tasks.forEach(task => {
        const formattedDateTime = formatDateTime(task.date, task.time);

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
                        <small>${formattedDateTime}</small>
                    </div>
                </div>
                <div class="actions">
                    <button class="cal-btn" onclick="exportToCalendar(${task.id})">Calendar</button>
                    <button class="del-btn" onclick="deleteTask(${task.id})">Delete</button>
                </div>
            </div>
        `;
    });
}

// Delete a task by ID
function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveAndRender();
}

// Generate and download an .ics file for the phone's native calendar
function exportToCalendar(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const startDate = new Date(`${task.date}T${task.time}`);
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

// Check every second if any incomplete task matches current date and time
setInterval(() => {
    const now = new Date();
    tasks.forEach(task => {
        const taskTime = new Date(`${task.date}T${task.time}`);
        if (!task.completed && !task.triggered && now >= taskTime && (now - taskTime) < 60000) {
            task.triggered = true;
            saveAndRender();
            triggerAlarm(task.title);
        }
    });
}, 1000);

// Show alarm screen and play ringtone
function triggerAlarm(title) {
    document.getElementById('alarmTaskName').innerText = title;
    document.getElementById('alarmPopup').style.display = 'flex';
    alarmAudio.play().catch(err => console.log("Audio blocked until user interaction:", err));
}

// Stop ringtone and hide alarm popup
stopAlarmBtn.addEventListener('click', function() {
    alarmAudio.pause();
    alarmAudio.currentTime = 0;
    document.getElementById('alarmPopup').style.display = 'none';
});

// Initial render on page load
saveAndRender();
