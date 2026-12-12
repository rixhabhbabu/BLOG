import userModel from './models/user.model.js'
import express from 'express'
import 'dotenv/config'
import connectDB from './config/db.config.js'
import methodOverride from 'method-override'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import ejsMate from 'ejs-mate'
import helmet from 'helmet'
import blogRoutes from './routes/blog.route.js'
import notFound from './middleware/notFound.js'
import errorHandler from './middleware/errorHandler.js'
import session from 'express-session'
import flash from 'connect-flash'
import sessionConfig from './config/session.config.js'
import authRouter from './routes/auth.routes.js'
import legalRouter from './routes/legal.routes.js'
import {
    generateToken,
    csrfSynchronisedProtection
} from './middleware/csrf.js'


const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

app.disable('x-powered-by')

if (process.env.TRUST_PROXY_HOPS !== undefined) {
    const trustedProxyHops = Number(process.env.TRUST_PROXY_HOPS)
    if (!Number.isSafeInteger(trustedProxyHops) || trustedProxyHops < 1) {
        throw new Error('TRUST_PROXY_HOPS must be a positive integer when configured.')
    }
    app.set('trust proxy', trustedProxyHops)
}



app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],

                scriptSrc: [
                    "'self'",
                    "https://cdn.jsdelivr.net",
                    "https://unpkg.com"
                ],

                styleSrc: [
                    "'self'",
                    "'unsafe-inline'",
                    "https://cdn.jsdelivr.net",
                    "https://fonts.googleapis.com",
                    "https://cdnjs.cloudflare.com"
                ],

                fontSrc: [
                    "'self'",
                    "data:",
                    "https://fonts.gstatic.com",
                    "https://cdnjs.cloudflare.com"
                ],

                imgSrc: [
                    "'self'",
                    "data:",
                    "blob:",
                    "https://res.cloudinary.com"
                ],

                connectSrc: [
                    "'self'",
                    "https://assets9.lottiefiles.com"
                ],

                objectSrc: ["'none'"],

                baseUri: ["'self'"],

                formAction: ["'self'"],

                frameAncestors: ["'self'"]
            }
        }
    })
)




app.engine('ejs', ejsMate)
app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, '../views'))

app.use(express.static(path.join(__dirname, '../public')))
app.use(express.urlencoded({ extended: true }))
app.use(methodOverride('_method'))
app.use(express.json())

app.use(session(sessionConfig))
app.use(flash())

app.use(async (req, res, next) => {
    try {
        res.locals.success = req.flash('success')
        res.locals.error = req.flash('error')

        res.locals.user = req.session?.userId
            ? await userModel.findById(req.session.userId).select('name username profile')
            : null

        res.locals.isLoggedIn = Boolean(res.locals.user)
        res.locals.currentUserId = res.locals.user?._id?.toString() || null

        next()
    } catch (error) {
        next(error)
    }
})


await connectDB()

app.use((req, res, next) => {
    res.locals.csrfToken = generateToken(req)
    next()
})

app.use((req, res, next) => {
    // Multer must parse multipart fields before csrf-sync can read _csrf.
    if (req.is('multipart/form-data')) return next()
    return csrfSynchronisedProtection(req, res, next)
})

app.get('/', (req, res) => {
    res.render('blog/home.ejs')
})

app.use(blogRoutes)
app.use(authRouter)
app.use(legalRouter)

app.use(notFound)
app.use(errorHandler)

export default app
