# CareNav

A mobile app (Expo / React Native, also runs in the browser) to help people check their symptoms and find a hospital close to them. It's still early. Right now you can create an account, log in and see the home screen.

## Running it

You need Node 20 or newer.

```bash
npm install
npx expo start
```

Then press `a` for Android, `i` for iOS or `w` for the browser. You can also scan the QR code with Expo Go.

## How it's set up

- `app/index.tsx` is the login and sign up screen.
- `app/(tabs)/` has the screens you see after logging in (home and account).
- `contexts/AuthContext.tsx` keeps track of the logged in user. The tabs layout sends you back to the login screen if nobody is logged in.
- `lib/auth.ts` has the Firebase calls (sign up, log in, reset password, log out).
- `firebaseConfig.ts` connects to the Firebase project.
- Colours are in `constants/theme.ts`.

I used Firebase email/password auth. Make sure it's turned on in the Firebase console under Authentication.

## Notes

The app does not replace a doctor. The emergency number shown in the app is 112.

See `TODO.md` for what's left to do.
