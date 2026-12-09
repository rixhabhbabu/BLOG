import express from 'express'
import 'dotenv/config'
import connectDB from './config/db.config.js'
import methodOverride from 'method-override'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
import ejsMate from 'ejs-mate'
import blogRoutes from './routes/blog.route.js'
import notFound from './middleware/notFound.js'
import errorHandler from './middleware/errorHandler.js'
import session from 'express-session'
import flash from 'connect-flash'
import sessionConfig from './config/session.config.js'
import authRouter from './routes/auth.routes.js'



const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)



const app = express()

app.engine('ejs', ejsMate)
app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, '../views'))
// app.locals.basedir = path.join(__dirname, '../views')
app.use(express.static(path.join(__dirname, '../public')))
app.use(express.urlencoded({ extended: true }))
app.use(methodOverride('_method'))
app.use(express.json())
app.use(session(sessionConfig))
app.use(flash())


app.use((req, res, next) => {
    res.locals.success = req.flash('success')
    res.locals.error = req.flash('error')
    res.locals.isLoggedIn = Boolean(req.session?.userId)
    res.locals.currentUserId = req.session?.userId?.toString() || null
    next()
})

await connectDB()


app.get('/',(req,res)=>{
    res.render('blog/home.ejs')
})

app.use(blogRoutes)
app.use(authRouter)
app.use(notFound)
app.use(errorHandler)

export default app
