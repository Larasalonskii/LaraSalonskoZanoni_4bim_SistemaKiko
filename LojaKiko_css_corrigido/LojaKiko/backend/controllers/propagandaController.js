const path = require('path');
const fs = require('fs/promises');
const { query } = require('../database');

const DIRETORIO = path.join(__dirname, '..', '..', 'imagens', 'propagandas');

function validarTexto(valor, max, campo) {
    const texto = String(valor ?? '').trim();
    if (texto.length > max) throw new Error(`${campo} deve ter no máximo ${max} caracteres.`);
    return texto;
}

function validarLink(valor) {
    const link = String(valor || '/menu').trim();
    if (link.startsWith('/') && !link.startsWith('//')) return link;
    if (link.startsWith('http://') || link.startsWith('https://')) return link;
    throw new Error('O link deve começar com / ou usar http:// ou https://.');
}

exports.listarAtivas = async (req, res) => {
    try {
        const r = await query(
            `SELECT id_propaganda, titulo, descricao, texto_botao,
                    link_destino, imagem, ordem, ativo
             FROM propaganda WHERE ativo = TRUE
             ORDER BY ordem ASC, id_propaganda DESC`
        );
        res.json(r.rows);
    } catch (e) {
        console.error('Erro ao listar propagandas ativas:', e);
        res.status(500).json({ error: 'Não foi possível carregar as propagandas.' });
    }
};

exports.listar = async (req, res) => {
    try {
        const r = await query(
            `SELECT id_propaganda, titulo, descricao, texto_botao,
                    link_destino, imagem, ordem, ativo
             FROM propaganda ORDER BY ordem ASC, id_propaganda DESC`
        );
        res.json(r.rows);
    } catch (e) {
        console.error('Erro ao listar propagandas:', e);
        res.status(500).json({ error: 'Não foi possível listar as propagandas.' });
    }
};

exports.obter = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID inválido.' });
    try {
        const r = await query('SELECT * FROM propaganda WHERE id_propaganda = $1', [id]);
        if (!r.rows.length) return res.status(404).json({ error: 'Propaganda não encontrada.' });
        res.json(r.rows[0]);
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: 'Não foi possível consultar a propaganda.' });
    }
};

exports.criar = async (req, res) => {
    try {
        const titulo = validarTexto(req.body.titulo, 100, 'Título');
        const descricao = validarTexto(req.body.descricao, 250, 'Descrição');
        const textoBotao = validarTexto(req.body.texto_botao || 'SAIBA MAIS', 35, 'Texto do botão');
        const link = validarLink(validarTexto(req.body.link_destino || '/menu', 500, 'Link'));
        const ordem = Number(req.body.ordem || 0);
        const ativo = req.body.ativo === 'true' || req.body.ativo === true;
        if (!titulo) return res.status(400).json({ error: 'Informe o título da propaganda.' });
        if (!Number.isInteger(ordem) || ordem < 0) return res.status(400).json({ error: 'A ordem deve ser um número inteiro maior ou igual a zero.' });
        if (!req.file) return res.status(400).json({ error: 'Selecione uma imagem para a propaganda.' });

        await fs.mkdir(DIRETORIO, { recursive: true });
        const ext = path.extname(req.file.originalname).toLowerCase();
        const nomeArquivo = `propaganda-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
        await fs.writeFile(path.join(DIRETORIO, nomeArquivo), req.file.buffer);

        const imagem = `/imagens-propagandas/${nomeArquivo}`;
        const r = await query(
            `INSERT INTO propaganda
             (titulo, descricao, texto_botao, link_destino, imagem, ordem, ativo)
             VALUES ($1,$2,$3,$4,$5,$6,$7)
             RETURNING *`,
            [titulo, descricao, textoBotao, link, imagem, ordem, ativo]
        );
        res.status(201).json(r.rows[0]);
    } catch (e) {
        console.error('Erro ao criar propaganda:', e);
        res.status(400).json({ error: e.message || 'Não foi possível cadastrar a propaganda.' });
    }
};

exports.atualizar = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID inválido.' });
    try {
        const atual = await query('SELECT * FROM propaganda WHERE id_propaganda = $1', [id]);
        if (!atual.rows.length) return res.status(404).json({ error: 'Propaganda não encontrada.' });
        const anterior = atual.rows[0];

        const titulo = validarTexto(req.body.titulo, 100, 'Título');
        const descricao = validarTexto(req.body.descricao, 250, 'Descrição');
        const textoBotao = validarTexto(req.body.texto_botao || 'SAIBA MAIS', 35, 'Texto do botão');
        const link = validarLink(validarTexto(req.body.link_destino || '/menu', 500, 'Link'));
        const ordem = Number(req.body.ordem || 0);
        const ativo = req.body.ativo === 'true' || req.body.ativo === true;
        if (!titulo) return res.status(400).json({ error: 'Informe o título da propaganda.' });
        if (!Number.isInteger(ordem) || ordem < 0) return res.status(400).json({ error: 'A ordem deve ser um número inteiro maior ou igual a zero.' });

        let imagem = anterior.imagem;
        if (req.file) {
            await fs.mkdir(DIRETORIO, { recursive: true });
            const ext = path.extname(req.file.originalname).toLowerCase();
            const nomeArquivo = `propaganda-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
            await fs.writeFile(path.join(DIRETORIO, nomeArquivo), req.file.buffer);
            imagem = `/imagens-propagandas/${nomeArquivo}`;
        }

        const r = await query(
            `UPDATE propaganda
             SET titulo=$1, descricao=$2, texto_botao=$3, link_destino=$4,
                 imagem=$5, ordem=$6, ativo=$7
             WHERE id_propaganda=$8 RETURNING *`,
            [titulo, descricao, textoBotao, link, imagem, ordem, ativo, id]
        );

        if (req.file && anterior.imagem) {
            const nomeAntigo = path.basename(anterior.imagem);
            await fs.unlink(path.join(DIRETORIO, nomeAntigo)).catch(() => {});
        }
        res.json(r.rows[0]);
    } catch (e) {
        console.error('Erro ao atualizar propaganda:', e);
        res.status(400).json({ error: e.message || 'Não foi possível atualizar a propaganda.' });
    }
};

exports.excluir = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'ID inválido.' });
    try {
        const r = await query('DELETE FROM propaganda WHERE id_propaganda=$1 RETURNING imagem', [id]);
        if (!r.rows.length) return res.status(404).json({ error: 'Propaganda não encontrada.' });
        if (r.rows[0].imagem) {
            await fs.unlink(path.join(DIRETORIO, path.basename(r.rows[0].imagem))).catch(() => {});
        }
        res.json({ message: 'Propaganda excluída com sucesso.' });
    } catch (e) {
        console.error('Erro ao excluir propaganda:', e);
        res.status(500).json({ error: 'Não foi possível excluir a propaganda.' });
    }
};
