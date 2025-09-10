const { User } = require('../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Función para registrar un nuevo usuario
async function registerUser(req, res) {
  try {
    const { username, password, role } = req.body;

    // 1. Validar el rol
    if (role && !['admin', 'user'].includes(role)) {
      return res.status(400).send({ message: 'Rol inválido. Los roles permitidos son "admin" o "user".' });
    }

    // 2. Verificar si el usuario ya existe
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      return res.status(409).send({ message: 'El nombre de usuario ya está en uso.' });
    }

    // 3. Encriptar la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Crear el nuevo usuario en la base de datos
    const newUser = await User.create({ username, password: hashedPassword, role });
    
    // 5. Enviar respuesta exitosa
    res.status(201).send({ message: 'Usuario registrado exitosamente.', user: newUser });
  } catch (err) {
    // 6. Manejo de errores genérico
    res.status(500).send({ message: 'Ocurrió un error en el servidor.' });
  }
}

// Función para iniciar sesión
async function loginUser(req, res) {
  try {
    const { username, password } = req.body;

    // 1. Encontrar al usuario por su nombre de usuario
    const user = await User.findOne({ where: { username } });

    // 2. Verificar si el usuario existe y si la contraseña es correcta
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).send('Usuario o contraseña incorrectos.');
    }

    // 3. Generar el token JWT
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
    
    // 4. Enviar el token
    res.send({ token });
  } catch (err) {
    // 5. Manejo de errores genérico
    res.status(500).send({ message: 'Ocurrió un error en el servidor.' });
  }
}

module.exports = { registerUser, loginUser };
