-- ATENÇÃO: SCRIPT DE RECRIACAO COMPLETA. Os DROP TABLE/SEQUENCE abaixo apagam
-- os dados existentes dessas tabelas. Execute somente em banco de teste ou
-- depois de fazer backup. Este arquivo foi corrigido para incluir o ponto e
-- virgula que faltava antes do segundo BEGIN (apos SELECT * FROM produto).


DROP TABLE IF EXISTS public.pagamento_has_forma_pagamento CASCADE;
DROP TABLE IF EXISTS public.pedido_has_produto CASCADE;
DROP TABLE IF EXISTS public.pagamento CASCADE;
DROP TABLE IF EXISTS public.pedido CASCADE;
DROP TABLE IF EXISTS public.produto_tom CASCADE;
DROP TABLE IF EXISTS public.categoria_produto CASCADE;
DROP TABLE IF EXISTS public.tom CASCADE;
DROP TABLE IF EXISTS public.produto CASCADE;
DROP TABLE IF EXISTS public.colecao CASCADE;
DROP TABLE IF EXISTS public.forma_pagamento CASCADE;
DROP TABLE IF EXISTS public.funcionario CASCADE;
DROP TABLE IF EXISTS public.cliente CASCADE;
DROP TABLE IF EXISTS public.cargo CASCADE;
DROP TABLE IF EXISTS public.pessoa CASCADE;

DROP SEQUENCE IF EXISTS public.cargo_id_cargo_seq;
DROP SEQUENCE IF EXISTS public.forma_pagamento_id_forma_pagamento_seq;
DROP SEQUENCE IF EXISTS public.pedido_id_pedido_seq;
DROP SEQUENCE IF EXISTS public.produto_id_produto_seq;
DROP SEQUENCE IF EXISTS public.produto_tom_id_produto_tom_seq;
DROP SEQUENCE IF EXISTS public.colecao_id_colecao_seq;
DROP SEQUENCE IF EXISTS public.tom_id_tom_seq;
DROP SEQUENCE IF EXISTS public.pagamento_id_pagamento_seq;

-- ============================================================
-- TABELAS
-- ============================================================

-- Pessoa
CREATE TABLE public.pessoa (
    cpf_pessoa VARCHAR(20) NOT NULL PRIMARY KEY,
    nome_pessoa VARCHAR(60),
    data_nascimento_pessoa DATE,
    endereco_pessoa VARCHAR(150),
    senha_pessoa VARCHAR(50),
    email_pessoa VARCHAR(75) UNIQUE,
    usuario_pessoa VARCHAR(50),
    telefone_pessoa VARCHAR(20)
);


-- Cargo
CREATE SEQUENCE public.cargo_id_cargo_seq;

CREATE TABLE public.cargo (
    id_cargo INTEGER PRIMARY KEY
        DEFAULT nextval('public.cargo_id_cargo_seq'),
    nome_cargo VARCHAR(45)
);


-- Funcionário
CREATE TABLE public.funcionario (
    pessoa_cpf_pessoa VARCHAR(20) NOT NULL PRIMARY KEY,
    salario_funcionario DOUBLE PRECISION,
    cargo_id_cargo INTEGER,

    FOREIGN KEY (pessoa_cpf_pessoa)
        REFERENCES public.pessoa(cpf_pessoa),

    FOREIGN KEY (cargo_id_cargo)
        REFERENCES public.cargo(id_cargo)
);


-- Cliente
CREATE TABLE public.cliente (
    pessoa_cpf_pessoa VARCHAR(20) NOT NULL PRIMARY KEY,
    data_cadastro_cliente DATE,

    FOREIGN KEY (pessoa_cpf_pessoa)
        REFERENCES public.pessoa(cpf_pessoa)
);


-- Coleção
CREATE SEQUENCE public.colecao_id_colecao_seq;

CREATE TABLE public.colecao (
    id_colecao INTEGER PRIMARY KEY
        DEFAULT nextval('public.colecao_id_colecao_seq'),
    nome_colecao VARCHAR(60) NOT NULL
);


-- Produto
CREATE SEQUENCE public.produto_id_produto_seq;

CREATE TABLE public.produto (
    id_produto INTEGER PRIMARY KEY
        DEFAULT nextval('public.produto_id_produto_seq'),
    nome_produto VARCHAR(45),
    quantidade_estoque_produto INTEGER,
    preco_unitario_produto DOUBLE PRECISION,
    colecao_id_colecao INTEGER,

    FOREIGN KEY (colecao_id_colecao)
        REFERENCES public.colecao(id_colecao)
);


-- Tom
CREATE SEQUENCE public.tom_id_tom_seq;

CREATE TABLE public.tom (
    id_tom INTEGER PRIMARY KEY
        DEFAULT nextval('public.tom_id_tom_seq'),
    nome_tom VARCHAR(40) NOT NULL UNIQUE
);


-- Produto e tom
CREATE SEQUENCE public.produto_tom_id_produto_tom_seq;

CREATE TABLE public.produto_tom (
    id_produto_tom INTEGER PRIMARY KEY
        DEFAULT nextval('public.produto_tom_id_produto_tom_seq'),

    produto_id_produto INTEGER NOT NULL,
    tom_id_tom INTEGER NOT NULL,

    quantidade_estoque_tom INTEGER DEFAULT 0
        CHECK (quantidade_estoque_tom >= 0),

    UNIQUE (produto_id_produto, tom_id_tom),

    FOREIGN KEY (produto_id_produto)
        REFERENCES public.produto(id_produto),

    FOREIGN KEY (tom_id_tom)
        REFERENCES public.tom(id_tom)
);


-- Pedido
CREATE SEQUENCE public.pedido_id_pedido_seq;

CREATE TABLE public.pedido (
    id_pedido INTEGER PRIMARY KEY
        DEFAULT nextval('public.pedido_id_pedido_seq'),

    data_pedido DATE,
    cliente_pessoa_cpf_pessoa VARCHAR(20),
    funcionario_pessoa_cpf_pessoa VARCHAR(20),

    FOREIGN KEY (cliente_pessoa_cpf_pessoa)
        REFERENCES public.cliente(pessoa_cpf_pessoa),

    FOREIGN KEY (funcionario_pessoa_cpf_pessoa)
        REFERENCES public.funcionario(pessoa_cpf_pessoa)
);


-- Pedido e produto_tom
CREATE TABLE public.pedido_has_produto (
    pedido_id_pedido INTEGER NOT NULL,
    produto_tom_id_produto_tom INTEGER NOT NULL,
    quantidade INTEGER,
    preco_unitario DOUBLE PRECISION,

    PRIMARY KEY (
        pedido_id_pedido,
        produto_tom_id_produto_tom
    ),

    FOREIGN KEY (pedido_id_pedido)
        REFERENCES public.pedido(id_pedido),

    FOREIGN KEY (produto_tom_id_produto_tom)
        REFERENCES public.produto_tom(id_produto_tom)
);


-- Forma de pagamento
CREATE SEQUENCE public.forma_pagamento_id_forma_pagamento_seq;

CREATE TABLE public.forma_pagamento (
    id_forma_pagamento INTEGER PRIMARY KEY
        DEFAULT nextval('public.forma_pagamento_id_forma_pagamento_seq'),
    nome_forma_pagamento VARCHAR(100)
);


-- Pagamento
CREATE SEQUENCE public.pagamento_id_pagamento_seq;

CREATE TABLE public.pagamento (
    id_pagamento INTEGER PRIMARY KEY
        DEFAULT nextval('public.pagamento_id_pagamento_seq'),

    pedido_id_pedido INTEGER NOT NULL,
    data_pagamento TIMESTAMP WITHOUT TIME ZONE,
    valor_total_pagamento DOUBLE PRECISION,

    FOREIGN KEY (pedido_id_pedido)
        REFERENCES public.pedido(id_pedido)
);


-- Pagamento e forma de pagamento
-- Cada pagamento pode utilizar somente uma forma.
CREATE TABLE public.pagamento_has_forma_pagamento (
    pagamento_id_pagamento INTEGER NOT NULL,
    forma_pagamento_id_forma_pagamento INTEGER NOT NULL,
    valor_pago DOUBLE PRECISION,

    PRIMARY KEY (
        pagamento_id_pagamento,
        forma_pagamento_id_forma_pagamento
    ),

    CONSTRAINT uq_pagamento_uma_forma
        UNIQUE (pagamento_id_pagamento),

    FOREIGN KEY (pagamento_id_pagamento)
        REFERENCES public.pagamento(id_pagamento),

    FOREIGN KEY (forma_pagamento_id_forma_pagamento)
        REFERENCES public.forma_pagamento(id_forma_pagamento)
);


-- ============================================================
-- DADOS INICIAIS
-- ============================================================

-- Cargos
INSERT INTO public.cargo (id_cargo, nome_cargo) VALUES
(0, 'Vendedor online'),
(1, 'Vendedor'),
(2, 'Gerente'),
(3, 'Caixa'),
(4, 'Supervisor'),
(5, 'Atendente'),
(6, 'Repositor'),
(7, 'Conferente'),
(8, 'Assistente'),
(9, 'Auxiliar'),
(10, 'Diretor');


-- Pessoas
INSERT INTO public.pessoa (
    cpf_pessoa,
    nome_pessoa,
    data_nascimento_pessoa,
    endereco_pessoa,
    senha_pessoa,
    email_pessoa
)
VALUES
('14', 'Lara', '2010-03-26', 'minha casa', '2603', 'laraszanoni14@gmail.com'),
('00000000000', 'online', '1900-01-01', 'Loja', 'abc123', 'online@gmail.com'),
('1', 'Berola', '2025-10-16', 'Lá onde Judas perdeu a unha, s/n', '12345', 'berola@gmail.com'),
('2', 'dois', '2025-10-07', 'Rua das Magnólias', '123', 'dois@email.com'),
('10101010101', 'Juliana Dias ssss', '1989-10-25', 'lins, 352 ssss', '1111', 'juliana@email.comm'),
('11111111111', 'João Silva', '2025-01-01', 'algum lugar', '.123456', 'joao@email.com'),
('22222222222', 'Maria Souza', '1985-02-15', 'lá longe, 1234', '.123456', 'maria@email.com'),
('33333333333', 'Carlos Pereira', '1992-03-20', 'Rua que Judas perdeu as botas, 234', '.123456', 'carlos@email.com'),
('44444444444', 'Ana Lima', '1995-04-25', 'Alameda do medo, 4534 apto 13', '.123456', 'ana@email.com'),
('55555555555', 'Lucas Mendes', '1988-05-30', 'Rua sexta_feira, 13 _ apto 666', '.123456', 'lucas@email.com'),
('66666666666', 'Fernanda Costa', '1993-06-05', 'muito longe, 243', '.123456', 'fernanda@email.com'),
('77777777777', 'Ricardo Alves', '1987-07-10', 'far far faraway, 34', '.123456', 'ricardo@email.com'),
('88888888888', 'Patrícia Gomes', '1994-08-15', 'acolá, 54', '.123456', 'patricia@gmail.com'),
('99999999999', 'Marcos Rocha', '1991-09-20', 'kaxa prego _ ilha de itaparica', '.123456', 'marcos@email.com');


-- Funcionários
INSERT INTO public.funcionario (
    pessoa_cpf_pessoa,
    salario_funcionario,
    cargo_id_cargo
)
VALUES
('14', 10000, 2);


-- ============================================================
-- CLIENTES
-- TODA PESSOA CADASTRADA É CLIENTE AUTOMATICAMENTE.
-- Isso inclui funcionários e gerentes.
-- ============================================================

INSERT INTO public.cliente (
    pessoa_cpf_pessoa,
    data_cadastro_cliente
)
SELECT
    p.cpf_pessoa,
    CURRENT_DATE
FROM public.pessoa p
ON CONFLICT (pessoa_cpf_pessoa) DO NOTHING;


-- ============================================================
-- ATUALIZAÇÃO DAS SEQUENCES
-- ============================================================

SELECT setval(
    'public.cargo_id_cargo_seq',
    (SELECT MAX(id_cargo) FROM public.cargo),
    true
);


-- ============================================================
-- NOVAS FUNCIONALIDADES
-- ============================================================

-- Controle de entrega dos pedidos
ALTER TABLE public.pedido
ADD COLUMN IF NOT EXISTS entregue BOOLEAN NOT NULL DEFAULT FALSE;


-- Arquivamento de produtos sem apagar seu histórico
ALTER TABLE public.produto
ADD COLUMN IF NOT EXISTS ativo BOOLEAN NOT NULL DEFAULT TRUE;


-- Índices para melhorar consultas
CREATE INDEX IF NOT EXISTS idx_pedido_entregue
ON public.pedido (entregue);

CREATE INDEX IF NOT EXISTS idx_pedido_has_produto_pedido
ON public.pedido_has_produto (pedido_id_pedido);


-- Controle de baixa de estoque
ALTER TABLE public.pedido
ADD COLUMN IF NOT EXISTS estoque_baixado BOOLEAN NOT NULL DEFAULT FALSE;


-- Imagem do tom no produto
ALTER TABLE public.produto_tom
ADD COLUMN IF NOT EXISTS imagem_produto_tom VARCHAR(255);


-- Permitir nomes de tons repetidos
ALTER TABLE public.tom
DROP CONSTRAINT IF EXISTS tom_nome_tom_key;


-- ============================================================
-- CATEGORIAS DE PRODUTOS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.categoria_produto (
    id_categoria_produto SERIAL PRIMARY KEY,
    nome_categoria_produto VARCHAR(60) NOT NULL UNIQUE
);


ALTER TABLE public.produto
ADD COLUMN IF NOT EXISTS categoria_produto_id_categoria_produto INTEGER;


DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'fk_produto_categoria'
    ) THEN
        ALTER TABLE public.produto
        ADD CONSTRAINT fk_produto_categoria
        FOREIGN KEY (categoria_produto_id_categoria_produto)
        REFERENCES public.categoria_produto(id_categoria_produto);
    END IF;
END $$;


-- Foto individual de cada tom
ALTER TABLE public.produto_tom
ADD COLUMN IF NOT EXISTS imagem_produto_tom VARCHAR(255);


-- Permitir nomes de tons repetidos
ALTER TABLE public.tom
DROP CONSTRAINT IF EXISTS tom_nome_tom_key;


-- ============================================================
-- CONFERÊNCIA: PESSOAS E SEUS CADASTROS DE CLIENTE
-- ============================================================

SELECT
    p.cpf_pessoa,
    p.nome_pessoa,
    CASE
        WHEN c.pessoa_cpf_pessoa IS NOT NULL THEN 'SIM'
        ELSE 'NÃO'
    END AS eh_cliente,
    CASE
        WHEN f.pessoa_cpf_pessoa IS NOT NULL THEN 'SIM'
        ELSE 'NÃO'
    END AS eh_funcionario,
    ca.nome_cargo
FROM public.pessoa p
LEFT JOIN public.cliente c
    ON c.pessoa_cpf_pessoa = p.cpf_pessoa
LEFT JOIN public.funcionario f
    ON f.pessoa_cpf_pessoa = p.cpf_pessoa
LEFT JOIN public.cargo ca
    ON ca.id_cargo = f.cargo_id_cargo
ORDER BY p.nome_pessoa;

SELECT
    table_name,
    column_name,
    data_type,
    character_maximum_length
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN (
      'produto',
      'tom',
      'produto_tom',
      'categoria_produto',
      'colecao'
  )
ORDER BY table_name, ordinal_position;

ALTER TABLE tom
ALTER COLUMN nome_tom TYPE VARCHAR(40);



-- ============================================================
-- CATÁLOGO INICIAL KIKO MILANO - CANDYSHOP
-- Coleções: IDs 7 a 25 | Categorias: IDs 1 a 10
--
-- IMPORTANTE:
-- * Produtos e tons identificáveis foram transcritos de páginas oficiais
--   da KIKO Milano consultadas em 26/11/2026. Quando a página mostrava
--   apenas "+N tons", foram inseridos somente os nomes efetivamente visíveis.
-- * O catálogo oficial varia por país e por disponibilidade.
-- * Preços ficam NULL e estoques começam em zero para não inventar
--   valores de venda/estoque da CandyShop.
-- * Imagens ficam NULL para serem cadastradas depois.
-- * Produtos sem variação de cor usam o tom "Único".
-- * Coleções antigas sem produto confirmado nas páginas consultadas
--   são cadastradas, mas não recebem produtos inventados.
-- ============================================================

BEGIN;

-- Imagem principal do produto (a imagem do tom já existe em produto_tom).
ALTER TABLE public.produto
ADD COLUMN IF NOT EXISTS imagem_produto VARCHAR(255);

-- Categorias informadas pela usuária.
INSERT INTO public.categoria_produto
    (id_categoria_produto, nome_categoria_produto)
VALUES
    (1, 'Rosto'),
    (2, 'Olhos'),
    (3, 'Lábios'),
    (4, 'Unhas'),
    (5, 'Cuidados com a pele'),
    (6, 'Acessórios'),
    (7, 'Perfumes'),
    (8, 'Cabelo'),
    (9, 'Corpo'),
    (10, 'Kits e conjuntos')
ON CONFLICT (id_categoria_produto) DO UPDATE
SET nome_categoria_produto = EXCLUDED.nome_categoria_produto;

-- Coleções informadas pela usuária.
INSERT INTO public.colecao (id_colecao, nome_colecao)
VALUES
    (7,  'Love Fusion'),
    (8,  'Hug Couture'),
    (9,  'Flirt Alert'),
    (10, 'Snow-Kissed Holiday'),
    (11, 'Lumiverse'),
    (12, 'Juicy Fizz'),
    (13, 'Golden Oasis'),
    (14, 'Dreamphoria'),
    (15, 'Street Heart'),
    (16, 'Holiday Wonderlights'),
    (17, 'Magnetic Nights'),
    (18, 'Gloss Supreme'),
    (19, 'Bridgerton'),
    (20, 'Days in Bloom'),
    (21, 'Stellar Love'),
    (22, 'Holiday Première'),
    (23, 'Crazy ''90s'),
    (24, 'Beauty Roar'),
    (25, 'Green Me')
ON CONFLICT (id_colecao) DO UPDATE
SET nome_colecao = EXCLUDED.nome_colecao;

-- Catálogo de produtos e suas variações.
-- Colunas: coleção, categoria, nome do produto, lista de tons/variações.
CREATE TEMP TABLE seed_catalogo (
    id_colecao INTEGER NOT NULL,
    id_categoria INTEGER NOT NULL,
    nome_produto VARCHAR(45) NOT NULL,
    tons TEXT[] NOT NULL
) ON COMMIT DROP;

INSERT INTO seed_catalogo
    (id_colecao, id_categoria, nome_produto, tons)
VALUES
-- LOVE FUSION (7)
(7, 1, 'Glow Fusion Gleam Dream Highlighter',
 ARRAY['01 Sunkissed Rosé', '02 Golden Sunrise', '03 Tequila Sunset']),
(7, 1, 'Love Fusion 24H Moisture Radiant Concealer',
 ARRAY['01 Chantilly', '08 Medium Beige', '23 Dark Chestnut']),
(7, 1, 'Love Fusion 24H Radiant Foundation',
 ARRAY['0NR Neutral Rose', '20N Neutral', '20 NG Neutral Gold']),

-- HUG COUTURE (8)
(8, 2, 'Hug Couture Bouncy Mates Palette',
 ARRAY['01 Embrace Yourself']),
(8, 6, 'Hug Couture Buffing Touch Face Brush',
 ARRAY['Único']),
(8, 1, 'Hug Couture Cheek Dewlight Blush',
 ARRAY['01 Golden Tulle', '02 Caramel Caress']),
(8, 4, 'Hug Couture Close To You Nail Duo',
 ARRAY['01 Prep And Fluff']),
(8, 3, 'Hug Couture Cloud Muse Lumi Matte Lipstick',
 ARRAY['01 Nectar Nude']),
(8, 3, 'Hug Couture Cloud Tint Lips & Cheeks',
 ARRAY['01 Fluffy Flush']),
(8, 1, 'Hug Couture Flex It Up Loose Powder',
 ARRAY['02 Almond Praline']),
(8, 3, 'Hug Couture Lip Puff Velvet Mousse',
 ARRAY['01 Kissed Earth']),
(8, 3, 'Hug Couture Lip Volume Shimmery',
 ARRAY['01 Prisma Haze']),
(8, 2, 'Hug Couture Long Lasting Eyeshadow Stick',
 ARRAY['01 Lustre Layer']),
(8, 1, 'Hug Couture Lumi Flex Hydra Skin Tint',
 ARRAY['04 Almond']),
(8, 3, 'Hug Couture Over The Line Lip Liner',
 ARRAY['01 Nectar Nude']),

-- FLIRT ALERT (9)
(9, 3, 'Flirt Alert 3D Hydra Lip Gloss',
 ARRAY['03 Choco Flex']),
(9, 2, 'Flirt Alert Eyes Don''t Lie Kajal',
 ARRAY['01 Black & Dusted Gold', '02 Cocoa Crush']),
(9, 3, 'Flirt Alert Heartstopper Shiny Lipstick',
 ARRAY['05 Burgundy Babe']),
(9, 3, 'Flirt Alert Kiss Me Softly Peptide Balm',
 ARRAY['Único']),
(9, 2, 'Flirt Alert Lock Them Brow Pencil Gel',
 ARRAY['01 Soft Blonde Energy', '02 Warm Chestnut Babe']),
(9, 3, 'Flirt Alert Micro Sculpting Lip Liner',
 ARRAY['03 Gimme A Mauve.Ment', '04 Heartbreaker Red']),
(9, 7, 'Flirt Alert Love Addiction Eau de Parfum',
 ARRAY['Único']),
(9, 2, 'Flirt Alert Precision Vinyl Eyeliner',
 ARRAY['01 Hotline Burgundy']),
(9, 1, 'Flirt Alert Bronze Glow Palette',
 ARRAY['01 Glow Nuts', '02 Copper Kissed']),
(9, 1, 'Flirt Alert Blush Glow Palette',
 ARRAY['01 Flame Emoji']),

-- SNOW-KISSED HOLIDAY (10)
(10, 10, 'Snow-Kissed Holiday Advent Calendar',
 ARRAY['Único']),
(10, 3, 'Snow-Kissed Holiday Nordic Treat Lip Mask',
 ARRAY['Único']),
(10, 3, 'Snow-Kissed Holiday Mini Lipgloss',
 ARRAY['01']),
(10, 3, 'Snow-Kissed Holiday Mini Mat Lipstick',
 ARRAY['01']),
(10, 2, 'Snow-Kissed Holiday Icy Charm Eyeshadow',
 ARRAY['04']),
(10, 2, 'Snow-Kissed Holiday Catch Flash Mascara',
 ARRAY['Único']),
(10, 3, 'Snow-Kissed Holiday Lips Cheek pH Stick',
 ARRAY['Único']),
(10, 5, 'Snow-Kissed Holiday Cuddle Hand Cream',
 ARRAY['Único']),
(10, 2, 'Snow-Kissed Holiday Mountain Twins Eyeshadow',
 ARRAY['02']),

-- JUICY FIZZ (12)
(12, 1, 'Juicy Fizz Cheeks You Up Blush',
 ARRAY['02 Rouge Crush']),
(12, 3, 'Juicy Fizz Color Shot Lip Gloss Stain',
 ARRAY['03 Cheers for Pink']),
(12, 2, 'Juicy Fizz Colour Shot Lash Brow Mascara',
 ARRAY['01 Just in Lime']),
(12, 1, 'Juicy Fizz Hydra Shield Skin Tint',
 ARRAY['01 Milk']),
(12, 2, 'Juicy Fizz Summerproof Eyeliner Kajal',
 ARRAY['01 Mojito Mint']),
(12, 3, 'Juicy Fizz Summerproof Lip Liner',
 ARRAY['03 Lady In Red']),
(12, 1, 'Juicy Fizz Summerproof Powder SPF50',
 ARRAY['01 Ivory']),
(12, 3, 'Juicy Fizz Gleam & Care Lipstick',
 ARRAY['03 Lady In Red']),

-- GOLDEN OASIS (13)
(13, 3, 'Golden Oasis Lips & Cheeks Tint',
 ARRAY['03 Love In Coral']),
(13, 1, 'Golden Oasis Tinted Face Cream',
 ARRAY['Único']),
(13, 3, 'Golden Oasis Nourish & Shine Lip Oil',
 ARRAY['Único']),
(13, 1, 'Golden Oasis Luminous Face Base Serum',
 ARRAY['Único']),
(13, 3, 'Golden Oasis 3D Hydra Lip Gloss',
 ARRAY['Único']),
(13, 7, 'Golden Oasis Eau de Parfum',
 ARRAY['Amber', 'Musk']),
(13, 10, 'Golden Oasis Beauty Calendar',
 ARRAY['Único']),

-- DREAMPHORIA (14)
(14, 5, 'Dreamphoria Cloud Feel Hydra Primer',
 ARRAY['Único']),
(14, 2, 'Dreamphoria Cloud Whisper Eyeshadow Palette',
 ARRAY['01 Earthy Elegance']),
(14, 1, 'Dreamphoria EE Cream Skin Tint',
 ARRAY['01 Ivory', '05 Hazelnut']),
(14, 3, 'Dreamphoria Edge Of Reason Lip Definer',
 ARRAY['04 Peach Me']),
(14, 2, 'Dreamphoria Fluffy Fusion Brow Pomade',
 ARRAY['01 Blonde', '02 Auburn']),
(14, 2, 'Dreamphoria Forever Mate Duet',
 ARRAY['01 Cocoa And Go']),
(14, 1, 'Dreamphoria Glow Up Face Powder',
 ARRAY['01 Golden Dreams']),
(14, 1, 'Dreamphoria Heavenly Skin Blush',
 ARRAY['01 Caramel Charm', '03 Spicy Rose']),
(14, 3, 'Dreamphoria Shapechanger Satin Lipstick',
 ARRAY['01 Ethereal Nude']),
(14, 3, 'Dreamphoria Tint Me Softly Lip Mousse',
 ARRAY['01 Nude Kiss', '04 Red Desire']),

-- HOLIDAY WONDERLIGHTS (16)
(16, 1, 'Holiday Wonderlights Silky Glow Foundation',
 ARRAY['08 Cocoa']),
(16, 9, 'Holiday Wonderlights Wood Elixir Mist',
 ARRAY['Único']),

-- GLOSS SUPREME (18)
(18, 1, 'Gloss Supreme Bare Skin Foundation',
 ARRAY['01 Ivory']),
(18, 3, 'Gloss Supreme Color Glaze Lip Lacquer',
 ARRAY['03 Dazzling Coral']),
(18, 3, 'Gloss Supreme Sphere Touch Lip Liner',
 ARRAY['03 Dazzling Coral']),
(18, 1, 'Gloss Supreme Dewy Glow Highlighter',
 ARRAY['01 Candy Sheen']),

-- DAYS IN BLOOM (20)
(20, 2, 'Days In Bloom Brow Perfecting Pen',
 ARRAY['03 Deep Brunettes']),
(20, 2, 'Days In Bloom Metamorphic Eyeshadow',
 ARRAY['04 Be Green']),
(20, 1, 'Days In Bloom Natural Touch BB Cream',
 ARRAY['07 Cocoa']),
(20, 1, 'Days In Bloom Hide Shine Concealer',
 ARRAY['03 Hazelnut']),

-- GREEN ME (25)
(25, 6, 'Green Me Double Eye Brush',
 ARRAY['Único']);

-- Insere os produtos sem duplicar nome dentro da mesma coleção.
INSERT INTO public.produto (
    nome_produto,
    quantidade_estoque_produto,
    preco_unitario_produto,
    colecao_id_colecao,
    categoria_produto_id_categoria_produto,
    imagem_produto,
    ativo
)
SELECT
    s.nome_produto,
    0,
    NULL,
    s.id_colecao,
    s.id_categoria,
    NULL,
    TRUE
FROM seed_catalogo s
WHERE NOT EXISTS (
    SELECT 1
    FROM public.produto p
    WHERE p.nome_produto = s.nome_produto
      AND p.colecao_id_colecao = s.id_colecao
);

-- Insere os nomes de tons/variações que ainda não existem.
INSERT INTO public.tom (nome_tom)
SELECT DISTINCT u.nome_tom
FROM seed_catalogo s
CROSS JOIN LATERAL unnest(s.tons) AS u(nome_tom)
WHERE NOT EXISTS (
    SELECT 1
    FROM public.tom t
    WHERE t.nome_tom = u.nome_tom
);

-- Relaciona cada produto aos seus tons. A imagem de cada variação
-- fica NULL para ser cadastrada posteriormente.
INSERT INTO public.produto_tom (
    produto_id_produto,
    tom_id_tom,
    quantidade_estoque_tom,
    imagem_produto_tom
)
SELECT
    p.id_produto,
    t.id_tom,
    0,
    NULL
FROM seed_catalogo s
JOIN public.produto p
  ON p.nome_produto = s.nome_produto
 AND p.colecao_id_colecao = s.id_colecao
CROSS JOIN LATERAL unnest(s.tons) AS u(nome_tom)
JOIN LATERAL (
    SELECT MIN(tom.id_tom) AS id_tom
    FROM public.tom tom
    WHERE tom.nome_tom = u.nome_tom
) escolhido ON TRUE
JOIN public.tom t ON t.id_tom = escolhido.id_tom
WHERE NOT EXISTS (
    SELECT 1
    FROM public.produto_tom pt
    WHERE pt.produto_id_produto = p.id_produto
      AND pt.tom_id_tom = t.id_tom
);

-- Sincroniza as sequences dos IDs fixos.
SELECT setval(
    'public.categoria_produto_id_categoria_produto_seq',
    GREATEST((SELECT COALESCE(MAX(id_categoria_produto), 1)
              FROM public.categoria_produto), 1),
    TRUE
);

SELECT setval(
    'public.colecao_id_colecao_seq',
    GREATEST((SELECT COALESCE(MAX(id_colecao), 1)
              FROM public.colecao), 1),
    TRUE
);

COMMIT;

-- CONFERÊNCIA DO CATÁLOGO INSERIDO
SELECT
    c.id_colecao,
    c.nome_colecao,
    cp.nome_categoria_produto,
    p.id_produto,
    p.nome_produto,
    t.nome_tom,
    pt.quantidade_estoque_tom,
    p.imagem_produto,
    pt.imagem_produto_tom
FROM public.produto p
JOIN public.colecao c
  ON c.id_colecao = p.colecao_id_colecao
LEFT JOIN public.categoria_produto cp
  ON cp.id_categoria_produto = p.categoria_produto_id_categoria_produto
LEFT JOIN public.produto_tom pt
  ON pt.produto_id_produto = p.id_produto
LEFT JOIN public.tom t
  ON t.id_tom = pt.tom_id_tom
WHERE p.colecao_id_colecao BETWEEN 7 AND 25
ORDER BY c.id_colecao, p.nome_produto, t.nome_tom;



-- ============================================================
-- KIKO MILANO - PREÇOS EM REAIS (R$)
-- Conversão: 1 EUR = R$ 6,0878
-- Arredondamento comercial: intervalos de R$ 5, terminando em ,90
-- ============================================================

BEGIN;

UPDATE public.produto AS p
SET preco_unitario_produto = v.preco
FROM (
    VALUES
    -- LOVE FUSION
    (7, 'Love Fusion 24H Radiant Foundation', 134.90),

    -- HUG COUTURE
    (8, 'Hug Couture Buffing Touch Face Brush', 69.90),
    (8, 'Hug Couture Cheek Dewlight Blush', 99.90),
    (8, 'Hug Couture Close To You Nail Duo', 44.90),
    (8, 'Hug Couture Cloud Muse Lumi Matte Lipstick', 69.90),
    (8, 'Hug Couture Flex It Up Loose Powder', 84.90),
    (8, 'Hug Couture Lip Puff Velvet Mousse', 64.90),
    (8, 'Hug Couture Lip Volume Shimmery', 54.90),
    (8, 'Hug Couture Long Lasting Eyeshadow Stick', 64.90),
    (8, 'Hug Couture Lumi Flex Hydra Skin Tint', 79.90),

    -- FLIRT ALERT
    (9, 'Flirt Alert Heartstopper Shiny Lipstick', 59.90),
    (9, 'Flirt Alert Kiss Me Softly Peptide Balm', 54.90),
    (9, 'Flirt Alert Micro Sculpting Lip Liner', 49.90),
    (9, 'Flirt Alert Love Addiction Eau de Parfum', 169.90),

    -- DREAMPHORIA
    (14, 'Dreamphoria Cloud Whisper Eyeshadow Palette', 144.90),
    (14, 'Dreamphoria EE Cream Skin Tint', 119.90),
    (14, 'Dreamphoria Heavenly Skin Blush', 114.90),
    (14, 'Dreamphoria Shapechanger Satin Lipstick', 94.90),
    (14, 'Dreamphoria Tint Me Softly Lip Mousse', 89.90),

    -- HOLIDAY WONDERLIGHTS
    (16, 'Holiday Wonderlights Silky Glow Foundation', 79.90),
    (16, 'Holiday Wonderlights Wood Elixir Mist', 99.90),

    -- GLOSS SUPREME
    (18, 'Gloss Supreme Bare Skin Foundation', 119.90),
    (18, 'Gloss Supreme Color Glaze Lip Lacquer', 59.90),
    (18, 'Gloss Supreme Sphere Touch Lip Liner', 44.90),

    -- JUICY FIZZ
    (12, 'Juicy Fizz Cheeks You Up Blush', 59.90),
    (12, 'Juicy Fizz Color Shot Lip Gloss Stain', 49.90),
    (12, 'Juicy Fizz Colour Shot Lash Brow Mascara', 34.90),
    (12, 'Juicy Fizz Gleam & Care Lipstick', 44.90)

) AS v(id_colecao, nome_produto, preco)

WHERE p.colecao_id_colecao = v.id_colecao
  AND p.nome_produto = v.nome_produto;

COMMIT;


-- ============================================================
-- CONFERÊNCIA DOS PREÇOS
-- ============================================================

SELECT
    c.nome_colecao,
    p.id_produto,
    p.nome_produto,
    'R$ ' || TO_CHAR(
        p.preco_unitario_produto,
        'FM999G999G990D00'
    ) AS preco
FROM public.produto p
JOIN public.colecao c
    ON c.id_colecao = p.colecao_id_colecao
WHERE p.colecao_id_colecao BETWEEN 7 AND 25
ORDER BY c.id_colecao, p.nome_produto;


-- ============================================================
-- KIKO MILANO - COMPLETAR PREÇOS E ESTOQUES
-- Preços em reais (R$)
-- Estoque mínimo: 100 unidades
-- ============================================================

BEGIN;

-- 1. PREÇO CONFIRMADO PARA GREEN ME
UPDATE public.produto
SET preco_unitario_produto = 59.90
WHERE colecao_id_colecao = 25
  AND nome_produto = 'Green Me Double Eye Brush'
  AND preco_unitario_produto IS NULL;


-- 2. PREENCHER TODOS OS PREÇOS QUE AINDA ESTÃO NULL
-- Estimativas comerciais por categoria.
-- Não substitui preços que já foram cadastrados.

UPDATE public.produto p
SET preco_unitario_produto =
    CASE p.categoria_produto_id_categoria_produto
        WHEN 1 THEN 119.90  -- Rosto
        WHEN 2 THEN 69.90   -- Olhos
        WHEN 3 THEN 59.90   -- Lábios
        WHEN 4 THEN 39.90   -- Unhas
        WHEN 5 THEN 89.90   -- Cuidados com a pele
        WHEN 6 THEN 69.90   -- Acessórios
        WHEN 7 THEN 199.90  -- Perfumes
        WHEN 8 THEN 79.90   -- Cabelo
        WHEN 9 THEN 99.90   -- Corpo
        WHEN 10 THEN 199.90 -- Kits e conjuntos
        ELSE 99.90
    END
WHERE p.preco_unitario_produto IS NULL
  AND p.colecao_id_colecao BETWEEN 7 AND 25;


-- 3. GARANTIR PELO MENOS 100 UNIDADES POR PRODUTO

UPDATE public.produto
SET quantidade_estoque_produto =
    GREATEST(COALESCE(quantidade_estoque_produto, 0), 100)
WHERE colecao_id_colecao BETWEEN 7 AND 25;


-- 4. GARANTIR PELO MENOS 100 UNIDADES DE CADA TOM

UPDATE public.produto_tom pt
SET quantidade_estoque_tom =
    GREATEST(COALESCE(pt.quantidade_estoque_tom, 0), 100)
FROM public.produto p
WHERE pt.produto_id_produto = p.id_produto
  AND p.colecao_id_colecao BETWEEN 7 AND 25;


COMMIT;


-- ============================================================
-- 5. CONFERÊNCIA GERAL
-- ============================================================

SELECT
    c.nome_colecao,
    p.id_produto,
    p.nome_produto,
    p.preco_unitario_produto AS preco_reais,
    p.quantidade_estoque_produto AS estoque_produto,
    COUNT(pt.id_produto_tom) AS quantidade_de_tons,
    MIN(pt.quantidade_estoque_tom) AS menor_estoque_tom,
    CASE
        WHEN p.preco_unitario_produto IS NULL THEN 'SEM PREÇO'
        WHEN p.quantidade_estoque_produto < 100 THEN 'ESTOQUE BAIXO'
        ELSE 'OK'
    END AS situacao
FROM public.produto p
JOIN public.colecao c
    ON c.id_colecao = p.colecao_id_colecao
LEFT JOIN public.produto_tom pt
    ON pt.produto_id_produto = p.id_produto
WHERE p.colecao_id_colecao BETWEEN 7 AND 25
GROUP BY
    c.nome_colecao,
    p.id_produto,
    p.nome_produto,
    p.preco_unitario_produto,
    p.quantidade_estoque_produto
ORDER BY c.nome_colecao, p.nome_produto;


-- 6. VERIFICAR SE AINDA EXISTE ALGUM PRODUTO SEM PREÇO

SELECT
    id_produto,
    nome_produto
FROM public.produto
WHERE colecao_id_colecao BETWEEN 7 AND 25
  AND preco_unitario_produto IS NULL;

SELECT * FROM public.produto;


BEGIN;

-- =====================================================
-- 1. FUNCIONÁRIOS: completar até 10
-- =====================================================

WITH pessoas_disponiveis AS (
    SELECT
        p.cpf_pessoa,
        ROW_NUMBER() OVER (ORDER BY p.cpf_pessoa) AS numero
    FROM public.pessoa p
    WHERE p.cpf_pessoa <> '00000000000'
      AND NOT EXISTS (
          SELECT 1
          FROM public.funcionario f
          WHERE f.pessoa_cpf_pessoa = p.cpf_pessoa
      )
),
faltam AS (
    SELECT GREATEST(10 - COUNT(*), 0) AS quantidade
    FROM public.funcionario
)
INSERT INTO public.funcionario (
    pessoa_cpf_pessoa,
    salario_funcionario,
    cargo_id_cargo
)
SELECT
    pd.cpf_pessoa,
    2000 + (pd.numero * 100),
    (
        SELECT c.id_cargo
        FROM public.cargo c
        ORDER BY c.id_cargo
        OFFSET (
            (pd.numero - 1) %
            (SELECT COUNT(*) FROM public.cargo)
        )
        LIMIT 1
    )
FROM pessoas_disponiveis pd
CROSS JOIN faltam f
WHERE pd.numero <= f.quantidade;


-- =====================================================
-- 2. PEDIDOS: completar até 10
-- =====================================================

WITH faltam AS (
    SELECT GREATEST(10 - COUNT(*), 0) AS quantidade
    FROM public.pedido
)
INSERT INTO public.pedido (
    data_pedido,
    cliente_pessoa_cpf_pessoa,
    funcionario_pessoa_cpf_pessoa
)
SELECT
    CURRENT_DATE - ((g.numero - 1) * INTERVAL '1 day'),

    (
        SELECT c.pessoa_cpf_pessoa
        FROM public.cliente c
        ORDER BY c.pessoa_cpf_pessoa
        OFFSET (
            (g.numero - 1) %
            (SELECT COUNT(*) FROM public.cliente)
        )
        LIMIT 1
    ),

    (
        SELECT f.pessoa_cpf_pessoa
        FROM public.funcionario f
        ORDER BY f.pessoa_cpf_pessoa
        OFFSET (
            (g.numero - 1) %
            (SELECT COUNT(*) FROM public.funcionario)
        )
        LIMIT 1
    )

FROM faltam
CROSS JOIN LATERAL
    generate_series(1, faltam.quantidade) AS g(numero);


-- =====================================================
-- 3. PEDIDO_HAS_PRODUTO: completar até 10
-- =====================================================

WITH ordens AS (
    SELECT
        id_pedido,
        ROW_NUMBER() OVER (ORDER BY id_pedido) AS numero
    FROM public.pedido
),
variacoes AS (
    SELECT
        id_produto_tom,
        ROW_NUMBER() OVER (ORDER BY id_produto_tom) AS numero
    FROM public.produto_tom
),
candidatos AS (
    SELECT
        o.id_pedido,
        v.id_produto_tom,
        p.preco_unitario_produto,
        ROW_NUMBER() OVER (
            ORDER BY o.numero
        ) AS numero
    FROM ordens o
    JOIN variacoes v
        ON v.numero = o.numero
    JOIN public.produto_tom pt
        ON pt.id_produto_tom = v.id_produto_tom
    JOIN public.produto p
        ON p.id_produto = pt.produto_id_produto
    WHERE NOT EXISTS (
        SELECT 1
        FROM public.pedido_has_produto php
        WHERE php.pedido_id_pedido = o.id_pedido
          AND php.produto_tom_id_produto_tom = v.id_produto_tom
    )
),
faltam AS (
    SELECT GREATEST(10 - COUNT(*), 0) AS quantidade
    FROM public.pedido_has_produto
)
INSERT INTO public.pedido_has_produto (
    pedido_id_pedido,
    produto_tom_id_produto_tom,
    quantidade,
    preco_unitario
)
SELECT
    c.id_pedido,
    c.id_produto_tom,
    1,
    COALESCE(c.preco_unitario_produto, 0)
FROM candidatos c
CROSS JOIN faltam f
WHERE c.numero <= f.quantidade;


-- =====================================================
-- 4. FORMAS DE PAGAMENTO: completar até 10
-- =====================================================

WITH opcoes(nome) AS (
    VALUES
        ('Pix'),
        ('Dinheiro'),
        ('Cartão de crédito'),
        ('Cartão de débito'),
        ('Boleto bancário'),
        ('Transferência bancária'),
        ('Carteira digital'),
        ('PicPay'),
        ('Mercado Pago'),
        ('Pagamento na entrega')
)
INSERT INTO public.forma_pagamento (nome_forma_pagamento)
SELECT o.nome
FROM opcoes o
WHERE NOT EXISTS (
    SELECT 1
    FROM public.forma_pagamento fp
    WHERE LOWER(TRIM(fp.nome_forma_pagamento)) =
          LOWER(TRIM(o.nome))
)
ORDER BY o.nome
LIMIT (
    SELECT GREATEST(10 - COUNT(*), 0)
    FROM public.forma_pagamento
);


-- =====================================================
-- 5. PAGAMENTOS: completar até 10
-- =====================================================

WITH pedidos_sem_pagamento AS (
    SELECT
        p.id_pedido,
        ROW_NUMBER() OVER (
            ORDER BY p.id_pedido
        ) AS numero
    FROM public.pedido p
    WHERE NOT EXISTS (
        SELECT 1
        FROM public.pagamento pg
        WHERE pg.pedido_id_pedido = p.id_pedido
    )
),
faltam AS (
    SELECT GREATEST(10 - COUNT(*), 0) AS quantidade
    FROM public.pagamento
)
INSERT INTO public.pagamento (
    pedido_id_pedido,
    data_pagamento,
    valor_total_pagamento
)
SELECT
    p.id_pedido,
    CURRENT_TIMESTAMP,
    COALESCE((
        SELECT SUM(
            php.quantidade * php.preco_unitario
        )
        FROM public.pedido_has_produto php
        WHERE php.pedido_id_pedido = p.id_pedido
    ), 0)
FROM pedidos_sem_pagamento p
CROSS JOIN faltam f
WHERE p.numero <= f.quantidade;


-- =====================================================
-- 6. PAGAMENTO_HAS_FORMA_PAGAMENTO: completar até 10
-- =====================================================

WITH pagamentos_sem_forma AS (
    SELECT
        pg.id_pagamento,
        pg.valor_total_pagamento,
        ROW_NUMBER() OVER (
            ORDER BY pg.id_pagamento
        ) AS numero
    FROM public.pagamento pg
    WHERE NOT EXISTS (
        SELECT 1
        FROM public.pagamento_has_forma_pagamento pf
        WHERE pf.pagamento_id_pagamento = pg.id_pagamento
    )
),
faltam AS (
    SELECT
        GREATEST(10 - COUNT(*), 0) AS quantidade
    FROM public.pagamento_has_forma_pagamento
)
INSERT INTO public.pagamento_has_forma_pagamento (
    pagamento_id_pagamento,
    forma_pagamento_id_forma_pagamento,
    valor_pago
)
SELECT
    p.id_pagamento,

    (
        SELECT fp.id_forma_pagamento
        FROM public.forma_pagamento fp
        ORDER BY fp.id_forma_pagamento
        OFFSET (
            (p.numero - 1) %
            (SELECT COUNT(*) FROM public.forma_pagamento)
        )
        LIMIT 1
    ),

    p.valor_total_pagamento

FROM pagamentos_sem_forma p
CROSS JOIN faltam f
WHERE p.numero <= f.quantidade;


COMMIT;


-- =====================================================
-- 7. CONFERIR QUANTIDADE DE REGISTROS
-- =====================================================

SELECT 'pessoa' AS tabela, COUNT(*) AS registros
FROM public.pessoa

UNION ALL

SELECT 'cargo', COUNT(*)
FROM public.cargo

UNION ALL

SELECT 'funcionario', COUNT(*)
FROM public.funcionario

UNION ALL

SELECT 'cliente', COUNT(*)
FROM public.cliente

UNION ALL

SELECT 'colecao', COUNT(*)
FROM public.colecao

UNION ALL

SELECT 'produto', COUNT(*)
FROM public.produto

UNION ALL

SELECT 'tom', COUNT(*)
FROM public.tom

UNION ALL

SELECT 'produto_tom', COUNT(*)
FROM public.produto_tom

UNION ALL

SELECT 'pedido', COUNT(*)
FROM public.pedido

UNION ALL

SELECT 'pedido_has_produto', COUNT(*)
FROM public.pedido_has_produto

UNION ALL

SELECT 'forma_pagamento', COUNT(*)
FROM public.forma_pagamento

UNION ALL

SELECT 'pagamento', COUNT(*)
FROM public.pagamento

UNION ALL

SELECT 'pagamento_has_forma_pagamento', COUNT(*)
FROM public.pagamento_has_forma_pagamento

UNION ALL

SELECT 'categoria_produto', COUNT(*)
FROM public.categoria_produto

ORDER BY tabela;

CREATE TABLE IF NOT EXISTS public.propaganda (
    id_propaganda SERIAL PRIMARY KEY,
    titulo VARCHAR(100) NOT NULL,
    descricao VARCHAR(250),
    texto_botao VARCHAR(35) NOT NULL DEFAULT 'SAIBA MAIS',
    link_destino VARCHAR(500) NOT NULL DEFAULT '/menu',
    imagem VARCHAR(500) NOT NULL,
    ordem INTEGER NOT NULL DEFAULT 0 CHECK (ordem >= 0),
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_propaganda_ativa_ordem
ON public.propaganda (ativo, ordem, id_propaganda);


