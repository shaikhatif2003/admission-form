# Admission Form Firebase Setup

This form saves each submission in Cloud Firestore and uploads documents to Firebase Storage.

## 1. Create the Firebase project

1. Open the Firebase Console.
2. Create a project named `admission-form` or use your existing project.
3. Add a Web app.
4. Copy the Web app config into `firebase-backend.js`.

## 2. Enable Firestore Database

1. Go to **Build > Firestore Database**.
2. Click **Create database**.
3. Start in production mode.
4. Choose the nearest region.
5. Publish the rules from `firestore.rules`.

The app writes form data to this collection:

```text
admissions
```

Firestore creates the `admissions` collection automatically after the first successful form submission.

## 3. Enable Firebase Storage

1. Go to **Build > Storage**.
2. Click **Get started**.
3. Publish the rules from `storage.rules`.

Documents are uploaded under:

```text
admissions/{timestamp}/{fileName}
```

## 4. Test

Open `index.html` through a local web server, fill the form, and submit it. After a successful submit, the page shows the Firestore document ID for the admission application.
