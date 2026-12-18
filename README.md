# EITA! Jogos

Plataforma de jogos do **Lab.EITA – Laboratório de Estudos Inventivos em Tecnologias Assistivas** (Universidade Federal de Goiás).

São jogos para reabilitar, incluir e conscientizar. Funcionam no navegador e no **Meta Quest 3**, com rastreamento das mãos (WebXR), e alguns usam só a **câmera do computador ou do celular**, com rastreamento do corpo.

## Jogos

| Jogo | Arquivo | O que treina |
|---|---|---|
| EITA! Alcance | `eita-alcance.html` | Ombro, cotovelo e tempo de reação: alcançar alvos parados, flutuando ou caindo |
| EITA! Pinça | `eita-pinca.html` | Coordenação fina: pegar objetos pequenos com polegar e indicador |
| EITA! Amplitude | `eita-amplitude.html` | Amplitude de movimento do ombro: seguir guias em arcos, círculos e diagonais |
| EITA! Preensão | `eita-preensao.html` | Força e controle da mão: abrir e fechar a mão para pegar e soltar |
| EITA! Bimanual | `eita-bimanual.html` | Coordenação entre as duas mãos: carregar a bandeja nivelada |
| EITA! Espelho | `eita-espelho.html` | Terapia do espelho: a mão saudável se move e o paciente vê o reflexo dela no lugar da mão afetada (tocar luzes, abrir e fechar, pinça dedo a dedo) |
| EITA! Alcance na Câmera | `eita-alcance-camera.html` | Alcance do braço, sentado, com a câmera: colher frutas a partir do alcance medido no início; avisa quando o tronco compensa; mede suavidade (SPARC), tempo de reação e retidão de cada alcance |
| EITA! Levanta no Bairro | `eita-levanta.html` | Sentar e levantar com a câmera: treino e testes de 5 vezes e de 30 segundos; cada levantada enfeita a rua para a festa. Três visuais: realidade mista, cartoon e músculos em 3D sobre o corpo |
| EITA! Amplitude na Câmera | `eita-amplitude-camera.html` | Ombro e cotovelo com a câmera: treino até a marca e avaliação do ângulo máximo em 3 tentativas |
| EITA! Pinça na Câmera | `eita-pinca-camera.html` | Pinça com rastreamento das mãos: pegar pontos de luz e teste de batidas de dedo de 10 s |
| EITA! Preensão na Câmera | `eita-preensao-camera.html` | Abrir e fechar a mão: treino guiado e teste de 10 s |
| EITA! Bimanual na Câmera | `eita-bimanual-camera.html` | Bandeja nivelada com as duas mãos e avaliação da simetria na elevação dos braços |
| EITA! Espelho na Câmera | `eita-espelho-camera.html` | Terapia do espelho em realidade mista com mão virtual espelhada |
| EITA! Levanta e Anda | `eita-levanta-anda.html` | Levanta e anda (TUG) e velocidade de marcha de 4 m cronometrados pela câmera, com as fases de cada tentativa |
| EITA! Caixa de Blocos | `eita-blocos-camera.html` | Versão virtual do teste de caixa e blocos com rastreamento das mãos: blocos por minuto em cada mão e diferença entre as mãos |
| EITA! Equilíbrio em Pé | `eita-equilibrio-camera.html` | Teste de equilíbrio em quatro posturas (pés juntos, semi-tandem, tandem, um pé só) e treino com alvo para o tronco |
| EITA! Marcha Estacionária | `eita-marcha-camera.html` | Teste de marcha estacionária de 2 minutos: passos com o joelho na altura-alvo, ritmo a cada 30 s e diferença entre as pernas |
| EITA! Alcance Funcional | `eita-alcance-funcional.html` | Teste de alcance funcional em pé ou sentado, para a frente ou para o lado: alcance sem dar passo e inclinação do tronco |
| EITA! Mão Firme | `eita-tremor-camera.html` | Medida do tremor das mãos (frequência e amplitude) e treino de segurar um copo d’água sem derramar |
| EITA! Marcha de Lado | `eita-marcha-lado.html` | Análise da marcha com a câmera de lado: curvas de quadril, joelho e tornozelo por ciclo, cadência, apoio e achados para revisar (joelho rígido, pé caído) |
| EITA! Fugl-Meyer de Ombro | `eita-fugl-meyer-ombro.html` | Seis tarefas guiadas de ombro e cotovelo; a câmera sugere a pontuação dos itens do Fugl-Meyer que consegue ver e o terapeuta confirma |
| EITA! Dedo no Nariz | `eita-dedo-nariz.html` | Prova de coordenação com alvo virtual: tempo por ciclo, correções perto do alvo, erro final e suavidade de cada braço |
| EITA! UULEX | `eita-uulex-camera.html` | Teste de exercício dos braços sem apoio (UULEX) para DPOC e reabilitação cardiopulmonar: faixas virtuais ajustadas ao alcance, ritmo pelo som, troca de carga guiada, contagem de movimentos, Borg, FC e SpO2 antes e depois |
| EITA! Calçada | `eita-calcada.html` | Educação e acessibilidade: um bairro visto da cadeira de rodas, com barreiras da NBR 9050 nos modos "hoje" e "acessível" |

A página inicial (`index.html`) reúne todos os jogos. Nela se escolhe o paciente uma vez, e o código dele segue para cada jogo. A mesma página mostra o histórico de sessões e relatórios de evolução.

## Como usar

- **Online:** publicado pelo GitHub Pages em `https://pedobohufg.github.io/eitajogos/`, quando o Pages estiver ativado.
- **No computador:** abra o `index.html` num navegador recente. Fora do VR, os jogos rodam em modo de teste com mouse e teclado.
- **No Meta Quest 3:** abra o endereço no navegador do Quest e toque em "Entrar em VR". As mãos aparecem translúcidas: azuis normalmente e laranja quando estão segurando algo. A opção "Ver a sala real (passthrough)" vem desligada, para o cenário do jogo aparecer.
- **EITA! Calçada no VR:** segure os aros das rodas, fechando a mão ou apertando o botão lateral do controle, e empurre para a frente. Cada mão move a roda do seu lado. Para virar, empurre um aro mais que o outro. Ao fechar a mão, o primeiro movimento decide: para a frente empurra, para trás dá ré. Voltar a mão depois do empurrão nunca move a cadeira, nem com a mão fechada. Segurar os aros parados freia a cadeira. O joystick continua funcionando como alternativa. Quem joga só com as mãos usa botões de toque: AJUDA e CENTRALIZAR, nos braços da cadeira, e CONTINUAR ou PEDIR AJUDA quando aparece um cartão.

- **Jogos com câmera:** abra no navegador (Chrome, Edge ou Safari), marque o aviso de privacidade e toque em "Ligar a câmera". Na primeira vez é preciso internet para baixar o rastreamento (MediaPipe Pose Landmarker); a imagem é analisada no próprio aparelho e não é gravada. "Testar sem câmera" usa um boneco controlado pelo mouse ou pela tecla Espaço. Há dois visuais: **realidade mista** (o vídeo com esqueleto, ângulos e gráficos ao vivo; padrão) e **cartoon** (o paciente vira um boneco num cenário). As informações na tela podem ser completas (terapeuta), essenciais (paciente) ou esmaecer a cada 30 s, e o rosto pode ser borrado.

## Dados

As sessões ficam salvas só no navegador do aparelho (`localStorage`). Nenhum dado do paciente é enviado a servidores. Nos jogos com câmera, o componente MediaPipe, do Google, envia ao Google estatísticas de desempenho e de uso do próprio componente; a página pede ciência disso antes de ligar a câmera. Para juntar os dados de vários aparelhos, use **Copiar backup** e **Importar backup** na página inicial.

## Tecnologia

São arquivos HTML autocontidos, feitos com [Three.js](https://threejs.org/) (carregado via CDN) e WebXR. Os jogos com câmera usam Canvas 2D e o [MediaPipe Tasks Vision](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker) 1.3.0, carregado via CDN. Não há etapa de build.

---
Lab.EITA · Universidade Federal de Goiás

## Personagens (estilo padrão)

Todas as pessoas do EITA! Calçada seguem o estilo definido pelos frames de referência do Lab.EITA (bonecos de traço simples, cabeça grande, cores suaves).
A biblioteca fica em `personagens/eita-pessoas.js`:

- **Corpos:** mulher, homem, criança, idoso e idosa.
- **Roupas:** camiseta, camisa com gola e botões, blusa, regata, vestido, jaqueta, jaleco, calça, bermuda, short e saia, com listras e estampas.
- **Cabelos:** chanel, longo, tigela, lateral, curto, crespo, nuvem, black, calvo, rabo e coque. Inclui barba.
- **Acessórios:** bengala, bengala branca, muletas, celular, mochila, caixa de entrega, vassoura, boné e touca.

O jogo sorteia tom de pele, cabelo e roupas para cada tipo de pessoa.
Para ver o elenco e as variações, abra `personagens/index.html`.

## Padrão clínico dos jogos com câmera

Todos os relatórios dos jogos com câmera trazem:

- **Qualidade da captura:** porcentagem do tempo em que a pessoa foi vista, quadros por segundo, nitidez dos pontos e luz, com um nível (boa, aceitável, ruim) e o motivo quando não é boa.
- **Comparação com a sessão anterior** do mesmo paciente (pelo código) e do mesmo tipo de captura, com a leitura "acima do erro de medida" quando há referência publicada (TUG, sentar e levantar, velocidade de marcha) e um aviso quando não há.
- **Impressão ou PDF** só do relatório, com rodapé de identificação.

Análises biomecânicas acrescentadas: suavidade (SPARC), tempo de reação e retidão no Alcance na Câmera; inclinação do tronco em cada levantada no Levanta no Bairro; compensações no pico (tronco, ombro subindo, cotovelo dobrado, braço fora do plano) no Amplitude na Câmera; regularidade do ritmo e altura do joelho na Marcha Estacionária; tempo da virada no Levanta e Anda; atraso e semelhança das curvas por correlação cruzada no Bimanual na Câmera; tempo para pegar, tempo de transporte e folga sobre a divisória na Caixa de Blocos.

## Créditos de terceiros

- **Anatomia do visual Músculos (Levanta no Bairro, Levanta e Anda, Marcha Estacionária, Marcha de Lado, Equilíbrio em Pé e Alcance Funcional):** BodyParts3D, © The Database Center for Life Science, licenciado sob CC Atribuição 4.0 Internacional (https://creativecommons.org/licenses/by/4.0/). O arquivo `modelos/musculos-bp3d.json` foi modificado pelo Lab.EITA/UFG: só alguns músculos e ossos do lado direito (o lado esquerdo é espelhado no jogo), malha simplificada, em metros e com o eixo y para cima. Detalhes em `modelos/LEIA-ME.md`.
