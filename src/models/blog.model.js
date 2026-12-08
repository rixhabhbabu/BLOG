import mongoose from 'mongoose'

const blogSchema = new mongoose.Schema({
    title:{
        type:String,
        required:[true,'Title must be required']
    },
    description:{
        type:String,
        required:[true,'Description must be required']
    },
    content:{
        type:String,
        required:[true,'Content must be required']
    },
    image:{
        secure_url:String,
        public_id:String
    },
    author:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User'
    },
},{timestamps:true})

const blogModel = mongoose.model('Blog',blogSchema)

export default blogModel