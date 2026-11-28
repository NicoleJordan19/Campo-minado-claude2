# Campo Minado (estilo Windows 95/98)

HTML + CSS + JavaScript puro. Sem dependências, sem build, sem internet.

## Estrutura

```
campo-minado/
├── index.html        # Estrutura da página
├── css/
│   └── style.css     # Visual anos 90 (bordas 3D, LED, cores)
└── js/
    ├── board.js      # Regras do jogo (sem DOM)
    ├── led.js        # Display de 7 segmentos
    ├── game.js       # Controlador: eventos + renderização
    └── main.js       # Inicialização
```

## Como rodar no VS Code

1. Abra a pasta `campo-minado` no VS Code (Arquivo > Abrir Pasta).
2. Instale a extensão **Live Server** (Ritwick Dey), clique com o botão direito em `index.html` > **Open with Live Server**.
   (Também funciona dando duplo clique no `index.html`: não usa módulos ES, então não precisa de servidor.)

## Controles

- Clique esquerdo: abrir célula
- Clique direito (ou segurar o dedo no celular): bandeira
- Clique num número já aberto com bandeiras suficientes ao redor: abre os vizinhos
- F2 ou carinha: novo jogo
- Menu Jogo: Iniciante (9x9, 10 minas), Intermediário (16x16, 40), Avançado (30x16, 99)

## Ajustes rápidos

- Tamanho das células: `--cell` em `css/style.css`
- Novos níveis: objeto `LEVELS` em `js/board.js`
