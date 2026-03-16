const pool = require('../config/database')

const getNotificacoes = async (req,res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM notificacoes ORDER BY data DESC',
        );
        res.status(200).json(result.rows)
    } catch (error) {
        res.status(500).json({error: "Erro ao buscar notificações"})
    }
};

const createNotificacao = async (req,res) => {
    try {
        const {nome_professor, descricao, data, horario} = req.body;

        const result = await pool.query(
            'INSERT INTO notificacoes (nome_professor, descricao, data, horario) VALUES ($1,$2,$3,$4) RETURNING *',
            [nome_professor,descricao,data,horario]
        )
        res.status(200).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({error: "Erro ao criar notificação"})
    }
}

const editarNotificacao = async (req,res) => {
    try {
        const {id} = req.params;

        const result = await pool.query(
            'UPDATE notifcacoes SET nome_professor = $1, descricao = $2, data = $3, horario = $4 WHERE id = $5 RETURNING *',
            [nome_professor,descricao,data,horario,id]
        )
        res.status(200).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({error: "Erro ao editar notificação"})
    }
}

const deletarNotificacao = async (req,res) => {
    try {
        const {id} = req.params

        const result = await pool.query(
            'DELETE FROM notificacoes WHERE id = $1',
            [id]
        )
        res.status(200).json({ deletado: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

module.exports = { getNotificacoes, createNotificacao, editarNotificacao, deletarNotificacao };