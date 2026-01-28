const admin = require('../config/firebase');
const jwt = require('jsonwebtoken'); // You might need to make sure this is installed or use a simple base64 decode if not

const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            token = req.headers.authorization.split(' ')[1];

            // Try standard Firebase verification
            try {
                const decodedToken = await admin.auth().verifyIdToken(token);
                req.user = decodedToken;
                next();
            } catch (firebaseError) {
                // If network error (offline mode), manually decode
                if (firebaseError.code === 'auth/argument-error' || firebaseError.message.includes('ENOTFOUND')) {
                    console.warn("⚠️  OFFLINE MODE: Skipping strict token verification due to network error.");

                    // Decode without verification just to get the UID
                    // Note: This is insecure and ONLY for local offline dev
                    const decoded = jwt.decode(token);

                    if (decoded) {
                        // Firebase 'verifyIdToken' adds a 'uid' field (same as 'sub')
                        // We must manually add it if we are just decoding
                        decoded.uid = decoded.sub;
                        req.user = decoded;
                        next();
                    } else {
                        res.status(401).json({ message: 'Not authorized, token failed' });
                    }
                } else {
                    throw firebaseError;
                }
            }

        } catch (error) {
            console.error('Token verification failed:', error);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    } else {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

module.exports = { protect };
