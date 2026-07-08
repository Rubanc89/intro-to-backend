import { User } from "../models/user.model.js";

const registerUser = async (req, res) => {
    try{
        const { username, password, email } = req.body;

        // bsic validatio 

        if (!username || !password || !email) {
            return res.status(400).json({message: "Please provide username, password and email"});
        }

        // check if the user already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if(existingUser) {
            return res.status(400).json({message: "User already exists"});
        }

        // create a new user 
        const user = await User.create({
            username,
            email: email.toLowerCase(),
            password,
            loggedIn: false
        });

        return res.status(201).json({message: "User created successfully", user: {id: user.id, username: user.username, email: user.email}});

    } catch (error) {
        res.status(500).json({message: "Internal server error", error: error.message});
}
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Basic validation
        if (!email || !password) {
            return res.status(400).json({message: "Please provide email and password"});
        }

        // 2. Check if the user exists
        const user = await User.findOne({ email: email.toLowerCase() });
        if(!user) {
            return res.status(400).json({message: "User does not exist"});
        }

        // 3. Compare passwords correctly using bcrypt
        const isMatch = await user.comparePassword(password);
        if(!isMatch) {
            return res.status(400).json({message: "Invalid password"});
        }

        // 4. Update the loggedIn status
        user.loggedIn = true;
        await user.save();

        return res.status(200).json({message: "User logged in successfully", user: {id: user.id, username: user.username, email: user.email}});

    } catch (error) {
        res.status(500).json({message: "Internal server error", error: error.message});
    }
};

const logoutUser = async (req, res) => {
    try {
        const { email } = req.body;

        // 1. Check if email exists in req.body BEFORE using .toLowerCase()
        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(400).json({ message: "User not found" });
        }

        // 2. Moved OUTSIDE the if block so it actually runs on success
        return res.status(200).json({
            message: "User logged out successfully", 
            user: { id: user.id, username: user.username, email: user.email }
        });

    } catch (error) {
        // 3. Fixed double curly braces syntax error here
        return res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

export { registerUser, loginUser, logoutUser };