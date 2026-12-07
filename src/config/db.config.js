import mongoose from 'mongoose'

const connectDB = async function() {
    try {
        await mongoose.connect(process.env.MONGO_DB_URL)
        console.log("MONGODB CONNECTED")
    } catch (error) {
        console.log("MONGODB CONNECTION FAILED: ",error.message)
        process.exit(1)
    }
}

export default connectDB