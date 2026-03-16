const express = require('express');
const router = express.Router();
const notificacaoController = require('../controllers/notificacoesController');
const {verificarToken, verificarAdmin} = require('../middlewares/auth');

router.get('/', verificarToken, notificacaoController.getNotificacoes);
router.post('/', verificarToken, verificarAdmin, notificacaoController.createNotificacao);        // sem auth = professor acessa
router.put('/:id', verificarToken, verificarAdmin, notificacaoController.editarNotificacao);      // sem auth = professor acessa
router.delete('/:id', verificarToken, verificarAdmin, notificacaoController.deletarNotificacao);   // sem auth = professor acessa

module.exports = router;