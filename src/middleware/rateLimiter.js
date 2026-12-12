import { rateLimit } from 'express-rate-limit'

const createRateLimiter = (message, limit, redirectTo) => {
    return rateLimit({
        windowMs: 15 * 60 * 1000,
        limit,
        standardHeaders: 'draft-8',
        legacyHeaders: false,

        handler: (req, res) => {
            req.flash('error', message)
            return res.redirect(redirectTo)
        }
    })
}

export const loginLimiter = createRateLimiter(
    'Too many login attempts. Please try again after 15 minutes.',
    5,
    '/login'
)

export const otpRequestLimiter = createRateLimiter(
    'Too many OTP requests. Please try again after 15 minutes.',
    3,
    '/forgot-password'
)

export const otpVerifyLimiter = createRateLimiter(
    'Too many OTP attempts. Please try again after 15 minutes.',
    5,
    '/forgot-password'
)

export const accountDeletionLimiter = createRateLimiter(
    'Too many account deletion attempts. Please try again after 15 minutes.',
    5,
    '/profile'
)
