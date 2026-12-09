import {Router} from 'express'
import {createComment,updateComment,deleteComment} from '../controller/comment.controller.js'
import isLoggedIn from '../middleware/isLoggedIn.js'

const commentRouter = Router({mergeParams:true})

commentRouter.post('/',isLoggedIn,createComment)
commentRouter.put('/:commentId',isLoggedIn,updateComment)
commentRouter.delete('/:commentId',isLoggedIn,deleteComment)


export default commentRouter

