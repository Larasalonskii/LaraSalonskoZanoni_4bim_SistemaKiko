let valorTotal = 0;

const API_BASE_URL = window.location.origin;

// ======================================================
// OBTER CARRINHO
// ======================================================

function obterCarrinho() {
    try {
        return JSON.parse(sessionStorage.getItem('carrinho')) || [];
    } catch (error) {
        console.error('Erro ao ler carrinho:', error);
        return [];
    }
}

// ======================================================
// FORMATAR PREÇO
// ======================================================

function formatarPreco(valor) {
    return Number(valor).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

// ======================================================
// CARREGAR TELA DE FINALIZAÇÃO
// ======================================================

function carregarFinalizar() {
    const tbodyLista = document.getElementById('listaFinalizar');
    const carrinho = obterCarrinho();

    tbodyLista.innerHTML = '';

    let total = 0;

    const botaoFinalizar =
        document.getElementById('btn-finalizar');

    if (carrinho.length === 0) {
        tbodyLista.innerHTML = `
            <tr>
                <td colspan="5" style="text-align:center; padding:20px;">
                    Carrinho vazio. Volte e adicione itens.
                </td>
            </tr>
        `;

        botaoFinalizar.disabled = true;

        document.getElementById('total-final').textContent =
            'Total Final: R$ 0,00';

        valorTotal = 0;

        return;
    }

    botaoFinalizar.disabled = false;

    carrinho.forEach(prod => {
        const codigo = prod.id_produto_tom || prod.id || prod.codigo;
        const quantidade = Number(prod.quantidade);
        const preco = Number(prod.preco);

        if (
            !codigo ||
            !Number.isInteger(quantidade) ||
            quantidade < 1 ||
            !Number.isFinite(preco) ||
            preco < 0
        ) {
            throw new Error(
                `Produto com dados inválidos: ${prod.nome || 'Sem nome'}`
            );
        }

        const subtotal = preco * quantidade;
        total += subtotal;

        const linha = document.createElement('tr');

        const valores = [
            codigo,
            prod.nome,
            `${formatarPreco(preco)} / unidade`,
            `${quantidade} unidade(s)`,
            formatarPreco(subtotal)
        ];

        valores.forEach(valor => {
            const td = document.createElement('td');
            td.textContent = valor;
            linha.appendChild(td);
        });

        tbodyLista.appendChild(linha);
    });

    document.getElementById('total-final').textContent =
        `Valor total: ${formatarPreco(total)}`;

    valorTotal = total;
}

// ======================================================
// PREPARAR ITENS DO PEDIDO
// ======================================================

function obterCarrinhoDoStorage(idPedido) {
    const carrinho = obterCarrinho();

    return carrinho.map(item => ({
        pedido_id_pedido: Number(idPedido),
        produto_tom_id_produto_tom: Number(item.id_produto_tom),
        quantidade: Number(item.quantidade),
        preco_unitario: Number(item.preco)
    }));
}

// ======================================================
// PREPARAR CHECKOUT
// ======================================================

async function enviarDadosParaBD() {
    const carrinho = obterCarrinho();

    if (carrinho.length === 0) {
        mostrarAlerta('O carrinho está vazio.');
        return;
    }

    const botaoFinalizar = document.getElementById('btn-finalizar');

    try {
        valorTotal = carrinho.reduce((total, item) => {
            return total + (Number(item.preco) * Number(item.quantidade));
        }, 0);

        for (const item of carrinho) {
            if (
                !item.id_produto_tom ||
                !Number.isInteger(Number(item.quantidade)) ||
                Number(item.quantidade) < 1 ||
                !Number.isFinite(Number(item.preco)) ||
                Number(item.preco) < 0
            ) {
                throw new Error(
                    `Dados inválidos no produto: ${item.nome || 'Sem nome'}`
                );
            }
        }

        // Nesta etapa apenas preparamos o checkout.
        // O pedido só será criado depois da validação do pagamento.

        const dadosCheckout = {
            valor_total: Number(valorTotal.toFixed(2))
        };

        sessionStorage.setItem(
            'dadosCheckout',
            JSON.stringify(dadosCheckout)
        );

        sessionStorage.removeItem('dadosPagamento');

        window.location.href =
            `${API_BASE_URL}/pagamento/abrirTelaPagamento`;

    } catch (erro) {
        console.error('Erro ao preparar checkout:', erro);

        mostrarAlerta(
            `Não foi possível continuar: ${erro.message}`
        );

        botaoFinalizar.disabled = false;
        botaoFinalizar.textContent = 'Finalizar Pedido';
    }
}

// ======================================================
// EVENTOS
// ======================================================

document.addEventListener('DOMContentLoaded', () => {
    document
        .getElementById('btn-finalizar')
        .addEventListener('click', enviarDadosParaBD);

    carregarFinalizar();
});