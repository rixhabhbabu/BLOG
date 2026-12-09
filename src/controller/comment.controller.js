
import commentModel from '../models/comment.model.js'
import blogModel from '../models/blog.model.js'
import wrapAsync from '../utils/wrapAsync.js'
import ApiError from '../utils/ApiError.js'

export const createComment = wrapAsync(async function(req, res) {
    const id = req.params.id
    const blog = await blogModel.findById(id)
    if (!blog) {
        throw new ApiError(404, 'Blog not found')
    }
    const comment = req.body.comment
    const newComment = new commentModel({
        comment: comment,
        blog: blog._id,
        author: req.session.userId
    })
    await newComment.save()
    req.flash('success', 'Comment created successfully!')
    return res.redirect(`/blogs/${id}`)
})


//-> /blogs/:id/comments/:commentId
export const updateComment =  wrapAsync(async function(req,res){
    const {id,commentId} = req.params
    const blog = await blogModel.findById(id)
    if(!blog){
        throw new ApiError(404,"Blog not found")
    }
    const comment = await commentModel.findOne({
    _id: commentId,
    blog: id,
    author: req.session.userId
})

    if(!comment){
        throw new ApiError(404,"Comment not found")
    }
    comment.comment = req.body.comment
    await comment.save()
    req.flash('success', 'Comment updated successfully!')
    return res.redirect(`/blogs/${id}`)
})

//-> /blogs/:id/comments/:commentId
export const deleteComment =  wrapAsync(async function(req,res){
    const {id,commentId} = req.params

    const blog = await blogModel.findById(id)
    if(!blog){
        throw new ApiError(404,"Blog not found")
    }
   const comment = await commentModel.findOneAndDelete({
    _id: commentId,
    blog: id,
    author: req.session.userId
})
    if (!comment) {
    throw new ApiError(404, 'Comment not found')
}
    req.flash('success', 'Comment deleted successfully!')
    return res.redirect(`/blogs/${id}`)
})