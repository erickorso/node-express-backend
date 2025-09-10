const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
  const authHeader = req.header('Authorization');
  if (!authHeader) return res.status(401).send('Acceso denegado. No se proporcionó un token.');

  const token = authHeader.split(' ')[1]; // Espera el formato "Bearer TOKEN"
  if (!token) return res.status(401).send('Formato de token inválido.');

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).send('Token inválido.');
  }
}

module.exports = authMiddleware;