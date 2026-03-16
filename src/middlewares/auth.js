const jwt = require('jsonwebtoken');

const verificarToken = (req, res, next) => {
    
    // pega o token do header da requisição
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // pega só o token sem "Bearer"

    // se não veio o token
    if (!token) {
        return res.status(401).json({error: "Token não fornecido"});
    }
    
    // verifica se o token é valido
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(401).json({error : "Token inválido"})
        }
        // coloca os dados do usuário na requisição para usar nas rotas
        req.usuario = decoded;
        next(); // continua para a rota
    });
};

const verificarAdmin = (req,res,next) => {
    const role = req.usuario.role;

    if (role === 'admin') {
        next();
    } else {
        return res.status(403).json({error : "Usuário não é admin"});
    }

}

module.exports = { verificarToken, verificarAdmin };