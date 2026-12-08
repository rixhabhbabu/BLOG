import {Router} from 'express'
import {createComment,updateComment,deleteComment} from '../controller/comment.controller.js'


const commentRouter = Router({mergeParams:true})

commentRouter.post('/',createComment)
commentRouter.put('/:commentId',updateComment)
commentRouter.delete('/:commentId',deleteComment)


export default commentRouter

