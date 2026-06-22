# Tradelock OS - Installation Guide

This guide covers the complete process for setting up Tradelock OS locally. Please follow the steps carefully to ensure a smooth installation.

## System Requirements
Before starting, ensure you have the following installed and set up:
- **Node.js**: v20.x (LTS recommended)
- **NPM**: Node Package Manager (comes with Node.js)
- **Database**: A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account (or a local MongoDB instance)

## Step-by-Step Local Setup

### 1. Clone the Repository
Open your terminal and clone the project:
```bash
git clone <repository-url>
cd tradelock
```

### 2. The 'Double Install'
Tradelock OS has both a backend server and a React frontend. You need to install dependencies for both.

First, install the backend dependencies in the root directory:
```bash
npm install
```

Then, navigate to the client folder and install the frontend dependencies:
```bash
cd client
npm install
cd ..
```

### 3. Environment Variables (.env Files)
You will need to create two environment configuration files—one for the backend and one for the frontend.

**Server `.env`**
Create a `.env` file in the root `tradelock` directory (`tradelock/.env`) and add:
```env
PORT=5000
MONGODB_URI=<your-mongodb-connection-string>
FRONTEND_URL=http://localhost:5173
```

**Client `.env`**
Create a `.env` file in the `client` directory (`tradelock/client/.env`) and add:
```env
VITE_API_URL=http://localhost:5000/api
VITE_FIREBASE_API_KEY=<your-firebase-api-key>
VITE_FIREBASE_AUTH_DOMAIN=<your-firebase-auth-domain>
VITE_FIREBASE_PROJECT_ID=<your-firebase-project-id>
VITE_VERCEL_ENV=development
```

## The 'Handshake' Guide (Firebase Connection)
To connect your specific Firebase project to the local code for authentication, you need the Firebase CLI. This ensures your local environment correctly talks to Firebase.

1. **Install Firebase CLI globally** (if you haven't already):
   ```bash
   npm install -g firebase-tools
   ```
2. **Login to Firebase**:
   ```bash
   firebase login
   ```
   Follow the prompts in your browser to authenticate with the Google account associated with your Firebase project.
3. **Select your Project**:
   ```bash
   firebase use --add
   ```
   Select your Tradelock OS Firebase project from the list. This establishes the "handshake" between your local environment and Firebase services.

## Troubleshooting

### CORS Blocking Login
**Symptoms**: When trying to log in or fetch data, nothing happens, and you see a CORS (Cross-Origin Resource Sharing) error in the browser console.
**Solution**: Double-check the `FRONTEND_URL` in your server's root `.env` file. It must exactly match the URL where your local frontend is running. For local development, this is typically `http://localhost:5173`. Make sure there is **no trailing slash** at the end of the URL.

### Charts Don't Show
**Symptoms**: The dashboard loads correctly, but the equity curve and specific daily charts are completely empty or missing data points.
**Solution**: This is typically caused by trade date formatting logic. Verify that imported trades have properly formatted dates. If the dates do not match up with the offset/timezone expectations in `Calendar.jsx` or the Import Modal logic, they will be ignored or misplaced. Ensure your CSV imports are mapping dates explicitly to standard formats.
