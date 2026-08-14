# Direção visual — MTDP BOX

## Abordagens consideradas

### Abordagem 1 — Ledger Azul Profundo
Painel fintech escuro, preciso e editorial, com contraste alto, acentos ciano/lima e sensação de operação segura. A navegação funciona como um livro-caixa digital com blocos de informação bem hierarquizados.

**Probability:** 0.03

### Abordagem 2 — Fluxo Claro Institucional
Interface clara e arejada, inspirada em portais bancários contemporâneos, com azul-marinho, superfícies brancas e destaques verdes para estados positivos.

**Probability:** 0.07

### Abordagem 3 — Terminal Neon de Liquidação
Painel escuro com brilho controlado, linhas de conexão e uma linguagem mais tecnológica, voltada a uma operação de pagamentos de alta velocidade.

**Probability:** 0.02

## Abordagem escolhida — Ledger Azul Profundo

**Design Movement:** Fintech editorial / neo-institucional, combinando a precisão de terminais financeiros com o refinamento visual de dashboards de tesouraria.

**Core Principles:** Hierarquia operacional clara; contraste profundo com acentos funcionais; cards com textura e profundidade discreta; interações rápidas e explicáveis.

**Color Philosophy:** O azul-marinho estabelece confiança e foco. O ciano sinaliza navegação e conectividade. O verde-lima é reservado para prioridade, disponibilidade e confirmação, evitando que a interface pareça um painel neon.

**Layout Paradigm:** Estrutura assimétrica com sidebar fixa, cabeçalho operacional e conteúdo em colunas de decisão. A informação principal começa alinhada à esquerda e se expande em painéis sucessivos, em vez de um layout centralizado genérico.

**Signature Elements:** Barra lateral com trilho de acento; cards de provedor com selo de prioridade; linhas finas de conexão e micro-rótulos de operação.

**Interaction Philosophy:** Toda ação importante deve revelar seu próximo passo imediatamente. Estados selecionados são marcados por contraste, borda luminosa e texto de contexto; ações ainda não implementadas comunicam claramente que são parte da apresentação.

**Animation:** Transições de 180–240ms, com entrada suave dos cards e feedback de escala no clique. Hover eleva levemente os cards sem deslocar o layout. A tela de PDF surge como continuação do fluxo, não como modal abrupto. Respeitar `prefers-reduced-motion`.

**Typography System:** Space Grotesk para títulos, labels e marca; IBM Plex Sans para descrições, tabelas e microcopy. Títulos em pesos 600–700, corpo em 400–500, números de limite em peso 700.

**Brand Essence:** Infraestrutura de pagamentos para operações que precisam escolher caminhos com clareza, segurança e velocidade. **Precisa, confiável, direta.**

**Brand Voice:** Headlines são objetivas e orientadas à ação; CTAs são curtas; microcopy explica a consequência da escolha sem marketing vazio.

> “Escolha o caminho de liquidação.”
>
> “Prioridade definida para operar com mais previsibilidade.”

**Wordmark & Logo:** Usar a logo fornecida `Logo01.jpg` como assinatura principal, com recorte visual controlado no header para manter o símbolo legível em escala reduzida.

**Signature Brand Color:** Verde-lima operacional `#B8E65A`, aplicado apenas em estados prioritários, badges e confirmações.

## Style Decisions

- O motivo principal da MTDP BOX é o **mapeamento de rotas de pagamento**: caminhos finos, nós de provedor, selos de prioridade e estados de liquidação aparecem junto aos cards de decisão.
- O verde-lima `#B8E65A` fica reservado para prioridade, disponibilidade, confirmação e seleção; o ciano assume navegação, conexão e progressão.
- Headlines usam linguagem de comando operacional, direta e orientada à consequência, como “Escolha o caminho de liquidação”.
- A logo, o wordmark e o trilho de acento da sidebar formam um único momento de marca no shell.

- No Painel, a hierarquia prioriza **rotas de pagamento** e próxima ação, enquanto “Painel” permanece como nome da aba de navegação.
- Os atalhos grandes funcionam como nós de uma rede de liquidação; linhas e labels de rota reforçam a progressão sem adicionar ruído decorativo.
- A marca no shell usa logo, wordmark e trilho de acento como uma assinatura institucional única.
