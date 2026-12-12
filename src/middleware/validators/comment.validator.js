import { body } from 'express-validator'

const commentField = body('comment')
    .isString().withMessage('Comment must be text').bail()
    .trim()
    .isLength({ min: 1, max: 5000 })
    .withMessage('Comment must be between 1 and 5000 characters')

export const createCommentValidator = [commentField]
export const updateCommentValidator = [commentField]
