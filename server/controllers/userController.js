import { generateToken } from "../lib/utils.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import cloudinary from "../lib/cloudinary.js";

// Signup a new user
export const signup = async (req, res)=>{
    const { fullName, email, password, bio } = req.body;

    try {
        if (!fullName || !email || !password || !bio){
            return res.json({success: false, message: "Missing Details" })
        }
        const user = await User.findOne({email});

        if(user){
            return res.json({success: false, message: "Account already exists" })
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            fullName,
            email,
            password: hashedPassword,
            bio
        });


        const token = generateToken(newUser._id);
        res.json({ success: true, userData:newUser ,token,message: "Account created successfully" });

    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message:error.message });
    }
}




//controller to a login user
export const login = async (req, res)=>{
    try {
        const { email, password } = req.body;
const userData = await User.findOne({email});

 if (!userData) {
            return res.json({ success: false, message: "Invalid credentials" });
        }

const isPasswordCorrect = await bcrypt.compare(password, userData.password);

if (!isPasswordCorrect){
    return res.json({ success: false, message: "Invalid credentials" });
}

const token = generateToken(userData._id)

res.json({success: true, userData, token, message: "Login successful"})
} catch (error) {
     console.log(error.message);
        res.json({ success: false, message:error.message });

}

}


//controllertocheck ifuser is authenticated
export const checkAuth = (req, res)=>{
    res.json({ success: true, user: req.user});
}


//controllerto update user profile details
export const updateProfile = async (req, res)=>{
    try {
        const { fullName, bio } = req.body;
        const userId = req.user._id;

        // profilePic upload via multer
        const file = req.file; // uploaded file from upload.single("profilePic")
        let updatedUser;

        if (!file) {
            updatedUser = await User.findByIdAndUpdate(
                userId,
                { bio, fullName },
                { new: true }
            );
        } else {
            const uploadResult = await new Promise((resolve, reject) => {
                const uploadStream = cloudinary.uploader.upload_stream(
                    { resource_type: "image" },
                    (error, result) => {
                        if (error) return reject(error);
                        return resolve(result);
                    }
                );

                uploadStream.end(file.buffer);
            });

            updatedUser = await User.findByIdAndUpdate(
                userId,
                {
                    profilePic: uploadResult.secure_url,
                    bio,
                    fullName
                },
                { new: true }
            );
        }

        res.json({ success: true, user: updatedUser });

    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
};
