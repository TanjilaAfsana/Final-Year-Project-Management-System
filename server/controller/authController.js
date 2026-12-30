
import { asyncHandler } from "../middlewares/asyncHandler.js";
import ErrorHandler from "../middlewares/error.js";
import {User} from "../models/user.js"
import { generateToken } from "../utils/generateToken.js";
import { generateForgotPasswordEmailTemplate } from "../utils/emailTemplates.js";
import crypto from "crypto";
import { sendEmail } from "../services/emailService.js";
// Register user

export const registerUser = asyncHandler(async(req,res,next)=> {
    const {name,email,password,role} = req.body;

    if(!name|| !email || !password || !role){
        return next (new ErrorHandler("Please provide all required fields",400))
    }

    let user = await  User.findOne({email});

    if(user){
        return next(new ErrorHandler("user already exists",400));
    }

    user = new User({name,email,password,role});
    await user.save();
   generateToken(user,201,"user registered successfully", res)

});

export const login = asyncHandler(async(req,res,next) => {
    const {email,password,role} = req.body
    if(!email || !password || !role){
        return next(new ErrorHandler("Please provide all required fields",400))
    }

    const user = await User.findOne({email,role}).select("password")
    if(!user){
        return next(new ErrorHandler("Invalid email,password or role",401))
    }

    const isPasswordMatched = await user.comparePassword(password);
    if(!isPasswordMatched){
        return next(new ErrorHandler("Invalid email,password or role",401))
    }

    generateToken(user,200,"Logged in successfully",res);
});

export const logout = asyncHandler(async(req,res,next) => {
    res.status(200).cookie("token","",{
        expires: new Date(
            Date.now() ),

        httpOnly: true,
    }).json ({
        success: true,
        message:"Logged out successfully"
    })
})

export const getUser= asyncHandler(async(req,res,next) => {
    const user = req.user;
    res.status(200).json({
        success:true,
        user,
    })
})

// chat gpt theke forgot password code ta nicchi

export const forgotPassword = asyncHandler(async (req, res, next) => {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
        return next(new ErrorHandler("User not found with this email", 404));
    }

    const resetToken = user.getResetPasswordToken();
    await user.save({ validateBeforeSave: false });

    const resetPasswordUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    const message = generateForgotPasswordEmailTemplate(resetPasswordUrl);

    try {
        await sendEmail({
            to: user.email,
            subject: "FYP SYSTEM - 🔐Password Reset Request",
            message,
        });

        res.status(200).json({
            success: true,
            message: `Email sent to ${user.email} successfully`,
        });
    } catch (error) {
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save({ validateBeforeSave: false });
        return next(new ErrorHandler(error.message || "Cannot send email", 500));
    }
});


// chat gpt theke change password bosacchi

export const changePassword = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.user._id).select("+password");

    const isPasswordMatched = await user.comparePassword(req.body.currentPassword);

    if (!isPasswordMatched) {
        return next(new ErrorHandler("Current password is incorrect", 400));
    }

    if (!req.body.newPassword || !req.body.confirmPassword) {
        return next(new ErrorHandler("Please provide all required fields", 400));
    }

    if (req.body.newPassword !== req.body.confirmPassword) {
        return next(new ErrorHandler("Password and confirm password do not match", 400));
    }

    user.password = req.body.newPassword;
    await user.save();

    res.status(200).json({
        success: true,
        message: "Password changed successfully",
    });
});
// ei porjonto chat gpt

export const resetPassword = asyncHandler(async(req,res,next) => {
    const {token} = req.params;
    const resetPasswordToken = crypto.createHash("sha256").update(token).digest("hex")

    const user = await User.findOne({
        resetPasswordToken,
        resetPasswordExpire: {$gt: Date.now()}
    });

    if(!user){
        return next (new ErrorHandler("invalid or expired password reset token", 400));
    }
    if(!req.body.password || !req.body.confirmPassword){

        return next(new ErrorHandler("Please Provide all required field", 400))

    }

    if(req.body.password !== req.body.confirmPassword){
        return next(new ErrorHandler("Password and confirm password do not match", 400))

    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    generateToken(user,200,"Password reset successful",res);
})
    

