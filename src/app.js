const express = require('express');
const cors = require('cors');
const userRoutes = require('./routes/userRoutes');
const notificacoesRoutes = require('./routes/notificacoes.routes');
const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/users', userRoutes);
app.use('/api/notificacoes', notificacoesRoutes);

app.get('/', (req, res) => {
    res.json ({message: "api funcionando"});
});

module.exports = app;