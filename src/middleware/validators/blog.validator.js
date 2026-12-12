import { body } from 'express-validator'

const blogFields = [
    body('title')
        .isString().withMessage('Title must be text').bail()
        .trim()
        .notEmpty().withMessage('Title is required').bail()
        .isLength({ max: 180 }).withMessage('Title must be 180 characters or fewer'),
    body('description')
        .isString().withMessage('Description must be text').bail()
        .trim()
        .notEmpty().withMessage('Description is required'),
    body('content')
        .isString().withMessage('Content must be text').bail()
        .custom((value) => value.trim().length > 0)
        .withMessage('Content is required')
]

export const createBlogValidator = blogFields
export const updateBlogValidator = blogFields
