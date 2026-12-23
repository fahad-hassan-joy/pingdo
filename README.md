🔔 PingDo

<div align="center">

  <img src="icon.svg" alt="PingDo App Icon" width="120" height="120" />

PingDo

Smart Task Scheduler & Personal Alarm Studio

Plan your day, manage your tasks, and never miss an important moment.

  <br />








</div>

✨ About PingDo

PingDo is a lightweight, browser-based task management and alarm application designed to make everyday planning easier.

Built with HTML, CSS, and Vanilla JavaScript, PingDo combines task scheduling, recurring alarms, custom audio, calendar integration, and backup tools in a modern tactile Bento-style interface.

No account registration, backend server, or complicated setup required.

---

## ✨ What Is PingDo?

**PingDo** is a zero-backend task scheduler and alarm studio built with HTML, CSS, and vanilla JavaScript. It combines a **tactile bento interface**, custom date/analog-clock pickers, **12 offline synthesized ringtones**, **snooze &amp; recurring alarms**, **JSON backup/restore**, **Google Calendar + `.ics` sync**, and **print-ready PDF export**.

---

## 📸 Screenshots

![pingdo Screenshot 1](<Screenshot of pingdo.png>)
![pingdo Screenshot 2](<Screenshot of pingdo (2).png>)
![pingdo Screenshot 3](<Screenshot of pingdo (3).png>)
![pingdo Screenshot 4](<Screenshot of pingdo (4).png>)



## 🚀 Feature Highlights

| Icon | Feature | Details |
| :---: | :--- | :--- |
| ⭕ | **Progress Ring &amp; Search** | Live SVG completion ring, `All / Active / Done` filters, instant search, and **Clear Done**. |
| 🗓️ | **Custom Calendar Modal** | Month/year navigation for selecting any date without relying on native inputs. |
| 🕰️ | **Analog Clock Dial** | Interactive hour, minute, and `AM/PM` selection with animated hands. |
| 🔁 | **Repeat &amp; Priorities** | `Once`, `Daily`, `Weekdays`, and `Weekly` schedules paired with `Low`, `Med`, and `High` tags. |
| ✏️ | **Edit &amp; Reorder** | Update any saved task in-place or shift items up and down (`↑` / `↓`). |
| 🔔 | **12 Built-in Ringtones** | Offline Web Audio tones (*Aurora Chime, Ocean Wave Bell, Morning Sunrise, Crystal Drops, Classic Alarm Bell, Soft Marimba, Digital Radar, Zen Temple Gong, Sky Cascade, Cyber Pulse, Gentle Harp, Urgent Alert*) + **Test** preview &amp; volume slider. |
| 🎵 | **Custom Audio Upload** | Upload your own audio file (`MP3` / `OGG` / `WAV`) for alarm playback. |
| ⏰ | **Snooze &amp; Notifications** | Full-screen looping alert overlay with **Snooze 5m / 10m** and optional browser notifications. |
| 📅 | **Calendar Sync** | One-tap **Google Calendar** web link and downloadable **`.ics`** event files. |
| 📄 | **PDF Export** | Clean `@media print` schedule sheet respecting your active filter. |
| 💾 | **JSON Backup &amp; Restore** | Export and re-import your full task list anytime. |
| 🎨 | **Dual Themes** | Switch smoothly between **Ocean Deep** and **Light Mint** (`localStorage`-persisted). |
| 📲 | **PWA &amp; APK Friendly** | Includes `manifest.json` and `sw.js` for home-screen install and Android WebView wrappers. |

---
🚀 Features

Feature

Description

📊 Progress Tracking

Live completion ring, task statistics, and progress tracking.

🔎 Smart Search

Instantly search tasks and filter by All, Active, or Done.

🗓️ Custom Calendar

Interactive calendar with month and year navigation.

🕰️ Analog Clock Picker

Custom time selection with animated clock hands and AM/PM support.

🔁 Recurring Tasks

Once, Daily, Weekdays, and Weekly scheduling.

🎯 Priority Management

Organize tasks with Low, Medium, and High priorities.

✏️ Task Editing

Edit saved tasks and rearrange task order.

🔔 12 Built-in Ringtones

Offline synthesized alarm sounds powered by the Web Audio API.

🎵 Custom Audio

Upload personal MP3, OGG, or WAV alarm sounds.

⏰ Smart Snooze

Full-screen alarm alerts with 5-minute and 10-minute snooze options.

🔔 Browser Notifications

Optional browser notification support.

📅 Calendar Integration

Google Calendar links and downloadable ICS event files.

📄 PDF Export

Print-ready task schedule export.

💾 Backup & Restore

Export and restore tasks using JSON files.

🎨 Dual Themes

Ocean Deep and Light Mint themes.

📱 PWA Support

Installable web app with offline asset caching.

🤖 Android Friendly
🎵 Built-in Ringtones

PingDo includes 12 synthesized alarm sounds:

Aurora Chime

Ocean Wave Bell

Morning Sunrise

Crystal Drops

Classic Alarm Bell

Soft Marimba

Digital Radar

Zen Temple Gong

Sky Cascade

Cyber Pulse

Gentle Harp

Urgent Alert

You can preview each ringtone, adjust the volume, or upload your own audio.

🎨 Themes

PingDo comes with two visual themes.

Ocean Deep

Light Mint

Dark interface

Light interface

Deep ocean-inspired colors

Fresh mint-inspired colors

Comfortable low-light appearance

Clean and bright appearance

Your selected theme is saved locally in your browser.
Suitable for Android WebView and APK wrappers.
## 🗂️ Project Structure

```text
pingdo/
├── 📄 index.html      # Bento composer, modals, alarm overlay & print sheet
├── 🎨 style.css       # Theme tokens, tactile shadows & smooth transitions
├── ⚙️ script.js       # Pickers, 12-tone synth, snooze, PDF, JSON & alarms
├── 🧩 manifest.json   # PWA metadata & display configuration
├── 🛡️ sw.js           # Offline asset caching service worker
├── 🖼️ icon.svg        # App icon & favicon
└── 📘 README.md       # Project documentation
