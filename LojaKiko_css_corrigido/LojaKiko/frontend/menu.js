const API_BASE_URL = window.location.origin;
const API_IMAGEM_PREFIX = '/view-image';

const carrosselWrapper = document.getElementById('carrossel-wrapper');
const contadorCarrinho = document.getElementById('contadorCarrinho');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const itemMenuCadastros = document.getElementById('itemMenuCadastros');

// Busca e filtros da vitrine
const campoBusca = document.getElementById('buscaProduto');
const btnBuscarProduto = document.getElementById('btnBuscarProduto');
const abrirFiltrosBtn = document.getElementById('abrirFiltros');
const fecharFiltrosBtn = document.getElementById('fecharFiltros');
const painelFiltros = document.getElementById('painelFiltros');
const fundoFiltros = document.getElementById('fundoFiltros');
const filtroCategoria = document.getElementById('filtroCategoria');
const filtroColecao = document.getElementById('filtroColecao');
const precoMinimo = document.getElementById('precoMinimo');
const precoMaximo = document.getElementById('precoMaximo');
const limparFiltrosBtn = document.getElementById('limparFiltros');
const aplicarFiltrosBtn = document.getElementById('aplicarFiltros');
const resultadoBusca = document.getElementById('resultadoBusca');

let todosProdutos = [];
let filtrosAplicados = {
    categoria: '',
    colecao: '',
    minimo: '',
    maximo: ''
};


// ======================================================
// USUÁRIO E LOGIN
// ======================================================

function handleUserAction(action) {
    if (action === 'sair') logout();
    if (action === 'entrar') window.location.href = '/login';
    if (action === 'modoCliente') alterarModo('cliente');
    if (action === 'modoFuncionario') alterarModo('funcionario');
}

async function alterarModo(modo) {
    try {
        const resposta = await fetch(`${API_BASE_URL}/login/selecionarModo`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ modo })
        });

        const dados = await resposta.json();

        if (!resposta.ok || dados.status !== 'ok') {
            throw new Error('Não foi possível alterar o modo de acesso.');
        }

        window.location.href = '/menu';

    } catch (erro) {
        console.error('Erro ao alterar modo:', erro);
        mostrarAlerta(erro.message);
    }
}

async function logout() {
    try {
        const res = await fetch(`${API_BASE_URL}/login/logout`, {
            credentials: 'include'
        });

        window.location.href = '/menu';
        return res.ok;

    } catch (error) {
        console.error('Erro ao sair:', error);
        window.location.href = '/menu';
        return false;
    }
}

async function verificarAutorizacao() {
    try {
        const res = await fetch(
            `${API_BASE_URL}/login/verificaSeUsuarioEstaLogado`,
            { credentials: 'include' }
        );

        const resposta = await res.json();
        const logado = resposta.status === 'ok';

        let usuario = null;

        if (logado) {
            try {
                usuario = JSON.parse(resposta.usuario || '{}');
            } catch (_) {}
        }

        const ehFuncionario = !!usuario?.ehFuncionario;
        const modo = ehFuncionario ? (usuario.modo || 'cliente') : 'cliente';

        if (ehFuncionario && !usuario.modo) {
            window.location.href = '/login/escolher-perfil';
            return false;
        }

        if (itemMenuCadastros) {
            const acessoCadastros = ehFuncionario && modo === 'funcionario';

            itemMenuCadastros.hidden = !acessoCadastros;

            itemMenuCadastros.classList.toggle(
                'gerente-acesso-total',
                acessoCadastros
            );
        }

        const usuarioSelect = document.getElementById('oUsuario');

        if (usuarioSelect) {
            usuarioSelect.innerHTML = '';

            const opcao = document.createElement('option');
            opcao.value = '';

            opcao.textContent = logado
                ? `${usuario.nome} · ${modo === 'funcionario' ? 'Funcionário' : 'Cliente'}`
                : 'Minha conta';

            usuarioSelect.appendChild(opcao);

            if (ehFuncionario) {
                const trocar = document.createElement('option');

                trocar.value = modo === 'funcionario'
                    ? 'modoCliente'
                    : 'modoFuncionario';

                trocar.textContent = modo === 'funcionario'
                    ? 'Mudar para cliente'
                    : 'Mudar para funcionário';

                usuarioSelect.appendChild(trocar);
            }

            const sair = document.createElement('option');

            sair.value = logado ? 'sair' : 'entrar';
            sair.textContent = logado ? 'Sair' : 'Entrar';

            usuarioSelect.appendChild(sair);
        }

        return logado;

    } catch (error) {
        console.error('Erro ao verificar login:', error);

        if (itemMenuCadastros) {
            itemMenuCadastros.hidden = true;
        }

        return false;
    }
}


// ======================================================
// CARRINHO
// ======================================================

function obterCarrinho() {
    try {
        return JSON.parse(
            sessionStorage.getItem('carrinho')
        ) || [];

    } catch (error) {
        console.error('Erro ao ler carrinho:', error);
        return [];
    }
}

function salvarCarrinho(carrinho) {
    sessionStorage.setItem(
        'carrinho',
        JSON.stringify(carrinho)
    );

    atualizarContadorCarrinho();
}

function atualizarContadorCarrinho() {
    const carrinho = obterCarrinho();

    const totalUnidades = carrinho.reduce(
        (total, item) => total + Number(item.quantidade || 0),
        0
    );

    if (contadorCarrinho) {
        contadorCarrinho.textContent = totalUnidades;
    }
}


// ======================================================
// FORMATAÇÃO DE PREÇO
// ======================================================

function formatarPreco(valor) {
    return Number(valor).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}


// ======================================================
// CRIAR CARD DO PRODUTO
// ======================================================

function criarCardProduto(produto) {

    const card = document.createElement('div');

card.classList.add(
    'produto-card',
    'produto-card-clicavel'
);

card.setAttribute('role', 'link');
card.setAttribute('tabindex', '0');
card.setAttribute(
    'aria-label',
    `Ver detalhes de ${produto.nome_produto || 'produto'}`
);

    const id = produto.id_produto;
    const nome = produto.nome_produto || 'Produto';
    const preco = Number(produto.preco_unitario_produto);

    const tons = Array.isArray(produto.tons)
        ? produto.tons
        : [];

    // Imagem
    const imagem = document.createElement('img');

    imagem.src = `${API_BASE_URL}${API_IMAGEM_PREFIX}/${id}`;
    imagem.alt = nome;
    imagem.className = 'card-imagem';

    imagem.onerror = function () {
        this.onerror = null;
        this.src = '/imagem-sem-foto.svg';
    };

    // Nome
    const titulo = document.createElement('div');

    titulo.className = 'card-titulo';
    titulo.textContent = nome;

    // ID
    const detalheId = document.createElement('div');

    detalheId.className = 'card-detalhe';
    detalheId.textContent = `ID: ${id}`;

    // Preço
    const detalhePreco = document.createElement('div');

    detalhePreco.className = 'card-preco';
    detalhePreco.textContent =
        `${formatarPreco(preco)} / Unidade`;

    // Seleção de tom
    const areaTom = document.createElement('div');
    areaTom.className = 'card-selecao-tom';

    const labelTom = document.createElement('label');
    labelTom.textContent = 'Escolha o tom:';

    const selectTom = document.createElement('select');
    selectTom.className = 'select-tom';

    const opcaoInicial = document.createElement('option');

    opcaoInicial.value = '';
    opcaoInicial.textContent = 'Selecione um tom';

    selectTom.appendChild(opcaoInicial);

    tons.forEach(tom => {
        const option = document.createElement('option');

        option.value = tom.id_produto_tom;

        option.textContent =
            `${tom.nome_tom} (Estoque: ${tom.quantidade_estoque_tom})`;

        selectTom.appendChild(option);
    });

    labelTom.appendChild(selectTom);
    areaTom.appendChild(labelTom);

    // Estoque do tom selecionado
    const detalheEstoque = document.createElement('div');

    detalheEstoque.className = 'card-detalhe';

    detalheEstoque.textContent = tons.length > 0
        ? 'Selecione um tom'
        : 'Produto sem tons cadastrados';

    // Quantidade
    const areaQuantidade = document.createElement('div');

    areaQuantidade.className = 'card-selecao-quantidade';

    const labelQuantidade = document.createElement('label');
    labelQuantidade.textContent = 'Quantidade:';

    const input = document.createElement('input');

    input.type = 'number';
    input.className = 'input-quantidade';
    input.value = 1;
    input.min = 1;
    input.step = 1;
    input.disabled = true;

    const btnMenos = document.createElement('button');

    btnMenos.type = 'button';
    btnMenos.textContent = '−';
    btnMenos.className = 'btn-quantidade';
    btnMenos.disabled = true;

    const btnMais = document.createElement('button');

    btnMais.type = 'button';
    btnMais.textContent = '+';
    btnMais.className = 'btn-quantidade';
    btnMais.disabled = true;

    // Botão adicionar
    const botaoAdicionar = document.createElement('button');

    botaoAdicionar.type = 'button';
    botaoAdicionar.className = 'btn-carrinho';

    botaoAdicionar.textContent = tons.length > 0
        ? 'ADICIONAR AO CARRINHO'
        : 'SEM TONS CADASTRADOS';

    botaoAdicionar.disabled = tons.length === 0;

    // Atualiza o estoque conforme o tom escolhido
    function atualizarEstoqueSelecionado() {

        const tomSelecionado = tons.find(
            tom => String(tom.id_produto_tom) === selectTom.value
        );

        if (!tomSelecionado) {
            detalheEstoque.textContent = 'Selecione um tom';

            input.value = 1;
            input.max = 0;
            input.disabled = true;

            btnMenos.disabled = true;
            btnMais.disabled = true;
            botaoAdicionar.disabled = true;

            return;
        }

        const estoque = Number(
            tomSelecionado.quantidade_estoque_tom
        );

        detalheEstoque.textContent =
            `Estoque do tom ${tomSelecionado.nome_tom}: ${estoque} unidade(s)`;

        input.max = estoque;
        input.value = estoque > 0 ? 1 : 0;
        input.disabled = estoque <= 0;

        btnMenos.disabled = estoque <= 0;
        btnMais.disabled = estoque <= 0;
        botaoAdicionar.disabled = estoque <= 0;

        if (estoque <= 0) {
            botaoAdicionar.textContent = 'SEM ESTOQUE';
        } else {
            botaoAdicionar.textContent = 'ADICIONAR AO CARRINHO';
        }
    }

    selectTom.addEventListener(
        'change',
        atualizarEstoqueSelecionado
    );

    // Diminuir quantidade
    btnMenos.addEventListener('click', () => {
        const quantidade = Number(input.value);

        if (quantidade > 1) {
            input.value = quantidade - 1;
        }
    });

    // Aumentar quantidade
    btnMais.addEventListener('click', () => {
        const quantidade = Number(input.value);
        const estoque = Number(input.max);

        if (quantidade < estoque) {
            input.value = quantidade + 1;
        } else {
            mostrarAlerta('Quantidade máxima disponível para este tom.');
        }
    });

    // Validar quantidade digitada
    input.addEventListener('change', () => {
        const estoque = Number(input.max);
        let quantidade = Number(input.value);

        if (!Number.isInteger(quantidade) || quantidade < 1) {
            quantidade = 1;
        }

        if (quantidade > estoque) {
            quantidade = estoque;
            mostrarAlerta('Quantidade maior que o estoque disponível.');
        }

        input.value = quantidade;
    });

    areaQuantidade.append(
        labelQuantidade,
        btnMenos,
        input,
        btnMais
    );

    // Adicionar produto e tom ao carrinho
    botaoAdicionar.addEventListener('click', () => {

        if (!selectTom.value) {
            mostrarAlerta('Selecione um tom antes de adicionar ao carrinho.');
            return;
        }

        adicionarAoCarrinho(
            id,
            selectTom.value,
            input.value
        );
    });

    // Montagem do card
    card.append(
        imagem,
        titulo,
        detalheId,
        detalhePreco,
        areaTom,
        detalheEstoque,
        areaQuantidade,
        botaoAdicionar
    );


    // Abrir página maior do produto ao clicar no card
function abrirDetalhesProduto() {
    window.location.href = `/menu/produto/${id}`;
}

card.addEventListener('click', (event) => {
    // Não abrir detalhes ao interagir com os controles do card
    if (
        event.target.closest(
            'button, select, input, label, a'
        )
    ) {
        return;
    }

    abrirDetalhesProduto();
});

card.addEventListener('keydown', (event) => {
    if (
        event.target !== card ||
        (event.key !== 'Enter' && event.key !== ' ')
    ) {
        return;
    }

    event.preventDefault();
    abrirDetalhesProduto();
});
    return card;
}


// ======================================================
// ADICIONAR AO CARRINHO
// ======================================================

async function adicionarAoCarrinho(
    produtoId,
    produtoTomId,
    quantidadeInformada
) {

    const quantidade = Number(quantidadeInformada);

    if (!Number.isInteger(quantidade) || quantidade < 1) {
        mostrarAlerta('Informe uma quantidade válida.');
        return;
    }

    try {
        const resposta = await fetch(
            `${API_BASE_URL}/produto/${produtoId}`
        );

        if (!resposta.ok) {
            throw new Error('Não foi possível buscar o produto.');
        }

        const produto = await resposta.json();

        console.log('PRODUTO RECEBIDO:', produto);

        const tomSelecionado = (produto.tons || []).find(
            tom => String(tom.id_produto_tom) === String(produtoTomId)
        );

        if (!tomSelecionado) {
            throw new Error(
                'O tom selecionado não está associado a este produto.'
            );
        }

        const idProdutoTom = Number(
            tomSelecionado.id_produto_tom
        );

        const estoque = Number(
            tomSelecionado.quantidade_estoque_tom
        );

        if (!Number.isInteger(idProdutoTom) || idProdutoTom <= 0) {
            throw new Error('ID do produto com tom inválido.');
        }

        const carrinho = obterCarrinho();

        const existente = carrinho.find(
            item => Number(item.id_produto_tom) === idProdutoTom
        );

        const quantidadeNoCarrinho = existente
            ? Number(existente.quantidade)
            : 0;

        if (quantidadeNoCarrinho + quantidade > estoque) {
            mostrarAlerta(
                `Estoque insuficiente para ${tomSelecionado.nome_tom}!\n\n` +
                `Disponível: ${estoque} unidade(s)\n` +
                `Já no carrinho: ${quantidadeNoCarrinho} unidade(s)`
            );

            return;
        }

        if (existente) {
            existente.quantidade =
                Number(existente.quantidade) + quantidade;

        } else {
            carrinho.push({
                id: Number(produto.id_produto),
                codigo: Number(produto.id_produto),
                id_produto_tom: idProdutoTom,
                nome: produto.nome_produto,
                nome_tom: tomSelecionado.nome_tom,
                preco: Number(produto.preco_unitario_produto),
                quantidade: quantidade,
                estoque: estoque
            });
        }

        salvarCarrinho(carrinho);

        console.log('ITEM ADICIONADO AO CARRINHO:', {
            id_produto: produto.id_produto,
            id_produto_tom: idProdutoTom,
            produto: produto.nome_produto,
            tom: tomSelecionado.nome_tom,
            quantidade: quantidade
        });

        mostrarAlerta(
            `${produto.nome_produto} - ${tomSelecionado.nome_tom}\n` +
            `${quantidade} unidade(s) adicionada(s) ao carrinho!`
        );

    } catch (error) {
        console.error('Erro ao adicionar produto:', error);
        mostrarAlerta(error.message);
    }
}


// ======================================================
// BUSCA E FILTROS
// ======================================================

function normalizarTextoBusca(valor) {
    return String(valor ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLocaleLowerCase('pt-BR')
        .trim();
}

function preencherOpcoesFiltro(select, valores, textoPadrao) {
    if (!select) return;

    const selecionado = select.value;

    const unicos = [
        ...new Set(
            valores
                .filter(Boolean)
                .map(v => String(v).trim())
        )
    ].sort((a, b) => a.localeCompare(b, 'pt-BR'));

    select.innerHTML = `<option value="">${textoPadrao}</option>`;

    unicos.forEach(valor => {
        const option = document.createElement('option');

        option.value = valor;
        option.textContent = valor;

        select.appendChild(option);
    });

    if (unicos.includes(selecionado)) {
        select.value = selecionado;
    }
}

function preencherFiltrosProdutos(produtos) {
    preencherOpcoesFiltro(
        filtroCategoria,
        produtos.map(p => p.nome_categoria_produto),
        'Todas as categorias'
    );

    preencherOpcoesFiltro(
        filtroColecao,
        produtos.map(p => p.nome_colecao),
        'Todas as coleções'
    );
}

function obterPrecoProduto(produto) {
    const valor = Number(
        produto.preco_unitario_produto ?? produto.preco ?? 0
    );

    return Number.isFinite(valor) ? valor : 0;
}

function aplicarBuscaEFiltros() {
    if (!carrosselWrapper) return;

    const termo = normalizarTextoBusca(campoBusca?.value);

    const {
        categoria,
        colecao,
        minimo,
        maximo
    } = filtrosAplicados;

    const min = minimo === '' ? null : Number(minimo);
    const max = maximo === '' ? null : Number(maximo);

    const filtrados = todosProdutos.filter(produto => {
        const nome = normalizarTextoBusca(produto.nome_produto);

        const categoriaProduto = String(
            produto.nome_categoria_produto ?? ''
        );

        const colecaoProduto = String(
            produto.nome_colecao ?? ''
        );

        const preco = obterPrecoProduto(produto);

        return (!termo || nome.includes(termo))
            && (!categoria || categoriaProduto === categoria)
            && (!colecao || colecaoProduto === colecao)
            && (min === null || preco >= min)
            && (max === null || preco <= max);
    });

    carrosselWrapper.innerHTML = '';

    if (filtrados.length === 0) {
        carrosselWrapper.innerHTML =
            '<div class="mensagem-info">Nenhum produto encontrado com esses critérios.</div>';

    } else {
        filtrados.forEach(produto => {
            carrosselWrapper.appendChild(
                criarCardProduto(produto)
            );
        });
    }

    if (resultadoBusca) {
        resultadoBusca.textContent =
            `${filtrados.length} ${filtrados.length === 1 ? 'produto encontrado' : 'produtos encontrados'}`;
    }
}

function renderizarProdutos(dados) {
    if (!carrosselWrapper) {
        console.error('Elemento carrossel-wrapper não encontrado.');
        return;
    }

    todosProdutos = Array.isArray(dados)
        ? dados
        : (dados.products || []);

    preencherFiltrosProdutos(todosProdutos);
    aplicarBuscaEFiltros();
}


// ======================================================
// ABRIR E FECHAR PAINEL LATERAL
// ======================================================

function abrirPainelFiltros() {
    if (!painelFiltros || !fundoFiltros) return;

    painelFiltros.classList.add('aberto');
    fundoFiltros.classList.add('visivel');

    painelFiltros.setAttribute('aria-hidden', 'false');
    fundoFiltros.setAttribute('aria-hidden', 'false');

    document.body.classList.add('filtros-abertos');

    filtroCategoria?.focus();
}

function fecharPainelFiltros() {
    if (!painelFiltros || !fundoFiltros) return;

    painelFiltros.classList.remove('aberto');
    fundoFiltros.classList.remove('visivel');

    painelFiltros.setAttribute('aria-hidden', 'true');
    fundoFiltros.setAttribute('aria-hidden', 'true');

    document.body.classList.remove('filtros-abertos');
}


// ======================================================
// APLICAR E LIMPAR FILTROS
// ======================================================

function aplicarFiltrosDoPainel() {
    const minimo = precoMinimo?.value.trim() ?? '';
    const maximo = precoMaximo?.value.trim() ?? '';

    if (
        (minimo !== '' && Number(minimo) < 0) ||
        (maximo !== '' && Number(maximo) < 0)
    ) {
        mostrarAlerta('Os preços não podem ser negativos.');
        return;
    }

    if (
        minimo !== '' &&
        maximo !== '' &&
        Number(minimo) > Number(maximo)
    ) {
        mostrarAlerta('O preço mínimo não pode ser maior que o máximo.');
        return;
    }

    filtrosAplicados = {
        categoria: filtroCategoria?.value ?? '',
        colecao: filtroColecao?.value ?? '',
        minimo,
        maximo
    };

    aplicarBuscaEFiltros();
    fecharPainelFiltros();
}

function limparBuscaEFiltros() {
    if (campoBusca) campoBusca.value = '';
    if (filtroCategoria) filtroCategoria.value = '';
    if (filtroColecao) filtroColecao.value = '';
    if (precoMinimo) precoMinimo.value = '';
    if (precoMaximo) precoMaximo.value = '';

    filtrosAplicados = {
        categoria: '',
        colecao: '',
        minimo: '',
        maximo: ''
    };

    aplicarBuscaEFiltros();
}


// ======================================================
// EVENTOS DA BUSCA E DOS FILTROS
// ======================================================

if (campoBusca) {
    campoBusca.addEventListener('input', aplicarBuscaEFiltros);

    campoBusca.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            aplicarBuscaEFiltros();
        }
    });
}

btnBuscarProduto?.addEventListener(
    'click',
    aplicarBuscaEFiltros
);

abrirFiltrosBtn?.addEventListener(
    'click',
    abrirPainelFiltros
);

fecharFiltrosBtn?.addEventListener(
    'click',
    fecharPainelFiltros
);

fundoFiltros?.addEventListener(
    'click',
    fecharPainelFiltros
);

aplicarFiltrosBtn?.addEventListener(
    'click',
    aplicarFiltrosDoPainel
);

limparFiltrosBtn?.addEventListener(
    'click',
    limparBuscaEFiltros
);

document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        fecharPainelFiltros();
    }
});


// ======================================================
// BUSCAR PRODUTOS NA API
// ======================================================

async function buscarProdutos() {
    try {
        const resposta = await fetch(
            `${API_BASE_URL}/produto`
        );

        if (!resposta.ok) {
            throw new Error('Erro na resposta da API.');
        }

        const dados = await resposta.json();

        console.log('PRODUTOS E TONS RECEBIDOS:', dados);

        renderizarProdutos(dados);

    } catch (erro) {
        console.error('Erro ao carregar produtos:', erro);

        if (carrosselWrapper) {
            carrosselWrapper.innerHTML = `
                <div class="mensagem-info" style="color:red;">
                    Erro ao carregar os produtos.
                    Verifique se o servidor está ligado.
                </div>
            `;
        }
    }
}


// ======================================================
// CARROSSEL
// ======================================================

if (prevBtn && carrosselWrapper) {
    prevBtn.addEventListener('click', () => {
        carrosselWrapper.scrollBy({
            left: -300,
            behavior: 'smooth'
        });
    });
}

if (nextBtn && carrosselWrapper) {
    nextBtn.addEventListener('click', () => {
        carrosselWrapper.scrollBy({
            left: 300,
            behavior: 'smooth'
        });
    });
}



// ======================================================
// PROPAGANDAS / BANNERS DA VITRINE
// ======================================================
async function carregarPropagandas() {
    const area = document.getElementById('areaPropagandas');
    const listaEl = document.getElementById('listaPropagandas');
    const controles = document.getElementById('controlesPropagandas');
    const pontos = document.getElementById('pontosPropagandas');
    if (!area || !listaEl) return;

    try {
        const resposta = await fetch(`${API_BASE_URL}/propaganda/ativas`);
        if (!resposta.ok) throw new Error('Não foi possível carregar as propagandas.');
        const propagandas = await resposta.json();
        if (!Array.isArray(propagandas) || !propagandas.length) {
            area.hidden = true;
            return;
        }

        area.hidden = false;
        listaEl.replaceChildren();
        pontos.replaceChildren();
        let indice = 0;
        let intervalo = null;
        const slides = [];

        function irPara(n) {
            indice = (n + slides.length) % slides.length;
            slides.forEach((slide, i) => slide.classList.toggle('ativo', i === indice));
            [...pontos.children].forEach((ponto, i) => ponto.classList.toggle('ativo', i === indice));
        }

        propagandas.forEach((p, i) => {
            const slide = document.createElement('article');
            slide.className = 'banner-propaganda' + (i === 0 ? ' ativo' : '');
            const img = document.createElement('img');
            img.src = p.imagem;
            img.alt = p.titulo || 'Destaque da loja';
            img.loading = i === 0 ? 'eager' : 'lazy';
            slide.appendChild(img);

            const conteudo = document.createElement('div');
            conteudo.className = 'banner-propaganda-conteudo';
            const titulo = document.createElement('h2');
            titulo.textContent = p.titulo || '';
            conteudo.appendChild(titulo);

            if (p.descricao) {
                const descricao = document.createElement('p');
                descricao.textContent = p.descricao;
                conteudo.appendChild(descricao);
            }

            if (p.texto_botao && p.link_destino) {
                const botao = document.createElement('a');
                botao.textContent = p.texto_botao;
                const destino = String(p.link_destino);
                botao.href = destino;
                if (/^https?:\/\//i.test(destino)) {
                    botao.target = '_blank';
                    botao.rel = 'noopener noreferrer';
                }
                conteudo.appendChild(botao);
            }

            slide.appendChild(conteudo);
            listaEl.appendChild(slide);
            slides.push(slide);

            const ponto = document.createElement('button');
            ponto.type = 'button';
            ponto.setAttribute('aria-label', `Mostrar propaganda ${i + 1}`);
            ponto.addEventListener('click', () => {
                irPara(i);
                reiniciar();
            });
            pontos.appendChild(ponto);
        });

        controles.hidden = slides.length < 2;
        irPara(0);
        if (slides.length > 1) {
            const anterior = document.getElementById('propagandaAnterior');
            const proxima = document.getElementById('propagandaProxima');
            const iniciar = () => {
                clearInterval(intervalo);
                intervalo = setInterval(() => irPara(indice + 1), 5500);
            };
            const reiniciar = iniciar;
            anterior.addEventListener('click', () => { irPara(indice - 1); reiniciar(); });
            proxima.addEventListener('click', () => { irPara(indice + 1); reiniciar(); });
            iniciar();
            area.addEventListener('mouseenter', () => clearInterval(intervalo));
            area.addEventListener('mouseleave', iniciar);
        }
    } catch (erro) {
        console.error('Erro ao carregar propagandas:', erro);
        area.hidden = true;
    }
}

// ======================================================
// INICIALIZAÇÃO
// ======================================================

document.addEventListener('DOMContentLoaded', async () => {
    await verificarAutorizacao();
    await carregarPropagandas();
    await buscarProdutos();
    atualizarContadorCarrinho();
});