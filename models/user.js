import mongoose, { Schema } from "mongoose";
import passportLocalMongoose from 'passport-local-mongoose'
const userSchema = new Schema({
    email: {
        type: String,
        unique: true,
        require: true
    },
    role: {
        type: String,
        enum: ['user', 'host', 'admin'],
        default: 'user'
    },
    phone: Number,
    profileImage: {
        type: String,
        default: 'https://via.placeholder.com/150'
    }
}, {
    timestamps: true
});
userSchema.plugin(passportLocalMongoose)
const User = mongoose.model('User', userSchema)
export default User;