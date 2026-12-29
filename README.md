# AnimeVault

Biblioteca pessoal de animes com visual dark, capas e banners, catálogo enriquecido, busca, filtros, detalhes e acompanhamento de assistidos.

## Sem login e sem backend
O site é estático. O status dos animes é salvo no `localStorage` do navegador. Não há cadastro, autenticação, banco remoto ou chaves secretas. O progresso fica no dispositivo e navegador utilizados.

## Informações e imagens
O catálogo consulta a API pública GraphQL do [AniList](https://anilist.co) para obter capas, banners, sinopses, gêneros, ano, estúdio, formato e nota da comunidade. O site continua mostrando a lista base se a API estiver indisponível, mas as imagens e os metadados podem não carregar offline. As imagens são servidas pelo CDN do AniList e pertencem aos respectivos titulares.

Os totais e observações de temporadas exibidos na lista inicial são referências de organização e não substituem a contagem por franquia/temporada do catálogo. A disponibilidade de áudio e legendas PT-BR não é inferida: deve ser confirmada diretamente no serviço de streaming e pode variar por região.

## Publicar no GitHub Pages
1. Abra **Settings → Pages**.
2. Em **Build and deployment**, escolha **GitHub Actions**.
3. Aguarde a execução do workflow `.github/workflows/pages.yml`.
4. O endereço será `https://mmp7065.github.io/AnimeVault/`.

## Personalização
- `index.html`: estrutura da página e modal.
- `assets/css/styles.css`: identidade visual, cards e responsividade.
- `assets/js/app.js`: catálogo, consulta AniList, filtros, detalhes, gerenciamento e salvamento local.

## Gerenciar a coleção
Use **Gerenciar coleção** na página principal para adicionar, editar ou excluir títulos. Ao adicionar, o site tenta localizar o anime no AniList e preencher capa, nota, gêneros e outros dados. Os campos podem ser ajustados manualmente. As alterações são salvas no armazenamento local do navegador; para manter a mesma coleção em outro navegador ou dispositivo, será necessário exportar/importar dados (sincronização em nuvem não está habilitada).
- `supabase/schema.sql`: esquema antigo opcional; não é usado pelo site pessoal.

## Fontes
- [AniList](https://anilist.co) — metadados e imagens.
- [Horimiya](https://anilist.co/anime/124080/)
- [The Fragrant Flower Blooms with Dignity](https://anilist.co/anime/181444/)
- [My Dress-Up Darling](https://anilist.co/anime/132405/)
- [Komi Can't Communicate](https://anilist.co/anime/133965/)
- [Given](https://anilist.co/anime/108430/)
- [BEASTARS](https://anilist.co/anime/107660/)
- [Vinland Saga](https://anilist.co/anime/101348/)
