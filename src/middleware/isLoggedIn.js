const isLoggedIn = function(req,res,next){
    if(req.session.userId){
        if (res.locals.user) return next()

        // A deleted account may still have old sessions in other browsers.
        return req.session.destroy((error) => {
            if (error) return next(error)
            res.clearCookie('connect.sid', { path: '/' })
            return res.redirect('/login')
        })
    }
    const commentRoute = req.originalUrl.match(/^\/blogs\/([^/?]+)\/comments(?:\/[^/?]+)?(?:\?.*)?$/)
    req.session.returnTo = commentRoute
        ? `/blogs/${commentRoute[1]}`
        : req.originalUrl
    if (req.method === 'POST' && /\/comments(?:\?.*)?$/.test(req.originalUrl) && typeof req.body?.comment === 'string') {
        req.session.commentDraft = req.body.comment.slice(0, 5000)
    }
    req.flash('error','Kindly Login first')
    return res.redirect('/login')
}

export default isLoggedIn
