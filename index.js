const express = require('express');
const api = require('./backend/server');

const app = express();
app.disable('x-powered-by');
app.use(api);

module.exports = app;
