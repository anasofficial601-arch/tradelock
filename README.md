# Tradelock OS - Technical Guide

Welcome to the technical documentation for **Tradelock OS**, a comprehensive MERN Stack Trading Operating System designed to help traders maintain discipline, track performance, and analyze their trading behavior.

## Tech Stack

This project is built using modern, scalable technologies to ensure high performance and reliability:

*   **Frontend**: React (built with Vite for fast development features)
*   **Backend**: Node.js & Express.js
*   **Database**: MongoDB (Mongoose ODM)
*   **Authentication**: Firebase (Google OAuth & Email/Password login)
*   **Media Storage**: Cloudinary (used for storing user avatars and trade screenshots)

## Setup Instructions

Follow these steps to get the development environment running locally. the project is split into a `client` (frontend) and `server` (backend) directory.

### 1. Initial Setup
Clone the repository and install the root-level dependencies, then install both client and server dependencies.

```bash
# Install dependencies for both client and server
cd client
npm install

cd ../server
npm install
```

### 2. Environment Variables
You will need to create `.env` files in both the `client` and `server` directories before starting the application. Refer to the **Environment Variables** section below for the required keys.

### 3. Running the App
Start both the backend and frontend development servers.

```bash
# Terminal 1: Start the Backend Server
cd server
npm run dev

# Terminal 2: Start the Frontend Client
cd client
npm run dev
```

The frontend will typically be available at `http://localhost:5173` and the backend at `http://localhost:5000`.

## Environment Variables

For security reasons, actual keys are not included in the repository. You must acquire these keys from their respective services and add them to your local environment.

### Backend (`server/.env`)

| Variable | Description | Value |
| :--- | :--- | :--- |
| `PORT` | The port the server will run on (e.g., 5000) | `5000` |
| `MONGO_URI` | Your MongoDB connection string (Get this from MongoDB Atlas) | ` ` |
| `JWT_SECRET` | A secure random string used to sign JSON Web Tokens | ` ` |
| `CLOUDINARY_CLOUD_NAME` | Your Cloudinary Cloud Name (Get this from Cloudinary Dashboard) | ` ` |
| `CLOUDINARY_API_KEY` | Your Cloudinary API Key | ` ` |
| `CLOUDINARY_API_SECRET`| Your Cloudinary API Secret | ` ` |
| `CLIENT_URL` | The URL of your front-end application (e.g., `http://localhost:5173`) | `http://localhost:5173` |

### Frontend (`client/.env`)

*(Note: If using Vite, these may need to be prefixed with `VITE_`)*

| Variable | Description | Value |
| :--- | :--- | :--- |
| `VITE_API_URL` | The base URL for the backend API | `http://localhost:5000/api` |
| `VITE_FIREBASE_API_KEY`| Firebase Project API Key (Get from Firebase Console) | ` ` |
| `VITE_FIREBASE_AUTH_DOMAIN`| Firebase Auth Domain | ` ` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase Project ID | ` ` |
| `VITE_FIREBASE_STORAGE_BUCKET`| Firebase Storage Bucket | ` ` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID`| Firebase Messaging Sender ID | ` ` |
| `VITE_FIREBASE_APP_ID` | Firebase App ID | ` ` |
