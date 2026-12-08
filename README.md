# Nono José wholesale app

The ordering app for Nono José's wholesale customers: **Store**, **Sales Rep** and **Admin** logins in one app, for iPhone, Android and the web. Built with Expo (React Native) and Expo Router, the same setup as HobbyGrid.

Right now the app runs on **sample data**. Real accounts, orders and payments come when the server (Supabase) is added, about a third of the way through the build.

## What's where

| Folder                   | What it holds                                                                                                               |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `src/app/`               | Screens. `sign-in.tsx`, then one folder per login: `store/`, `rep/`, `admin/`                                               |
| `src/components/`        | Shared pieces: buttons, cards, icons, the logo, tab bars                                                                    |
| `src/theme/`             | Approved colors (dark default + light), fonts, corner sizes                                                                 |
| `src/lib/order-rules.ts` | The wholesale rules (50 minimum, $2 each, 48 hours ahead, route days). Plain functions so the server can use the same rules |
| `supabase/migrations/`   | The database: tables, the order rules and who can see what. Applied to Supabase test, then live, from Deploy Day            |
| `supabase/tests/`        | Database tests. CI runs them on a throwaway Postgres; `scripts/db-test.sh` runs them on a computer with Postgres            |
| `src/data/`              | Sample products and orders                                                                                                  |
| `assets/`                | Official logo (always on black) and product photos                                                                          |

## Versions of the app

| Version     | App name       | Who uses it                                |
| ----------- | -------------- | ------------------------------------------ |
| development | Nono José Dev  | Local work                                 |
| test        | Nono José Test | TestFlight, installed next to the real app |
| production  | Nono José      | App Store and Google Play                  |

App IDs are `com.nonojose.wholesale` (plus `.test` / `.dev`), named for Nono José so the app can be transferred to their own accounts later.

## Buttons in GitHub (Actions tab)

- **CI** runs by itself on every pull request: lint, type check, formatting and tests.
- **EAS build** makes a new app build and can send it to TestFlight. Needed when native settings change (icons, permissions, new native packages).
- **EAS update** sends JavaScript-only changes to installed test builds in a minute, with no new build.

## First-time setup (once, before the first TestFlight build)

1. Create the Expo project `nono-jose` inside the Nono José Expo organization `nono-jose` (https://expo.dev/accounts/nono-jose, which has its own build quota). Make it on expo.dev; the project page shows its ID (it is not a secret). Paste it into `PROJECT_ID` in `app.config.ts` and merge that change, so builds on GitHub and on Expo's servers both find it. Until then, a repository variable `EAS_PROJECT_ID` (GitHub, Settings, Secrets and variables, Actions, Variables) works for the GitHub buttons; the buttons stop early with a clear message if neither is set.
2. Add an Expo access token to this repo's GitHub secrets as **`EXPO_TOKEN`**.
3. Run the first iOS build once from a computer (`npx eas-cli@latest build --profile test --platform ios`) so it can create the Apple signing certificates. After that, use the **EAS build** button.

4. **Connect the database** (Supabase test project `nonojose-test`). On expo.dev, open the project, then Environment variables, and add two variables to the **preview** environment (the test app): `EXPO_PUBLIC_SUPABASE_URL` (the project URL) and `EXPO_PUBLIC_SUPABASE_ANON_KEY` (the project's publishable key from Supabase, Project Settings, API Keys). Add the same two to the admin website in Amplify (App settings, Environment variables). Live values go in the **production** environment later. Without them, the app runs on sample data only.

**Sign-in** is by email and password from an invite; there is no open sign-up. The **test logins** on the sign-in screen show only in the Dev and Test apps. The production app (and a web build made with `APP_VARIANT=production`) hides them.

Secrets only ever go in GitHub, Expo or Supabase settings, never in a file or a chat.

## Run it on a computer

```bash
npm ci
npm run web       # in a browser
npm start         # then scan the QR code with Expo Go
npm test          # tests
```

## The database

The tables and the order rules live in `supabase/migrations/`, one file per change, applied in name order. The database enforces the wholesale rules itself (approved stores only, 50 minimum, $2 copied onto each line, 48 hours before 11 AM, route days, change or cancel until the cutoff), so an old app or a bad request can't break them. Stores, reps and admin each see only what they should (row-level security).

A migration reaches Supabase only from Deploy Day, test project first and live after, never from CI.
