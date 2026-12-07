import blogModel from '../models/blog.model.js'
import wrapAsync from '../utils/wrapAsync.js'
import uploadToCloudinary from '../utils/uploadToCloudinary.js'
import cloudinary from '../config/cloudinary.config.js'


export const index = wrapAsync(async function(req,res){
    const blogs = await blogModel.find({})
    if(!blogs){
        throw new Error('Blogs not found')
    }
    res.render('blog/index.ejs',{blogs})
})

export const renderNewBlogForm = function(req,res){
    res.render('blog/new.ejs')
}

export const createBlog =  wrapAsync(async function(req,res){
    const clodinaryResult = await uploadToCloudinary(req.file.buffer)
    const newBlog = new blogModel({
        title:req.body.title,
        description:req.body.description,
        content : req.body.content,

        image:{
            secure_url:clodinaryResult.secure_url,
            public_id:clodinaryResult.public_id
        }
    })

    await newBlog.save()
    res.redirect('/blogs')
})

export const showBlog = wrapAsync(async function(req,res){
    const id = req.params.id
    const blog = await blogModel.findById(id)

    if(!blog){
        throw new Error("Invalid Blog Id")
    }

    res.render('blog/show.ejs',{blog})
})

export const renderEditBlogForm = wrapAsync(async function(req,res){
    const id = req.params.id
    const blog = await blogModel.findById(id)

    if(!blog){
        throw new Error("Invalid Blog Id")
    }
    res.render('blog/edit.ejs',{blog})
})

export const updateBlog = wrapAsync(async function(req, res) {

    const blog = await blogModel.findById(req.params.id);

    if (!blog) {
        throw new Error("Blog not found");
    }

    blog.title = req.body.title;
    blog.description = req.body.description;
    blog.content = req.body.content;

    let oldPublicId;

    if (req.file) {

        oldPublicId = blog.image.public_id;

        console.log("OLD IMAGE ID:", oldPublicId);

        const result = await uploadToCloudinary(req.file.buffer);

        console.log("NEW IMAGE ID:", result.public_id);

        blog.image = {
            secure_url: result.secure_url,
            public_id: result.public_id
        };
    }

    await blog.save();

    if (oldPublicId) {

        const deleteResult = await cloudinary.uploader.destroy(oldPublicId);

        console.log("DELETE RESPONSE:", deleteResult);
    }

    res.redirect(`/blogs/${blog._id}`);
});

export const deleteBlog = wrapAsync(async function(req,res){
    const blog = await blogModel.findById(req.params.id)

    if(!blog){
        throw new Error("Blog Not found")
    }

    await cloudinary.uploader.destroy(
        blog.image.public_id
    )

    await blogModel.findByIdAndDelete(req.params.id)

    res.redirect('/blogs')
})