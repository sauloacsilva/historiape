# ConheçaPE

Jogo do Atlas para estudantes de 11 a 15 anos, em HTML, CSS e JavaScript puro. O jogo tem interface e materiais próprios. Abra **ConheçaPE** no cabeçalho do Atlas. O endereço local é `/conhecape/index.html` e a versão compilada para o GitHub Pages usa `/historiape/conhecape/index.html`. O caminho inclui o arquivo HTML para o servidor de desenvolvimento do Atlas servir a página estática do jogo.

## Como usar em sala

A tela apresenta a silhueta estadual com um território destacado. O estudante busca um nome com ou sem acentos e faz até seis palpites. A seta indica para onde ir a partir do palpite. Incentive a turma a explicar por que muda o palpite com base na distância, na orientação e na posição do território. **Próxima dica** abre uma pista sem usar uma tentativa. O quadro final inclui uma pergunta para debate e links de consulta.

- **Cobertura** — 184 municípios e Fernando de Noronha, distrito estadual. Noronha pode ser excluído de novos sorteios, mas continua disponível no autocompletar. O encaixe insular usa escala independente para preservar a leitura do continente.
- **Sorteio** — primeiro seleciona uma região histórica e depois um município dessa região. Pesos iniciais de 1,30 no Sertão, 1,25 no São Francisco, 1,20 no Agreste, 1 na Mata, 0,85 na Metropolitana do Recife e 0,45 para Noronha. A frequência regional nas seis rodadas anteriores reduz o peso. Os últimos 24 alvos ficam fora do sorteio enquanto há alternativas.
- **Feedback** — distância geodésica aproximada pela fórmula de Haversine entre as coordenadas das sedes. O rumo inicial é agrupado em oito direções. A proximidade é linear, de 100% no alvo a 0% na maior distância entre as 185 localidades da base, com teto de 99% para qualquer palpite incorreto. As distâncias não representam tempos de viagem.
- **Pistas** — Território começa aberto. Os erros liberam Rota e Orientação, População e Porte, Origem e Fundação, Vizinhos, Cultura e Tradições junto a Marcos Históricos, e por fim Símbolos e Identidade. O feedback da tabela aparece desde o primeiro palpite. Os símbolos são textuais onde há fonte, e a pista forte de inicial funciona em todo o acervo.
- **Fichas** — 12 localidades com textos editoriais e referências, distribuídas pelas cinco mesorregiões e pelo distrito. Para as demais, o jogo usa pistas territoriais, vizinhos e população, e o quadro final traz um contexto histórico regional identificado e aponta para o perfil do IBGE. As pistas de origem, cultura e símbolos sem ficha não atribuem tradições ou datas ao município. A distinção entre história e geografia está indicada nas pistas alternativas.
- **Progresso** — a partida, o histórico de alvos e as estatísticas ficam no `localStorage` do navegador. Novas regiões são descobertas quando há acerto. Noronha aparece separadamente, fora do total de cinco mesorregiões. A taxa considera todas as rodadas concluídas.

## Fontes e atualização da base

Os dados JSON estão incluídos nos módulos JS `municipios.js` e `historias.js`. A aplicação funciona com os dados já empacotados e jamais depende de uma resposta do IBGE durante a partida. Consulte as fontes de cada ficha histórica no card final e em `historias.js`.

| Campo | Fonte |
| --- | --- |
| Nome, códigos, mesorregião histórica e região imediata | [API de Localidades do IBGE, UF 26](https://servicodados.ibge.gov.br/api/v1/localidades/estados/26/municipios) |
| Polígonos e vizinhança pernambucana | [Malha do IBGE, intrarregião municipal, qualidade intermediária](https://servicodados.ibge.gov.br/api/v3/malhas/estados/26?formato=application/vnd.geo%2Bjson&qualidade=intermediaria&intrarregiao=municipio) |
| Coordenadas da sede e do distrito | [Localidades do Brasil 2022, IBGE, Localidades_UFs_gpkg.zip](https://geoftp.ibge.gov.br/organizacao_do_territorio/estrutura_territorial/localidades/Localidades_do_Brasil/2022/) |
| População residente | [SIDRA, tabela 4714 do Censo 2022](https://sidra.ibge.gov.br/tabela/4714) |
| Fernando de Noronha como distrito estadual | [IBGE, formação administrativa de Fernando de Noronha](https://www.ibge.gov.br/biblioteca/visualizacao/dtb/pernambuco/fernandodenoronha.pdf) |

Para regenerar a base, obtenha os arquivos acima, incluindo o [JSON da população de Pernambuco no SIDRA](https://apisidra.ibge.gov.br/values/t/4714/n6/in%20n3%2026/v/93/p/2022). A vizinhança é obtida por segmento de fronteira compartilhado na malha simplificada estadual, sem coincidências apenas pontuais. Use o seguinte comando na raiz do projeto:

```sh
python3 scripts/gerar-conhecape.py municipios.json malha.geojson populacao.json Localidades_UFs_gpkg.zip
npm test
```
