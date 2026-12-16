process.env.NODE_ENV = process.env.NODE_ENV || 'development';

const createApp = require('./config/express');

const port = Number(process.env.PORT) || 3000;
const app = createApp();

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}/`);
});

module.exports = app;
