# SkillBridge

Peer-to-peer skill exchange and doubt-solving app built with React, Vite, Tailwind CSS, and Firebase.

## Features

- **Auth & Protected Routes**: Email/password sign-up and login via Firebase Auth, password reset, demo login, and route guards for signed-in pages.
- **Profiles & Skills**: Edit display name, city, and bio, and manage `teachSkills` / `learnSkills` tags.
- **Explore Learners**: Search by skill, name, or city with debounced input, filter chips, pagination, and skill-match scoring.
- **Swap Requests**: Send, accept, reject, or cancel skill exchange requests with real-time Firestore listeners.
- **Sessions & 1-to-1 Chat**: Accepting a request creates a shared session (via Firestore transaction) with meeting link, date/time, topic, and private real-time chat.
- **DoubtSolve Q&A**: Post questions, write answers, mark threads as solved, and delete your own questions (batch-deleting their answers).
- **Theme & UX**: Light/dark mode toggle, skeleton loaders, toast notifications, error boundary, and lazy-loaded routes.

## Tech Stack

- **Frontend**: React 19, React Router 7, Vite 8, Tailwind CSS v4, Lucide React, Motion
- **Backend**: Firebase Authentication, Cloud Firestore, Firestore Security Rules
- **Hosting**: Vercel

## Project Structure

```
src/
├── components/   # common UI, chat bubble, layout (Navbar, ProtectedRoute, ErrorBoundary)
├── context/      # Auth, Theme, Toast, Unread contexts
├── hooks/        # useAuth, useTheme, useDebounce
├── pages/        # route-level pages
├── services/     # Firebase logic (auth, users, requests, sessions, chat, doubts)
├── utils/        # skill matching, chat-seen tracking
├── firebase.js   # Firebase initialization
└── App.jsx       # routes and providers
```

## App Routes

| Route                                           | Description                | Access    |
| ----------------------------------------------- | -------------------------- | --------- |
| `/`                                             | Landing page               | Public    |
| `/login`, `/signup`                             | Sign in / Sign up          | Public    |
| `/dashboard`                                    | Overview                   | Protected |
| `/profile`, `/profile/edit`                     | View and edit profile      | Protected |
| `/my-skills`                                    | Manage teach/learn skills  | Protected |
| `/explore`, `/users/:userId`                    | Browse and view learners   | Protected |
| `/requests`                                     | Sent and received requests | Protected |
| `/sessions`                                     | Active sessions            | Protected |
| `/chat`, `/chat/:sessionId`                     | Session chat               | Protected |
| `/doubts`, `/doubts/ask`, `/doubts/:questionId` | DoubtSolve Q&A             | Protected |

## Firestore Data Model

```
users/{uid}             -> profile, teachSkills[], learnSkills[]
requests/{id}           -> sender, receiver, offered/requested skill, status
sessions/{requestId}    -> participants, meetingLink, dateTime, topic
  └─ messages/{msgId}   -> senderId, text, createdAt
questions/{id}          -> author, title, body, category, status
  └─ answers/{ansId}    -> author, body, createdAt
```

Access is enforced in `firestore.rules`: users can only edit their own profile, requests are visible only to sender/receiver, sessions and messages are restricted to the two participants, and only question/answer authors (or the question owner for answers) can delete them.

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_DEMO_EMAIL=
VITE_DEMO_PASSWORD=
```

Deploy Firestore rules and start the dev server:

```bash
firebase deploy --only firestore:rules
npm run dev
```

### Scripts

- `npm run dev` — start local dev server
- `npm run build` — production build (`dist/`)
- `npm run preview` — preview production build
- `npm run lint` — run ESLint
