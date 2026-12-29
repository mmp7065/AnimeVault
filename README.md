# AnimeVault

Biblioteca pessoal de animes, com interface escura e layout responsivo. Não exige conta, login, servidor ou configuração de chaves.

## Publicar
O site é estático e pode ser publicado diretamente pelo GitHub Pages:
1. Abra **Settings → Pages** no repositório.
2. Em **Build and deployment**, selecione **Deploy from a branch**.
3. Escolha a branch **main** e a pasta **/(root)** e salve.
4. Aguarde o GitHub publicar o endereço exibido nessa tela.

Também há um workflow em `.github/workflows/pages.yml` para publicação automática pelo GitHub Actions, caso prefira habilitar esse método em Settings → Pages.

## Como os dados são salvos
O status Assistido/Pendente é salvo no armazenamento local do navegador (`localStorage`). Não há login nem dados enviados a um servidor. O progresso fica neste navegador e dispositivo; limpar os dados do navegador pode apagá-lo e não há sincronização automática entre dispositivos.

## Arquivos
- `index.html`: página principal.
- `assets/css/styles.css`: tema escuro e layout responsivo.
- `assets/js/app.js`: coleção, pesquisa, filtros e salvamento local.
- `supabase/schema.sql`: esquema opcional de banco, não utilizado pelo site estático.

## Observação
Os totais de episódios, situação da história e disponibilidade PT-BR são referências iniciais e devem ser conferidos por temporada/serviço.