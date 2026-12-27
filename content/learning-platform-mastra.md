title: learning-platform-mastra
description: How the lesson-writing agents work, and how to run them with Mastra.

This is the content side of [learning-platform](/docs/learning-platform/). Give it a section of a course, and it researches the topic, writes the lesson and reviews its own draft.

## What the workflow does

The main workflow is `wf_content_extraction_for_section`. Its steps run in this order:

1. **Choose keywords.** Reads the section's place in the course and builds the search queries.
2. **Find sources.** Searches the web and keeps the resources that fit the section.
3. **Extract content.** Pulls the useful parts out of those pages.
4. **Write and review.** One agent writes the lesson and another reviews it. If the reviewer rejects a draft, its notes go back to the writer, for up to three rounds.

Drafts, reviews and approved lessons are stored in MongoDB.

## Before you start

You need Node.js 22.13 or newer, an OpenAI API key, the PostgreSQL database from learning-platform, and MongoDB.

## Install and run

```bash
git clone https://github.com/ravikiran-pro/learning-platform-mastra.git
cd learning-platform-mastra
npm install
```

Create a `.env` file:

```bash
OPENAI_API_KEY=your-key
DATABASE_URL=postgres://user:password@localhost:5432/learning
MONGO_URL=mongodb://localhost:27017/learning
```

Start the Mastra development server:

```bash
npm run dev
```

learning-platform looks for it at `http://localhost:4111` unless you set `MASTRA_API_URL`.

## Where things are

| Path | What it holds |
|---|---|
| `src/mastra/workflows` | The workflow and its steps |
| `src/mastra/agents` | Search, extraction, writer and reviewer agents |
| `src/mastra/tools` | Scraping, validation and storage tools |

The weather agent and workflow are examples that come with Mastra. You can ignore them.
