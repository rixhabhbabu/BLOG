import userModel from '../models/user.model.js'
import wrapAsync from '../utils/wrapAsync.js'
import uploadToCloudinary from '../utils/uploadToCloudinary.js'
import cloudinary from '../config/cloudinary.config.js'
import ApiError from '../utils/ApiError.js'



export const renderRegisterForm = function(req,res){
    res.render('auth/register.ejs')
}
export const renderLoginForm = function(req,res){
    res.render('auth/login.ejs')
}
export const register = wrapAsync(async function (req,res) {
    
})
export const login = wrapAsync(async function(req,res){
    const {username,email,password} = req.body
    if(!username && !email){
        throw new ApiError(302,"Username or Email must required")
    }
    if(!password){
        throw new ApiError(301,"Password must required")
    }
    const User = await userModel.findOne($or:[{username},{email}]).select('+password')
    if(!User){
        req.flash('error',"User not found Kidly register")
        res.render('auth/register.ejs')
    }
    const CorrectPassword = User.isValidPassword(password)
    if(!CorrectPassword){
        req.flash('error',"Incorrect Password")
        res.render('auth/login.ejs')
    }
    req.flash('success',"User Register Successfully")
    res.redirect('/blogs')
})

export const logout = function(req,res){}