
const express = require("express");
const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

const dataDir = path.join(__dirname, "data");
const dataFile = path.join(dataDir, "pessoas.json");

// Configuração dos middlewares
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Criar a pasta de armazenamento
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Criar o arquivo JSON caso não exista
if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, "[]");
}

// Ler pessoas cadastradas
function lerPessoas() {
    const dados = fs.readFileSync(dataFile, "utf8");
    return JSON.parse(dados.replace(/^\uFEFF/, ""));
}

// Salvar pessoas
function salvarPessoas(pessoas) {
    fs.writeFileSync(
        dataFile,
        JSON.stringify(pessoas, null, 2),
        "utf8"
    );
}

// Validar os dados recebidos
function validarPessoa(dados) {
    const { nome, idade, peso } = dados;

    if (typeof nome !== "string" || !nome.trim()) {
        return "Informe um nome válido.";
    }

    if (
        typeof idade !== "number" ||
        !Number.isInteger(idade) ||
        idade < 0
    ) {
        return "Informe uma idade válida.";
    }

    if (
        typeof peso !== "number" ||
        !Number.isFinite(peso) ||
        peso <= 0
    ) {
        return "Informe um peso válido.";
    }

    return null;
}

// Verificar funcionamento da API
app.get("/api/health", (req, res) => {
    res.json({
        status: "online",
        message: "API People Manager funcionando!"
    });
});

// Listar todas as pessoas
app.get("/api/pessoas", (req, res) => {
    res.json(lerPessoas());
});

// Buscar pessoa pelo ID
app.get("/api/pessoas/:id", (req, res) => {
    const pessoas = lerPessoas();

    const pessoa = pessoas.find(
        p => p.id === req.params.id
    );

    if (!pessoa) {
        return res.status(404).json({
            message: "Pessoa não encontrada."
        });
    }

    res.json(pessoa);
});

// Cadastrar pessoa
app.post("/api/pessoas", (req, res) => {
    const dados = req.body || {};
    const erro = validarPessoa(dados);

    if (erro) {
        return res.status(400).json({
            message: erro
        });
    }

    const { nome, idade, peso } = dados;
    const pessoas = lerPessoas();

    const novaPessoa = {
        id: randomUUID(),
        nome: nome.trim(),
        idade,
        peso,
        criadoEm: new Date().toISOString()
    };

    pessoas.push(novaPessoa);
    salvarPessoas(pessoas);

    res.status(201).json(novaPessoa);
});

// Atualizar pessoa
app.put("/api/pessoas/:id", (req, res) => {
    const dados = req.body || {};
    const erro = validarPessoa(dados);

    if (erro) {
        return res.status(400).json({
            message: erro
        });
    }

    const pessoas = lerPessoas();

    const index = pessoas.findIndex(
        p => p.id === req.params.id
    );

    if (index === -1) {
        return res.status(404).json({
            message: "Pessoa não encontrada."
        });
    }

    const { nome, idade, peso } = dados;

    pessoas[index] = {
        ...pessoas[index],
        nome: nome.trim(),
        idade,
        peso,
        atualizadoEm: new Date().toISOString()
    };

    salvarPessoas(pessoas);

    res.json(pessoas[index]);
});

// Excluir pessoa
app.delete("/api/pessoas/:id", (req, res) => {
    const pessoas = lerPessoas();

    const index = pessoas.findIndex(
        p => p.id === req.params.id
    );

    if (index === -1) {
        return res.status(404).json({
            message: "Pessoa não encontrada."
        });
    }

    pessoas.splice(index, 1);
    salvarPessoas(pessoas);

    res.json({
        message: "Pessoa excluída com sucesso."
    });
});

// Tratamento de erros
app.use((err, req, res, next) => {
    console.error(err.message);

    res.status(err.status === 400 ? 400 : 500).json({
        message: "Erro ao processar a solicitação."
    });
});

// Inicializar servidor
app.listen(PORT, () => {
    console.log("================================");
    console.log("People Manager");
    console.log(`Servidor: http://localhost:${PORT}`);
    console.log("================================");
});
