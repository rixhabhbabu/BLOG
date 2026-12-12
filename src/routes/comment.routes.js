import {Router} from 'express'
import {createComment,updateComment,deleteComment} from '../controller/comment.controller.js'
import isLoggedIn from '../middleware/isLoggedIn.js'
import { createCommentValidator, updateCommentValidator } from '../middleware/validators/comment.validator.js'
import validateRequest from '../middleware/validateRequest.js'

const commentRouter = Router({mergeParams:true})

commentRouter.post('/',isLoggedIn,createCommentValidator,validateRequest,createComment)
commentRouter.put('/:commentId',isLoggedIn,updateCommentValidator,validateRequest,updateComment)
commentRouter.delete('/:commentId',isLoggedIn,deleteComment)


export default commentRouter

