const isResetPasswordVerified = function(req, res, next) {

    if (req.session.resetPasswordUserId) {
        return next()
    }

    req.flash('error', 'Please verify your OTP first')
    return res.redirect('/forgot-password')
}

export default isResetPasswordVerified