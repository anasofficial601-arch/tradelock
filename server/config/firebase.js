const admin = require('firebase-admin');
const dotenv = require('dotenv');

dotenv.config();

// check if serviceAccountKey.json exists, otherwise warn
let serviceAccount;
try {
    serviceAccount = require('../serviceAccountKey.json');
} catch (e) {
    console.warn("⚠️  serviceAccountKey.json not found in server root. Firebase Admin will fail to verify tokens.");
}

if (serviceAccount) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
} else {
    // Fallback for initialization if using default google credentials env var, generally not for local dev without setup
    // Doing a dummy init so app doesn't crash on require, but auth will fail
    try {
        admin.initializeApp();
    } catch (e) {
        console.log("Firebase admin init skipped or failed.");
    }
}

module.exports = admin;
