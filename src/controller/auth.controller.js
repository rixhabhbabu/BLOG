import userModel from '../models/user.model.js'
import wrapAsync from '../utils/wrapAsync.js'
import uploadToCloudinary from '../utils/uploadToCloudinary.js'
import bcrypt from 'bcryptjs'
import generateOTP from '../utils/generateOTP.js'
import transporter from '../config/nodemailer.config.js'
import crypto from 'crypto'
import ejs from 'ejs'
import path from 'path'
import { fileURLToPath } from 'url'

const controllerDir = path.dirname(fileURLToPath(import.meta.url))
const otpEmailTemplatePath = path.resolve(controllerDir, '../../views/emails/password-reset-otp.ejs')

export const verifyPasswordResetOTP = wrapAsync(async function(req, res) {

    const { email, otp } = req.body

    if (!email?.trim() || !otp?.trim()) {
        req.flash('error', 'Email and OTP are required')
        return res.redirect('/forgot-password')
    }

    const user = await userModel.findOne({
        email: email.trim().toLowerCase()
    }).select('+resetPasswordOTP +resetPasswordOTPExpires')

    if (!user || !user.resetPasswordOTP) {
        req.flash('error', 'Invalid or expired OTP')
        return res.redirect('/forgot-password')
    }

    if (user.resetPasswordOTPExpires < new Date()) {
        user.resetPasswordOTP = undefined
        user.resetPasswordOTPExpires = undefined
        await user.save()

        req.flash('error', 'OTP has expired. Please request a new one.')
        return res.redirect('/forgot-password')
    }

    const hashedOTP = crypto
        .createHash('sha256')
        .update(otp.trim())
        .digest('hex')

    if (hashedOTP !== user.resetPasswordOTP) {
        req.flash('error', 'Invalid OTP')
        return res.redirect('/forgot-password')
    }

    // OTP verified: allow password reset for this user
    req.session.resetPasswordUserId = user._id.toString()

    user.resetPasswordOTP = undefined
    user.resetPasswordOTPExpires = undefined
    await user.save()

    req.flash('success', 'OTP verified successfully')
    return res.redirect('/reset-password')
})

export const resetPassword = wrapAsync(async function(req, res) {

    const { newPassword, confirmPassword } = req.body

    if (!newPassword || !confirmPassword) {
        req.flash('error', 'All fields are required')
        return res.redirect('/reset-password')
    }

    if (newPassword !== confirmPassword) {
        req.flash('error', 'Passwords do not match')
        return res.redirect('/reset-password')
    }

    if (newPassword.length < 8) {
        req.flash('error', 'Password must be at least 8 characters')
        return res.redirect('/reset-password')
    }

    const userId = req.session.resetPasswordUserId

    if (!userId) {
        req.flash('error', 'Please verify your OTP first')
        return res.redirect('/forgot-password')
    }

    const user = await userModel.findById(userId)

    if (!user) {
        throw new ApiError(404, 'User not found')
    }

    user.password = newPassword

    // Clear OTP reset session
    delete req.session.resetPasswordUserId

    await user.save()

    req.flash('success', 'Password reset successfully! Please login.')
    return res.redirect('/login')
})

export const renderRegisterForm = function(req,res){
    res.render('auth/register.ejs')
}

export const renderLoginForm = function(req,res){
    res.render('auth/login.ejs')
}

export const register = wrapAsync(async function (req,res,next) {
    const { name, email, username, password } = req.body
    if (!name?.trim() || !email?.trim() || !username?.trim() || !password) {
        req.flash('error', 'Name, email, username and password are required.')
        return res.redirect('/register')
    }

    const profile = {}
    if (req.file) {
        const cloudinaryResult = await uploadToCloudinary(req.file.buffer)
        profile.secure_url = cloudinaryResult.secure_url
        profile.public_id = cloudinaryResult.public_id
    }

    const User = new userModel({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        username: username.trim().toLowerCase(),
        password,
        ...(req.file ? { profile } : {})
    })
    await User.save()
    req.session.regenerate((err) => {
    if (err) return next(err)

    req.session.userId = User._id
    req.flash('success', 'User Register successful!')
    res.redirect('/blogs')
})
})
export const login = wrapAsync(async function(req,res,next){
    const { identifier, password } = req.body
    if (!identifier?.trim() || !password) {
        req.flash('error', 'Username/email and password are required.')
        return res.redirect('/login')
    }

    const normalizedIdentifier = identifier.trim().toLowerCase()
    const User = await userModel.findOne({
        $or: [{ username: normalizedIdentifier }, { email: normalizedIdentifier }]
    }).select('+password')
    if(!User){
        req.flash('error', 'Account not found. Please check your details or create an account.')
        return res.redirect('/login')
    }
    const CorrectPassword = await User.isValidPassword(password)
    if(!CorrectPassword){
        req.flash('error',"Incorrect Password")
        return res.redirect('/login')
    }
    const requestedPath = req.session.returnTo
    const commentDraft = req.session.commentDraft
    const redirectPath = requestedPath?.startsWith('/') && !requestedPath.startsWith('//')
        ? requestedPath
        : '/blogs'

    req.session.regenerate((err) => {
    if (err) return next(err)

    req.session.userId = User._id
    if (commentDraft) req.session.commentDraft = commentDraft
    req.flash('success', 'Login successful!')
    res.redirect(redirectPath)
})
})

export const logout = function(req,res,next){
    req.session.destroy((err)=>{
        if(err) return next(err)
        res.clearCookie('connect.sid')
        return res.redirect('/blogs')
    })
}

export const renderProfile = wrapAsync(async function(req, res) {
    const user = await userModel.findById(req.session.userId)

    if (!user) {
        throw new ApiError(404, 'User not found')
    }

    res.render('auth/profile.ejs', { user })
})

export const updateProfile = wrapAsync(async function(req, res) {

    const { name, username, email } = req.body

    if (!name?.trim() || !username?.trim() || !email?.trim()) {
        req.flash('error', 'All fields are required')
        return res.redirect('/profile')
    }

    const user = await userModel.findById(req.session.userId)

    if (!user) {
        throw new ApiError(404, 'User not found')
    }

    const normalizedUsername = username.trim().toLowerCase()
    const normalizedEmail = email.trim().toLowerCase()

    const existingUser = await userModel.findOne({
        $or: [
            { username: normalizedUsername },
            { email: normalizedEmail }
        ],
        _id: { $ne: user._id }
    })

    if (existingUser) {
        req.flash('error', 'Username or email already exists')
        return res.redirect('/profile')
    }

    let oldPublicId

    if (req.file) {
        const result = await uploadToCloudinary(req.file.buffer)

        oldPublicId = user.profile?.public_id

        user.profile = {
            secure_url: result.secure_url,
            public_id: result.public_id
        }
    }

    user.name = name.trim()
    user.username = normalizedUsername
    user.email = normalizedEmail

    await user.save()

    if (oldPublicId) {
        try {
            await cloudinary.uploader.destroy(oldPublicId)
        } catch (error) {
            console.error('Old profile image deletion failed:', error)
        }
    }

    req.flash('success', 'Profile updated successfully!')
    return res.redirect('/profile')
})


export const changePassword = wrapAsync(async function(req, res) {

    const { currentPassword, newPassword, confirmPassword } = req.body

    if (!currentPassword || !newPassword || !confirmPassword) {
        req.flash('error', 'All fields are required')
        return res.redirect('/profile')
    }

    if (newPassword !== confirmPassword) {
        req.flash('error', 'New password and confirm password do not match')
        return res.redirect('/profile')
    }

    if (newPassword.length < 8) {
        req.flash('error', 'Password must be at least 8 characters')
        return res.redirect('/profile')
    }

    const user = await userModel
        .findById(req.session.userId)
        .select('+password')

    if (!user) {
        throw new ApiError(404, 'User not found')
    }

    const isPasswordCorrect = await bcrypt.compare(
        currentPassword,
        user.password
    )

    if (!isPasswordCorrect) {
        req.flash('error', 'Current password is incorrect')
        return res.redirect('/profile')
    }

    user.password = newPassword
    await user.save()

    req.flash('success', 'Password changed successfully!')
    return res.redirect('/profile')
})


export const sendPasswordResetOTP = wrapAsync(async function(req, res) {

    const { email } = req.body

    if (!email?.trim()) {
        req.flash('error', 'Email is required')
        return res.redirect('/forgot-password')
    }

    const user = await userModel.findOne({
        email: email.trim().toLowerCase()
    })

    // Account exists or not, same response
    if (user) {

        const { otp, hashedOTP } = generateOTP()

        user.resetPasswordOTP = hashedOTP

        user.resetPasswordOTPExpires = new Date(
            Date.now() + 10 * 60 * 1000
        )

        await user.save()

        const html = await ejs.renderFile(otpEmailTemplatePath, {
            name: user.name,
            otp
        })

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: 'Password Reset OTP',
            text: `Hi ${user.name}, your password reset OTP is ${otp}. It is valid for 10 minutes.`,
            html
        })
    }

    req.flash(
        'success',
        'If your email is registered, you will receive an OTP shortly.'
    )

    return res.redirect('/forgot-password')
})


export const renderForgotPasswordForm = function(req, res) {
    res.render('auth/forgot-password.ejs')
}

export const renderResetPasswordForm = function(req, res) {

    if (!req.session.resetPasswordUserId) {
        req.flash('error', 'Please verify your OTP first')
        return res.redirect('/forgot-password')
    }

    res.render('auth/reset-password.ejs')
}
