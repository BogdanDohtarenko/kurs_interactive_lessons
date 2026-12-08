const app = require('../backend/server');

module.exports = (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const route = url.searchParams.get('__edu_path');
  if (route !== null) {
    url.searchParams.delete('__edu_path');
    req.url = '/api/' + route.split('/').map(encodeURIComponent).join('/') + url.search;
  }
  return app(req, res);
};
