
const API_URL = "/api/pessoas";

const form = document.getElementById("formPessoa");
const inputNome = document.getElementById("nome");
const inputIdade = document.getElementById("idade");
const inputPeso = document.getElementById("peso");

const listaPessoas = document.getElementById("listaPessoas");
const totalPessoas = document.getElementById("totalPessoas");
const mensagem = document.getElementById("mensagem");

const tituloFormulario = document.getElementById("tituloFormulario");
const btnSalvar = document.getElementById("btnSalvar");
const btnCancelar = document.getElementById("btnCancelar");

let pessoaEditando = null;

// Comunicação com a API
async function requisicao(url, opcoes = {}) {
    const resposta = await fetch(url, opcoes);
    const dados = await resposta.json();

    if (!resposta.ok) {
        throw new Error(
            dados.message || "Erro na comunicação com o servidor."
        );
    }

    return dados;
}

// Exibir mensagens
function mostrarMensagem(texto, tipo) {
    mensagem.textContent = texto;
    mensagem.className = tipo;
}

// Criar célula da tabela
function criarCelula(texto) {
    const td = document.createElement("td");
    td.textContent = texto;
    return td;
}

// Listar pessoas
async function carregarPessoas() {
    try {
        const pessoas = await requisicao(API_URL);

        totalPessoas.textContent = pessoas.length;
        listaPessoas.replaceChildren();

        if (pessoas.length === 0) {
            const linha = document.createElement("tr");
            const celula = criarCelula("Nenhuma pessoa cadastrada.");

            celula.colSpan = 4;
            celula.className = "vazio";

            linha.appendChild(celula);
            listaPessoas.appendChild(linha);

            return;
        }

        pessoas.forEach(pessoa => {
            const linha = document.createElement("tr");

            linha.appendChild(criarCelula(pessoa.nome));
            linha.appendChild(criarCelula(`${pessoa.idade} anos`));
            linha.appendChild(criarCelula(`${pessoa.peso} kg`));

            const celulaAcoes = document.createElement("td");
            const acoes = document.createElement("div");

            acoes.className = "acoes";

            const editar = document.createElement("button");

            editar.textContent = "Editar";
            editar.className = "btn-editar";

            editar.addEventListener("click", () => {
                editarPessoa(pessoa);
            });

            const excluir = document.createElement("button");

            excluir.textContent = "Excluir";
            excluir.className = "btn-excluir";

            excluir.addEventListener("click", () => {
                excluirPessoa(pessoa.id);
            });

            acoes.appendChild(editar);
            acoes.appendChild(excluir);

            celulaAcoes.appendChild(acoes);
            linha.appendChild(celulaAcoes);

            listaPessoas.appendChild(linha);
        });

    } catch (erro) {
        mostrarMensagem(erro.message, "erro");
    }
}

// Cadastrar ou atualizar pessoa
form.addEventListener("submit", async evento => {
    evento.preventDefault();

    const dados = {
        nome: inputNome.value.trim(),
        idade: Number(inputIdade.value),
        peso: Number(inputPeso.value)
    };

    if (
        !dados.nome ||
        !Number.isInteger(dados.idade) ||
        dados.idade < 0 ||
        !Number.isFinite(dados.peso) ||
        dados.peso <= 0
    ) {
        mostrarMensagem("Preencha os campos corretamente.", "erro");
        return;
    }

    const editando = pessoaEditando !== null;

    const url = editando
        ? `${API_URL}/${pessoaEditando}`
        : API_URL;

    const metodo = editando ? "PUT" : "POST";

    btnSalvar.disabled = true;

    try {
        await requisicao(url, {
            method: metodo,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dados)
        });

        limparFormulario();

        mostrarMensagem(
            editando
                ? "Pessoa atualizada com sucesso!"
                : "Pessoa cadastrada com sucesso!",
            "sucesso"
        );

        await carregarPessoas();

    } catch (erro) {
        mostrarMensagem(erro.message, "erro");

    } finally {
        btnSalvar.disabled = false;
    }
});

// Preencher formulário para edição
function editarPessoa(pessoa) {
    pessoaEditando = pessoa.id;

    inputNome.value = pessoa.nome;
    inputIdade.value = pessoa.idade;
    inputPeso.value = pessoa.peso;

    tituloFormulario.textContent = "Editar pessoa";
    btnSalvar.textContent = "Salvar alterações";
    btnCancelar.hidden = false;

    mostrarMensagem("", "");

    inputNome.focus();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Excluir pessoa
async function excluirPessoa(id) {
    const confirmar = window.confirm(
        "Tem certeza que deseja excluir esta pessoa?"
    );

    if (!confirmar) {
        return;
    }

    try {
        await requisicao(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (pessoaEditando === id) {
            limparFormulario();
        }

        mostrarMensagem(
            "Pessoa excluída com sucesso!",
            "sucesso"
        );

        await carregarPessoas();

    } catch (erro) {
        mostrarMensagem(erro.message, "erro");
    }
}

// Limpar formulário
function limparFormulario() {
    form.reset();

    pessoaEditando = null;

    tituloFormulario.textContent = "Cadastrar pessoa";
    btnSalvar.textContent = "Cadastrar pessoa";
    btnCancelar.hidden = true;
}

// Cancelar edição
btnCancelar.addEventListener("click", () => {
    limparFormulario();
    mostrarMensagem("", "");
});

// Carregar registros ao abrir a página
carregarPessoas();
