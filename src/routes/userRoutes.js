const express = require('express');
const router = express.Router();
const userController = require('../controllers/userControllers');
const { verificarToken, verificarAdmin } = require('../middlewares/auth');

// rotas publicas não precisam de token
router.post('/', userController.create);
router.post('/login', userController.login);

//rotas protegidas precisam de token
router.get('/', verificarToken, userController.getAll);
router.put('/:id', verificarToken, userController.editarPerfil);
router.get('/perfil', verificarToken, userController.getPerfil)
router.get('/professores', verificarToken, userController.getProfessores);
router.get('/alunos', verificarToken, userController.getAlunos);

// Check-ins rotas
router.post('/checkin', verificarToken, userController.realizarCheckin);
router.delete('/checkin', verificarToken, userController.deletarCheckin);
router.get('/checkin/mes', verificarToken, userController.getCheckinsMes);
router.get('/checkin/hoje', verificarToken, userController.verificarCheckin);
router.get('/checkin/historico', verificarToken, userController.getHistorico);
router.get('/totalaulas', verificarToken, userController.getTotalAulas);
router.get('/aulas', verificarToken, userController.getAulas);
router.post('/criarAula', verificarToken, verificarAdmin,userController.criarAula);
router.delete('/aulas/:id', verificarToken, verificarAdmin, userController.deletarAula);
module.exports = router;