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
