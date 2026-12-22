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

// Add a new task to the list
addBtn.addEventListener('click', function() {
    const title = document.getElementById('taskTitle').value.trim();
    const time = document.getElementById('taskTime').value;

    if (!title || !time) {
        alert("Please enter both task title and time!");
        return;
    }

    const task = {
        id: Date.now(),
        title: title,
        time: time,
        triggered: false
    };

    tasks.push(task);
    saveAndRender();

    // Clear input fields
    document.getElementById('taskTitle').value = '';
    document.getElementById('taskTime').value = '';
});

// Save tasks to localStorage and update the UI
function saveAndRender() {
    localStorage.setItem('myTasks', JSON.stringify(tasks));
    const list = document.getElementById('taskList');
    list.innerHTML = '';

    tasks.forEach(task => {
        const dateObj = new Date(task.time);
        const formattedTime = dateObj.toLocaleString('en-GB', {
            dateStyle: 'medium',
            timeStyle: 'short'
        });

        list.innerHTML += `
            <div class="task-item">
                <div class="task-info">
                    <h4>${task.title}</h4>
                    <small>${formattedTime}</small>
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

    const start = new Date(task.time).toISOString().replace(/-|:|\.\d+/g, '');
    const end = new Date(new Date(task.time).getTime() + 30 * 60000).toISOString().replace(/-|:|\.\d+/g, '');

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

// Check every second if any task time matches the current time
setInterval(() => {
    const now = new Date();
    tasks.forEach(task => {
        const taskTime = new Date(task.time);
        if (!task.triggered && now >= taskTime && (now - taskTime) < 60000) {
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
