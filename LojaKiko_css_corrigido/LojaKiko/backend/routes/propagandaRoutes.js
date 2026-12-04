const express = require('express');
const multer = require('multer');
const router = express.Router();
const controller = require('../controllers/propagandaController');

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.mimetype)) {
            return cb(new Error('Formato inválido. Use JPG, PNG, WEBP ou GIF.'));
        }
        cb(null, true);
    }
});

function exigirFuncionario(req, res, next) {
    let usuario = null;
    try {
        usuario = JSON.parse(req.cookies.usuarioLogado || 'null');
    } catch (_) {}
    if (!usuario || !usuario.ehFuncionario || usuario.modo !== 'funcionario') {
        return res.status(403).json({ error: 'Acesso permitido somente à equipe administrativa.' });
    }
    next();
}

// Consulta pública usada pela vitrine
router.get('/ativas', controller.listarAtivas);

// CRUD administrativo
router.get('/', exigirFuncionario, controller.listar);
router.get('/:id', exigirFuncionario, controller.obter);
router.post('/', exigirFuncionario, upload.single('imagem'), controller.criar);
router.put('/:id', exigirFuncionario, upload.single('imagem'), controller.atualizar);
router.delete('/:id', exigirFuncionario, controller.excluir);

router.use((err, req, res, next) => {
    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'A imagem deve ter no máximo 10 MB.' });
    }
    if (err) return res.status(400).json({ error: err.message || 'Erro no envio da imagem.' });
    next();
});

module.exports = router;
