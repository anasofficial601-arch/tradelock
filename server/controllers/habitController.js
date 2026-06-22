const Habit = require('../models/Habit');

// @desc    Get all habits for the logged in user
// @route   GET /api/habits
// @access  Private
const getHabits = async (req, res) => {
    try {
        const habits = await Habit.find({ user: req.user.uid });
        res.status(200).json(habits);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new habit
// @route   POST /api/habits
// @access  Private
const createHabit = async (req, res) => {
    try {
        console.log("Create Habit Request Received");
        console.log("Body:", req.body);
        console.log("User:", req.user);

        // Only extract name and type from body. ignore everything else.
        const { name, type } = req.body;

        if (!name || !type) {
            return res.status(400).json({ message: 'Please add a name and type' });
        }

        // Explicitly use req.user.uid from the auth middleware
        // This ensures the habit is linked to the authenticated user, NOT what the client sends
        if (!req.user || !req.user.uid) {
            return res.status(401).json({ message: 'User not authenticated or UID missing' });
        }

        const habit = await Habit.create({
            name,
            type,
            user: req.user.uid
        });

        res.status(201).json(habit);
    } catch (error) {
        console.error("Create Habit Error:", error);
        res.status(400).json({ message: error.message });
    }
};

// @desc    Toggle habit completion status
// @route   PUT /api/habits/:id
// @access  Private
const toggleHabit = async (req, res) => {
    try {
        const { id } = req.params;
        // Ensure user owns the habit
        const habit = await Habit.findOne({ _id: id, user: req.user.uid });

        if (!habit) {
            return res.status(404).json({ message: 'Habit not found or not authorized' });
        }

        habit.completed = !habit.completed;
        await habit.save();

        res.status(200).json(habit);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete a habit
// @route   DELETE /api/habits/:id
// @access  Private
const deleteHabit = async (req, res) => {
    try {
        const habit = await Habit.findById(req.params.id);

        if (!habit) {
            return res.status(404).json({ message: 'Habit not found' });
        }

        // Check for user ownership
        if (habit.user !== req.user.uid) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        await habit.deleteOne();

        res.status(200).json({ id: req.params.id, message: 'Habit deleted' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = {
    getHabits,
    createHabit,
    toggleHabit,
    deleteHabit
};
