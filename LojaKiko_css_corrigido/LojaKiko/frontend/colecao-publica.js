
const API_BASE_URL = window.location.origin;

const nomeColecao = document.getElementById('nomeColecao');
const descricaoColecao = document.getElementById('descricaoColecao');
const listaProdutos = document.getElementById('listaProdutos');
const quantidadeProdutos = document.getElementById('quantidadeProdutos');

function formatarPreco(valor) {
    return Number(valor || 0).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

function mostrarMensagem(mensagem) {
    listaProdutos.innerHTML = '';

    const elemento = document.createElement('p');
    elemento.className = 'mensagem';
    elemento.textContent = mensagem;

    listaProdutos.appendChild(elemento);
}

function criarCardProduto(produto) {
    const card = document.createElement('article');
    card.className = 'produto-card';

    const imagem = document.createElement('img');

    imagem.src = `${API_BASE_URL}/view-image/${produto.id_produto}`;
    imagem.alt = produto.nome_produto || 'Produto KIKO MILANO';
    imagem.loading = 'lazy';

    imagem.onerror = function () {
        this.onerror = null;
        this.src = '/imagem-sem-foto.svg';
    };

    const informacoes = document.createElement('div');
    informacoes.className = 'produto-info';

    const nome = document.createElement('h3');
    nome.textContent = produto.nome_produto || 'Produto';

    const preco = document.createElement('p');
    preco.className = 'produto-preco';
    preco.textContent = formatarPreco(
        produto.preco_unitario_produto
    );

    const id = document.createElement('span');
    id.className = 'produto-id';
    id.textContent = `Código: ${produto.id_produto}`;

    informacoes.append(nome, preco, id);
    card.append(imagem, informacoes);

    return card;
}

async function carregarColecao() {
    const parametros = new URLSearchParams(window.location.search);
    const idColecao = Number(parametros.get('id'));

    if (!Number.isInteger(idColecao) || idColecao <= 0) {
        nomeColecao.textContent = 'Coleção não encontrada';
        descricaoColecao.textContent = 'O endereço informado é inválido.';
        quantidadeProdutos.textContent = '';
        mostrarMensagem('Verifique o link e tente novamente.');
        return;
    }

    try {
        const [respostaColecao, respostaProdutos] = await Promise.all([
            fetch(`${API_BASE_URL}/colecao/${idColecao}`),
            fetch(`${API_BASE_URL}/produto`)
        ]);

        if (!respostaColecao.ok) {
            throw new Error('Não foi possível encontrar esta coleção.');
        }

        if (!respostaProdutos.ok) {
            throw new Error('Não foi possível carregar os produtos.');
        }

        const colecao = await respostaColecao.json();
        const produtos = await respostaProdutos.json();

        nomeColecao.textContent = colecao.nome_colecao;
        document.title = `${colecao.nome_colecao} | KIKO MILANO`;

        descricaoColecao.textContent =
            `Descubra os produtos da coleção ${colecao.nome_colecao}.`;

        const produtosDaColecao = produtos.filter(produto =>
            Number(produto.colecao_id_colecao) === idColecao
        );

        quantidadeProdutos.textContent =
            `${produtosDaColecao.length} produto(s)`;

        listaProdutos.innerHTML = '';

        if (!produtosDaColecao.length) {
            mostrarMensagem(
                'Ainda não existem produtos cadastrados nesta coleção.'
            );
            return;
        }

        produtosDaColecao.forEach(produto => {
            listaProdutos.appendChild(criarCardProduto(produto));
        });

    } catch (erro) {
        console.error('Erro ao carregar coleção:', erro);

        nomeColecao.textContent = 'Não foi possível carregar';
        descricaoColecao.textContent = '';
        quantidadeProdutos.textContent = '';

        mostrarMensagem(erro.message);
    }
}

document.addEventListener('DOMContentLoaded', carregarColecao);
