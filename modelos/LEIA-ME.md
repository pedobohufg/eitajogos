# Modelos

## musculos-bp3d.json

Músculos e ossos usados no visual Músculos dos jogos com câmera: Levanta no Bairro, Levanta e Anda, Marcha Estacionária, Marcha de Lado, Equilíbrio em Pé, Alcance Funcional, Alcance na Câmera, Amplitude na Câmera, Bimanual na Câmera, UULEX, Dedo no Nariz e Fugl-Meyer de Ombro. O código que monta, mexe e colore o modelo está em `musculos.mjs`, nesta pasta.

**Fonte:** BodyParts3D, © The Database Center for Life Science, licenciado sob CC Atribuição 4.0 Internacional (https://creativecommons.org/licenses/by/4.0/). Conjunto "isa_BP3D_4.0_obj_99" (https://dbarchive.biosciencedbc.jp/en/bodyparts3d/).

**O que o Lab.EITA/UFG mudou:**

- Escolheu só estas partes do lado direito: glúteo máximo e médio, iliopsoas (psoas maior e ilíaco), reto femoral, os três vastos, os quatro isquiotibiais, as duas cabeças do gastrocnêmio, sóleo, tibial anterior, fibular longo e curto, oblíquo externo do abdome, iliocostal lombar e torácico, longuíssimo do tórax e espinhal do tórax; do braço e do ombro, deltoide, peitoral maior, bíceps, tríceps, braquial, coracobraquial, braquiorradial, supraespinal, infraespinal, redondo menor e subescapular (o manguito rotador), trapézio, serrátil anterior e os flexores e extensores do punho e dos dedos; osso do quadril, sacro, vértebras lombares, fêmur, patela, tíbia, fíbula, os ossos do pé, clavícula, escápula, esterno, úmero, rádio, ulna e os ossos da mão. O jogo espelha o lado direito para fazer o esquerdo.
- Simplificou as malhas (até 1.600 vértices por músculo da perna e do tronco, 1.000 por músculo do braço, 700 por osso e 250 por osso da mão).
- Passou de milímetros para metros e girou os eixos (y para cima, z para a frente).
- Guardou as posições em números inteiros de 16 bits dentro da caixa do modelo, em base64, junto dos centros do quadril, do joelho e do tornozelo.

O BodyParts3D não traz o reto do abdome; no jogo, o oblíquo externo faz o papel dos músculos do abdome.

O crédito acima tem de acompanhar o modelo em qualquer cópia. No jogo, ele aparece no painel dos músculos e na seção "Como usar".

## maos-bp3d.json

A mão e o antebraço direitos usados no visual Músculos dos jogos de mão: Pinça, Preensão, Espelho e Mão Firme. O código está em `maos.mjs`, nesta pasta.

**Fonte:** a mesma do `musculos-bp3d.json` (BodyParts3D, © The Database Center for Life Science, CC BY 4.0).

**O que o Lab.EITA/UFG mudou:** escolheu os flexores e extensores do punho e dos dedos, o flexor longo e os extensores do polegar, os músculos tenares e hipotenares, o adutor do polegar, os interósseos, os lumbricais e o braquiorradial, com o rádio, a ulna e os ossos da mão; simplificou as malhas (até 1.400 vértices por músculo do antebraço, 800 pelos outros, 400 por osso do antebraço e 250 por osso da mão); passou para metros com y para cima; e calculou as juntas (punho, base, meio e ponta de cada dedo) pelas pontas de cada osso. O jogo espelha a mão direita para fazer a esquerda.
