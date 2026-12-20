# Civic Voice

A full-stack civic issue reporting and moderation web application that connects citizens with local authorities. Citizens can report neighborhood issues (potholes, garbage dumps, water leaks, electricity outages) with photo evidence and automatic geolocation, while moderators review, approve, or reject submissions before they appear on a community-ranked public feed.

---

## Live Demo
* **Citizen App:** `https://<your-render-url>.onrender.com`
* **Moderator Dashboard:** `https://<your-render-url>.onrender.com/moderator.html`

> *Note: Hosted on Render's free tier, so the server may take 30–60 seconds to wake up on the first visit after inactivity.*

---

## Key Features
* **User Registration:** Lightweight citizen registration before submitting or voting on issues.
* **Issue Reporting with Media:** Supports live webcam capture and image file upload fallback (validated to images only, max 5 MB).
* **Automatic Geolocation:** Uses the browser Geolocation API paired with OpenStreetMap Nominatim reverse geocoding to auto-fill the user's Mandal/Area.
* **Moderator Dashboard:** Dedicated review panel with Mandal filtering and a **Show All** toggle to approve or reject pending reports.
* **Community Voting Feed:** Approved issues are displayed publicly and sorted dynamically by net upvotes (`upvotes - downvotes`).
* **Persistent JSON Storage:** Uses `issues.json` and `users.json` for lightweight demo persistence across local server restarts.

---

## Tech Stack
* **Frontend:** HTML5, CSS3 (Responsive Glassmorphism UI), Vanilla JavaScript, Font Awesome, Google Fonts (Poppins)
* **Backend:** Node.js, Express.js (`^5.1.0`)
* **File Uploads:** Multer (`^2.0.2`) with MIME-type filtering and size limits
* **Middleware & APIs:** CORS (`^2.8.5`), Browser Geolocation API, OpenStreetMap Nominatim API
* **Deployment:** GitHub + Render

---

## Project Structure
```text
Civic-Voice/
├── server.js          # Express server, REST API endpoints, Multer config & JSON storage
├── index.html         # Citizen registration, reporting & public feed UI
├── moderator.html     # Moderator dashboard for filtering, approving & rejecting issues
├── package.json       # Project metadata, scripts & dependencies
├── package-lock.json  # Dependency lockfile
├── issues.json        # Stored civic issue records
├── users.json         # Stored citizen records
├── .gitignore         # Excludes node_modules/, uploads/, logs & env files
└── README.md          # Project documentation
