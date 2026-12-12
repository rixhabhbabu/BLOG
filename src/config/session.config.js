import session from 'express-session'
import MongoStore from 'connect-mongo'

if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET must be configured in the environment.')
}

const sessionConfig = {
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    store: MongoStore.create({
        mongoUrl: process.env.MONGO_DB_URL,
        collectionName: 'sessions',
        ttl: 60 * 60 * 24
    }),

    cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24
}
}

export default sessionConfig
