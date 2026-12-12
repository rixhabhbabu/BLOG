
import { validationResult } from 'express-validator'

const getSafeRedirectTarget = (req) => {
    const referrer = req.get('referer')

    if (referrer) {
        try {
            const referrerUrl = new URL(referrer)
            const requestOrigin = `${req.protocol}://${req.get('host')}`
            if (referrerUrl.origin === requestOrigin) {
                return `${referrerUrl.pathname}${referrerUrl.search}${referrerUrl.hash}`
            }
        } catch {
            // Use the route-specific fallback for malformed referrers.
        }
    }

    const commentRoute = req.path.match(/^\/blogs\/([^/]+)\/comments(?:\/|$)/)
    if (commentRoute) return `/blogs/${commentRoute[1]}`
    if (req.path === '/profile/password' || req.path === '/profile') return '/profile'
    if (req.path === '/verify-otp') return '/forgot-password'
    if (req.path === '/blogs') return '/blogs'
    return req.path.startsWith('/') && !req.path.startsWith('//') ? req.path : '/blogs'
}

const validateRequest = function(req, res, next) {
    const errors = validationResult(req)

    if (!errors.isEmpty()) {
        const messages = errors.array().map(error => error.msg)

        req.flash('error', messages[0])
        return res.redirect(getSafeRedirectTarget(req))
    }

    next()
}

export default validateRequest
