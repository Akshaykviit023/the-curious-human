# The Curious Human

## Run locally (Node 20.6+)
1. Create a free MongoDB Atlas cluster and a free Cloudinary account.
2. `npm install`
3. Copy `.env.example` to `.env` and fill it in.
4. `npm run dev`, then open http://localhost:5173 (write at /admin).

## Deploy (for example, a Render web service)
Push to GitHub. Build command: `npm install && npm run build`. Start command: `npm start`.
Add the variables from `.env.example` in the host's settings. Allow the host to connect in Atlas > Network Access.

## Personalise
Photos: `client/public/images/`. Name and bio: `Author` in `client/src/pages.tsx`. Social links: `Socials` in `client/src/lib.tsx`.
