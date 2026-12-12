const isResetPasswordVerified = function(req, res, next) {

    const hasValidResetSession = req.session.resetPasswordUserId
        && Number(req.session.resetPasswordExpiresAt) > Date.now()

    if (hasValidResetSession) {
        return next()
    }

    delete req.session.resetPasswordUserId
    delete req.session.resetPasswordExpiresAt
    req.flash('error', 'Your password-reset verification expired. Please request a new OTP.')
    return res.redirect('/forgot-password')
}

export default isResetPasswordVerified
