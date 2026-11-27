# Voz Cidade Verde — Desenvolvimento Local

Este repositório contém a aplicação frontend. Integrações específicas da plataforma foram removidas para permitir desenvolvimento local independente.

## Pré-requisitos

1. Node.js (LTS) e npm — recomendo instalar via `nvm` (por usuário) ou NodeSource (system-wide).

Instalação com `nvm` (recomendada):

```bash
curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.5/install.sh | bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
nvm install --lts
```

Instalação system-wide (NodeSource):

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

2. Instalar dependências do projeto:

```bash
npm install
```

## Como rodar em desenvolvimento

Inicie o servidor Vite local:

```bash
npm run dev
```

Abra o endereço impresso pelo Vite (normalmente `http://localhost:5173`).

## Mock de autenticação (desenvolvimento)

O projeto agora usa um cliente `src/api/apiClient.js` que implementa um mock em `localStorage`.

- Registrar via UI envia um OTP fixo `123456`.
- Você também pode pré-criar um usuário no console do browser:

```js
localStorage.setItem('dev_users', JSON.stringify([{ id: 'u_1', email: 'dev@local', password: 'senha', name: 'Dev', role: 'admin' }]));
localStorage.setItem('dev_access_token', 'dev@local');
```

## Testes e publicação

Este repositório foi adaptado para desenvolvimento local. Se quiser re-integrar a plataforma de publicação original posteriormente, eu posso ajudar a restaurar a configuração removida.

---
Se quiser, eu posso tentar instalar `node`/`npm` neste ambiente e executar `npm install` + `npm run dev` para testar; prefere que eu execute os comandos aqui ou que eu apenas forneça os passos e você execute localmente?
