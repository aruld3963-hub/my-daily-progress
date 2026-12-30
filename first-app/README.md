# My Daily Progress

A complete full-stack **Daily Task Tracker and Reminder** web application built with **React + Vite**, **Java Spring Boot 3**, and **MySQL**.

Track your everyday habits — such as **English Learning**, **Coding Practice**, **Java Spring Boot**, **React Learning**, **Project Development**, and **Typing Practice** — monitor your daily completion progress, review past days on an interactive calendar, and get timely browser & in-app reminders.

---

## Folder Structure

```text
first-app/
├── backend/                     # Java 17 + Spring Boot 3.3.5 + JPA + MySQL
│   ├── pom.xml
│   ├── sql/schema.sql           # Reference MySQL schema (tables auto-created by JPA)
│   └── src/main/
│       ├── java/com/mydailyprogress/
│       │   ├── config/          # CORS & first-run starter tasks initializer
│       │   ├── controller/      # REST API endpoints
│       │   ├── dto/             # Request & response objects
│       │   ├── exception/       # Global error handling
│       │   ├── model/           # JPA database entities
│       │   ├── repository/      # Spring Data JPA repositories
│       │   └── service/         # Business logic
│       └── resources/
│           └── application.properties
├── frontend/                    # React 18 + Vite
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js           # Proxies /api requests to localhost:8080
│   └── src/
│       ├── api/                 # REST API client
│       ├── components/          # Reusable UI components
│       ├── hooks/               # Reminder polling & Notification API hook
│       ├── pages/               # Dashboard, History, Settings pages
│       ├── styles/              # Design tokens & responsive CSS
│       └── utils/               # Date formatting & gentle Web Audio chime
└── README.md
```

---

## Prerequisites

Make sure you have these installed on your machine:

1. **Java JDK 17+** (`java -version`)
2. **Apache Maven 3.8+** (`mvn -version`)
   - On macOS with Homebrew: `brew install maven`
3. **MySQL 8.x** (`mysql --version`)
   - On macOS with Homebrew: `brew install mysql && brew services start mysql`
4. **Node.js 18+ and npm** (`node -v && npm -v`)

---

## 1. Setup & Run the Backend (Spring Boot + MySQL)

1. Start your MySQL server:
   ```bash
   brew services start mysql
   ```
   *(Or start MySQL from your OS services / MySQL Workbench.)*

2. Database creation is **automatic** (`createDatabaseIfNotExist=true` in `application.properties`). If you prefer creating the database manually, run `backend/sql/schema.sql` in MySQL.

3. Configure your MySQL credentials (default is user `root` with an empty password) and your **Admin Email ID**:
   ```bash
   export JAVA_HOME=/Library/Java/JavaVirtualMachines/jdk-17.jdk/Contents/Home
   export DB_USERNAME=root
   export DB_PASSWORD=your_mysql_password
   export ADMIN_EMAIL=your_email@example.com
   ```
   > Only the account matching `ADMIN_EMAIL` automatically receives `ROLE_ADMIN` and sees the **Admin Control Panel** tab (and can also still use its own personal Today/History/Reminders dashboard).

4. Start the Spring Boot server:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
   The backend will start at **`http://localhost:8080`**.

   > **Multi-User Accounts:** Every user registers with their own **Username**, **Email ID**, and **Password** (hashed with BCrypt). Each email account gets its own isolated starter daily activities (`English Learning`, `Coding Practice`, `Java Spring Boot`, `React Learning`, `Project Development`, `Typing Practice`), completion logs, history calendar, streaks, and reminder settings in MySQL.

---

## 2. Setup & Run the Frontend (React + Vite)

Open a **new terminal** and run:

```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser!

The Vite dev server automatically proxies `/api/*` requests to `http://localhost:8080`. To point to a different backend URL, set `VITE_API_BASE_URL` in `frontend/.env`.

---

## REST API Endpoints

### Authentication (Public)

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register a new account (`{ username, email, password }`) and return JWT |
| `POST` | `/api/auth/login` | Login with email ID **or** username + password (`{ identifier, password }`) |
| `GET` | `/api/auth/me` | Return currently authenticated user profile *(JWT required)* |

### User Data Endpoints *(Requires `Authorization: Bearer <token>`)*

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/tasks?date=YYYY-MM-DD` | List daily tasks with completion & reminder status (defaults to today) |
| `GET` | `/api/tasks/{id}` | Get a single task |
| `POST` | `/api/tasks` | Create a new daily task |
| `PUT` | `/api/tasks/{id}` | Update task details & reminder time |
| `DELETE` | `/api/tasks/{id}` | Soft-delete task (preserves past daily history in MySQL) |
| `PATCH` | `/api/tasks/{id}/completion` | Mark task completed or incomplete (`{ "completed": true }`) |
| `GET` | `/api/progress/today` | Today's completed/pending counts, percentage, streak & motivational message |
| `GET` | `/api/progress/history?year=2026&month=12` | Monthly calendar history & streaks |
| `GET` | `/api/progress/date/{date}` | Detailed task breakdown for a specific date |
| `GET` | `/api/reminders/due` | Overdue pending tasks needing reminders |
| `GET` | `/api/reminders/pending` | All pending tasks sorted by urgency |
| `POST` | `/api/reminders/{taskId}/mark-notified` | Record that a browser notification was sent today |
| `POST` | `/api/reminders/{taskId}/snooze` | Snooze reminder (`{ "minutes": 15 }`) |
| `POST` | `/api/reminders/{taskId}/dismiss` | Dismiss in-app reminder banner for today |
| `GET` | `/api/settings/notifications` | Read saved notification settings |
| `PUT` | `/api/settings/notifications` | Save notification settings in MySQL |

### Admin Control Panel Endpoints *(Requires `ROLE_ADMIN`)*

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/admin/overview` | Total users, active today, 100% done today, average % today |
| `GET` | `/api/admin/users?search=` | List/search all users with today's progress & streaks (passwords never exposed) |
| `GET` | `/api/admin/users/{userId}?date=YYYY-MM-DD` | Inspect any user's tasks on a specific date + recent daily history |
| `PATCH` | `/api/admin/users/{userId}/status` | Enable or disable a user account (`{ "enabled": true/false }`) |
| `DELETE` | `/api/admin/users/{userId}` | Permanently delete a user account and all of their data |

> **Security Tip:** In production, override `JWT_SECRET` (a Base64-encoded 256-bit+ secret) and `ADMIN_EMAIL` via environment variables instead of using development defaults.

---

## How Reminders Work (and Browser Limitations)

- **While the website is open (even in a background tab):** The app checks `/api/reminders/due` on your configured interval (default every 30 seconds). When a pending task passes its reminder time:
  - A **browser notification** fires (if permission is granted and enabled).
  - An **in-app reminder banner** appears at the top of the Today dashboard with **Mark Done**, **Snooze**, and **Dismiss** actions.
- **No duplicate notification spam:** Each notification is tracked both in MySQL (`reminder_sent_at`) and in `localStorage`, so refreshing the page will not repeatedly send alerts for the same task on the same day. Changing a task's reminder time or snoozing it resets the alert once.
- **Limitation when the tab/browser is closed:** Normal web apps cannot execute JavaScript timers once a browser tab or browser window is completely closed. Therefore, scheduled notifications will **not** pop up while the site is closed. When you reopen the app, any overdue pending tasks will immediately appear in the In-App Reminder banner and Pending Tasks panel.
  - To receive notifications when the browser is fully closed, a future upgrade would require **Web Push (Service Worker + VAPID keys + HTTPS + server-side push scheduler)** or packaging the app as a desktop/mobile app.

---

## Troubleshooting

- **`Unable to locate a Java Runtime` on macOS:**
  Set `JAVA_HOME` explicitly:
  ```bash
  export JAVA_HOME=/Library/Java/JavaVirtualMachines/jdk-17.jdk/Contents/Home
  export PATH="$JAVA_HOME/bin:$PATH"
  ```
- **Backend fails to connect to MySQL:**
  Verify MySQL is running (`brew services list` or `mysql -u root -p`) and that `DB_USERNAME` / `DB_PASSWORD` match your local MySQL credentials.
- **Browser notifications do not appear:**
  Check the **Reminders** tab in the app to make sure permission is set to **Allowed**, and ensure your OS Do Not Disturb / Focus mode is turned off.
