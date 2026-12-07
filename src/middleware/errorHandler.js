
const errorHandler = function(err, req, res, next) {

    let statusCode = err.statusCode || 500
    let message = err.message || 'Something Went Wrong'

    // Invalid MongoDB ObjectId
    if (err.name === 'CastError') {
        statusCode = 404
        message = 'Invalid Blog ID'
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        statusCode = 400
        message = err.message
    }

    // Duplicate MongoDB value
    if (err.code === 11000) {
        statusCode = 409
        message = 'This value already exists'
    }

    // Multer upload error
    if (err.name === 'MulterError') {
        statusCode = 400
        message = err.message
    }

    // Unexpected server errors
    if (statusCode >= 500) {
        message = 'Internal Server Error'
    }

    res.status(statusCode).render('errors/error.ejs', {
        message
    })
}

export default errorHandler
