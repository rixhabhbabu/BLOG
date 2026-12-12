
import { body } from 'express-validator'

// Register Validation
export const registerValidator = [
    body('name')
        .isString().withMessage('Name must be text').bail()
        .trim()
        .notEmpty().withMessage('Name is required').bail()
        .isLength({ max: 120 })
        .withMessage('Name must be 120 characters or fewer'),

    body('username')
        .isString().withMessage('Username must be text').bail()
        .trim()
        .toLowerCase()
        .isLength({ min: 3, max: 20 })
        .withMessage('Username must be 3 to 20 characters'),

    body('email')
        .isString().withMessage('Email must be text').bail()
        .trim()
        .normalizeEmail()
        .isEmail()
        .withMessage('Please enter a valid email'),

    body('password')
        .isString().withMessage('Password must be text').bail()
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters'),

    body('confirmPassword')
        .isString().withMessage('Password confirmation must be text').bail()
        .custom((value, { req }) => value === req.body.password)
        .withMessage('Passwords do not match')
]

// Login Validation
export const loginValidator = [
    body('identifier')
        .isString().withMessage('Email or username must be text').bail()
        .trim()
        .notEmpty()
        .withMessage('Email or username is required'),

    body('password')
        .isString().withMessage('Password must be text').bail()
        .notEmpty()
        .withMessage('Password is required')
]

// Forgot Password Validation
export const forgotPasswordValidator = [
    body('email')
        .isString().withMessage('Email must be text').bail()
        .trim()
        .normalizeEmail()
        .isEmail()
        .withMessage('Please enter a valid email')
]

// OTP Verification
export const otpValidator = [
    body('email')
        .isString().withMessage('Email must be text').bail()
        .trim()
        .normalizeEmail()
        .isEmail()
        .withMessage('Please enter a valid email'),

    body('otp')
        .isString().withMessage('OTP must be text').bail()
        .trim()
        .matches(/^\d{6}$/)
        .withMessage('Please enter a valid 6-digit OTP')
]

// Reset Password Validation
export const resetPasswordValidator = [
    body('newPassword')
        .isString().withMessage('Password must be text').bail()
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters'),

    body('confirmPassword')
        .isString().withMessage('Password confirmation must be text').bail()
        .custom((value, { req }) => value === req.body.newPassword)
        .withMessage('Passwords do not match')
]

// Change Password Validation
export const changePasswordValidator = [
    body('currentPassword')
        .isString().withMessage('Current password must be text').bail()
        .notEmpty()
        .withMessage('Current password is required'),

    body('newPassword')
        .isString().withMessage('New password must be text').bail()
        .isLength({ min: 8 })
        .withMessage('New password must be at least 8 characters'),

    body('confirmPassword')
        .isString().withMessage('Password confirmation must be text').bail()
        .custom((value, { req }) => value === req.body.newPassword)
        .withMessage('Passwords do not match')
]

// Profile Update Validation
export const profileValidator = [
    body('name')
        .isString().withMessage('Name must be text').bail()
        .trim()
        .notEmpty()
        .withMessage('Name is required'),

    body('username')
        .isString().withMessage('Username must be text').bail()
        .trim()
        .toLowerCase()
        .isLength({ min: 3, max: 20 })
        .withMessage('Username must be 3 to 20 characters'),

    body('email')
        .isString().withMessage('Email must be text').bail()
        .trim()
        .normalizeEmail()
        .isEmail()
        .withMessage('Please enter a valid email')
]

// Permanent account deletion confirmation
export const accountDeletionValidator = [
    body('currentPassword')
        .isString().withMessage('Current password must be text').bail()
        .notEmpty()
        .withMessage('Enter your current password to delete your account'),

    body('confirmDeletion')
        .equals('yes')
        .withMessage('Confirm that you understand this deletion is permanent')
]
