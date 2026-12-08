import mongoose from 'mongoose'

const commentSchema = new mongoose.Schema({
    comment:{
        type:String,
        required:[true,'Comment is required']
    },
    blog:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Blog',
        required:[true,'Blog must required for comment']
    },
    author:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User'
    }
},{timestamps:true})

const commentModel = mongoose.model('Comment',commentSchema)

export default commentModel