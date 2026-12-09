import userModel from '../models/user.model.js'
import wrapAsync from '../utils/wrapAsync.js'
import uploadToCloudinary from '../utils/uploadToCloudinary.js'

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
