# Tradelock OS - Business Owner's Guide (Handover)

Welcome to the **Tradelock OS** business handover document. This guide is designed to provide you with a high-level overview of the system's core features, how to manage user data, scale integrations, and understand the authentication flow. This will ensure you are ready to operate and scale the platform.

## Overview: The "Discipline Engine"

At the heart of Tradelock OS is the **Discipline Engine**. Unlike standard trading journals that only focus on PnL (Profit and Loss), this engine actively attempts to protect traders from their own psychological pitfalls.

**How it works:**
*   **Pre-Session Protocol**: Before taking any trades, users are forced into a strict protocol checklist (e.g., confirming their physical state, market conditions, and trading plan).
*   **Strict Mode**: If the user has not completed their daily protocol, the UI locks them out of inputting trades and prompts them to complete their routine. 
*   **Rule Enforcement**: The system checks individual trades against the user's customized rules (such as max daily loss, daily trade limits, or trading outside allowed time blocks). It actively flags violations to keep users accountable.

This psychological friction is the primary value proposition of Tradelock OS, differentiating it from competitor analytics dashboards.

## Management: Viewing User Feedback

User feedback, feature requests, and bug reports submitted through the application are stored securely in the database.

**How to access:**
1. Log in to your **MongoDB Atlas** dashboard.
2. Navigate to your project cluster and open the **Collections** view.
3. Look for the `feedbacks` (or similar) collection in your database.
4. Here, you can view documents containing the user's ID, the type of feedback (bug, feature request, general), their message, and the submission timestamp.

*Recommendation: You can eventually build an admin dashboard to visualize this data without needing to enter the database directly.*

## Scaling: Adding New Broker Templates

Tradelock OS supports importing trades via CSV. Since every broker formats their CSV differently, the system relies on predefined templates to normalize the data.

**How to add a new broker:**
1. Open the project in a code editor and locate the `brokerTemplates.js` file (typically found in `client/src/utils/` or similar).
2. You will see existing configurations for interfaces like IBKR, Binance, etc.
3. To add a new broker, create a new object key matching the broker's name.
4. Define the necessary data mappings. You must map the CSV's column headers (e.g., 'Date/Time', 'Quantity', 'Price') to Tradelock's standard fields (`date`, `size`, `price`, `ticker`, `side`).
5. You can also utilize the "Smart Normalization" functions available within the file to handle specific date formatting quirks or to standardize buy/sell terminology to LONG/SHORT.

## Authentication System

The application uses **Firebase Authentication** to provide a seamless and secure login experience.

**Key auth features:**
*   **Google Login**: Users can sign up and log in with a single click using their Google accounts.
*   **Email/Password**: Standard email registration is also supported.
*   **Security**: Firebase handles password hashing, secure token generation, and account recovery (forgot password emails), significantly reducing security liability.
*   **Database Sync**: When a user logs in via Firebase for the first time, a corresponding user record is automatically generated in your MongoDB database to store their app-specific data (trading rules, preferences, subscription status).

All authentication settings, authorized domains, and user management can be handled directly from the **Firebase Console**.

## Assets

*   **Verified Domain**: The domain `tradelockos.com` is officially verified on Resend, allowing for professional, branded email delivery (e.g., automated alerts, feedback receipts) directly from the application.

## Operations

*   **Support Channel**: Users can reach out directly to `support@tradelockos.com`. All inbound messages sent to this address are automatically forwarded to the master Gmail account (`graphicgarb69@gmail.com`) via Namecheap's domain configuration.
*   **No Overhead**: This professional email infrastructure operates at $0/month. Outbound delivery leverages Resend's generous free tier, while inbound routing utilizes Namecheap's free email forwarding service.
