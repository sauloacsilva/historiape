# ConheçaPE

Jogo do Atlas para estudantes de 11 a 15 anos, em HTML, CSS e JavaScript puro. O jogo tem interface e materiais próprios. Abra **ConheçaPE** no cabeçalho do Atlas. O endereço local é `/conhecape/index.html` e a versão compilada para o GitHub Pages usa `/historiape/conhecape/index.html`. O caminho inclui o arquivo HTML para o servidor de desenvolvimento do Atlas servir a página estática do jogo.

## Exploração e dificuldade

A tela inicial traz mapas em SVG das cinco mesorregiões históricas e do distrito estadual. Cada localidade tem um marcador temático no mapa e na lista. São usados temas pesquisados individualmente quando disponíveis e indicadores de patrimônio, economia, cultura ou formação territorial para os demais. A legenda explica os temas e a opção Mostrar símbolos no mapa deixa livre a visualização dos limites. A ficha abre pelo mapa ou pela lista e também aparece como opção depois da rodada. O desafio estadual mantém os pesos regionais. O desafio por região usa somente a área selecionada.

O modo **Livre** sorteia qualquer município e pode incluir Fernando de Noronha no desafio estadual. Os outros modos dividem os municípios de cada mesorregião em três grupos pelo Censo 2022. **Fácil** sorteia no terço mais populoso, **Médio** no intermediário e **Difícil** no menos populoso. O recorte de Noronha pode ser explorado, e dali o estudante pode iniciar o desafio estadual. As pistas usam mapa, vizinhança, história, cultura e população.

## Como usar em sala

A tela apresenta a silhueta estadual com um território destacado. O estudante busca um nome com ou sem acentos e faz até seis palpites. A seta indica para onde ir a partir do palpite. Incentive a turma a explicar por que muda o palpite com base na distância, na orientação e na posição do território. **Próxima dica** abre uma pista sem usar uma tentativa. O quadro final inclui uma pergunta para debate e links de consulta.

- **Zoom** — Use **+** ou **−** para percorrer cinco níveis no estudo e no desafio. **Visão geral** volta ao enquadramento inicial. O zoom se concentra no município selecionado no estudo ou no território destacado durante a rodada.
- **Cobertura** — 184 municípios e Fernando de Noronha, distrito estadual. Noronha pode ser excluído de novos sorteios, mas continua disponível no autocompletar. O encaixe insular usa escala independente para preservar a leitura do continente.
- **Sorteio** — primeiro seleciona uma região histórica e depois um município dessa região. Pesos iniciais de 1,30 no Sertão, 1,25 no São Francisco, 1,20 no Agreste, 1 na Mata, 0,85 na Metropolitana do Recife e 0,45 para Noronha. A frequência regional nas seis rodadas anteriores reduz o peso. O sorteio evita até 24 alvos recentes que pertençam ao conjunto elegível. Em um conjunto menor, o tamanho da exclusão cai para sempre sobrar uma alternativa.
- **Feedback** — distância geodésica aproximada pela fórmula de Haversine entre as coordenadas das sedes. O rumo inicial é agrupado em oito direções. A proximidade é linear, de 100% no alvo a 0% na maior distância entre as 185 localidades da base, com teto de 99% para qualquer palpite incorreto. As distâncias não representam tempos de viagem.
- **Pistas** — A mais recente aparece abaixo da busca, com as anteriores no histórico. No Fácil, um vizinho aparece na segunda pista. Os outros níveis mantêm essa pista para o quarto estágio. A origem, a economia e os marcos municipais ajudam a variar as pistas quando faltam fichas culturais. A pista final combina dados como população, um segundo vizinho ou um símbolo municipal documentado.
- **Fichas** — Todas as 185 localidades têm dados próprios de formação e economia. Os anos preservam o tipo de registro da fonte, como fundação, criação, emancipação ou instalação. O texto histórico resume a trajetória administrativa e inclui marcos e relatos locais quando identificados. O acervo cultural escrito para o jogo continua concentrado nas localidades já pesquisadas em profundidade.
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

### Fichas históricas e econômicas

As 185 fichas usam os perfis individuais do [Portal de Municípios da Condepe/Fidem](https://cf.pe.gov.br/municipios). A economia compara o valor adicionado dos quatro setores em 2021, [SIDRA 5938](https://sidra.ibge.gov.br/tabela/5938). Em 180 localidades, há exemplos das lavouras temporárias de maior valor registrado em 2023, [SIDRA 1612](https://sidra.ibge.gov.br/tabela/1612). Esses exemplos não medem o emprego nem abrangem as lavouras permanentes e a pecuária.

Para reproduzir a extração, salve os perfis HTML em UTF-8 numa pasta, com o nome de cada arquivo igual ao identificador do perfil na URL. Baixe os JSONs [PIB de 2021](https://apisidra.ibge.gov.br/values/t/5938/n6/in%20n3%2026/v/all/p/2021) e [lavouras temporárias de 2023](https://apisidra.ibge.gov.br/values/t/1612/n6/in%20n3%2026/v/215/p/2023/c81/all). Baixe também o [JSON de distritos do IBGE](https://servicodados.ibge.gov.br/api/v1/localidades/estados/26/distritos). Baixe também as [lavouras permanentes](https://apisidra.ibge.gov.br/values/t/1613/n6/in%20n3%2026/v/215/p/2023/c82/all) e os [rebanhos](https://apisidra.ibge.gov.br/values/t/3939/n6/in%20n3%2026/v/105/p/2023/c79/all). Com Beautiful Soup 4 disponível, execute `python3 scripts/gerar-fichas-conhecape.py perfis pib.json lavouras.json distritos.json permanentes.json rebanhos.json`.

### Fichas para estudantes

A ficha abre com um resumo, os dados do lugar, a história e uma explicação breve da economia. O bloco **O que conhecer** aparece quando o Atlas tem fatos culturais ou lugares com referências. Até três links ficam na leitura principal. Os percentuais e as fontes estatísticas aparecem em **Ver datas, números e outras fontes**. As fichas incluem área territorial registrada no portal da Condepe/Fidem e a lista de distritos do IBGE, quando existem além da sede.

A busca aceita São Caitano e São Caetano, com ou sem acentos, tanto no estudo quanto nos palpites. Consulte o [relatório de pendências](../../relatorio-pendencias-fichas-conhecape.md) para saber quais temas ainda precisam de verificação individual.

### Cultura e patrimônio

O **Retrato cultural de 2014** apresenta as respostas positivas do suplemento de cultura da MUNIC para artesanato, grupos e equipamentos. Os dados descrevem o ano do levantamento. A ausência de um item na seleção não indica que ele nunca existiu. Regere `cultura-munic.js` com `python3 scripts/gerar-cultura-conhecape.py base_cultura_MUNIC_ods_2014.zip`. [Arquivo original do IBGE](https://ftp.ibge.gov.br/Perfil_Municipios/Cultura_2014/)

O quadro de tombamento usa a lista federal do Iphan de maio de 2026. A extração inclui os registros classificados como **TOMBADO** que puderam ser associados a uma localidade de Pernambuco. A listagem não indica horário nem autorização de visita. Regere `patrimonio.js` com `python3 scripts/gerar-patrimonio-conhecape.py 2026_05_IPHAN_T.xlsx`. [Planilha oficial do Iphan](https://www.gov.br/iphan/pt-br/patrimonio-cultural/patrimonio-material/bens-tombados/2026_05_iphan_t.xlsx)
