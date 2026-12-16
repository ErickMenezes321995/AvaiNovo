# Chaveamento federativo: contratos e limites

## Reutilização de dados e regras existentes

- O modal usa os dados já carregados na página federativa: torneios filtrados pelo `federation_id` do JWT, inscrições aprovadas, times, rodadas e partidas. Não foi criado endpoint.
- Rodadas e partidas são lidas pelos contratos já usados na tela: `/api/rounds?tournament_id=...` e `/api/matches?tournament_id=...`; os dados vêm da instância `api`, que envia o JWT.
- A inferência de nomes das fases e a geometria dos conectores foram extraídas para `src/pages/Bracket/bracketLayout.ts` e são compartilhadas pelo chaveamento público e pelo modal federativo.
- A aba Classificação usa os mesmos cálculos existentes em `src/pages/Classificacao/index.tsx`: 3 pontos por vitória e 1 por empate, usando resultados finalizados. A página pública agora chama a mesma função utilitária.

## Limites dos contratos

- A rodada não possui um campo estruturado de fase; `name` e `label` são opcionais. A tela identifica grupos/mata-mata pelos textos existentes e infere nomes quando não há rótulo. Rodadas com nomes genéricos não permitem distinguir com segurança uma fase de grupos de uma eliminatória.
- A partida possui `winner_team_id`, placar e `round_id`, mas não possui um identificador de partida/vaga seguinte (`next_match_id`, posição da vaga ou equivalente). Por isso, os conectores mostram a progressão pela ordem das partidas dentro de cada rodada, seguindo a lógica do chaveamento público. O backend precisa fornecer a relação explícita para confirmar que cada vencedor ocupa exatamente a vaga indicada.
- A classificação não recebe tabela oficial, critérios de desempate nem regras de grupo no contrato. A interface reaproveita o cálculo atual por partidas e pontos; não inventa desempates além da ordenação por pontos.
- O campeão é exibido somente quando a última fase possui uma partida finalizada com `winner_team_id` válido e correspondente a um dos dois participantes. Uma final com múltiplas partidas ou sem vencedor explícito permanece sem campeão.
- O backend não está neste checkout; a tela mantém o filtro pelo torneio federativo e usa JWT, mas a autorização server-side precisa ser confirmada no repositório da API, inclusive nas consultas por `tournament_id`.
