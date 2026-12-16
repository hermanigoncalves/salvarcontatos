# ContatoFlow — Exportador de contatos WhatsApp

Interface web responsiva para conectar ao WhatsApp via Venom Bot, listar contatos, eliminar duplicidades por telefone e exportar em CSV, XLSX ou JSON.

## Recursos
- QR Code de autenticação exibido na interface
- Nome e telefone organizados e pesquisáveis
- Deduplicação por telefone normalizado
- Exportação sob demanda
- Interface escura responsiva

## Executar
Requer Node.js 20+ e ambiente compatível com Chromium/Puppeteer.

```bash
npm install
npm start
```

Abra http://localhost:3000 e clique em **Iniciar conexão**. Defina `PORT` para alterar a porta.

## Deploy com EasyPanel
Crie um serviço Node.js apontando para este repositório, configure porta 3000, HTTPS e volume persistente para os dados de sessão do Venom. Para publicação externa, **proteja o painel com autenticação** (por exemplo, acesso privado via Tailscale ou proxy autenticado). Não exponha endpoints de exportação na internet sem proteção.

## Privacidade e segurança
Este repositório já continha arquivos de contatos; remova dados pessoais do repositório e do histórico antes de usá-lo como portfólio público. Não comite sessões, tokens ou exportações. Use apenas com consentimento e base legal apropriada, respeitando a LGPD e os termos do WhatsApp. Venom Bot é integração não oficial e pode sofrer bloqueios ou incompatibilidades.

## Limitações
A lista retornada por `getAllContacts` depende da sessão e da versão do Venom; não garante todos os contatos da agenda do celular. A exportação usa o conjunto em memória da última coleta. Este MVP não possui autenticação própria e não deve ser publicado sem controle de acesso.

Desenvolvido como projeto de portfólio da H&B Tecnologia.
