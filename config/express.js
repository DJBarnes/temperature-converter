const config = require('./config');
const express = require('express');
const morgan = require('morgan');
const compress = require('compression');
const session = require('express-session');

module.exports = function () {
    const app = express();

    if (process.env.NODE_ENV === 'development') {
        app.use(morgan('dev'));
    } else if (process.env.NODE_ENV === 'production') {
        app.use(morgan('combined'));
        app.use(compress());
        // Behind nginx, which adds HTTPS: trust its X-Forwarded-* headers so secure cookies work.
        app.set('trust proxy', 1);
    }

    // Read submitted form fields into req.body (Express has this built in now; body-parser isn't needed).
    app.use(express.urlencoded({ extended: false }));

    // The session holds the last conversion between the POST and the redirect back to the form.
    app.use(session({
        name: 'tempconverter.sid',
        secret: config.sessionSecret,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            sameSite: 'lax',
            // Secure (HTTPS-only) when the request came in over HTTPS; nginx says so in X-Forwarded-Proto.
            secure: 'auto',
            maxAge: 60 * 60 * 1000,
        },
    }));

    app.set('views', './app/views');
    app.set('view engine', 'ejs');
    app.disable('x-powered-by');

    require('../app/routes/index.server.routes.js')(app);

    app.use(express.static('./public'));

    return app;
};
