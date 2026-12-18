# ConheçaPE — pesquisa das fichas e pendências

## Cobertura conferida

As fichas dos 184 municípios e de Fernando de Noronha passaram para um formato de leitura escolar. A tela mostra história, economia e dados geográficos em texto breve. Os números e referências estatísticas ficam em uma seção expansível. A base conserva a natureza dos marcos administrativos. Um ano de instalação permanece identificado como instalação.

Referências estaduais e nacionais para todas as localidades:

- [Condepe/Fidem • Perfis municipais e história local](https://cf.pe.gov.br/municipios)
- [IBGE • Relação de distritos, UF 26](https://servicodados.ibge.gov.br/api/v1/localidades/estados/26/distritos)
- [IBGE • População residente, Censo 2022](https://sidra.ibge.gov.br/tabela/4714)
- [IBGE • Composição setorial do PIB municipal, recorte de 2021](https://sidra.ibge.gov.br/tabela/5938)
- [IBGE • Lavouras temporárias, recorte de 2023](https://sidra.ibge.gov.br/tabela/1612)

A pesquisa complementar desta rodada incluiu São Caitano, Araripina, Bezerros, Caruaru, Exu, Goiana, Ipojuca, Pesqueira, Petrolina e Triunfo. Os textos e referências individuais ficam em `public/conhecape/perfis-editoriais.js`. O jogo conserva também as fichas históricas temáticas escritas em rodadas anteriores.

## São Caitano como modelo

| Informação | Verificação e decisão |
| --- | --- |
| Grafia | O cadastro territorial usa São Caitano. A prefeitura usa São Caetano. As duas grafias funcionam nas buscas e nos palpites. [Mapa do IBGE](https://geoftp.ibge.gov.br/cartas_e_mapas/mapas_municipais/colecao_de_mapas_municipais/2020/PE/sao_caitano/2613107_MM.pdf) · [Prefeitura](https://saocaetano.pe.gov.br/cidade) |
| População e área | Usei 37.126 habitantes do Censo 2022 na ficha e 382,483 km² na área. A página municipal apresenta dois números diferentes sob o rótulo Censo 2022. Mantive o valor do SIDRA. A estimativa de 39.358 habitantes para 2026 aparece na Condepe/Fidem e segue fora do número censitário do jogo. [SIDRA, Censo 2022](https://sidra.ibge.gov.br/tabela/4714) · [Condepe/Fidem](https://cf.pe.gov.br/municipios/sao-caitano) |
| Formação | A documentação identifica 1838 como início do povoamento relatado, 11 de setembro de 1928 como criação do município e 1º de janeiro de 1929 como instalação. [História municipal](https://cf.pe.gov.br/municipios/sao-caitano) |
| Divisão territorial | O IBGE lista São Caitano, Maniçoba e Tapiraim. A prefeitura apresenta Santa Luzia como povoado. A ficha lista Maniçoba e Tapiraim como distritos além da sede. [IBGE • Distritos do município](https://servicodados.ibge.gov.br/api/v1/localidades/municipios/2613107/distritos) · [Prefeitura](https://saocaetano.pe.gov.br/cidade) |
| Economia e cultura | A prefeitura associa o município à moda infantil e documenta festas e o Cruzeiro. A mandioca e a batata-doce aparecem no recorte do SIDRA por valor da produção de lavouras temporárias. A informação sobre a Pedra do Cachorro foi conferida com a CPRH. [Prefeitura](https://saocaetano.pe.gov.br/cidade) · [CPRH](https://www2.cprh.pe.gov.br/uc/rppn-pedra-do-cachorro/) |

## Pendências registradas antes desta rodada

Os itens desta seção documentam o ponto de partida. O quadro abaixo traz os resultados e a última seção informa o que continua pendente.

- [ ] Completar a pesquisa individual de cultura, patrimônio, economia e personagens para as localidades ainda sem complemento. Priorizar os municípios que ainda têm somente a ficha administrativa e estatística. Para cada um, localizar uma referência institucional específica, conferir a relação com o município e redigir um parágrafo para estudantes.
- [ ] Ampliar as fontes econômicas por município. Os recortes atuais permitem comparar setores e citar lavouras temporárias. Produtos de lavouras permanentes, rebanhos, especializações industriais, turismo e empregos precisam de fontes próprias antes de entrar no texto.
- [ ] Revisar divergências em datas quando as fontes locais usam fundação, emancipação e instalação de maneiras diferentes. A base mantém o tipo do marco registrado. Em São Caitano, o início do povoamento e a emancipação já foram distinguidos.
- [x] Verificar, em fonte institucional específica, o museu e a Fundação Mozart Vieira citados para São Caitano, incluindo o nome oficial da instituição e sua relação atual com a cidade. A ficha já traz a Pedra do Cachorro e o Cruzeiro.
- [ ] Testar as fichas com estudantes. Observar se conseguem explicar em voz própria como a localidade surgiu, citar uma atividade econômica e distinguir o resumo dos dados detalhados.

Os itens acima correspondem à pesquisa ainda em aberto. O preenchimento da base para as 185 localidades foi conferido automaticamente. A validação temática individual tem a cobertura indicada neste relatório.

## Execução das pendências

| Frente | Trabalho concluído |
| --- | --- |
| Cultura | As 185 localidades têm dados do suplemento Cultura da MUNIC. Há registros positivos de atividades artesanais em 174, de grupos artísticos em 182 e de equipamentos culturais em 179. As fichas indicam 2014 em destaque. O levantamento é um retrato histórico, sem inferência sobre a situação atual. [IBGE, base original](https://ftp.ibge.gov.br/Perfil_Municipios/Cultura_2014/) |
| Bens tombados | Cruzamento de 87 registros da planilha federal, em 15 localidades. Foram incluídos os bens com estágio **TOMBADO** e localidade identificada. Processos abertos e outros estágios ficaram fora. A lista federal não cobre toda a proteção estadual e municipal. [Iphan, maio de 2026](https://www.gov.br/iphan/pt-br/patrimonio-cultural/patrimonio-material/bens-tombados/2026_05_iphan_t.xlsx) |
| Economia rural | Mantidas as lavouras temporárias em 180 localidades. Lavouras permanentes com valor positivo registrado aparecem em 146. Nas 185 localidades há registro positivo de pelo menos um tipo de rebanho selecionado. Foram listados exemplos de criação, sem tratar efetivo de animais como receita ou número de empregos. Os dados são de 2023. [IBGE, lavouras permanentes](https://sidra.ibge.gov.br/tabela/1613) · [IBGE, rebanhos](https://sidra.ibge.gov.br/tabela/3939) |
| Pesquisa localizada | A cobertura temática individual chegou a 22 localidades. Entre os complementos, estão a renda renascença de Poção, o território quilombola de Conceição das Crioulas em Salgueiro, Timbó em Garanhuns e o polo de confecção de Santa Cruz do Capibaribe e Toritama. [INPI, Poção](https://www.gov.br/inpi/pt-br/central-de-conteudo/noticias/inpi-reconhece-a-indicacao-geografica-para-a-renda-renascenca-de-pocao-pe) · [Fundaj, Conceição das Crioulas](https://pesquisaescolar.fundaj.gov.br/pt-br/artigo/conceicao-das-crioulas/) · [Incra, Timbó](https://www.gov.br/incra/pt-br/assuntos/noticias/comunidade-quilombola-em-garanhuns-pe-conquista-reconhecimento-de-seu-territorio) · [Adepe, polo de confecção](https://www.adepe.pe.gov.br/wp-content/uploads/2023/06/APL-DA-CONFECCAO-EM-PERNAMBUCO.pdf) |
| São Caitano | A Câmara cita o **Museu Histórico** e descreve seu acervo. O estudo da UFPB identifica a **Fundação Música e Vida de São Caetano** e o trabalho de formação musical. As duas referências entraram na ficha. Horários, endereço de visita e programação atual não foram incluídos. [Câmara Municipal](https://saocaitano.pe.leg.br/historia.php) · [UFPB](https://repositorio.ufpb.br/jspui/bitstream/123456789/18001/1/MJS23082020.pdf#page=81) |
| Datas de Buíque | A checagem cruzada encontrou a instalação anterior à data resumida de criação. A ficha agora explicita a elevação a vila em 1854, a instalação da vila em 1855, a instalação da comarca em 1871 e a autonomia municipal em 1893. A divergência do rótulo resumido foi resolvida pelo texto histórico e pela formação administrativa. [Condepe/Fidem](https://cf.pe.gov.br/municipios/buique) · [IBGE](https://www.ibge.gov.br/biblioteca/visualizacao/dtb/pernambuco/buique.pdf) |

A [planilha de cobertura](cobertura-fichas-conhecape.csv) mostra o resultado por localidade. Contagem zero de bens federais indica apenas que nenhum registro da planilha consultada foi vinculado à localidade. Campos agrícolas vazios indicam ausência de valor positivo no recorte utilizado.

## Roteiro de teste em sala

Em duplas, peça aos estudantes que abram uma ficha no mapa, encontrem uma atividade econômica e expliquem a diferença entre uma referência cultural de 2014 e um dado atual. Depois, peça que escolham um desafio da região e expliquem qual pista mudou o palpite. Reserve cerca de 15 minutos.

O professor pode anotar se cada tarefa foi concluída de forma autônoma ou com ajuda. Registre termos que causaram dúvida e compare o uso do mapa e da lista. Use os resultados para ajustar a ordem das pistas e a linguagem das fichas. O teste no navegador verifica o funcionamento da interface. A aplicação com estudantes ainda está pendente.

## O que segue em aberto

- A pesquisa estadual estruturada já alcança as 185 fichas. **163 localidades** ainda precisam de uma narrativa temática pesquisada individualmente. Use a coluna *Prioridade editorial* da planilha para distribuir a revisão.
- Ainda faltam dados de atividade industrial, emprego e turismo atualizados e cruzados município a município. A ficha usa o recorte econômico disponível com ano explícito. Também falta ampliar a verificação de tombamentos estaduais e municipais, além da lista federal incorporada.
- A checagem de datas distinguiu os casos de São Caitano e Buíque. A leitura em dupla fonte dos marcos de todos os outros municípios continua como revisão editorial.
- A próxima validação pedagógica é aplicar o roteiro com estudantes em sala.
