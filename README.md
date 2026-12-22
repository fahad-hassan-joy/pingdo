<div align="center">

  <img src="icon.svg" alt="PingDo App Icon" width="124" height="124" />

  <h1>PingDo</h1>

  <p>
    <strong>Tactile Task &amp; Alarm Studio • Bento UI • 12 Offline Ringtones • PWA Ready</strong><br />
    <em>Plan with precision, snooze when needed, export anywhere.</em>
  </p>

  <p>
    <a href="https://fahad-hassan-joy.github.io/pingdo/">
      <img src="https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0d9488?style=for-the-badge&logo=githubpages&logoColor=white" alt="Live Demo" />
    </a>
    <img src="https://img.shields.io/badge/UI-Tactile%20Bento-14b8a6?style=for-the-badge" alt="UI" />
    <img src="https://img.shields.io/badge/Themes-Ocean%20Deep%20%7C%20Light%20Mint-0284c7?style=for-the-badge" alt="Themes" />
    <img src="https://img.shields.io/badge/Audio-Web%20Audio%20API-0f766e?style=for-the-badge" alt="Audio" />
    <img src="https://img.shields.io/badge/PWA-Offline%20Ready-065f46?style=for-the-badge" alt="PWA" />
  </p>

</div>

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
