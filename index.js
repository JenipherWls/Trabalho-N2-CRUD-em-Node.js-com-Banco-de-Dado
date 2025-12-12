// index.js
const express = require("express");
const mysql = require("mysql");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Conexão com MySQL
const db = mysql.createConnection({
  host: "localhost",
  user: "root",      
  database: "new_schema", 
});

// Testar conexão
db.connect((err) => {
  if (err) {
    console.log("❌ Erro ao conectar ao MySQL:", err.message);
    return;
  }
  console.log("✅ Conectado ao MySQL!");
});

app.get("/", (req, res) => {
  res.send("API está funcionando! Use /produtos para ver os registros.");
});


// CREATE (Inserir)
app.post("/produtos", (req, res) => {
  const { nome, preco, categoria } = req.body;

  if (!nome || !preco || !categoria) {
    return res.status(400).json({ error: "nome, preco e categoria são obrigatórios" });
  }

  const sql = "INSERT INTO produtos (nome, preco, categoria) VALUES (?, ?, ?)";
  db.query(sql, [nome, preco, categoria], (err, result) => {
    if (err) return res.status(500).json({ error: "Erro ao inserir produto" });

    res.json({ message: "Produto criado!", id: result.insertId });
  });
});

// READ (Listar todos)
app.get("/produtos", (req, res) => {
  db.query("SELECT * FROM produtos ORDER BY id DESC", (err, rows) => {
    if (err) return res.status(500).json({ error: "Erro ao listar produtos" });

    res.json(rows);
  });
});

// READ por ID
app.get("/produtos/:id", (req, res) => {
  const { id } = req.params;

  db.query("SELECT * FROM produtos WHERE id = ?", [id], (err, rows) => {
    if (err) return res.status(500).json({ error: "Erro ao buscar produto" });

    if (rows.length === 0) return res.status(404).json({ error: "Produto não encontrado" });

    res.json(rows[0]);
  });
});

// UPDATE por ID
app.put("/produtos/:id", (req, res) => {
  const { id } = req.params;
  const { nome, preco, categoria } = req.body;

  const sql = "UPDATE produtos SET nome=?, preco=?, categoria=? WHERE id=?";
  db.query(sql, [nome, preco, categoria, id], (err, result) => {
    if (err) return res.status(500).json({ error: "Erro ao atualizar produto" });

    if (result.affectedRows === 0)
      return res.status(404).json({ error: "Produto não encontrado" });

    res.json({ message: "Produto atualizado!" });
  });
});

// DELETE por ID
app.delete("/produtos/:id", (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM produtos WHERE id = ?", [id], (err, result) => {
    if (err) return res.status(500).json({ error: "Erro ao deletar" });

    if (result.affectedRows === 0)
      return res.status(404).json({ error: "Produto não encontrado" });

    res.json({ message: "Produto deletado!" });
  });
});

// Servidor

app.listen(4000, () => {
  console.log("Rodando em http://localhost:4000");
});