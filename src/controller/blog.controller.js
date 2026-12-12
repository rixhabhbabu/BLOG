
import blogModel from '../models/blog.model.js'
import wrapAsync from '../utils/wrapAsync.js'
import uploadToCloudinary from '../utils/uploadToCloudinary.js'
import cloudinary from '../config/cloudinary.config.js'
import ApiError from '../utils/ApiError.js'
import commentModel from '../models/comment.model.js'

// GET ALL BLOGS
export const index = wrapAsync(async function(req, res) {

    const blogs = await blogModel.find({})

    res.render('blog/index.ejs', { blogs })
})


// RENDER NEW BLOG FORM
export const renderNewBlogForm = function(req, res) {

    res.render('blog/new.ejs')
}


// CREATE BLOG
export const createBlog = wrapAsync(async function(req, res) {

    if (!req.file) {
        throw new ApiError(400, 'Blog image is required')
    }

    const cloudinaryResult = await uploadToCloudinary(req.file.buffer, req.file.mimetype)

    const newBlog = new blogModel({
        title: req.body.title,
        description: req.body.description,
        content: req.body.content,

        image: {
            secure_url: cloudinaryResult.secure_url,
            public_id: cloudinaryResult.public_id
        },
        author: req.session.userId
    })

    try {
        await newBlog.save()
    } catch (error) {
        if (cloudinaryResult.public_id) {
            try {
                await cloudinary.uploader.destroy(cloudinaryResult.public_id)
            } catch (cleanupError) {
                console.error('Failed to clean up blog image after create failure:', cleanupError.message)
            }
        }
        throw error
    }
    req.flash('success', 'Blog created successfully!')
    res.redirect('/blogs')
})


// SHOW SINGLE BLOG
export const showBlog = wrapAsync(async function(req, res) {

    const blog = await blogModel
        .findById(req.params.id)
        .populate('author', 'name username')
    if (!blog) {
        throw new ApiError(404, 'Blog not found')
    }
    const comments = await commentModel.find({ blog: req.params.id }).populate('author', 'name profile').sort({ createdAt: -1 })
    const commentDraft = req.session.commentDraft || ''
    delete req.session.commentDraft

    res.render('blog/show.ejs', { blog, comments, commentDraft })
})


// RENDER EDIT FORM
export const renderEditBlogForm = wrapAsync(async function(req, res) {

    const blog = await blogModel.findOne({
        _id: req.params.id,
        author: req.session.userId
    })

    if (!blog) {
        throw new ApiError(404, 'Blog not found')
    }

    res.render('blog/edit.ejs', { blog })
})

// UPDATE BLOG
export const updateBlog = wrapAsync(async function(req, res) {

    const blog = await blogModel.findOne({
    _id: req.params.id,
    author: req.session.userId
})

    if (!blog) {
        throw new ApiError(404, 'Blog not found')
    }

    blog.title = req.body.title
    blog.description = req.body.description
    blog.content = req.body.content

    let oldPublicId

    if (req.file) {

        oldPublicId = blog.image?.public_id

        const result = await uploadToCloudinary(req.file.buffer, req.file.mimetype)

        blog.image = {
            secure_url: result.secure_url,
            public_id: result.public_id
        }
    }

    try {
        await blog.save()
    } catch (error) {
        if (req.file && blog.image?.public_id !== oldPublicId) {
            try {
                await cloudinary.uploader.destroy(blog.image.public_id)
            } catch (cleanupError) {
                console.error('Failed to clean up blog image after update failure:', cleanupError.message)
            }
        }
        throw error
    }

    // Delete old image after successful update
    if (oldPublicId) {
        try {
            await cloudinary.uploader.destroy(oldPublicId)
        } catch (cleanupError) {
            console.error('Old image deletion failed:', cleanupError)
        }
    }
    req.flash('success', 'Blog updated successfully!')
    res.redirect(`/blogs/${blog._id}`)
})


// DELETE BLOG
export const deleteBlog = wrapAsync(async function(req, res) {

    const blog = await blogModel.findOne({
        _id: req.params.id,
        author: req.session.userId
    })

    if (!blog) {
        throw new ApiError(404, 'Blog not found')
    }

    // Retain the blog record if Cloudinary cannot remove its image. The stored
    // public_id then remains available for a later retry.
    if (blog.image?.public_id) {
        try {
            const result = await cloudinary.uploader.destroy(blog.image.public_id)
            if (!['ok', 'not found'].includes(result?.result)) {
                throw new Error(`Unexpected Cloudinary result: ${result?.result || 'unknown'}`)
            }
        } catch (error) {
            console.error('Cloudinary image deletion failed:', {
                blogId: blog._id.toString(),
                publicId: blog.image.public_id,
                code: error?.code,
                name: error?.name
            })
            req.flash('error', 'The blog was not deleted because its image could not be cleaned up. Please try again later.')
            return res.redirect(`/blogs/${blog._id}`)
        }
    }

    // The Comment collection is separate from Blog, so remove references
    // explicitly before deleting the parent document.
    await commentModel.deleteMany({ blog: blog._id })
    await blogModel.deleteOne({ _id: blog._id, author: req.session.userId })

    req.flash('success', 'Blog deleted successfully!')
    res.redirect('/blogs')
})
