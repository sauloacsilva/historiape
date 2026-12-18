# Progresso do Atlas

## Lote 1 — Aplicação estática
- [x] Retirar o assistente, as credenciais de exemplo e as dependências exclusivas.
- [x] Conferir desenvolvimento, prévia e configuração de publicação.

A aplicação usa Vite diretamente. A prévia serve o conteúdo estático de `dist/`. Foram retiradas as rotas do servidor, inclusive a antiga rota de diagnóstico, e as dependências exclusivas. O fluxo do Pages executa as verificações antes da compilação.

## Lote 2 — Galeria
- [x] Cruzar fotos e links das 46 páginas do PDF com os perfis.
- [x] Importar correspondências seguras e identificar lacunas.

Foram incorporadas 21 fotos faltantes. A página 5 separa Elda (Porto Rico) e a segunda foto, associada pelo link à Estrela Brilhante do Recife. Ao fim desse lote, quatro perfis usavam iniciais por falta de imagem identificada no documento.

## Lote 3 — Conteúdo e navegação
- [x] Corrigir contadores, vínculos e definições do glossário.
- [x] Criar Sobre o Projeto com os créditos fornecidos.
- [x] Integrar o calendário anual à cronologia com filtros e datas verificáveis.

O calendário reúne 40 datas completas e 3 registros mensais. A cronologia e o guia contam os 31 eventos diretamente dos dados. O glossário cobre os termos dos artigos e da cronologia e mantém as Ligas Camponesas como verbete independente.

## Lote 4 — Apresentação e entrega
- [x] Avaliar o mapa de fundo no celular e no computador.
- [x] Atualizar manual, orientações editoriais e README.
- [x] Validar dados, tipos, build e navegação. Registrar pendências.

O fundo `mapape.jpeg` foi adotado com opacidade de 45% e recorte proporcional. Ele acompanha a rolagem e serve como ilustração. Os cartões seguem a ordem regional e não indicam coordenadas geográficas. No celular, as setas laterais cobriam o texto e foram substituídas pela navegação já disponível por toque e pelos botões de região.

## Verificações concluídas

- [x] `npm run lint`, `npm test`, `npm run build` e `git diff --check`.
- [x] Compilação com a base `/historiape/`, prévia local e testes no Chrome em 1366 × 768 e 390 × 844. Foram abertos o mapa, o calendário de dezembro, a data de Luiz Gonzaga, a ficha de Mestre Vitalino, o evento de Guaxenduba a partir do glossário e os créditos.
- [x] Calendário e galeria carregados sob demanda. O JavaScript inicial ficou abaixo de 500 kB.
- [x] Manuais e orientações atualizados. O PDF, o modelo HTML e o mapa originais foram preservados. Não houve publicação.

## Critérios e fontes

O calendário está na Linha do Tempo porque as duas visualizações compartilham dados e filtros. A agenda usa dia e mês para comparar épocas. Os eventos sem mês permanecem na cronologia. O modelo HTML orientou a seleção, com correções de datas baseadas em fontes como o [Arquivo Nacional sobre Paulo Freire](https://www.gov.br/memoriasreveladas/pt-br/centrais-de-conteudo/destaques/paulo-freire/aniversario-paulo-freire), o [Arquivo Nacional sobre Luiz Gonzaga](https://www.gov.br/memoriasreveladas/pt-br/centrais-de-conteudo/destaques/dia-nacional-do-forro) e o [Iphan sobre o frevo](https://bcr.iphan.gov.br/acoes-de-salvaguarda/reconhecimento-do-frevo-pela-unesco-como-patrimonio-cultural-imaterial-da-humanidade/). Para a ponte, foi mantido o ano de 1643 indicado pela [Fundaj](https://pesquisaescolar.fundaj.gov.br/pt-br/artigo/ponte-mauricio-de-nassau/), embora haja versões com 1644.

O glossário passou de 14 para 116 verbetes. Os vínculos sem destino foram removidos ou redirecionados para um artigo pertinente. A galeria passou de 80 para 101 fotos em 105 fichas. O retrato de Elda foi corrigido. A [história da Estrela Brilhante do Recife](https://nacaoestrelabrilhante.maracatu.org.br/historia/) confirma a associação de Marivalda com essa nação.

## Lote 5 — Exclusões indicadas no PDF

- [x] Conferir as cinco marcações das páginas 14, 19, 39, 44 e 46.
- [x] Remover Padre Cícero, Sivuca e Zezinha de Caruaru da galeria e do HTML de apoio, incluindo as referências das fichas e a imagem exclusiva de Sivuca.
- [x] Remover os cinco nomes da lista de apoio. Graciliano Ramos e José Amaro dos Santos já estavam ausentes da galeria. Amaro Luís de Carvalho é outra pessoa e permanece cadastrado.
- [x] Substituir a alternativa do quiz sem mudar a resposta correta. Preservar o PDF original e o histórico de auditoria.

A galeria passou a ter 102 perfis e 100 fotos. Os testes de dados, a verificação de tipos e a compilação passaram. A busca na versão compilada confirmou a ausência dos cinco nomes.

## Lote 6 — Retratos da galeria

- [x] Vincular os retratos de João Pernambuco e Josildo Sá e preservar os arquivos originais em `atualizações/`.
- [x] Conferir os arquivos gerados na compilação e executar os testes de dados e tipos. Os 102 perfis têm foto.

## Lote 7 — Identificação, fontes e créditos

- [x] Adicionar a fotografia de José Neilton, mantendo a biografia.
- [x] Registrar a confirmação do retrato de Marivalda.
- [x] Confirmar que o retrato Pankararu é de Hilda Bezerra Barros. Corrigir o perfil e registrar a distinção em relação a Dona Dida.
- [x] Conferir os casos históricos descritos em [revisao-editorial.md](revisao-editorial.md) e acrescentar fontes aos 28 registros complementares do calendário.
- [x] Consultar 274 links externos e substituir os oito que retornavam 404. O resultado por endereço está em [revisao-links.csv](revisao-links.csv).
- [x] Avaliar a documentação disponível sobre créditos e direitos. Documentar as lacunas no relatório.
- [x] Executar os testes de dados, a verificação de tipos e a compilação para GitHub Pages.

## Lote 8 — Ilustrações dos artigos

- [x] Planejar seis capas e dezoito ícones para o contexto histórico. Registrar conceitos, referências e critérios no [plano de ilustrações](plano-ilustracoes-artigos.md).
- [x] Produzir e testar o piloto do Brasil Holandês. Comparadas duas capas, com a vista lateral escolhida. Capa, crédito e três ícones conferidos na compilação para o Pages, a 1366 e 390 px de largura.
- [x] Produzir e revisar cinco capas em aquarela e quinze ícones temáticos, seguindo o piloto e documentando as referências.
- [x] Integrar as imagens e validar os seis artigos na compilação para o Pages. Capas, legendas e ícones carregaram em 1366 e 390 px de largura.

## Lote 9 — ConheçaPE

- [x] Estruturar a base do IBGE com os 184 municípios e o distrito estadual de Fernando de Noronha, malha simplificada, sedes, população do Censo 2022 e vizinhança pernambucana.
- [x] Implementar o jogo autônomo em HTML, CSS e JavaScript com mapa, foco opcional, busca, seis tentativas, pistas graduais, sorteio sem repetição recente e progresso local.
- [x] Produzir 12 fichas históricas com fontes e perguntas, uma por local selecionado, com cobertura nas cinco mesorregiões e no distrito. Os demais municípios usam pistas geográficas e apresentam contexto histórico regional no resultado.
- [x] Integrar o acesso pelo cabeçalho e documentar o [funcionamento e as fontes](public/conhecape/README.md).
- [x] Testar base, sorteio, feedback, fluxo de vitória e derrota, teclado, toque, persistência e navegação responsiva na compilação para GitHub Pages.

- [x] Corrigir o acesso local no Vite. Os links do cabeçalho apontam para `conhecape/index.html` para abrir a página estática do jogo.

## Lote 10 — Exploração no ConheçaPE

- [x] Integrar os mapas SVG, a busca regional e as fichas de estudo.
- [x] Adicionar ícones temáticos piloto para Caruaru, Garanhuns e Bezerros.
- [x] Conectar desafios estaduais e regionais, com três níveis e revelação gradual de letras.
- [x] Ampliar os marcadores temáticos às cinco mesorregiões e a Fernando de Noronha.
- [ ] Testar com turmas e desenvolver o passaporte de exploração.

## Lote 11 — Dicas e fichas municipais do ConheçaPE

- [x] Destacar a dica da vez na área de palpite. Aproximar a pista de vizinhança no Fácil.
- [x] Sortear e salvar as posições das letras reveladas em cada rodada.
- [x] Cruzar os 185 perfis da Condepe/Fidem com os indicadores municipais do SIDRA. Mostrar os marcos de formação, a trajetória local, os setores da economia e os exemplos de lavouras temporárias disponíveis.
- [x] Corrigir o separador corrompido em 18 registros do IBGE. Testar as fichas e a retomada da rodada em computador e celular.

## Lote 12 — Fichas em linguagem escolar

- [x] Simplificar a leitura das 185 fichas e mover estatísticas detalhadas para uma seção expansível.
- [x] Conferir São Caitano como modelo e ampliar o conteúdo temático de dez localidades com fontes institucionais.
- [x] Testar a busca pelas duas grafias e a ficha no computador e no celular.
- [ ] Avançar na pesquisa individual indicada no [relatório de pendências](relatorio-pendencias-fichas-conhecape.md).

## Lote 13 — Complementos culturais e econômicos

- [x] Cruzar o suplemento municipal de cultura do IBGE com as 185 fichas. Identificar 2014 na tela e montar uma planilha por localidade.
- [x] Importar 87 bens tombados com vínculo identificado na planilha oficial do Iphan. Ampliar as referências temáticas e os dados de lavouras permanentes e rebanhos.
- [x] Confirmar as referências sobre o Museu Histórico e a Fundação Música e Vida de São Caetano. Conferir a divergência de datas de Buíque nas fontes municipais e do IBGE.
- [x] Preparar roteiro de teste em sala no [relatório de pendências](relatorio-pendencias-fichas-conhecape.md).
- [ ] Aplicar o roteiro com estudantes e aprofundar as fichas sem texto temático individual.

## Lote 14 — Mapas regionais e navegação

- [x] Aplicar marcadores temáticos e legenda a todas as 185 localidades.
- [x] Abrir as referências externas em nova aba e separar as palavras da dica por espaços.

## Lote 15 — Sorteio por dificuldade

- [x] Disponibilizar o modo Livre para sortear qualquer município. Dividir Fácil, Médio e Difícil por terços populacionais de cada mesorregião.
- [x] Manter a ficha de Noronha na exploração e incluir o distrito apenas no sorteio estadual Livre, mediante a opção da interface.
- [x] Remover a forca e preservar as pistas de território, povoamento, cultura, economia e população.

## Pendências editoriais

- [ ] Completar a conferência histórica do restante do acervo e verificar, em navegador, os 56 links cujo acesso automático foi inconclusivo.
- [ ] Registrar, por arquivo, os créditos e a licença ou autorização de reutilização das imagens sem documentação confirmada.
