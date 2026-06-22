const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Blog = require('./models/Blog');

// Load environment variables (to get MONGO_URI)
dotenv.config();

const initialPosts = [
    {
        title: 'Why Your Brain Won\'t Let You Stop: The Science of the Kill Switch',
        slug: 'science-of-the-kill-switch',
        excerpt: 'Discover why willpower fails after a trading loss and how physical friction can save your account.',
        category: 'Psychology',
        coverImage: 'https://images.unsplash.com/photo-1611974715853-2b8ef9dc36d3?q=80&w=2070',
        content: `
            <h2>The Anatomy of a Tilt</h2>
            <p>We've all been there. You take a paper cut loss, and instead of walking away, your brain shifts into overdrive. Logic leaves the room, replaced by an overwhelming urge to "make it back." This isn't a lack of discipline; it's neuroscience.</p>
            
            <h3>The Amygdala Hijack</h3>
            <p>When you experience a sudden loss, your brain's fear center (the amygdala) activates. It perceives the financial loss as a physical threat, flooding your system with cortisol and adrenaline. The prefrontal cortex—the part of your brain responsible for logic, risk assessment, and following your trading plan—is literally shut down.</p>
            
            <blockquote>
                "You cannot out-willpower an amygdala hijack. By the time you realize you're tilting, the biochemical cascade has already taken control."
            </blockquote>

            <h2>Why Traditional "Discipline" Fails</h2>
            <p>Most trading gurus tell you to "just stick to your plan." But trying to use logic when your logical brain is offline is like trying to put out a fire with gasoline. This is why sticky notes on your monitor or "promises" to yourself fail time and time again.</p>

            <h2>The Power of Physical Friction</h2>
            <p>The only way to survive an amygdala hijack is to introduce <strong>physical friction</strong> before the event occurs. This is the core philosophy behind the Tradelock OS Kill Switch.</p>
            
            <ul>
                <li><strong>Pre-Commitment:</strong> You set your max daily loss <em>before</em> the session starts, while your prefrontal cortex is fully active and rational.</li>
                <li><strong>Inflexible Boundaries:</strong> When the limit is hit, the system locks you out. No passwords, no overrides.</li>
                <li><strong>Forced Cooling Period:</strong> The lockout provides the necessary time for cortisol levels to drop and your prefrontal cortex to come back online.</li>
            </ul>

            <h3>Conclusion</h3>
            <p>Stop trying to fight your own biology. Accept that in the heat of a loss, your brain will betray you. Build systems that protect you from yourself, and watch your consistency skyrocket.</p>
        `
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB Connected for Seeding');

        // Clear existing posts to prevent duplicates during testing
        await Blog.deleteMany({});
        console.log('🗑️ Existing blog posts cleared.');

        // Insert the new posts
        await Blog.insertMany(initialPosts);
        console.log('🌱 Blog posts seeded successfully!');
        
        console.log('\n======================================================');
        console.log('🔔 REMINDER: You added new blog posts!');
        console.log('Do not forget to update client/public/sitemap.xml to include the new URLs.');
        console.log('======================================================\n');

        process.exit();
    } catch (error) {
        console.error('❌ Error seeding data:', error);
        process.exit(1);
    }
};

seedDB();
