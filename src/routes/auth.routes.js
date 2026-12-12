
import { Router } from 'express'
import upload from '../middleware/upload.js'

import {
    loginLimiter,
    otpRequestLimiter,
    otpVerifyLimiter,
    accountDeletionLimiter
} from '../middleware/rateLimiter.js'

import {
    register,
    resetPassword,
    renderForgotPasswordForm,
    renderResetPasswordForm,
    verifyPasswordResetOTP,
    sendPasswordResetOTP,
    renderRegisterForm,
    renderLoginForm,
    login,
    logout,
    renderProfile,
    updateProfile,
    changePassword,
    deleteAccount
} from '../controller/auth.controller.js'

import isLoggedIn from '../middleware/isLoggedIn.js'
import isResetPasswordVerified from '../middleware/isResetPasswordVerifies.js'
import { csrfSynchronisedProtection } from '../middleware/csrf.js'

import {
    registerValidator,
    loginValidator,
    forgotPasswordValidator,
    otpValidator,
    resetPasswordValidator,
    changePasswordValidator,
    profileValidator,
    accountDeletionValidator
} from '../middleware/validators/auth.validator.js'

import validateRequest from '../middleware/validateRequest.js'

const authRouter = Router({ mergeParams: true })

// Register
authRouter.get('/register', renderRegisterForm)

authRouter.post(
    '/register',
    upload.single('image'),
    csrfSynchronisedProtection,
    registerValidator,
    validateRequest,
    register
)

// Login
authRouter.get('/login', renderLoginForm)

authRouter.post(
    '/login',
    loginLimiter,
    loginValidator,
    validateRequest,
    login
)


authRouter.post('/logout', logout)

// Profile
authRouter.get('/profile', isLoggedIn, renderProfile)

authRouter.patch(
    '/profile',
    isLoggedIn,
    upload.single('image'),
    csrfSynchronisedProtection,
    profileValidator,
    validateRequest,
    updateProfile
)

// Change Password
authRouter.patch(
    '/profile/password',
    isLoggedIn,
    changePasswordValidator,
    validateRequest,
    changePassword
)

// Delete only the account belonging to the authenticated session.
authRouter.delete(
    '/account',
    isLoggedIn,
    accountDeletionLimiter,
    accountDeletionValidator,
    validateRequest,
    deleteAccount
)

// Forgot Password
authRouter.get('/forgot-password', renderForgotPasswordForm)

authRouter.post(
    '/forgot-password',
    otpRequestLimiter,
    forgotPasswordValidator,
    validateRequest,
    sendPasswordResetOTP
)

// Verify OTP
authRouter.post(
    '/verify-otp',
    otpVerifyLimiter,
    otpValidator,
    validateRequest,
    verifyPasswordResetOTP
)

// Reset Password
authRouter.get('/reset-password', renderResetPasswordForm)

authRouter.post(
    '/reset-password',
    isResetPasswordVerified,
    resetPasswordValidator,
    validateRequest,
    resetPassword
)

export default authRouter
