# The Curious Human

### A personal publishing platform for writing, photography, travel and reflections.

[![Live Website](https://img.shields.io/badge/Live-Website-111827?style=flat-square)](https://the-curious-human-five.vercel.app/)
[![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-3178C6?style=flat-square)](https://react.dev/)
[![Backend](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?style=flat-square)](https://expressjs.com/)
[![Database](https://img.shields.io/badge/Database-MongoDB-47A248?style=flat-square)](https://www.mongodb.com/)

**The Curious Human** is a full-stack publishing platform that brings writing, photography, travel and personal reflections together in one editorial space. A minimal, photography-led reading experience sits on top of a custom content management system, so the owner can create, edit, draft and publish articles from a protected dashboard.

Instead of relying on an existing blogging platform, it was built from the ground up: a React frontend, an Express REST API, a MongoDB database and Cloudinary for media.

**Live:** [the-curious-human-five.vercel.app](https://the-curious-human-five.vercel.app/)

## Screenshots

### Home

![The Curious Human home page](client/public/readmeImgs/personalblogimg.png)

### Dashboard

![Owner dashboard](client/public/readmeImgs/dashboard.png)

### Article Editor

![Article editor](client/public/readmeImgs/editor.png)

### Articles

![Published articles](client/public/readmeImgs/articles.png)

### Article

![Article reading view](client/public/readmeImgs/article.png)

---

## Table of Contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Authentication and Security](#authentication-and-security)
- [Database Design](#database-design)
- [Media Management](#media-management)
- [Deployment](#deployment)
- [Performance](#performance)
- [Engineering Challenges](#engineering-challenges)
- [Future Improvements](#future-improvements)
- [Author](#author)

---

## Overview

The platform is built around two experiences that share one codebase.

**Public reading**

- Browse published articles and filter them by category.
- Search by title and subtitle.
- Read long-form stories with a table of contents, author card and related articles.
- Subscribe to the newsletter.
- Use the site comfortably on desktop and mobile.

**Private publishing (owner only)**

- Log in to a protected dashboard.
- Create, edit and delete articles.
- Save drafts and publish when ready.
- Write with a rich-text editor and insert images.

Public and private are separated on the server. Draft articles are never returned by public requests.

---

## Features

### Editorial experience

- Minimal, typography-focused design with large photography.
- Responsive layouts for desktop and mobile.
- Category pages and article search.
- Automatic table of contents built from article headings.
- Drop-cap article layout, author card and related stories.
- Subtle motion, with a reduced-motion setting that switches it off.

### Content management

- Owner-only dashboard with post, view and subscriber counts.
- Create, edit and delete articles.
- Save as draft, publish, or return a post to draft.
- Rich text with [Tiptap](https://tiptap.dev/): headings, bold, italics, lists, quotes.
- Inline image uploads and a cover image for each post.

### Authentication and security

- Single-owner model with no public registration.
- JWT authentication and bcrypt password hashing.
- Owner-only write routes.
- Rate limiting on login and newsletter sign-up.
- Server-side HTML sanitization with an allow-list.
- Secrets kept in environment variables.

### Media

- Image uploads through the API to Cloudinary.
- Upload size limit.
- Automatic format and quality delivery, including AVIF where supported.

### Newsletter

- Email subscription with format validation.
- Duplicate prevention at the database level.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript |
| Styling | Tailwind CSS |
| Routing | React Router |
| HTTP client | Axios |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Rich-text editor | Tiptap |
| Media | Cloudinary |
| Hosting | Vercel (frontend), Render (API), MongoDB Atlas (database) |

---

## Architecture

The frontend and backend are decoupled and communicate only through a REST API.

```mermaid
flowchart LR
  subgraph Browser
    V["Visitor<br/>reads published stories"]
    O["Owner<br/>writes and publishes"]
  end

  subgraph Vercel
    FE["React + TypeScript<br/>React Router · Tailwind · Tiptap"]
  end

  subgraph Render
    API["Express REST API<br/>JWT auth · rate limiting · HTML sanitizing"]
  end

  DB[("MongoDB Atlas<br/>Posts · Subscribers")]
  CDN["Cloudinary<br/>image storage and delivery"]

  V -->|reads| FE
  O -->|writes| FE
  FE -->|"Axios"| API
  API -->|Mongoose| DB
  API -->|uploads| CDN
```

### Publishing flow

```mermaid
sequenceDiagram
  actor Owner
  actor Visitor
  participant FE as React app
  participant API as Express API
  participant DB as MongoDB
  participant CDN as Cloudinary

  Owner->>FE: Log in
  FE->>API: POST /api/login
  API->>API: Verify password (bcrypt)
  API-->>FE: JWT

  Owner->>FE: Write post, add image
  FE->>API: POST /api/upload (JWT)
  API->>CDN: Stream image
  CDN-->>API: Image URL
  FE->>API: POST /api/posts (JWT, HTML)
  API->>API: Sanitize HTML
  API->>DB: Save post (draft or published)

  Visitor->>FE: Open site
  FE->>API: GET /api/posts
  API->>DB: Find published posts only
  DB-->>API: Posts
  API-->>FE: Published stories
```

### Components

| Component | Responsibility |
|---|---|
| React frontend | Public site and owner dashboard |
| Express API | Business logic and request handling |
| Authentication middleware | Protects owner-only operations |
| MongoDB Atlas | Stores posts and subscribers |
| Cloudinary | Stores and delivers images |
| Vercel | Hosts the frontend |
| Render | Hosts the API |

---

## Project Structure

<!-- Replace this tree with your real folders if they differ. -->

```text
the-curious-human/
├── client/                 # React + TypeScript app
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       └── services/       # API client
├── server/                 # Express API
│   ├── middleware/
│   ├── models/
│   └── routes/
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 20 or newer, and npm
- A MongoDB Atlas account (or a local MongoDB)
- A Cloudinary account

### 1. Clone the repository

```bash
git clone https://github.com/Akshaykviit023/the-curious-human.git
cd the-curious-human
```

### 2. Install dependencies

```bash
cd client && npm install
cd ../server && npm install
```

### 3. Configure environment variables

Create a `.env` file in each of `client/` and `server/`. See [Environment Variables](#environment-variables).

### 4. Run the backend

```bash
cd server
npm run dev
```

### 5. Run the frontend

In a second terminal:

```bash
cd client
npm run dev
```

Open the address Vite prints, usually `http://localhost:5173`. The owner dashboard is at `/admin`.

---

## Environment Variables

Never commit `.env` files. They hold database credentials, the JWT secret and API keys.

### Frontend (`client/.env`)

```env
VITE_API_URL=http://localhost:5000/api
```

### Backend (`server/.env`)

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_string
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD_HASH=your_bcrypt_hash
CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME
CLIENT_URL=http://localhost:5173
```

Generate the password hash with your own password in place of `YourPassword`:

```bash
node -e "console.log(require('bcryptjs').hashSync('YourPassword',12))"
```

<!-- If your server uses CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET instead of CLOUDINARY_URL, list those names here. -->

---

## API Reference

Nine REST endpoints, all under `/api`.

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/login` | Exchange owner credentials for a JWT | Public, rate limited |
| GET | `/posts` | List posts. Visitors receive published posts only; the owner also sees drafts | Public |
| GET | `/posts/:id` | Get one post and count a view. Drafts return 404 to visitors | Public |
| POST | `/posts` | Create a post | Owner |
| PUT | `/posts/:id` | Update a post | Owner |
| DELETE | `/posts/:id` | Delete a post | Owner |
| POST | `/upload` | Upload an image to Cloudinary | Owner |
| POST | `/subscribe` | Add a newsletter subscriber | Public, rate limited |
| GET | `/subscribers/count` | Total subscribers, shown on the dashboard | Owner |

### Behaviour

- Public queries return published content only.
- Write requests without a valid token are rejected with `401`.
- Hidden or missing resources return `404`.
- Post content is sanitized before it is stored.

---

## Authentication and Security

There is one owner account and no registration route.

1. The owner submits an email and password.
2. The server compares the password with a stored bcrypt hash.
3. On success it issues a signed JWT that expires after seven days.
4. The frontend sends the token with protected requests.
5. Middleware verifies the token before any write is allowed.

**Measures in place**

- bcrypt password hashing and signed, expiring tokens.
- Owner-only create, update, delete and upload routes.
- Rate limiting on login and subscription.
- Allow-list HTML sanitization before content is saved.
- Secrets read from environment variables, and the server refuses to start without them.

**Content privacy.** Unpublished articles are filtered out on the server for every public request, and unauthorized writes are rejected.

---

## Database Design

MongoDB stores the data, with Mongoose providing schemas and validation.

### Post

| Field | Description |
|---|---|
| `title` | Required title |
| `subtitle` | Optional subtitle |
| `category` | Editorial category |
| `cover` | Cover image URL |
| `content` | Sanitized rich-text HTML |
| `published` | `true` when public, `false` for a draft |
| `views` | View counter |
| `createdAt`, `updatedAt` | Timestamps |

### Subscriber

| Field | Description |
|---|---|
| `email` | Validated, unique email address |

---

## Media Management

Uploads go through the API so Cloudinary credentials never reach the browser.

1. The owner picks an image in the editor.
2. The frontend sends it to the protected upload endpoint.
3. The server enforces the file size limit and streams the file to Cloudinary.
4. Cloudinary returns a URL.
5. The URL is saved as the cover or inserted into the article.

Cloudinary transformations select the best image format and quality automatically.

---

## Deployment

| Service | Platform |
|---|---|
| Frontend | Vercel |
| API | Render |
| Database | MongoDB Atlas |
| Images | Cloudinary |

**Frontend (Vercel):** connect the repository, set the root directory to `client`, add `VITE_API_URL` pointing at the Render API, and deploy.

**API (Render):** connect the repository, set the root directory to `server`, use `npm install` as the build command and `npm start` as the start command, add the backend environment variables, and set `CLIENT_URL` to the Vercel address so cross-origin requests are allowed.

**Atlas:** allow the API's connections under Network Access.

---

## Performance

- Cloudinary delivers resized, compressed images in modern formats such as AVIF.
- Lighthouse was used to find oversized images, render-blocking resources and unused JavaScript.
- Fewer unnecessary assets are loaded on the first page view.

<!-- Add your before and after Lighthouse scores here once you have them. -->

---

## Engineering Challenges

**1. Connecting a separate frontend and backend.** Hosting the two apart caused routing errors, including HTTP 405 responses. Fixing it meant checking the API base URL, route and method definitions, environment variables and cross-origin settings.

**2. Production database connectivity.** Atlas connection and TLS errors appeared after deployment. Resolving them meant checking the connection string, network access rules and environment configuration, then confirming with a successful query.

**3. Image weight and page speed.** Lighthouse flagged heavy images. Cloudinary transformations, automatic format and quality selection and AVIF delivery reduced the payload.

**4. Keeping drafts private.** A public site and a private dashboard share one database, so the boundary is enforced on the server. Public queries filter to published posts, drafts return 404 without a valid token, and unauthenticated writes return 401.

**5. Storing rich text safely.** Editor output is HTML, which can't be trusted. The server sanitizes it with an allow-list before saving, so scripts and unsupported markup never reach the database.

**6. Handling temporary API failures and cold starts.** The frontend automatically retries a failed initial request for published posts once, after a two-second delay. Each retry cycle allows up to two total attempts, so a slow or temporarily unavailable API can recover without requiring the visitor to refresh; if both attempts fail, the article list remains empty rather than displaying stale or misleading content.

---

## Future Improvements

- Automated frontend and backend tests.
- Sending newsletters, not only collecting subscribers.
- Caching and further code splitting.
- Accessibility audit and SEO metadata.
- Analytics, monitoring and error reporting.
- Scheduled publishing.

---

## Author

**Akshay Girish**
M.Sc. Web & Data Science, Universität Koblenz, Germany

Interested in software engineering, backend systems and applied AI.

- Portfolio: [akshaykviit023.vercel.app](https://akshaykviit023.vercel.app/)
- GitHub: [Akshaykviit023](https://github.com/Akshaykviit023)
- Project: [The Curious Human](https://the-curious-human-five.vercel.app/)

---

*Built with curiosity, engineered with intention.*