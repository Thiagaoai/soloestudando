# E-mails de acesso do Solo Estudando

O site e o aplicativo usam `signInWithOtp` do Supabase. O Supabase Auth monta o e-mail e o serviço SMTP faz a entrega. O HTML de cada modelo inclui a marca como texto e a variável `{{ .ConfirmationURL }}` para que o Supabase construa o link de uso único.

Na conta que administra o projeto Solo Estudando, abra **Authentication > Emails > Templates**. Selecione cada modelo, cole o conteúdo integral do arquivo no campo de corpo HTML e salve. [Abrir modelos no painel](https://supabase.com/dashboard/project/fjmzcoiqedkginimtxtq/auth/templates)

| Modelo no painel | Arquivo | Assunto sugerido |
| --- | --- | --- |
| Magic Link | [magic-link.html](magic-link.html) | Seu link de acesso ao Solo Estudando |
| Confirm signup | [confirmation.html](confirmation.html) | Confirme seu e-mail no Solo Estudando |

A prévia deve apresentar **Solo Estudando** e um link de acesso ou confirmação. Para conferir a entrega, use uma caixa de teste da equipe e solicite o link pelo app ou pela página [Entrar](https://soloestudando.com/entrar). A publicação do site e a dos modelos de Auth são independentes. [Documentação dos modelos](https://supabase.com/docs/guides/auth/auth-email-templates)
