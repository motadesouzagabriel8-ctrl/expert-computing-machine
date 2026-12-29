# ATLAS — plataforma local de conhecimento

ATLAS é uma aplicação estática para uso pessoal. Não possui contas, servidor, banco de dados remoto ou sincronização entre dispositivos.

## Como executar

- Abra `index.html` para uma visualização local básica. Para testar todos os recursos PWA, use GitHub Pages ou um servidor local.
- Publique os arquivos deste projeto em um repositório GitHub.
- No GitHub: **Settings → Pages → Deploy from a branch**, selecione `main` e `/ (root)`.
- Acesse o endereço publicado. O navegador criará o banco IndexedDB automaticamente.

## Banco de dados e privacidade

Os dados de progresso, favoritos e estatísticas são armazenados no **IndexedDB do navegador**. Nenhum cadastro é necessário. O conteúdo editorial de demonstração fica em `content.js`.

- Os dados não são enviados ao GitHub.
- Limpar os dados do site no navegador pode apagar seu progresso.
- Outro navegador ou aparelho terá um banco separado.
- Use **Perfil → Exportar backup** para salvar uma cópia JSON e **Importar backup** para restaurá-la.

## Conteúdo e atualizações

Esta versão inclui 108 cursos (história e filosofia), leitura por etapas, quizzes, favoritos, progresso e desafios. A área Atualidades apresenta conteúdos educativos existentes, mas **não consulta notícias em tempo real**. Atualização automática de notícias exige um serviço externo/API e um backend ou rotina agendada; isso foi deixado de fora para manter o projeto totalmente estático e privado.

Edite `content.js` para adicionar aulas. Cada aula deve conter `id`, `category`, `title`, `description`, `time`, `symbol`, `steps` (pares `[título, texto]`) e, opcionalmente, `source`, `featured` e `color`. Os quizzes ficam no objeto `ATLAS_QUIZZES`, usando o mesmo `id` da aula.

## Arquivos

- `index.html`: estrutura das telas.
- `styles.css`: identidade visual responsiva e Liquid Glass.
- `app.js`: navegação, IndexedDB, progresso, favoritos, quizzes e backup.
- `content.js`: biblioteca de aulas e perguntas.
- `sw.js`: cache offline básico (Service Worker).
- `manifest.webmanifest`: configuração instalável.

## Observação sobre privacidade

GitHub Pages hospeda publicamente os arquivos do site. O conteúdo do repositório e o código-fonte são públicos se o repositório for público. Os dados pessoais salvos no IndexedDB não são publicados. Não coloque informações privadas no código ou em `content.js`.


## Biblioteca expandida

A biblioteca contém 108 cursos no total: 53 cursos de História (incluindo 23 pautas diretamente ligadas à história brasileira ou colonial) e 53 cursos de Filosofia. Cada curso tem cinco etapas e três perguntas de revisão.
