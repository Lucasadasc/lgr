# LGR · Sistemas de Controle

Aplicação educacional em React e TypeScript para as três unidades de Sistemas de Controle: lugar geométrico das raízes (LGR), projeto e discretização de controladores e espaço de estados. Os cálculos e gráficos são executados no navegador, sem servidor de aplicação.

## Executar

Requer Node.js 22.12+ na linha 22, Node.js 24+ na linha 24 ou Node.js 26+, além de npm.

```sh
npm ci
npm run dev
```

Acesse `http://localhost:3000`. Se a porta estiver ocupada, use o endereço informado pelo Vite no terminal.

Para verificar o projeto e gerar a versão de produção:

```sh
npm run typecheck
npm test
npm run build
```

O build é gerado em `dist/`. Para conferir essa versão localmente:

```sh
npm run preview
```

## Primeira unidade

Análise do LGR em dez passos, testador de ponto, exemplos e estúdio de controladores P, PI, PD, PID, avanço e atraso. O acoplamento do controlador à planta multiplica os coeficientes polinomiais. A análise considera a planta G(s) e a realimentação H(s), com gráficos interativos e temas claro e escuro.

## Segunda unidade

Selecione **2ª Unidade · Projeto e discretização**. A primeira lista possui quatro questões e a segunda duas. É possível editar os exemplos ou importar a planta da primeira unidade.

- Projeto de PD, PI, PID com zeros iguais e a/(s+b) por critérios de ângulo e módulo. Controladores personalizados podem ser informados por coeficientes ou sintetizados por até dois parâmetros reais em expressões afins.
- Especificação por Mp/acomodação, ζ/ωn ou polo complexo.
- Passos por badges clicáveis, navegação anterior/próximo e visualização de todos; resolução essencial ou memória completa; polos e resposta ao degrau com requisitos medidos.
- Tustin, Euler forward e backward para o controlador ou a malha aberta, com memória algébrica das substituições, expansão dos termos, denominador comum, normalização, equação de diferenças e análise de causalidade.
- Impressão da resolução atual ou da lista completa, incluindo discretização quando selecionada.
- Envio da planta compensada à análise dos dez passos da primeira unidade.

Os dados de cada unidade permanecem ao alternar a navegação durante a sessão. Alterar uma entrada invalida a resolução anterior. O projeto pela aproximação de segunda ordem pode não cumprir os requisitos da resposta completa: a interface indica os limites não atendidos. Não há busca automática de sintonia nem simulação de malha digital fechada.

Os gráficos da segunda unidade são carregados sob demanda e acompanham o tema claro/escuro.

## Verificação

A suíte de testes cobre projeto de controladores, realimentação não unitária, soluções analíticas e referências SciPy, discretização, entradas inválidas, espaço de estados, seguidores contínuos e discretos e relatórios de impressão. Execute-a com `npm test`.

## Controlador personalizado

Escolha **Personalizado · coeficientes livres**. Em **Informar Gc(s)**, preencha os coeficientes numéricos; a aplicação avalia o sistema sem ajustar o controlador. Em **Calcular parâmetros a partir do polo**, use até duas incógnitas reais em coeficientes afins, separados por `;`. Por exemplo, numerador `a` e denominador `1; b` representam a/(s+b). Também são aceitos coeficientes como `2*b+1` e `(a+1)/2`.

Um polo complexo fornece duas equações reais. Sistemas singulares, incompatíveis, não finitos ou com mais de duas incógnitas são rejeitados. Produtos entre parâmetros, potências de parâmetros e divisão por parâmetros não são suportados. No modo de avaliação, o aplicativo informa quando o par desejado não foi atingido.

A memória completa da discretização aparece no último badge ao selecionar **Memória completa**. Os PDFs incluem essa memória automaticamente quando a discretização está marcada, independentemente do detalhamento em tela.

## Terceira unidade

Os conteúdos estão organizados em quatro abas:

- **Análise e projeto (Lista 1):** polinômio característico, estabilidade, controlabilidade, observabilidade, realimentação de estados e observadores por Ackermann.
- **Seguidores de referência (Lista 2):** quatro questões com formas canônicas e projeto de seguidores de degrau com ação integral.
- **Sistemas discretos (Lista 3):** três questões com análise, realimentação, observadores e discretização de modelos contínuos.
- **Seguidores discretos (Lista 4):** duas questões com discretização e projeto integral discreto, incluindo verificação de viabilidade. Os modelos, os polinômios desejados, as condições iniciais e os parâmetros da simulação podem ser editados. Os cálculos seguem o capítulo 7 da apostila: formas canônicas, testes de posto, Ackermann, integração do erro, discretização ZOH e observadores discretos.

As resoluções apresentam memória de cálculo com navegação por passos. Nas listas 2 a 4, os gráficos mostram polos e sinais da simulação conforme o exercício, e os botões de PDF exportam uma questão ou todas as questões da lista com os dados personalizados. Na lista 1, use **Imprimir resolução**; no diálogo do navegador, selecione **Salvar como PDF**.

Os componentes estão em `src/components/espaco-estados`, separados em formulário, navegação da resolução, memória de cálculo, gráficos e relatório. As rotinas numéricas e os dados ficam em `src/lib/espaco-estados`. O componente `ExerciciosEstados` compõe a tela e o hook `useExerciciosEstados` mantém os rascunhos de cada questão.

A aba **Seguidores discretos (Lista 4)** inclui a forma canônica de (3s − 2)/(s² + s), discretização ZOH, projeto integral discreto, análise de viabilidade e gráficos de polos, referência, saída, erro, estados e controle. Os relatórios podem ser impressos por questão ou em conjunto. A integração discreta usa ηₖ₊₁ = ηₖ + yₖ − rₖ, sem fator T no acumulador; os ganhos seguem essa convenção.


## Estrutura do projeto

```text
src/
├── App.tsx                    # Navegação entre unidades e tema
├── components/                # Interface, gráficos e análise da primeira unidade
│   ├── controladores/         # Projeto, discretização e relatórios da segunda unidade
│   └── espaco-estados/        # Formulários, passos, gráficos e relatórios da terceira unidade
├── data/                      # Exemplos de funções de transferência
├── math/                      # Parser, polinômios, Routh-Hurwitz e motor do LGR
├── lib/
│   ├── controladores/         # Cálculos de projeto e discretização
│   ├── espaco-estados/        # Modelos, projeto e simulação em espaço de estados
│   └── lgr/                   # Rotinas auxiliares do lugar das raízes
└── types/                     # Tipos compartilhados e declarações
```

Os testes ficam junto aos módulos, em arquivos `*.test.ts` e `*.test.tsx`. A interface usa KaTeX para as expressões matemáticas e Plotly para os gráficos.

## Dados e limitações

Os dados são mantidos em memória: recarregar a página restaura os valores iniciais. Nas listas 2 a 4 da terceira unidade, os rascunhos são preservados ao trocar de questão dentro da mesma lista; trocar a aba de conteúdo reinicia seus rascunhos.

Os resultados numéricos servem de apoio ao estudo. Confira as convenções de realimentação, o período de amostragem, os polos obtidos e as verificações de viabilidade apresentados na resolução antes de interpretar a simulação.
