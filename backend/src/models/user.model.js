import mongoose, { Schema } from "mongoose";
import bcrypt from "bcryptjs";


const userSchema = new Schema(

    {
        username: {
            type:String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,  // remove whitespace
            minlength: [1, "Username must be at least 3 characters long"], 
            maxlength: [30, "Username must be at most 20 characters long"]
        },

            password: {
                type: String,
                required: true,
                minlength: [6, "Password must be at least 6 characters long"],
                maxlength: [100, "Password must be at most 100 characters long"]
            },

            email:{
                type: String,
                required: true,
                unique: true,
                lowercase: true,
                trim: true,
                match: [/\S+@\S+\.\S+/, "Please use a valid email address"]
            }

    },

            {
              timestamps: true
            }
        )

      // before saving any password we need to hash it using bcryptjs
userSchema.pre("save", async function () {
    // If password hasn't changed, just exit the function early
    if (!this.isModified("password")) return; 
    
    try {
        this.password = await bcrypt.hash(this.password, 10);
    } catch (err) {
        throw err; // Mongoose will catch this error automatically
    }
});

// compare the password entered by the user with the hashed password in the database
userSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
}
export const User = mongoose.model("User", userSchema);
