# Lacunas de contrato para partidas e rodadas federativas

Esta página reutiliza os contratos de `rounds`, `matches` e `tournament_registrations` que já são consumidos pelo painel global. As operações usam a instância `api`, que envia o JWT da sessão. O frontend limita torneios pelo `federation_id` do JWT e limita times aos IDs de inscrições aprovadas nesses torneios.

## Dados de fase e grupo

- O contrato de rodada usado para criar/editar (`tournament_id`, `order_number`, `start_date`, `end_date`, `status`) não define `phase`, `name` ou `label`. O visualizador de chaveamento aceita `name`/`label` como opcionais, então a página identifica as abas de grupos e mata-mata somente quando os nomes retornados das rodadas indicam essas fases. Não é possível escolher ou persistir uma fase ao cadastrar uma rodada com o contrato atual.
- O contrato de partida não possui `group_id` nem `group_label`. Quando duas inscrições aprovadas informam o mesmo `group_label`, a página o apresenta nos detalhes; não consegue atribuir um grupo ao criar ou editar uma partida.
- Para suportar cadastro e filtro de fases de forma consistente, o backend precisa documentar e persistir a fase da rodada e disponibilizar o formato do torneio (grupos, mata-mata ou ambos). Para atribuir grupos, precisa expor um identificador/campo de grupo no contrato da partida, com validação de que os times pertençam ao grupo.

## Regras de confrontos duplicados

O fluxo global de sorteio existente procura uma partida com os mesmos `team1_id` e `team2_id` na mesma rodada e torneio. A página aplica a mesma verificação de par ordenado no cliente. O backend não está neste workspace e não foi possível confirmar regras adicionais, como partidas de ida e volta ou restrições por formato. A API deve validar a regra autoritativa no POST/PUT de partidas e retornar conflito quando necessário.

## Isolamento por federação

As consultas e operações federativas enviam o JWT da sessão. No cliente, a lista de torneios é filtrada pela federação do JWT; rodadas e partidas são consultadas por esses IDs, e os times vêm apenas das inscrições aprovadas filtradas por esses torneios. O código do backend não está neste workspace, então não é possível verificar a autorização no servidor. Os handlers de torneios, inscrições, times, rodadas e partidas devem validar a federação do usuário em todas as leituras e escritas, inclusive nos endpoints por ID, sem confiar somente nos filtros enviados pelo navegador.

