# Instagram feed: one-time setup

The "Ostatnie sesje" section on the home page shows the 4 latest Instagram posts.
`functions/instagram.js` (`syncInstagram`) runs **every day at 18:00 (Europe/Warsaw)**, and each run:

1. fetches the latest posts through the Instagram API (Unified Login, `graph.facebook.com`),
2. copies each image into Cloud Storage under `instagram/` (Instagram's image links expire),
3. writes the list to Firestore at `public/instagram`, which the site reads.

The access token is a system-user token that never expires, so nothing has to be refreshed.

Until the first sync, or if anything fails, the section shows the local photos from `src/data/work.js`.

## 1. Requirements

- An Instagram **Business or Creator** account.
- The Firebase project on the **Blaze** plan (scheduled functions need it).

## 2. Create the Meta app and get a token

New Meta apps no longer offer "API setup with Instagram login". They use **Unified login**, which needs a business portfolio and a login configuration.
Current setup (December 2026): app **Ucio Media API**, business portfolio **Ucio Media**, Instagram account **@uciomedia** (ID `17841451318452150`, hard-coded as `IG_USER_ID` in `functions/instagram.js`).

To get a token again, or to set this up from scratch:

1. <https://developers.facebook.com/apps> → **Create app** → use case **Manage messaging & content on Instagram**.
2. Instagram use case → **Customize** → **API setup with Unified login**. Connect a business portfolio (an unverified one is enough for your own account).
3. **App roles → Roles → Add People → Instagram Tester**, enter the Instagram username, then accept the invite at <https://www.instagram.com/accounts/manage_access/> → *Tester Invites*.
4. Back in **API setup with Unified login**, step **1. Configure your app** → **Create new configuration** → **Create from template**. The template gives a system-user token that never expires.
5. Step **2. Generate access tokens** → **Generate token** next to the account, go through the Facebook pop-up and copy the token.

The template asks for more permissions than this feed needs (ads, publishing, comments, messages), and the token never expires. Keep it only in the Firebase secret and in the git-ignored `.env`, never in code or chat.
To revoke it, click **Remove** next to the account in step 2, or delete the app.

The app can stay in development mode, since it only reads your own account.

## 3. Store the token as a secret

From the project folder:

```bash
firebase functions:secrets:set IG_ACCESS_TOKEN
# paste the token when asked
```

The function reads the token from this secret on every run. To swap the token, set the secret again and redeploy.

## 4. Firestore rules

The site has to be able to read `public/instagram`, and nobody may read `private/instagram`. Add this to your Firestore rules (Firebase console → Firestore → Rules) next to the existing ones:

```
match /public/{doc} {
  allow read: if true;
  allow write: if false;   // only the function (Admin SDK) writes here
}
match /private/{doc} {
  allow read, write: if false;
}
```

Images in Storage are served through download-token URLs created by the function, so Storage rules don't need changes.

## 5. Deploy and run it once

```bash
firebase deploy --only functions:syncInstagram
```

To fill the feed right away instead of waiting for 18:00, open
Google Cloud console → **Cloud Scheduler**, find the `syncInstagram` job and click **Force run**.
Then check **Firestore → public/instagram**. It should contain `posts`.

## Troubleshooting

- **Section still shows the local photos.** Check the function logs (`firebase functions:log --only syncInstagram`) and the Firestore rules from step 4.
- **"Invalid OAuth access token" in the logs.** The token was revoked (for example the account was removed from the app or the app was deleted). Generate a new one (step 2), set the secret again (step 3) and redeploy.
- **To change the time,** edit `schedule` in `functions/instagram.js` (cron format, `"0 18 * * *"` = 18:00 daily).
