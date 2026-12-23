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
function renderFeatureCalendar() {
        const year = calendarDate.getFullYear(), month = calendarDate.getMonth();
        $('featureMonthLabel').textContent = calendarDate.toLocaleDateString(undefined,{month:'long',year:'numeric'});
        const first = new Date(year,month,1).getDay(), count = new Date(year,month+1,0).getDate();
        const tasks = window.tasks || [];
        let html = '';
        for(let i=0;i<first;i++) html += '<span class="calendar-blank"></span>';
        for(let day=1;day<=count;day++) {
            const key = dateKey(new Date(year,month,day));
            const dayTasks = tasks.filter(t=>t.date===key);
            const classes = ['feature-day', key===dateKey(new Date())?'is-today':'', key===selectedCalendarDate?'is-selected':''].filter(Boolean).join(' ');
            html += `<button class="${classes}" data-date="${key}"><span>${day}</span>${dayTasks.length?`<i class="day-dot" title="${dayTasks.length} task(s)"></i>`:''}</button>`;
        }
        $('featureCalendarGrid').innerHTML = html;
        $('featureCalendarGrid').querySelectorAll('[data-date]').forEach(btn=>btn.addEventListener('click',()=>{selectedCalendarDate=btn.dataset.date;renderFeatureCalendar();renderSelectedDay();}));
        renderSelectedDay();
    }
function renderSelectedDay() {
        const date = parseKey(selectedCalendarDate);
        $('selectedDayHeading').textContent = date.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
        const list = (window.tasks||[]).filter(t=>t.date===selectedCalendarDate).sort((a,b)=>taskTime(a).localeCompare(taskTime(b)));
        $('selectedDayTasks').innerHTML = list.length ? list.map(t=>`<div class="agenda-item"><span class="agenda-time">${safe(t.time||'—')}</span><span class="agenda-title ${t.completed?'is-done':''}">${safe(t.title)}</span><span class="agenda-state">${t.completed?'Done':(t.priority||'medium')}</span></div>`).join('') : '<p class="empty-state">No tasks planned for this day.</p>';
    }
    $('featurePrevMonth').addEventListener('click',()=>{calendarDate.setMonth(calendarDate.getMonth()-1);renderFeatureCalendar();});
    $('featureNextMonth').addEventListener('click',()=>{calendarDate.setMonth(calendarDate.getMonth()+1);renderFeatureCalendar();});
    $('featureTodayBtn').addEventListener('click',()=>{calendarDate=new Date();selectedCalendarDate=dateKey(new Date());renderFeatureCalendar();});

    function streak(habit) {
        let count=0, cursor=new Date();
        while(habit.checks?.includes(dateKey(cursor))) { count++; cursor.setDate(cursor.getDate()-1); }
        return count;
    }
function renderHabits() {
        $('habitList').innerHTML = habits.length ? habits.map(h=>{
            const done = (h.checks||[]).includes(dateKey(new Date()));
            return `<article class="habit-card"><div class="habit-card-main"><button class="habit-check ${done?'checked':''}" data-habit-check="${h.id}" aria-label="Mark ${safe(h.name)} complete">${done?'✓':''}</button><div><h3>${safe(h.name)}</h3><p>${h.frequency==='weekdays'?'Weekdays':h.frequency==='weekly'?'Weekly':'Every day'} · 🔥 ${streak(h)} day streak</p></div></div><div class="habit-card-actions"><span class="habit-progress">${(h.checks||[]).length} check-ins</span><button class="habit-delete" data-habit-delete="${h.id}" aria-label="Delete habit">×</button></div></article>`;
        }).join('') : '<article class="feature-card empty-state">No habits yet. Add one small routine above.</article>';
        $('habitList').querySelectorAll('[data-habit-check]').forEach(b=>b.addEventListener('click',()=>toggleHabit(b.dataset.habitCheck)));
        $('habitList').querySelectorAll('[data-habit-delete]').forEach(b=>b.addEventListener('click',()=>{if(confirm('Delete this habit and its check-in history?')){habits=habits.filter(h=>String(h.id)!==b.dataset.habitDelete);persistHabits();}}));
        renderDashboard();
    }
function persistHabits(){write(STORE.habits,habits);renderHabits();}
    function toggleHabit(id){const h=habits.find(x=>String(x.id)===String(id));if(!h)return;const today=dateKey(new Date());h.checks=h.checks||[];h.checks=h.checks.includes(today)?h.checks.filter(d=>d!==today):[...h.checks,today];persistHabits();}
    $('habitForm').addEventListener('submit',e=>{e.preventDefault();const name=$('habitName').value.trim();if(!name)return;habits.unshift({id:`${Date.now()}-${Math.random().toString(36).slice(2,7)}`,name,frequency:$('habitFrequency').value,checks:[]});$('habitName').value='';persistHabits();});

    function formatTimer(){const m=Math.floor(remaining/60),s=remaining%60;$('timerDisplay').textContent=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;$('timerModeLabel').textContent=timerMode==='focus'?'TIME TO FOCUS':timerMode==='short'?'SHORT BREAK':'LONG BREAK';$('timerRing').style.setProperty('--timer-progress',`${100-(remaining/(durations[timerMode]*60))*100}%`);}
    function stopTimer(){if(timerInterval)clearInterval(timerInterval);timerInterval=null;timerRunning=false;$('timerStart').textContent='Start focus';}
    function setTimerMode(mode){stopTimer();timerMode=mode;remaining=durations[mode]*60;document.querySelectorAll('.focus-mode').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));formatTimer();}
    document.querySelectorAll('.focus-mode').forEach(b=>b.addEventListener('click',()=>setTimerMode(b.dataset.mode)));
    $('timerStart').addEventListener('click',()=>{if(timerRunning){stopTimer();return;}timerRunning=true;$('timerStart').textContent='Pause';timerInterval=setInterval(()=>{remaining--;formatTimer();if(remaining<=0){stopTimer();if(timerMode==='focus'){sessions.unshift({id:Date.now(),date:dateKey(new Date()),mode:'focus',minutes:durations.focus,task:$('focusTaskInput').value.trim(),at:new Date().toISOString()});write(STORE.sessions,sessions);renderFocusHistory();renderDashboard();}try{const a=new AudioContext();const o=a.createOscillator();const g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=880;g.gain.value=.08;o.start();o.stop(a.currentTime+.45);}catch{}alert(timerMode==='focus'?'Focus session complete! Time for a break.':'Break complete! Ready for another session?');setTimerMode(timerMode==='focus'?'short':'focus');}},1000);});
    $('timerReset').addEventListener('click',()=>setTimerMode(timerMode));
    $('timerSkip').addEventListener('click',()=>setTimerMode(timerMode==='focus'?'short':'focus'));
    function renderFocusHistory(){const today=dateKey(new Date());const todayCount=sessions.filter(s=>s.date===today&&s.mode==='focus').length;$('timerSessionCount').textContent=`${todayCount} focus session${todayCount===1?'':'s'} completed today`;$('focusHistory').innerHTML=sessions.slice(0,8).map(s=>`<div class="agenda-item"><span class="agenda-time">${new Date(s.at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</span><span class="agenda-title">${safe(s.task||'Focus session')}</span><span class="agenda-state">${s.minutes} min</span></div>`).join('')||'<p class="empty-state">Your completed sessions will appear here.</p>';}

    function renderAnalytics(){const all=window.tasks||[],done=all.filter(t=>t.completed).length;$('insightTotal').textContent=all.length;$('insightRate').textContent=`${all.length?Math.round(done/all.length*100):0}%`;$('insightHabitChecks').textContent=habits.reduce((n,h)=>n+(h.checks||[]).length,0);$('insightSessions').textContent=sessions.length;const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));const key=dateKey(d);return {key,label:d.toLocaleDateString(undefined,{weekday:'short'}),count:all.filter(t=>t.completed&&(t.completedAt?dateKey(new Date(t.completedAt))===key:t.date===key)).length};});const max=Math.max(1,...days.map(d=>d.count));$('weeklyChart').innerHTML=days.map(d=>`<div class="chart-day"><div class="chart-track"><i style="height:${Math.max(5,d.count/max*100)}%"></i></div><strong>${d.count}</strong><span>${d.label}</span></div>`).join('');}

    // Complete local backup includes tasks, habits, focus history and preferences.
    $('exportAllData').addEventListener('click',()=>{const payload={app:'PingDo',version:2,exportedAt:new Date().toISOString(),tasks:window.tasks||[],habits,sessions,preferences:{theme:localStorage.getItem('pingdoTheme'),volume:localStorage.getItem('pingdoVolume'),tone:localStorage.getItem('pingdoPresetTone')}};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`pingdo-full-backup-${dateKey(new Date())}.json`;a.click();URL.revokeObjectURL(a.href);});
    $('importAllData').addEventListener('change',e=>{const file=e.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(reader.result);if(!Array.isArray(data.tasks)||!Array.isArray(data.habits)||!Array.isArray(data.sessions))throw new Error('Invalid backup');if(!confirm('Restore this backup? Current tasks, habits and focus history will be replaced.'))return;localStorage.setItem('myTasks',JSON.stringify(data.tasks));habits=data.habits;sessions=data.sessions;write(STORE.habits,habits);write(STORE.sessions,sessions);alert('PingDo data restored. The page will reload.');location.reload();}catch{alert('This is not a valid full PingDo backup.');}finally{e.target.value='';}};reader.readAsText(file);});

    // Existing task module calls this after every save so all new views stay in sync.
    window.refreshProductivityViews = () => {renderDashboard();if($('view-calendar').classList.contains('active'))renderFeatureCalendar();if($('view-analytics').classList.contains('active'))renderAnalytics();};
    renderDashboard();renderFeatureCalendar();renderHabits();renderFocusHistory();renderAnalytics();formatTimer();
})();
