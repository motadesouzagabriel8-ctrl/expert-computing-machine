# ATLAS — plataforma local de conhecimento

Aplicação estática para uso individual no GitHub Pages. Não há contas, servidor, banco remoto nem sincronização entre aparelhos.

## Biblioteca atual

- **139 cursos** no total: 53 de História, 53 de Filosofia, 2 de Geopolítica, 15 de Psicologia e 16 de Economia.
- Nenhum dos 108 cursos anteriores foi removido ou renomeado. Foram acrescentados 31 cursos novos.
- Todos os cursos têm **cinco perguntas de revisão**. Os 31 cursos novos têm cinco etapas; as aulas antigas preservam sua estrutura de leitura original. Os 108 cursos anteriores mantêm suas três perguntas e recebem duas novas perguntas de leitura crítica.
- Os cartões exibem **Concluído** ou **Em andamento** e a aba Explorar permite filtrar os concluídos.

## Revisão editorial e referências

Os títulos e assuntos foram revistos para assegurar que correspondam a temas reconhecidos em seus campos. A biblioteca é introdutória: isto não significa que cada parágrafo tenha passado por revisão acadêmica independente. Use as referências abaixo para aprofundamento e confira fontes primárias quando o assunto exigir datas, números ou interpretações controversas.

- História do Brasil: [FGV CPDOC](https://cpdoc.fgv.br/), [Biblioteca Nacional Digital](https://bndigital.bn.gov.br/) e [IBGE](https://www.ibge.gov.br/).
- História e Holocausto/Nuremberg: [United States Holocaust Memorial Museum](https://encyclopedia.ushmm.org/).
- Filosofia: [Stanford Encyclopedia of Philosophy](https://plato.stanford.edu/) e obras primárias dos autores.
- Psicologia: [OpenStax Psychology 2e](https://openstax.org/details/books/psychology-2e). Psicologia é tratada como campo científico; os cursos não fazem diagnóstico nem substituem avaliação profissional.
- Economia: [OpenStax Principles of Economics 3e](https://openstax.org/details/books/principles-economics-3e), [Banco Central do Brasil](https://www.bcb.gov.br/) e [IBGE](https://www.ibge.gov.br/).

Interpretações filosóficas são apresentadas como interpretações, não como citações literais. Citações devem ser conferidas na edição indicada. Temas históricos distinguem fatos documentados e interpretação sempre que pertinente.

## Publicar

1. Extraia o ZIP.
2. Envie os arquivos da pasta `ATLAS` para a raiz do repositório GitHub, substituindo os arquivos de mesmo nome.
3. Mantenha a branch `main` e a pasta `/ (root)` em **Settings → Pages**.
4. O GitHub Pages publicará a atualização.

## Banco local e privacidade

O progresso, favoritos e estatísticas ficam no **IndexedDB** do navegador. O progresso não é enviado ao GitHub. Cada navegador/aparelho mantém seus próprios dados. Limpar os dados do site pode apagá-los; por isso, use Perfil → Exportar backup periodicamente.

## Arquivos

- `index.html`: estrutura das telas.
- `styles.css`: design responsivo e Liquid Glass.
- `app.js`: navegação, IndexedDB, progresso, quizzes, conclusão e backup.
- `content.js`: biblioteca de cursos, etapas, perguntas e referências.
- `sw.js`: cache offline básico.
- `manifest.webmanifest`: configuração PWA.

## Limites desta versão

A área Atualidades não consulta notícias ao vivo. Atualização automática exige API/serviço externo e rotina agendada, o que não faz parte desta versão totalmente estática.


## Correção Safari iOS

A versão atual remove o caractere decorativo `✳`, que pode ser renderizado como emoji verde no Safari do iPhone. O destaque do Pensamento do Dia agora usa um elemento CSS decorativo; os ícones da navegação e dos cursos usam caracteres neutros. O cache do Service Worker foi atualizado para `atlas-static-v2`.
