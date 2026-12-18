# Event Hub – Frontend

Web app for browsing events and RSVPing to them. Built with React (Vite), Tailwind and Axios, with MSW for mocks and Vitest for tests.

## Requirements

- Node.js (current LTS)
- The Event Hub backend running on http://localhost:8000
- A Firebase web app config

## Run it locally

```bash
npm install
cp .env.example .env      # then fill in the API address and Firebase values
npm run dev
```

Open http://localhost:5173.

The API address for local work is `http://localhost:8000/api/v1`.

## Login

Users sign in with Firebase. The app sends the ID token to the backend as `Authorization: Bearer <token>`, and calls `POST /auth/sync` after login.

## Features

- Sign in
- RSVP button with seats left and waitlist
- Attendee list (organizer and admin)
- My Events page

## Folder structure

```
.
├── public/
├── src/
│   ├── api/          # Axios calls
│   ├── components/   # reusable pieces
│   ├── pages/        # one file per screen
│   ├── mocks/        # MSW handlers
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```

## Tests and build

```bash
npm test          # Vitest
npm run build     # production files go to dist/
```
