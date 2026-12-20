# Civic Voice

A web application that lets citizens report local civic issues (potholes, garbage, water leaks, electricity outages) with photos and geolocation, and lets moderators review, approve, or reject reports before they appear in the public feed for community upvoting.

## Features
- Citizen registration and issue reporting with webcam capture or image upload
- Automatic location detection via browser Geolocation + OpenStreetMap Nominatim
- Moderator dashboard with Mandal filtering and "Show All" toggle
- Upvote/downvote ranking on the approved public feed
- Persistent JSON storage (`issues.json` and `users.json`) and image-only upload validation

## Setup & Run
1. Install dependencies:
   ```bash
   npm install