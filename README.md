# English Library Fullstack

App hoc tu vung voi React + Express + MongoDB + Dictionary API.

## Tech Stack

- Frontend: React, react-router-dom, axios, Bootstrap, Web Speech API (text-to-speech)
- Backend: Node.js, Express.js, MongoDB, Mongoose
- Dictionary lookup: Free Dictionary API

## Features

- Danh sach tu vung
- Tim kiem tu
- Luu tu yeu thich
- Quiz trac nghiem
- Phat am text-to-speech
- Tra nghia tu dong tu API

## Project Structure

- Root: frontend React app
- server: backend Express + MongoDB API

## Setup

1. Cai package frontend

```bash
npm install
```

2. Cai package backend

```bash
npm --prefix server install
```

3. Tao file moi truong backend tu mau

```bash
copy server\\.env.example server\\.env
```

4. Tao file moi truong frontend tu mau

```bash
copy .env.example .env
```

5. Chay app

```bash
npm run dev:all
```

Frontend: http://localhost:5173

Backend: http://localhost:5000

## API Endpoints

- GET /api/health
- GET /api/words
- POST /api/words
- PATCH /api/words/:id/favorite
- DELETE /api/words/:id
- GET /api/words/quiz/questions
- POST /api/words/quiz/check
- GET /api/dictionary/:term
