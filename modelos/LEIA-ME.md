# Modelos

## musculos-bp3d.json

Músculos e ossos usados no visual Músculos do EITA! Levanta no Bairro (`eita-levanta.html`).

**Fonte:** BodyParts3D, © The Database Center for Life Science, licenciado sob CC Atribuição 4.0 Internacional (https://creativecommons.org/licenses/by/4.0/). Conjunto "isa_BP3D_4.0_obj_99" (https://dbarchive.biosciencedbc.jp/en/bodyparts3d/).

**O que o Lab.EITA/UFG mudou:**

- Escolheu só estas partes do lado direito: glúteo máximo e médio, reto femoral, os três vastos, os quatro isquiotibiais, as duas cabeças do gastrocnêmio, sóleo, tibial anterior, oblíquo externo do abdome, iliocostal lombar e torácico, longuíssimo do tórax e espinhal do tórax; osso do quadril, sacro, vértebras lombares, fêmur, patela, tíbia, fíbula e os ossos do pé. O jogo espelha o lado direito para fazer o esquerdo.
- Simplificou as malhas (até 1.600 vértices por músculo e 700 por osso).
- Passou de milímetros para metros e girou os eixos (y para cima, z para a frente).
- Guardou as posições em números inteiros de 16 bits dentro da caixa do modelo, em base64, junto dos centros do quadril, do joelho e do tornozelo.

O BodyParts3D não traz o reto do abdome; no jogo, o oblíquo externo faz o papel dos músculos do abdome.

O crédito acima tem de acompanhar o modelo em qualquer cópia. No jogo, ele aparece no painel dos músculos e na seção "Como usar".
