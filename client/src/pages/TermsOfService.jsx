import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../components/Logo';
import { ArrowLeft } from 'lucide-react';

const TermsOfService = () => {
    return (
        <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-emerald-500/30 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-12">
                    <Logo size="md" />
                    <Link to="/" className="flex items-center text-slate-400 hover:text-white transition-colors text-sm font-medium">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Home
                    </Link>
                </div>

                {/* Content */}
                <div className="bg-slate-900 border border-white/5 rounded-3xl p-8 md:p-12 mb-12">
                    <h1 className="text-3xl md:text-5xl font-bold mb-8 bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-500">
                        Terms of Service
                    </h1>

                    <div className="space-y-6 text-slate-300 leading-relaxed">
                        <p className="text-sm text-slate-500 mb-8">Last Updated: February 2026</p>

                        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl mb-8">
                            <p className="text-emerald-400 font-medium">
                                Crucial Disclaimer: Tradelock OS is a journaling tool and does not provide financial advice. We are not responsible for any trading losses.
                            </p>
                        </div>

                        <h2 className="text-xl font-bold text-white mt-8 mb-4">1. Agreement to Terms</h2>
                        <p>
                            These Terms of Use constitute a legally binding agreement made between you, whether personally or on behalf of an entity ("you") and Tradelock OS ("we," "us" or "our"), concerning your access to and use of the Tradelock OS website as well as any other media form, media channel, mobile website or mobile application related, linked, or otherwise connected thereto (collectively, the "Site"). Used properly, these tools can assist you in your trading journey, but they are not a substitute for professional financial advice.
                        </p>

                        <h2 className="text-xl font-bold text-white mt-8 mb-4">2. Intellectual Property Rights</h2>
                        <p>
                            Unless otherwise indicated, the Site is our proprietary property and all source code, databases, functionality, software, website designs, audio, video, text, photographs, and graphics on the Site (collectively, the "Content") and the trademarks, service marks, and logos contained therein (the "Marks") are owned or controlled by us or licensed to us, and are protected by copyright and trademark laws.
                        </p>

                        <h2 className="text-xl font-bold text-white mt-8 mb-4">3. User Representations</h2>
                        <p>
                            By using the Site, you represent and warrant that: (1) all registration information you submit will be true, accurate, current, and complete; (2) you will maintain the accuracy of such information and promptly update such registration information as necessary; (3) you have the legal capacity and you agree to comply with these Terms of Use; (4) you are not a minor in the jurisdiction in which you reside.
                        </p>

                        <h2 className="text-xl font-bold text-white mt-8 mb-4">4. Prohibited Activities</h2>
                        <p>
                            You may not access or use the Site for any purpose other than that for which we make the Site available. The Site may not be used in connection with any commercial endeavors except those that are specifically endorsed or approved by us.
                        </p>

                        <h2 className="text-xl font-bold text-white mt-8 mb-4">5. Disclaimer</h2>
                        <p>
                            THE SITE IS PROVIDED ON AN AS-IS AND AS-AVAILABLE BASIS. YOU AGREE THAT YOUR USE OF THE SITE AND OUR SERVICES WILL BE AT YOUR SOLE RISK. TO THE FULLEST EXTENT PERMITTED BY LAW, WE DISCLAIM ALL WARRANTIES, EXPRESS OR IMPLIED, IN CONNECTION WITH THE SITE AND YOUR USE THEREOF.
                        </p>
                        <p className="mt-4">
                            TRADELOCK OS IS A TRADING JOURNAL AND ANALYTICS TOOL. WE DO NOT PROVIDE FINANCIAL ADVICE, INVESTMENT STRATEGIES, OR TRADING RECOMMENDATIONS. TRADING INVOLVES SIGNIFICANT RISK AND YOU MAY LOSE ALL OF YOUR CAPITAL. WE ARE NOT LIABLE FOR ANY LOSSES INCURRED WHILE USING OUR SOFTWARE.
                        </p>

                        <h2 className="text-xl font-bold text-white mt-8 mb-4">6. Contact Us</h2>
                        <p>
                            In order to resolve a complaint regarding the Site or to receive further information regarding use of the Site, please contact us at support@tradelock.os.
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <footer className="text-center text-slate-500 text-sm">
                    <p>&copy; 2026 Tradelock OS. All rights reserved.</p>
                </footer>
            </div>
        </div>
    );
};

export default TermsOfService;
