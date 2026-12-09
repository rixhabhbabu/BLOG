import {Router} from 'express'
import upload from '../middleware/upload.js'
import {register,resetPassword,renderForgotPasswordForm,
    renderResetPasswordForm,verifyPasswordResetOTP,sendPasswordResetOTP ,renderRegisterForm,renderLoginForm,login,logout,renderProfile,updateProfile,changePassword} from '../controller/auth.controller.js'
import isLoggedIn from '../middleware/isLoggedIn.js'
import isResetPasswordVerified from '../middleware/isResetPasswordVerifies.js'


const authRouter = Router({mergeParams:true})


authRouter.get('/register',renderRegisterForm)
authRouter.post('/register',upload.single('image'),register)
authRouter.get('/login',renderLoginForm)
authRouter.post('/login',login)
authRouter.post('/logout',logout)
authRouter.get('/profile',isLoggedIn,renderProfile)
authRouter.patch('/profile', isLoggedIn, upload.single('image'), updateProfile)
authRouter.patch('/profile/password', isLoggedIn, changePassword)
authRouter.post('/forgot-password', sendPasswordResetOTP)
authRouter.post('/verify-otp', verifyPasswordResetOTP)
authRouter.post('/reset-password',isResetPasswordVerified, resetPassword)
authRouter.get('/forgot-password', renderForgotPasswordForm)
authRouter.get('/reset-password', renderResetPasswordForm)


export default authRouter