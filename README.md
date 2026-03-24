# Vision Way — Backend

## Setup

```bash
cd vision-way-server
npm install
npm start
```

Then open: http://localhost:3000

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/login | Login or create user `{ name }` |
| GET | /api/user/:name | Get user by name |
| PATCH | /api/user/:id/mode | Set mode `{ mode: "child"\|"adult" }` |
| GET | /api/progress/:userId | All game progress for user |
| POST | /api/progress/:userId | Save game session `{ game, points, streak, accuracy }` |
| GET | /api/progress/:userId/summary | Total points, best streak, avg accuracy |
| GET | /api/health | Health check |
