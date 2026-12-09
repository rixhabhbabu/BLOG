import {Router} from 'express'
import upload from '../middleware/upload.js'
import {register,renderRegisterForm,renderLoginForm,login,logout} from '../controller/auth.controller.js'


const authRouter = Router({mergeParams:true})


authRouter.get('/register',renderRegisterForm)
authRouter.post('/register',upload.single('image'),register)
authRouter.get('/login',renderLoginForm)
authRouter.post('/login',login)
authRouter.post('/logout',logout)


export default authRouter