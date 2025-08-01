# Como Colocar seu Site no Ar com o Render

Seu projeto está perfeitamente configurado para ser implantado no Render usando o arquivo `render.yaml`. Este arquivo é um "Blueprint" (plano de construção) que diz ao Render exatamente como configurar e implantar seu site.

Siga os passos abaixo para colocar seu site no ar.

## Passo a Passo para a Implantação

### 1. Crie uma Conta no Render
- Se você ainda não tem uma conta, acesse [render.com](https://render.com/) e crie uma. Você pode se registrar gratuitamente usando sua conta do GitHub, GitLab ou Bitbucket, o que facilita o próximo passo.

### 2. Conecte seu Repositório
- No painel do Render, clique em **"New +"** e selecione **"Blueprint"**.
- Conecte sua conta do GitHub (ou outra) ao Render e autorize o acesso.
- Escolha o repositório do seu projeto na lista.

### 3. Implantação (Deploy)
- O Render irá detectar e ler seu arquivo `render.yaml` automaticamente.
- Ele vai preencher o nome do serviço ("linha-do-tempo-exames") e todas as configurações de build e inicialização, incluindo o disco persistente.
- Você não precisa preencher nada! Apenas revise as informações para confirmar que estão corretas.
- Clique em **"Create New Blueprint Service"** (ou um botão similar).

### 4. Aguarde a Mágica Acontecer
- O Render começará o processo de implantação:
  1.  `Cloning repository...`: Baixando seu código.
  2.  `Build started...`: Executando `npm install`. Isso pode levar alguns minutos.
  3.  `Deploying...`: Iniciando seu servidor com `node server/index.js`.
- Você pode acompanhar o progresso em tempo real no console de logs do Render.

### 5. Seu Site está no Ar!
- Assim que a implantação for concluída com sucesso ("Live"), o Render fornecerá uma URL pública para o seu site (algo como `https-linha-do-tempo-exames.onrender.com`).
- Você poderá acessar seu site, adicionar exames e fazer upload de PDFs. Os dados serão salvos no disco persistente e não serão perdidos.

## O que Acontece Depois?

- **Atualizações Automáticas:** Toda vez que você enviar uma nova alteração (via `git push`) para o seu repositório, o Render irá automaticamente refazer o deploy com a versão mais recente do seu código.
- **Logs:** Se algo der errado, a primeira coisa a fazer é verificar a aba **"Logs"** no painel do seu serviço no Render. Lá você verá as mensagens de erro do seu servidor.

---

Este guia foi criado para te ajudar. Como seu código e configuração já estão corretos, o processo deve ser bem tranquilo.
