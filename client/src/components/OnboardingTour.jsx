import React, { useEffect } from 'react';
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import api from '../api';

const OnboardingTour = ({ user, isSessionUnlocked, onComplete, onUpdate }) => {
    useEffect(() => {
        console.log('Tutorial Check - Unlocked:', isSessionUnlocked, 'HasCompleted:', user?.hasCompletedTutorial);

        if (user?.hasCompletedTutorial === true) {
            return;
        }

        const isPro = user?.plan === 'pro';

        const handleTourEnd = async () => {
            // STRICT COMPLETION LOGIC:
            // Only mark complete if they have finished the UNLOCKED phase (Phase 2).
            if (!isSessionUnlocked) return;

            try {
                // 1. Backend Update
                await api.post('/users/complete-tutorial');

                // 2. Local State Update (Crucial: Stops tour from reappearing immediately)
                if (onUpdate) {
                    onUpdate({ hasCompletedTutorial: true });
                }
            } catch (err) {
                console.error("Failed to update tutorial status", err);
            }
        };

        // Phase 1: Locked State (The Gatekeeper)
        const lockedSteps = [
            {
                element: '#tour-modal-header',
                popover: {
                    title: 'The Gatekeeper',
                    description: 'Welcome to Tradelock. You are currently LOCKED OUT to prevent impulse trading.'
                }
            },
            {
                element: '#tour-modal-checklist',
                popover: {
                    title: 'The Discipline Check',
                    description: 'You must physically check these boxes to prove you are mentally prepared.'
                }
            },
            {
                element: '#tour-protocol-add',
                popover: {
                    title: 'Your Rules, Your Way',
                    description: "Click here to Add your own specific rules (e.g., 'No Crypto before 9 AM'). You can also click the text to Edit rules, or use the Trash icon to Delete ones that don't apply.",
                    side: "top"
                }
            },
            {
                element: '#tour-modal-signature',
                popover: {
                    title: 'The Contract',
                    description: 'Type the commitment phrase here. We force you to type it so you don\'t trade on autopilot.'
                }
            }
        ];

        // Phase 2: Unlocked State (The Dashboard)
        const unlockedSteps = [
            {
                element: '#tour-welcome',
                popover: {
                    title: 'Welcome to Tradelock',
                    description: 'Your disciplined trading journey starts here. Let us show you around.'
                }
            },
            {
                element: '#tour-protocol',
                popover: {
                    title: 'The Protocol',
                    description: 'The dashboard is now unlocked. You can review your daily checklist here anytime.'
                }
            },
            {
                element: '#tour-risk-gauge',
                popover: {
                    title: 'Your Health Bar',
                    description: isPro
                        ? 'Visualizes your Daily Loss Limit. Since you are Pro, the Kill Switch will automatically lock you out if this fills up.'
                        : 'Visualizes your Daily Loss Limit. This is a visual warning. Upgrade to Pro to enable the automatic Kill Switch.'
                }
            },
            {
                element: '#tour-trade-form',
                popover: {
                    title: 'Execution Terminal',
                    description: isPro
                        ? 'Log trades manually or import unlimited trades via CSV. Verify entries before executing.'
                        : 'Log trades manually or import via CSV (Limit: 50 trades/mo). Upgrade to Pro for unlimited imports.'
                }
            },
            {
                element: '#tour-nav-journal',
                popover: {
                    title: 'Trade History',
                    description: 'Your complete database of every trade executed. Search, filter, and review your historical performance here.',
                    side: "right"
                }
            },
            {
                element: '#tour-nav-calendar',
                popover: {
                    title: 'Performance Heatmap',
                    description: 'Visual consistency. See your green and red days at a glance and click to review daily details.'
                }
            },
            {
                element: '#tour-nav-notebook',
                popover: {
                    title: 'The Mindset Gym',
                    description: 'Grade your discipline (A-F) and track your mood. This is where you separate luck from skill.'
                }
            },
            {
                element: '#tour-nav-analytics',
                popover: {
                    title: 'Deep Dive Stats',
                    description: isPro
                        ? 'Analyze your Hourly Performance, Win Rate by Strategy, and Long vs Short bias.'
                        : 'Analyze your Hourly Performance. Upgrade to Pro to unlock Strategy and Directional analysis.'
                }
            },
            {
                element: '#tour-nav-settings',
                popover: {
                    title: 'Configuration',
                    description: 'Set your Max Daily Loss Limit, change currency, and manage your subscription.'
                }
            },
            {
                element: '#tour-nav-feedback',
                popover: {
                    title: 'We are here to help.',
                    description: 'Found a bug or have a suggestion? Use this button to talk directly to the developers.'
                }
            }
        ];

        const steps = !isSessionUnlocked ? lockedSteps : unlockedSteps;

        const driverObj = driver({
            showProgress: true,
            animate: true,
            allowClose: true,
            overlayClickDismiss: true,
            doneBtnText: !isSessionUnlocked ? 'Finish Part 1' : 'Start Trading',
            nextBtnText: 'Next',
            prevBtnText: 'Back',
            steps: steps,
            onDestroyed: async () => {
                await handleTourEnd();
                if (onComplete) onComplete();
            }
        });

        if (isSessionUnlocked && !user?.hasCompletedTutorial) {
            // PHASE 2 DELAY:
            // Give the dashboard charts 1500ms to mount and render fully before attaching the driver.
            const timer = setTimeout(() => {
                // Robust Check: Ensure DOM is ready and elements exist
                if (document.querySelector('#tour-stats-grid')) {
                    driverObj.drive();
                } else {
                    console.log("Tour Skipped: Dashboard elements not found after 1500ms");
                }
            }, 1500);

            return () => {
                clearTimeout(timer);
                driverObj.destroy();
            };
        } else if (!isSessionUnlocked) {
            // Phase 1: Start Immediately (Component mounted with Modal)
            driverObj.drive();
            return () => {
                driverObj.destroy();
            };
        }

    }, [isSessionUnlocked, user?.hasCompletedTutorial]); // Re-run effect when unlock status changes

    return null;
};

export default OnboardingTour;
