# Minha federação: lacunas de backend

## Contratos encontrados

- O JWT do administrador federativo inclui `federation_id`.
- O login consulta `GET /users/me` e utiliza `federationName` para identificar a federação no painel.
- A listagem de torneios existente usa `GET /api/tournaments`; a página limita os resultados ao `federation_id` autenticado.
- Os indicadores podem ser calculados com `GET /api/tournament_registrations/federation` e `GET /api/matches/active`, associados aos torneios filtrados. A página conta equipes distintas nas inscrições e partidas com status `FINALIZADO`.
- Não foi encontrada integração Cloudinary, especificação OpenAPI, código do backend ou rota pública da federação neste repositório.

## Contratos necessários para completar a página

1. Uma consulta autenticada do perfil da própria federação, com nome, sigla/tipo, documento, cidade, estado, data de criação, status institucional, contato, links sociais e URL da logo. A federação deve ser determinada e autorizada pelo JWT no servidor.
2. Uma atualização autenticada dos campos editáveis do perfil, sem permitir alterar status administrativo ou financeiro. A resposta precisa conter o perfil atualizado.
3. Um fluxo de upload de logo integrado ao armazenamento usado pelo produto, que persista a nova URL no perfil. O arquivo anterior só deve ser removido depois que a nova URL tiver sido salva com sucesso.
4. Uma consulta autenticada da equipe de administração vinculada à federação, incluindo os dados de exibição e situação que podem ser apresentados.
5. Uma rota pública existente ou uma URL pública retornada pelo perfil para habilitar “Ver perfil público”.

O backend não está presente neste checkout, então não é possível confirmar se os endpoints de torneios, inscrições e partidas também aplicam isolamento por federação no servidor. A filtragem da página usa o `federation_id` do JWT, mas a validação server-side precisa ser confirmada no repositório da API.
