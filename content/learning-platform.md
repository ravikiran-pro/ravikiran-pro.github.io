title: learning-platform
description: Run the AI-assisted course platform locally and understand how its content is organised.

learning-platform hosts structured technical courses. Learners work through sections at their own pace, keep notes, and solve problems in the browser.

You can [open the live app](https://learning-platform-ecru-alpha.vercel.app) to look around first.

## How courses are organised

Each course is a track. A track holds modules, a module holds chapters, and a chapter holds sections. Sections have a difficulty and tags.

PostgreSQL stores this structure and each learner's progress: status, score, bookmarks and notes. MongoDB stores the lesson content and the practice problems.

## Before you start

You need Node.js, a PostgreSQL database and a MongoDB database. To generate lessons, you also need [learning-platform-mastra](/docs/learning-platform-mastra/) running.

## Install

```bash
git clone https://github.com/ravikiran-pro/learning-platform.git
cd learning-platform
npm install
```

Create a `.env` file:

```bash
DATABASE_URL=postgres://user:password@localhost:5432/learning
MONGO_URL=mongodb://localhost:27017/learning
NEXTAUTH_SECRET=a-long-random-string
MASTRA_API_URL=http://localhost:4111

# Only for GitHub sign-in
GITHUB_CLIENT_ID=
GITHUB_SECRET=
```

Apply the database migrations and start the app:

```bash
npx prisma migrate deploy
npm run dev
```

## Where things are

| Path | What it holds |
|---|---|
| `prisma/schema.prisma` | Tracks, modules, chapters, sections and progress |
| `src/app/solve` | The problem-solving workspace |
| `src/app/api/run` | Runs an answer against a problem's test cases |
| `src/app/api/mastra` | Requests lesson content from the agents |
| `src/lib` | Database and Mastra clients, and the test runner |

## How the code runner works

The browser sends the learner's code and a problem ID to `/api/run`. The server loads that problem's inputs and expected outputs, runs the code against each one, and returns the result for every test.
