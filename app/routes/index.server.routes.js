const index = require('../controllers/index.server.controller');

module.exports = function (app) {
    app.get('/', index.render);
    app.post('/', index.calculate);
    // For the Docker health check.
    app.get('/healthz', (req, res) => res.type('text').send('ok'));
};
