# AnimeVault

Protótipo inicial dark para uma biblioteca pessoal.

## Arquivos
- `index.html`: dashboard e coleção.
- `assets/css/styles.css`: tema e layout responsivo.
- `assets/js/app.js`: lista inicial e filtros de demonstração.
- `supabase/schema.sql`: tabelas separadas e RLS para a coleção privada.

## Executar
Abra `index.html` no navegador. Neste protótipo, mudanças de status ficam somente na memória da página e são reiniciadas ao recarregar.

## Próxima etapa
O projeto Supabase AnimeVault já possui a migração inicial de banco. Ative autenticação por e-mail e conecte o frontend usando somente a publishable key. Nunca publique `service_role` ou secret key.

Os dados de idioma e episódios são placeholders a validar por temporada/plataforma antes de uso definitivo.