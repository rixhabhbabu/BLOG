import {Router} from 'express'
import upload from '../middleware/upload.js'
import commentRouter from './comment.routes.js'
import isLoggedIn from '../middleware/isLoggedIn.js'
import { csrfSynchronisedProtection } from '../middleware/csrf.js'
import { createBlogValidator, updateBlogValidator } from '../middleware/validators/blog.validator.js'
import validateRequest from '../middleware/validateRequest.js'


import {index,renderNewBlogForm,createBlog,showBlog,renderEditBlogForm,updateBlog,deleteBlog} from '../controller/blog.controller.js'
const blogRouter = Router({mergeParams:true})


blogRouter.get('/blogs',index)
blogRouter.get('/blogs/new',isLoggedIn,renderNewBlogForm)
blogRouter.post('/blogs',isLoggedIn,upload.single('image'),csrfSynchronisedProtection,createBlogValidator,validateRequest,createBlog)
blogRouter.get('/blogs/:id',showBlog)
blogRouter.get('/blogs/:id/edit',isLoggedIn,renderEditBlogForm)
blogRouter.patch('/blogs/:id',isLoggedIn,upload.single('image'),csrfSynchronisedProtection,updateBlogValidator,validateRequest,updateBlog)
blogRouter.delete('/blogs/:id',isLoggedIn,deleteBlog)

blogRouter.use('/blogs/:id/comments', commentRouter)

export default blogRouter
