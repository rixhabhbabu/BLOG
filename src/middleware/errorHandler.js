
const errorHandler = function(err, req, res, next) {
    if (res.headersSent) return next(err)

    let statusCode = err.statusCode || 500
    let message = err.message || 'Something Went Wrong'

    if (err.code === 'EBADCSRFTOKEN') {
        statusCode = 403
        message = 'This form has expired or its security token is invalid. Please reload the page and try again.'
    }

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
        if (process.env.NODE_ENV === 'production') {
            console.error('Request failed:', err.name || 'Error', err.code || 'NO_CODE')
        } else {
            console.error(err)
        }
        message = 'Internal Server Error'
    }

    res.status(statusCode).render('errors/error.ejs', {
        message
    })
}

export default errorHandler
