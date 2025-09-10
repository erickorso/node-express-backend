function adminMiddleware(req, res, next) {
    if (req.user.role !== 'admin') {
      return res.status(403).send('Acceso denegado. Se requiere rol de administrador.');
    }
    next();
  }
  
  module.exports = adminMiddleware;