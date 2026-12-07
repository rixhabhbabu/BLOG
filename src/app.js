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

await connectDB()


app.get('/',(req,res)=>{
    res.render('blog/home.ejs')
})

app.use(blogRoutes)
app.use(notFound)
app.use(errorHandler)

export default app