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
