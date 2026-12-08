import {Router} from 'express'
import upload from '../middleware/upload.js'
import commentRouter from './comment.routes.js'


import {index,renderNewBlogForm,createBlog,showBlog,renderEditBlogForm,updateBlog,deleteBlog} from '../controller/blog.controller.js'
const blogRouter = Router({mergeParams:true})


blogRouter.get('/blogs',index)
blogRouter.get('/blogs/new',renderNewBlogForm)
blogRouter.post('/blogs',upload.single('image'),createBlog)
blogRouter.get('/blogs/:id',showBlog)
blogRouter.get('/blogs/:id/edit',renderEditBlogForm)
blogRouter.patch('/blogs/:id',upload.single('image'),updateBlog)
blogRouter.delete('/blogs/:id',deleteBlog)

blogRouter.use('/blogs/:id/comments', commentRouter)

export default blogRouter