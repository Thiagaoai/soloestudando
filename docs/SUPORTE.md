# Atendimento, privacidade e exclusão

O formulário em [Suporte](https://soloestudando.com/suporte) e a ação **Denunciar resposta** do Knox entregam mensagens privadas à equipe do Solo Estudando. O contato público é **dockplusai@gmail.com**. Para as fichas da loja, use também a [política de privacidade](https://soloestudando.com/privacidade) e a [página de exclusão de conta](https://soloestudando.com/excluir-conta).

## Ler e atender uma mensagem

A equipe com acesso ao projeto Cloudflare pode abrir **Storage & Databases → Workers KV → solo-estudando-suporte**. Cada registro tem como chave a data UTC e o protocolo exibido ao leitor. Os campos são assunto, texto, data e e-mail opcional. O limite do Worker é cinco envios por minuto por origem, em cada localidade da Cloudflare. O formulário só confirma recebimento após a gravação.

Na raiz do repositório, uma sessão autenticada do Wrangler também pode listar as chaves e ler um protocolo:

```sh
npx wrangler kv key list --binding SUPORTE --prefix 'atendimento:' --remote
npx wrangler kv key get 'atendimento:<data-UTC>:<protocolo>' --binding SUPORTE --remote --text
```

Defina um responsável por consultar a caixa durante o teste e após o lançamento. A fila não envia alertas por e-mail. Para denúncias, confira a passagem e o trecho relatado, investigue a resposta e registre a correção sem publicar conteúdo pessoal. Para solicitações gerais, responda pelo e-mail informado, se houver. Confirme a identidade de quem pede acesso a dados pessoais antes de fornecê-los. O formulário permite enviar denúncias sem endereço de retorno.

Os registros expiram automaticamente depois de 90 dias. Para atender um pedido verificado de exclusão antecipada, identifique o protocolo exato na caixa e remova apenas o registro correspondente. Dados do formulário nunca devem ser copiados para issues públicas.

## Exclusão da conta

O acesso **Meu estudo → Excluir conta** e a página pública oferecem a mesma operação. O navegador ou o app envia o token da sessão em `DELETE /api/conta`. O servidor chama a função `excluir_minha_conta()` no Supabase com a identidade autenticada da própria pessoa. A função verifica se a sessão continua ativa. A exclusão da linha de autenticação remove o acesso e, por chaves estrangeiras, todas as notas, os destaques, o progresso e as conversas sincronizadas daquele usuário.

A migração versionada em [supabase/migrations/20261211032559_excluir_minha_conta.sql](../supabase/migrations/20261211032559_excluir_minha_conta.sql) já foi aplicada no projeto de produção. Para outro ambiente, prepare primeiro as tabelas de [supabase/schema.sql](../supabase/schema.sql), aplique a migração e configure as variáveis públicas do Supabase no build. O fluxo usa a sessão do usuário e a chave pública do projeto. Revise as URLs de redirecionamento de autenticação para o domínio e o esquema do aplicativo antes da distribuição.

Para testar todo o fluxo, use uma conta separada de testes, salve uma nota, confirme a exclusão em Meu estudo e confira a remoção da conta e dos dados sincronizados. Avisos técnicos e revisões devem usar IDs sintéticos ou resultados agregados.
