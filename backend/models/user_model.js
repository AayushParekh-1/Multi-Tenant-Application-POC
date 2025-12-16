import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    userName: {
        type: String,
    },
    email: { 
        type: String,
        unique: true,
    },
    password: {
        type: String
    }
});

export default mongoose.model("User", userSchema)

// user independent of the tenants