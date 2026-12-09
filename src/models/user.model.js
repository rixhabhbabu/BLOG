import mongoose from 'mongoose'
import bcryptjs from 'bcryptjs'


const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required:[true,"Name must be required"]
    },
    username:{
        type:String,
        required:[true,"Username must be required"],
        unique:true,
        lowercase:true,
        trim:true
    },
    email:{
        type:String,
        required:[true,"Email must be required"],
        unique:true,
        lowercase:true,
        trim:true,
        match: [
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      'Please enter a valid email address'
    ]
    },
    password:{
        type:String,
        required:[true,'Password must required'],
        select:false
    },
    profile:{
        secure_url:String,
        public_id:String,
    },
    resetPasswordOTP: {
    type: String,
    select: false
},

resetPasswordOTPExpires: {
    type: Date,
    select: false
}
},{timestamps:true})


userSchema.pre('save',async function(){
    if(!this.isModified('password')){return}
    this.password = await bcryptjs.hash(this.password,10)
})

userSchema.methods.isValidPassword =async function(password){
    return await bcryptjs.compare(password,this.password)
}

const userModel = mongoose.model('User',userSchema)

export default userModel