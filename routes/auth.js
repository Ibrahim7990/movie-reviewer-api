import express from 'express';
import User from '../models/user.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const router = express.Router();

router.post('/register', async (req, res) => {
    try {

        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Please fill in all fields.' });
        }
        //check if the user is already in the database
        const user_db = await User.findOne({ email: req.body.email });

        if (user_db) {
            return res.status(400).json({ message: 'User already exists.' });
        }
        // hashed password
        const hashed_password = await bcrypt.hash(req.body.password, 10);
        // create a new user
        const new_user = new User({
            name: req.body.name,
            email: req.body.email,
            password: hashed_password
        });

        await new_user.save();
        res.status(201).json({ message: 'User created successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Server error.' });
    }
});

router.post('/login', async (req, res) => {
    try {

        const user_db = await User.findOne({ email: req.body.email });

        if (!user_db) {
            return res.status(400).json({ message: 'User does not exist.' });
        }
        //match the password
        const isMatch = await bcrypt.compare(req.body.password, user_db.password);

        if (!isMatch) {
            return res.status(400).json({ message: "Incorrect Password" });
        }
        const token = jwt.sign({ id: user_db._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.status(200).json({ message: 'Login successful.', token });

    } catch (error) {
        res.status(500).json({ message: 'Server error.' });
    }
})

export default router