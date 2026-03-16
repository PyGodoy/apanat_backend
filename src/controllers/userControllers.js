const pool = require('../config/database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const getAll = async (req,res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM users ORDER BY id'
        );
        res.status(200).json(result.rows);
    }
    catch (error) {
        res.status(500).json({error : error.message})
    }
}

const create = async(req,res) => {
    console.log('BODY RECEBIDO:', req.body);
    try {
        const {usuario, email, senha} = req.body;

        const senhaCriptografada = await bcrypt.hash(senha,10);

        const result = await pool.query(
            'INSERT INTO users (usuario, email, senha) VALUES ($1,$2,$3) RETURNING *',
            [usuario,email,senhaCriptografada]
        );
        res.status(201).json(result.rows[0]);
    }
    catch (error) {
        console.log('ERRO NO SERVIDOR:', error.message);
        res.status(500).json({error : error.message})
    }
};

const update = async (req,res) => {
    try{
        const {id} = req.params;
        const {nome, email, telefone} = req.body;

        const result = await pool.query (
            'UPDATE users SET nome = $1, email = $2, telefone = $3 WHERE id = $4 RETURNING *',
            [nome,email,telefone,id]
        )
        res.status(201).json(result.rows[0]);
    }
    catch (error) {
        res.status(500).json({error : error.message})
    }
};

const login = async (req,res) => {
    console.log('BODY RECEBIDO:', req.body);
    try {
        const {email, senha} = req.body;

        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        )
        
        const usuario = result.rows[0];

        const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

        if(senhaCorreta) {
            const token = jwt.sign(
                {id: usuario.id, email: usuario.email, role: usuario.role}, //payload
                process.env.JWT_SECRET,
                {expiresIn: '7d'}
            );
            console.log('TOKEN GERADO:', token);

            res.status(201).json({
                token: token,
                usuario: {
                    id: usuario.id,
                    usuario: usuario.usuario,
                    email: usuario.email,
                    role: usuario.role
                }
            });
        } else {
            res.status(401).json({error: "Email ou senha Inválidos"})
        }
        
    }
    catch (error) {
        console.log('ERRO NO SERVIDOR:', error.message);
        res.status(500).json({error: error.message})
    }
};

const getPerfil = async (req,res) => {
    try{
        const result = await pool.query(
            'SELECT * FROM users WHERE id = $1',
            [req.usuario.id]
        )

        const usuario = result.rows[0];
        res.status(200).json({
            foto: usuario.foto,
            usuario: usuario.usuario,
            email: usuario.email,
            telefone: usuario.telefone
        })
    }
    catch (error) {
        res.status(401).json({error: "Usuario sem token"})
    }
}

const getProfessores = async (req,res) => {
    try {
        const result = await pool.query(
            "SELECT id, usuario FROM users WHERE role = 'admin' ORDER BY usuario"
        );
        res.status(200).json(result.rows)
    } catch(error) {
        res.status(500).json({error : "Não foi possivel buscar professores"})
    }
}

const getAlunos = async (req,res) => {
    try {
        const result = await pool.query(
            "SELECT id, usuario, telefone, criado_em FROM users WHERE role = 'user' ORDER BY usuario"
        );
        res.status(200).json(result.rows)
    } catch(error) {
        res.status(500).json({error : "Não foi possivel buscar alunos"})
    }
}

const editarPerfil = async (req, res) => {
    console.log("🔥 ROTA PUT CHAMADA");

    try {
        console.log("BODY RECEBIDO:", req.body);
        console.log("USUARIO DO TOKEN:", req.usuario);

        const { usuario, email, telefone, foto } = req.body;
        const id = req.usuario?.id;

        console.log("ID EXTRAÍDO:", id);

        const result = await pool.query(
            'UPDATE users SET usuario = $1, email = $2, telefone = $3, foto = $4 WHERE id = $5 RETURNING *',
            [usuario, email, telefone, foto, id]
        );

        console.log("LINHAS AFETADAS:", result.rowCount);
        console.log("RESULTADO:", result.rows[0]);

        res.status(200).json(result.rows[0]);

    } catch (error) {
        console.log("💥 ERRO REAL NO BACKEND:");
        console.log(error);
        res.status(500).json({ error: error.message });
    }
};

const getAulas = async (req,res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM aulas ORDER BY horario',
        );
        res.status(200).json(result.rows);
    } catch (error) {
        res.status(500).json({error: "Aulas não encontradas"})
    }
}

const criarAula = async (req,res) => {
    try {
        const {diaSemana, horario, nomeProfessor, titulo, vagas} = req.body
        const result = await pool.query(
            `INSERT INTO aulas (dia_semana, horario, titulo, nome_professor, vagas) 
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [diaSemana, horario, titulo, nomeProfessor, vagas]
        );
        res.status(200).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({error: "Erro ao criar aula"});
    }
}

const deletarAula = async (req,res) => {
    try {
        const {id} = req.params
        const result = await pool.query(
            'DELETE FROM aulas WHERE id = $1',
            [id]
        );
        const aulaDeletada = result.rowCount > 0;
        res.status(200).json({aulaDeletada});
    } catch (error) {
        res.status(500).json({error : "Não foi possivel deletar a aula"})
    }
}

const realizarCheckin = async (req, res) => {
  try {
    const { aulaId, professor, horario } = req.body;
    const usuarioId = req.usuario.id;

    console.log("AULA:", aulaId);
    console.log("USUARIO:", usuarioId);

    // 🔎 1️⃣ Buscar o título da aula
    const aulaResult = await pool.query(
      "SELECT titulo FROM aulas WHERE id = $1",
      [aulaId]
    );

    if (aulaResult.rows.length === 0) {
      return res.status(404).json({ error: "Aula não encontrada" });
    }

    const nomeAula = aulaResult.rows[0].titulo;

    // 📝 2️⃣ Inserir check-in preenchendo TODAS as colunas obrigatórias
    const result = await pool.query(
      `INSERT INTO checkins (usuario_id, aula, aula_id, professor, horario )
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [usuarioId, nomeAula, aulaId, professor, horario]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    console.log("🔥 ERRO REAL DO BANCO:", error);
    res.status(500).json({ error: error.message });
  }
};

const getCheckinsMes = async (req,res) => {
    try {
        const result = await pool.query(
            'SELECT COUNT(*) from checkins WHERE usuario_id = $1 AND EXTRACT(MONTH FROM criado_em) = EXTRACT(MONTH FROM NOW()) AND EXTRACT(YEAR FROM criado_em) = EXTRACT(YEAR FROM NOW())',
            [req.usuario.id]
        )
        res.status(200).json({total : parseInt(result.rows[0].count)});
    } catch (error) {
        res.status(500).json({error : "Falha ao buscar check-ins no mês"})
    }
}

const verificarCheckin = async (req,res) => {
    console.log('VERIFICAR CHECKIN CHAMADO');
    console.log('QUERY:', req.query);
    try {
        const {aula} = req.query;
        const aulaId = parseInt(aula);
        console.log(`AULA ENVIADA: ${aulaId}`);
        const result = await pool.query(
            `SELECT id 
            FROM checkins 
            WHERE usuario_id = $1 
            AND aula_id = $2 
            AND DATE(criado_em) = (CURRENT_TIMESTAMP AT TIME ZONE 'America/Sao_Paulo')::date`,
            [req.usuario.id, aulaId]
        );
        if (result.rows.length === 0) {
            return res.status(200).json({
                jaFez: false,
                checkInId: null
            });
        }

        res.status(200).json({
            jaFez: true,
            checkInId: result.rows[0].id
        });
    } catch (error) {
        res.status(500).json({error: "Check-in não realizado"})
    }
}

const deletarCheckin = async (req, res) => {
    console.log('DELETAR CHECKIN CHAMADO');
    console.log('QUERY:', req.query);
    try {
        const {id} = req.query;
        const result = await pool.query(
            'DELETE FROM checkins WHERE id = $1 AND usuario_id = $2 ',
            [id, req.usuario.id]
        )
        const checkinDeletado = result.rowCount > 0;
        res.status(200).json({checkinDeletado});
    } catch (error) {
        res.status(500).json({error: "Não foi possivel deletar check-in"})
    }
}

const getHistorico = async (req,res) => {
    try {
        const result = await pool.query(
            'SELECT c.*, a.horario, a.nome_professor FROM checkins c JOIN aulas a ON c.aula_id = a.id WHERE c.usuario_id = $1 ORDER BY c.criado_em DESC',
            [req.usuario.id]
        )
        res.status(200).json(result.rows);
    } catch(error) {
        res.status(500).json({error : "Não foi possivel buscar o histórico"})
    }
}

const getTotalAulas = async (req,res) => {
    try {
        const result = await pool.query(
            'SELECT COUNT(*) FROM checkins WHERE usuario_id = $1',
            [req.usuario.id]
        )
        res.status(200).json({total: parseInt(result.rows[0].count)})
    } catch (error) {
        res.status(500).json({error: "Falha ao buscar total de aulas"})
    }
}

module.exports = {
    getAll, 
    create, 
    update, 
    login, 
    getPerfil, 
    getProfessores,
    getAlunos,
    editarPerfil, 
    getAulas,
    criarAula,
    deletarAula, 
    realizarCheckin, 
    getCheckinsMes, 
    verificarCheckin, 
    deletarCheckin,
    getHistorico, 
    getTotalAulas,
}