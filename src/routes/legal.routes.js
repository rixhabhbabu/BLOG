import { Router } from 'express'
import {
    renderTerms,
    renderPrivacyPolicy,
    renderCommunityGuidelines,
    renderDisclaimer
} from '../controller/legal.controller.js'

const legalRouter = Router()

legalRouter.get('/terms', renderTerms)
legalRouter.get('/privacy-policy', renderPrivacyPolicy)
legalRouter.get('/community-guidelines', renderCommunityGuidelines)
legalRouter.get('/disclaimer', renderDisclaimer)

export default legalRouter
