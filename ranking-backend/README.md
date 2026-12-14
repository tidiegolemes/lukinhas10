# Ranking online — ativação pendente

Backend isolado para o jogo. Não publicar no Firebase de outros clientes: as regras negam todos os acessos diretos ao Firestore. O jogo continua funcionando localmente com online-config.json desativado.

1. Criar ou selecionar um projeto Firebase exclusivo do jogo, revisar orçamento e ativar Cloud Firestore e Cloud Functions (plano de faturamento exigido para deploy de Functions). Habilitar Authentication anônima, cadastrar o domínio oficial e um app Web. Configurar App Check (reCAPTCHA Enterprise) e permissões da conta de serviço conforme a documentação oficial.
2. Em ranking-backend/functions: npm install && npm test. Em ranking-backend: firebase deploy --only functions,firestore:rules,firestore:indexes --project <projeto-exclusivo>. Configurar TTL no Firestore nos campos expires das coleções lkSessions e lkRank; revisar retenção e alertas de custo.
3. Preencher game/online-config.json com configuração Web pública, chave de site App Check e região. Nunca colocar chave privada de conta de serviço no GitHub. Ativar enabled somente depois de testar begin/finish/list/erase em ambiente isolado.
4. Validar consentimento, exclusão e privacidade com responsáveis e revisão jurídica antes de publicar ranking para crianças. Identificadores públicos são apelidos gerados, não nomes digitados. Pontuação oficial é a melhor rodada de cinco cobranças por período (UTC), distinta do XP acumulado local. A verificação por replay impede pontuação inventada, mas não elimina bots nem prova que um humano realizou o gesto. O link de duelo offline é recreativo e não verificado.

## Projeto confirmado em 14/12/2026

Projeto exclusivo: `lukinhas10-games`. Organização: EYAGENCIA. App Web Lukinhas10 Games registrado (`1:355159999538:web:0a1d59f1f1c6ae1fdae82b`). Firestore Standard em São Paulo com acesso direto negado. Login anônimo ativo e domínios lucasazambuja.com.br e www.lucasazambuja.com.br autorizados. `.firebaserc` aponta somente para este projeto. Antes de qualquer deploy, verificar o vínculo de faturamento e seus alertas, o índice lkRank, o App Check e os testes de integração. A ativação pública continua desabilitada. Não alterar DNS ou hosting atual.

## Teste isolado do ranking

Depois de instalar as dependências com `npm install` em `functions`, execute em `ranking-backend` com Firebase CLI e Java instalados

```sh
firebase emulators:exec --only auth,firestore --project demo-lukinhas10 'node functions/integration.cjs'
```

O teste exige um banco de emulação vazio. Cria duas contas anônimas no emulador, chama os handlers diretamente e verifica as regras por REST. Não cobre o transporte das funções, o App Check, o índice em produção ou o navegador. Validar esses itens separadamente antes de ativar o ranking. O consentimento é uma declaração e não comprova o vínculo do responsável. A exclusão depende da sessão original. Definir um canal de atendimento para perda de sessão e validar a política de retenção antes da abertura pública.

## V5.2 — ranking mensal e administração (preparação de deploy)
- O ranking mensal usa melhor rodada oficial por jogador no mês UTC, sem backfill automático. Resultados antigos não são fabricados. O índice de período e score existente continua aplicável.
- O painel `/game/admin/` mostra apenas contagens de participantes com rodadas oficiais e totais agregados de rodadas/gols registrados após a implantação V5.2. Não representa jogadores locais ou visitantes. A exclusão individual remove seus resultados de classificação; os totais anônimos já agregados não são identificáveis.
- Antes do deploy: confirmar projeto `lukinhas10-games`, executar `npm test` e teste de emulador. Publicar exclusivamente as cinco funções com `firebase deploy --only functions:rankBegin,functions:rankFinish,functions:rankList,functions:rankErase,functions:rankAdminStats --project lukinhas10-games`. Não substituir regras, DNS, credenciais, ou hosting. Verificar índice existente e TTL `expires` em lkRank, lkSessions e lkStatsDaily; ativar TTL de lkStatsDaily após revisão de custos e retenção.
- Habilitar provedor Google no Firebase Auth do projeto exclusivo e conferir domínios já autorizados. O administrador deve entrar uma vez no painel com a conta Google corporativa verificada. O operador com IAM adequado deve revisar e atribuir a custom claim `lkAdmin:true` apenas ao UID corporativo autorizado, via Admin SDK com Application Default Credentials no Cloud Shell; usar `node grant-admin.cjs <email-corporativo-confirmado>` a partir de functions. Nunca publicar uma chave de serviço. Revogar removendo a claim e revogando refresh tokens; a função verifica a claim atual no servidor.
- Após validar as funções, alterar `monthlyEnabled:true` em game/online-config.json **somente se o ranking já estiver habilitado publicamente e autorizado**. Habilitar `adminEnabled:true` apenas após o teste do painel. Se `enabled:false` estiver presente, investigar divergência com o site e confirmar a ativação pública separadamente. O cliente mantém ambos os novos recursos desativados por padrão. O primeiro acesso ao painel para provisionar o UID pode ser feito com adminEnabled:true somente depois do deploy; sem claim, nenhum dado é retornado.
- Validação de produção: conta anônima de teste com consentimento, rodada, ranking mês, exclusão; login Google sem claim negado; login autorizado retorna contagens; verificação no navegador real. O teste de integração existente deve ser ampliado com conta Google emulada ou teste controlado de homologação para o caminho administrativo positivo.
