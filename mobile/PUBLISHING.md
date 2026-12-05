# Publishing the Swipit phone app

The app lives in this `mobile` folder. It is one project that makes both the
Android app (`android/`) and the iPhone app (`ios/`). It opens https://swipit.in
inside the app, so every website update reaches the app instantly. You only
publish a new app version when the icon, name or phone features change.

- App name: **Swipit**
- App ID (both stores): **in.swipit.app**. Never change this after publishing.

---

## Android: Google Play

### One-time setup
1. Go to https://play.google.com/console and sign up for a developer account
   ($25 once). Google checks your identity; this can take a few days.
2. Make an **upload key** (it proves updates come from you). Ask your developer to
   "make the Android upload key". They run the command, and **you** type the
   password. Keep the key file and the password safe. If you lose them, you
   can't update the app.

### Each release
1. Ask your developer to "build the Android release". You get a file called
   `app-release.aab`.
2. In Play Console, click **Create app**. Name it Swipit, choose
   App / Free, and accept the declarations.
3. Fill in **Store listing**:
   - short and full description
   - the 512×512 icon (`android/app/src/main/res/` has all sizes; ask your developer
     for the 512 one)
   - at least 2 phone screenshots
4. Fill in **App content**:
   - Privacy policy URL: https://swipit.in/#privacy
   - Data safety, content rating, and target audience
5. Go to **Testing → Internal testing → Create release**, upload the `.aab`,
   and add your own email as a tester. Install it on your phone from the link
   Play gives you.
6. When happy, go to **Production → Create release** and upload the same
   `.aab`. Review usually takes 1–7 days.

> New personal developer accounts must run a **closed test with at least 12
> testers for 14 days** before Production unlocks.

---

## iPhone: Apple App Store

### One-time setup
1. Install **Xcode** from the Mac App Store (free, ~10 GB), open it once and
   accept its terms.
2. Join the Apple Developer Program at https://developer.apple.com/programs/
   ($99/year).
3. In Xcode go to **Settings → Accounts**, click **+** and sign in with your
   Apple ID.

### Each release
1. Ask your developer to "open the iPhone project". Xcode opens `ios/App/App.xcodeproj`.
2. Click **App** in the left list, open **Signing & Capabilities**, and
   choose your **Team**.
3. At the top, choose **Any iOS Device (arm64)**, then from the menu choose
   **Product → Archive**.
4. When the Organizer window opens, click **Distribute App → App Store
   Connect → Upload**.
5. At https://appstoreconnect.apple.com, go to **Apps → +** and choose the
   uploaded build. Then fill in:
   - description and keywords
   - screenshots (6.7" and 6.5" iPhone)
   - privacy policy URL https://swipit.in/#privacy
   - age rating
6. Click **Submit for Review** (usually 1–3 days).

> Apple can reject apps that are "just a website" (guideline 4.2). If that
> happens, add phone-only features, such as push notifications,
> Face ID lock, or the share sheet, and resubmit.

---

## Payments and money features
The stores review finance apps more strictly. Make sure the store listing and
the in-app copy match what the app really does today: demo offers and
tracking, no real card payments. If real payments are added later, both stores
need the licensed payment partner's details.
