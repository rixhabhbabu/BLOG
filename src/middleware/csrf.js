import { csrfSync } from 'csrf-sync'

const {
    generateToken,
    csrfSynchronisedProtection
} = csrfSync({
    getTokenFromRequest: (req) => {
        return req.body?._csrf
    }
})

export { generateToken, csrfSynchronisedProtection }