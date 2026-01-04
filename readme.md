# Boo Backend Engineer Coding Test (Node.js) - Dhiemas Ganisha

This repository contains my result for the Boo Backend Engineer Coding Test.

## Tech Stack
- Node.js + Express
- EJS (server-side rendering for profile page)
- MongoDB (in-memory) using `mongodb-memory-server`
- Mongoose
- Jest + Supertest (automated tests)

---

## Getting Started

### Prerequisites
- Node.js (recommended: v18+)
- npm

### Install
From the `server/` directory:

```bash
npm install
```

### Run the Server
```bash
npm start
```

Server will run at:
- http://localhost:3000

### Run Automated Tests
```bash
npm test
```

---

## Part 1 — Profiles (SSR)

### Overview
- Profile data is stored in an in-memory MongoDB instance (mongodb-memory-server).
- The server renders a profile page using EJS.
- Profiles can be created via API.

### Endpoints

#### Render profile page
- **GET** `/profiles/:id`  
  Renders `profile_template.ejs` with the profile stored in MongoDB.

#### Create a new profile
- **POST** `/profiles`  
  Creates a profile in MongoDB. Image uploads are not required (same image can be reused).

Example:
```bash
curl -X POST http://localhost:3000/profiles \
  -H "Content-Type: application/json" \
  -d '{"name":"A Martinez","description":"Adolph Larrue Martinez III.","mbti":"ISFJ"}'
```

---

## Part 2 — Comments, Voting, Likes API (No Frontend)

### Overview
Backend API that supports:
- User creation (name only, no auth)
- Create comments with votes
- Get comments with sorting and filtering
- Like/unlike comments (toggle)

### Data Rules (based on Figma)
- A comment can include **0–3 votes**: MBTI, Enneagram, Zodiac.
- To create a comment, request must include:
  - `userId`
  - at least **one vote** (mbti / enneagram / zodiac)
  - at least one text field (`title` or `body`) depending on implementation

### Endpoints

#### Create user
- **POST** `/api/users`

Body:
```json
{ "name": "Dhiemas Ganisha" }
```

Response:
```json
{ "message": "User created successfully", "user": { "_id": "...", "name": "..." } }
```

#### Create comment for a profile
- **POST** `/api/profiles/:profileId/comments`

Body:
```json
{
  "userId": "USER_ID",
  "title": "He is definitely an INTP",
  "body": "Menurutku dia INTP karena ...",
  "votes": {
    "mbti": "INTP",
    "enneagram": "5w6",
    "zodiac": "Cancer"
  }
}
```

Response:
```json
{ "message": "Comment created successfully", "comment": { "_id": "...", "...": "..." } }
```

> Note: If your implementation uses a singular path, use: `/api/profile/:profileId/comments`

#### Get comments for a profile (sort + filter)
- **GET** `/api/profiles/:profileId/comments?filter=all|mbti|enneagram|zodiac&sort=recent|best`

- `filter=all` → all comments
- `filter=mbti` → only comments with `votes.mbti`
- `filter=enneagram` → only comments with `votes.enneagram`
- `filter=zodiac` → only comments with `votes.zodiac`
- `sort=recent` → newest first
- `sort=best` → most liked first (likesCount desc), then newest

Response:
```json
{ "comments": [ ... ] }
```

> Note: If your implementation uses `sortBy` instead of `sort`, use: `?sortBy=best`

#### Like a comment
- **POST** `/api/comments/:commentId/like`

Body:
```json
{ "userId": "USER_ID" }
```

Response:
```json
{ "message": "Comment liked successfully", "comment": { "likesCount": 1, "...": "..." } }
```

#### Unlike a comment
- **POST** `/api/comments/:commentId/unlike`

Body:
```json
{ "userId": "USER_ID" }
```

Response:
```json
{ "message": "Comment unliked successfully", "comment": { "likesCount": 0, "...": "..." } }
```

---

## Part 3 — Automated Tests

Tests are implemented using Jest + Supertest to cover:
- Part 1:
  - Creating profiles
  - Rendering profile pages by ID
- Part 2:
  - Creating users
  - Creating comments with votes
  - Liking/unliking comments (idempotent behavior)
  - Sorting (`best`) and filtering (`mbti`, etc.)

Run:
```bash
npm test
```

---

## Notes
- Uses `mongodb-memory-server`, so no external database setup is needed.
- Authentication is intentionally omitted as per instructions (anyone can use any account).
- Image uploads are intentionally omitted as per instructions (same image can be reused).
