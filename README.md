# Mapa Inicial de Clareza Emocional

Aplicativo web em etapas para preenchimento antes da Sessão Clareza Emocional.

## Rodar localmente

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`.

## Envio de e-mail na Vercel

O formulário usa a rota `/api/send` e envia o resumo por e-mail via Resend.

Crie as variáveis de ambiente na Vercel:

- `RESEND_API_KEY`
- `EMAIL_FROM`
- `EMAIL_TO`

`EMAIL_TO` já está preparado para `marciosiaspsicanalista@gmail.com`, mas pode ser sobrescrito por variável de ambiente.

Para usar um domínio próprio no remetente, valide o domínio na Resend e ajuste `EMAIL_FROM`.
