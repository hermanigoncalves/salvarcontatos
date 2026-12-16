<p align="center"><img src="assets/logo.svg" alt="ContatoFlow" width="650"></p>

# ContatoFlow

![License: MIT](https://img.shields.io/badge/license-MIT-35cda0) ![Node.js](https://img.shields.io/badge/Node.js-20%2B-2f855a) ![Status](https://img.shields.io/badge/status-MVP-yellow)

**Organize e exporte contatos do WhatsApp em uma interface local.**

Projeto demonstrativo da **H&B Tecnologia** construído com Node.js, Express e WPPConnect. O painel apresenta o QR Code de conexão, coleta os contatos acessíveis à sessão, remove números repetidos e exporta os resultados.

## Funcionalidades

- Conexão do WhatsApp pelo QR Code exibido no navegador.
- Listagem com busca por nome ou telefone.
- Normalização básica e deduplicação por número.
- Exportação em **CSV**, **Excel (.xlsx)** e **JSON**.
- Consulta **individual** de registro de número no WhatsApp, com resultados: registrado, não registrado ou inconclusivo.
- Interface responsiva em tema escuro.

## Executar localmente (Windows, macOS ou Linux)

Requer **Node.js 20+**, npm e ambiente compatível com Chromium/Puppeteer.

```bash
npm install
npm start
```

Abra **http://localhost:3000**, clique em **Iniciar conexão** e leia o QR Code em *WhatsApp > Aparelhos conectados > Conectar aparelho*. Depois clique em **Carregar contatos**.

A aplicação escuta apenas em `127.0.0.1`, por padrão. Defina `PORT` se precisar mudar a porta.

## Como funciona

```text
Navegador local -> Express -> WPPConnect -> sessão WhatsApp
                                  |
                                  +-> contatos -> deduplicação -> CSV/XLSX/JSON
                                  +-> consulta individual de número
```

Os contatos exportados são mantidos em memória durante a execução. O aplicativo não precisa de VPS, Supabase ou PostgreSQL. As credenciais de sessão podem ser persistidas localmente pela biblioteca e **não devem ser enviadas ao GitHub**.

## Limitações e cuidados

- WPPConnect utiliza integração **não oficial** com WhatsApp Web; a compatibilidade pode mudar sem aviso.
- A coleta depende dos contatos efetivamente disponíveis na sessão, não necessariamente de toda a agenda do celular.
- A consulta de registro **não comprova identidade, atividade ou consentimento**. Falhas são classificadas como inconclusivas.
- Não há validação automática em massa nem envio de mensagens neste projeto.
- Não exponha a aplicação à rede pública sem autenticação e revisão de segurança.
- Utilize dados pessoais somente com fundamento legal adequado e respeito à LGPD.
- **AVISO DE PRIVACIDADE:** os arquivos de contatos foram excluídos da versão atual, mas o commit histórico de 05/01/2025 ainda contém números de telefone. O histórico precisa ser saneado antes de considerar o repositório livre de dados pessoais. Não faça fork nem redistribua esses dados.

## Estado do projeto

**MVP em desenvolvimento.** A migração do código para WPPConnect foi realizada, mas **ainda falta testar em um computador real** a instalação, o QR Code, a sessão, a extração, a verificação e os três formatos de exportação. Não é uma versão homologada.

Desenvolvido pela **H&B Tecnologia**.

## Código aberto

Distribuído sob a [licença MIT](LICENSE). Contribuições e correções são bem-vindas. A licença cobre o código, **não** autoriza o uso ou divulgação de dados pessoais de terceiros.
