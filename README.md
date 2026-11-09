# Frame — Premium Movie & TV Browser

A clean, responsive movie and TV show discovery app built with React, Vite, Firebase, and the TMDB API.

Frame features a premium browsing experience with featured titles, search, ratings, detailed information, and Firebase-powered authentication.

## ✨ Features

- **Movie & TV browsing** — Explore popular movies and TV shows using TMDB.
- **Featured hero section** — Highlight popular titles with artwork and details.
- **Search** — Find movies and TV shows by title.
- **Responsive poster grid** — Browse titles on desktop, tablet, and mobile.
- **Ratings and release dates** — View ratings and release information.
- **Title details modal** — View additional information about selected titles.
- **Loading skeletons** — Display placeholders while content loads.
- **Firebase Authentication** — Support email/password, Google sign-in, and guest access.
- **Responsive design** — A clean interface across screen sizes.
- **Error handling** — Handle missing API configuration and failed requests.

## 🛠️ Tech Stack

| Technology | Purpose |
| --- | --- |
| React | UI framework |
| Vite | Build tool and dev server |
| Plain CSS | Styling |
| Lucide React | Icon library |
| Firebase Authentication | User authentication |
| Firebase JavaScript SDK | Firebase client integration |
| TMDB API | Movie and TV metadata |

## 📋 Prerequisites

Before starting, install the following:

- **Node.js** — preferably the current LTS version.
- **Git** — optional, for cloning the repository.
- **Google account** — one that can create Firebase projects.
- **TMDB account** — to obtain an API credential.

> [!IMPORTANT]
> Some university-managed Google accounts restrict Firebase project creation or authentication settings. If your university account does not work, use a personal Google account or ask your university administrator to enable the required permissions.

## 🚀 Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/Sabagan/Frame.git
   cd frame
   ```

   If you already have the project files, open a terminal in the project folder.

2. **Install dependencies**

   ```bash
   npm install
   ```

3. If Firebase and Lucide React are not already installed, run:

   ```bash
   npm install firebase lucide-react
   ```

### 🔥 Firebase Setup

4. **Create a Firebase project**

   - Open the [Firebase Console](https://console.firebase.google.com/).
   - Sign in using a Google account with permission to create projects.
   - Click **Create a project** or **Add project**.
   - Enter a project name, such as `frame-movie-browser`.
   - Follow the setup instructions. Google Analytics is optional for this application.
   - Wait for the project to finish creating.

   > [!NOTE]
   > If your university account does not work: sign out and sign in with a personal Google account. University-managed accounts may restrict project creation or access to Google Cloud services.

5. **Register a web app**

   - Open your Firebase project.
   - Navigate to **Project Overview**.
   - Click the web icon (`</>`) to register a web app.
   - Enter an app nickname, such as `Frame Web`.
   - Click **Register app**.
   - Firebase will display your app's configuration.

   > [!TIP]
   > You do not need to enable Firebase Hosting to run the application locally.

6. **Get the four Firebase configuration values**

   After registering your web app:

   1. Open **Project settings** using the gear icon.
   2. Select the **General** tab.
   3. Scroll down to **Your apps**.
   4. Select your registered web app.
   5. Under **SDK setup and configuration**, select **Config**.
   6. Copy the four values listed below.

   | Environment variable | Firebase configuration field |
   | --- | --- |
   | `VITE_FIREBASE_API_KEY` | `apiKey` |
   | `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
   | `VITE_FIREBASE_PROJECT_ID` | `projectId` |
   | `VITE_FIREBASE_APP_ID` | `appId` |

   Your configuration will look similar to this:

   ```js
   const firebaseConfig = {
     apiKey: "your-api-key",
     authDomain: "your-project.firebaseapp.com",
     projectId: "your-project-id",
     appId: "your-app-id",
   };
   ```

   Replace these example values with the actual values from your Firebase project.

   > [!NOTE]
   > These are Firebase web app configuration values, not four secret authentication tokens. Firebase API keys are normally used in client-side applications. Protect your data with appropriate Firebase Security Rules and authentication controls.

7. **Enable Email/Password authentication**

   - In the Firebase Console, open **Build → Authentication**.
   - Click **Get started** if prompted.
   - Open the **Sign-in method** tab.
   - Select **Email/Password**.
   - Enable Email/Password authentication.
   - Click **Save**.

   Users can now register and sign in using an email address and password, provided the corresponding flows are implemented in the React application.

8. **Enable Google sign-in**

   - Open **Authentication → Sign-in method**.
   - Select **Google**.
   - Enable the Google provider.
   - Select a project support email if prompted.
   - Click **Save**.

   > [!NOTE]
   > If Google sign-in fails, open **Authentication → Settings → Authorized domains** and verify that your development or deployment domain is authorized. `localhost` is normally available for local development.

9. **Enable guest access**

   Firebase supports guest access through Anonymous Authentication.

   - Open **Authentication → Sign-in method**.
   - Find **Anonymous** in the list of providers.
   - Enable it.
   - Click **Save**.

   This allows visitors to use supported application features without registering an account.

   > [!WARNING]
   > - Enabling Anonymous Authentication in Firebase does not automatically create a guest button in your app. Your React application must implement the anonymous sign-in flow.
   > - Anonymous accounts are separate from Google and email/password accounts unless account linking is implemented.

### 🗄️ Firestore Database Setup

10. Create a Firestore database

    - Open the Firebase Console: https://console.firebase.google.com/
    - Select your Frame project.
    - Navigate to Build → Firestore Database.
    - Click Create database.

    Configure the database with these options:

    - Database ID: (default)
    - Edition: Standard, if prompted.
    - Location: Choose a region close to your expected users. Select carefully because the location cannot easily be changed later.
    - Security rules: Select Start in production mode.

    Click Create and wait for the database to finish provisioning.

11. Configure Firestore Security Rules

    - Open Firestore Database → Rules.
    - Replace the existing rules with the following:

    rules_version = '2';

    service cloud.firestore {
      match /databases/{database}/documents {
        match /users/{userId} {
          allow read, write: if request.auth != null
                             && request.auth.uid == userId;
        }
      }
    }

    - Click Publish.

    These rules ensure that signed-in users can access only their own user documents.

12. Verify the setup

    - Ensure Email/Password, Google, and Anonymous sign-in providers are enabled under Authentication → Sign-in method, according to the login methods you want to use.
    - Start Frame locally using npm run dev.
    - Sign in with a registered account and change the theme preference.
    - Refresh the page to confirm the preference persists.
    - In Firestore Database → Data, check for a users collection and a document matching the user's Firebase Authentication UID.

    NOTE:
    Theme preferences are saved to Firestore for registered users. Guest users can change their theme during the session, but their preference resets to Auto after a refresh in the current implementation.
    
### 🎬 TMDB API Setup

13. **Get your TMDB API Read Access Token**

    1. Visit [The Movie Database (TMDB)](https://www.themoviedb.org/).
    2. Create an account or sign in.
    3. Open your account settings.
    4. Navigate to the **API** section.
    5. Apply for API access if you have not already done so.
    6. Copy your **API Read Access Token**.

    > [!IMPORTANT]
    > Use the Read Access Token for `Bearer` authentication. Do not confuse it with the shorter API key.

### 🔐 Environment Variables

14. **Create your environment file**

    Create a file named `.env.local` in the root directory of the project.

    Add the following configuration:

    ```bash
    # TMDB API
    VITE_TMDB_API_KEY=your_tmdb_read_access_token

    # Firebase Configuration
    VITE_FIREBASE_API_KEY=your_firebase_api_key
    VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
    VITE_FIREBASE_PROJECT_ID=your-project-id
    VITE_FIREBASE_APP_ID=your-firebase-app-id

    TEST_EMAIL=loginEmail
    TEST_PASSWORD=loginPassword
    ```

    Replace all placeholders with the actual values from your TMDB and Firebase projects.

    Make sure `.env.local` is included in your `.gitignore` file so your local configuration is not committed accidentally.

    > [!WARNING]
    > Vite exposes variables prefixed with `VITE_` to browser code. Never place Firebase Admin credentials, service-account private keys, or other server-only secrets in these variables.

### ⚙️ Firebase Initialization

If the project does not already have a Firebase initialization file, create `src/firebase.js`:

```js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export default app;
```

Import `auth` into your authentication components to implement registration, login, Google sign-in, anonymous guest access, and sign-out.

### ▶️ Running the Application

15. **Start the development server**

    ```bash
    npm run dev
    ```

    Open the URL displayed in your terminal, typically:

    ```text
    http://localhost:5173
    ```

16. **Build for production**

    ```bash
    npm run build
    ```

17. **Preview the production build**

    ```bash
    npm run preview
    ```

## 🔑 Authentication Methods

| Method | Firebase provider | Description |
| --- | --- | --- |
| Email and password | Email/Password | Register and sign in with credentials |
| Google sign-in | Google | Authenticate with a Google account |
| Continue as guest | Anonymous | Access supported features without registration |

Firebase Authentication manages user identity. The React application is responsible for:

- Displaying the login options.
- Handling errors and loading states.
- Tracking authentication changes.
- Implementing sign-out.

> [!TIP]
> If guest users need to retain their data after creating an account, implement [account linking](https://firebase.google.com/docs/auth/web/account-linking).

## Testing
Run the full Playwright suite (121 tests across 7 spec files) using:
```bash
npm run test:e2e
npx playwright test
```


Each run writes an HTML report to `playwright-report/index.html`. Open it with:
`npx playwright show-report`

`npx playwright show-report` only opens the saved report from the last run — it does not run any tests. A filtered run such as `npx playwright test tests/password.login.spec.js` therefore leaves a report containing only those tests. To run every spec and open the report in one step, use:
`npm run test:report`

Each run also writes a Markdown report to `playwright-report/test-report.md`. It lists every test in the run — including skipped ones — in a table with its pass/fail status, duration, attempts, spec location and notes, plus a summary, a per-file breakdown, full failure output, retried and skipped tests, the five slowest tests, and the environment the run used. Both reports describe the same run, so a full-suite report lists all 121 tests. Both reports are uploaded as the `playwright-report` artifact by the E2E workflow.

## 🧪 Troubleshooting

| Problem | Solutions |
| --- | --- |
| **Firebase project creation is blocked** | • Try using a personal Google account.<br>• Check whether your university account is managed by an administrator.<br>• Ask your administrator to review Firebase and Google Cloud project permissions. |
| **Firebase configuration is missing** | • Ensure `.env.local` is in the project root.<br>• Check that all environment variable names start with `VITE_`.<br>• Verify that the values match your Firebase web app configuration.<br>• Restart the development server after changing environment variables. |
| **Firebase sign-in fails** | • Verify that the required authentication providers are enabled.<br>• Check **Authentication → Settings → Authorized domains**.<br>• Inspect the browser console for Firebase error messages.<br>• Verify the project support email for Google sign-in. |
| **TMDB API requests fail** | • Verify your API Read Access Token.<br>• Ensure requests use `Bearer` authentication.<br>• Check the browser's network panel for `401` or `403` responses. |
| **Changes to environment variables are not applied** | • Stop the development server and restart it with `npm run dev`. |

## 📄 License and Attribution

This project is intended for learning and development. Review the terms of service and attribution requirements of TMDB and Firebase before deploying it publicly.

Movie and television metadata, artwork, and related information are provided by [TMDB](https://www.themoviedb.org/). Frame is not affiliated with or endorsed by TMDB.

Happy browsing with Frame! 🎬
