# Bairro Vendas

App de vendas para comércio de bairro (mercearia, padaria, lanchonete…), feito com
**React Native (Expo)** e **Firebase**, a partir da apostila *Bairro Vendas*.

- Login, cadastro, recuperação de senha e perfil
- Cadastro de produtos (preço, estoque, categoria)
- Venda com carrinho, forma de pagamento e baixa automática de estoque
- Painel com faturamento, ticket médio e gráficos (barras, rosca e ranking)
- Roda no Android, iOS (Expo Go) e navegador

## 1. Pré-requisitos

- Node.js 20 ou superior (`node -v`)
- App **Expo Go** no celular, **na versão 57.x** (o projeto usa o Expo SDK 57)
- Uma conta Google para o Firebase

## 2. Instalar

```bash
git clone https://github.com/focusonprogress/vinicius_atividade.git
cd vinicius_atividade
npm install
npm run setup      # instala os pacotes nativos nas versões certas do SDK
npx expo-doctor    # tem que terminar sem erros
```

> O `npm run setup` usa o `npx expo install`, que escolhe automaticamente as versões
> compatíveis com o SDK 57. Não troque por `npm install` nesses pacotes.

## 3. Configurar o Firebase

1. Em [console.firebase.google.com](https://console.firebase.google.com), crie um projeto novo.
2. **Authentication** > Get started > Sign-in method: ative **E-mail/senha**.
3. **Firestore Database** > Create database: modo produção, região `southamerica-east1`.
4. **Project settings** > Your apps > Web (`</>`): registre o app e copie o `firebaseConfig`.
5. Copie o `.env.example` para `.env` e cole os valores:

   ```bash
   cp .env.example .env
   ```

6. Publique as regras de segurança (`firestore.rules`): cole em Firestore > Rules > Publish,
   **ou** pelo terminal:

   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use --add
   firebase deploy --only firestore:rules
   ```

> O `.env` não vai para o GitHub (está no `.gitignore`). Depois de mudar o `.env`, rode
> `npx expo start -c`.

## 4. Rodar

```bash
npx expo start
```

- **Celular:** escaneie o QR code com o Expo Go (mesmo Wi-Fi do computador).
- **Navegador:** aperte `w` no terminal.

### Roteiro de teste

1. Criar conta
2. Em **Produtos**, cadastrar 3 itens com preço e estoque
3. Em **Vender**, montar um carrinho, escolher o pagamento e finalizar
4. Em **Painel**, conferir os indicadores e gráficos
5. No console do Firebase, conferir os documentos e o estoque reduzido

## Estrutura

```
App.js                 ponto de entrada
src/
  config/              conexão com o Firebase (firebase.js no celular, firebase.web.js na web)
  context/             AuthContext: usuário logado e perfil
  services/db.js       leituras e gravações no Firestore
  components/          ui.js (botões, campos, cards) e Charts.js (gráficos em SVG)
  screens/             telas: login/cadastro, painel, vender, produtos, perfil
  navigation/          pilha de login e abas
  theme.js             cores, espaçamentos, formatação em R$
  webAlert.js          faz o Alert funcionar no navegador
firestore.rules        regras de segurança
```

## Modelo de dados

| Caminho | Campos |
| --- | --- |
| `users/{uid}` | name, businessName, email, phone, role, createdAt |
| `users/{uid}/products/{id}` | name, price, stock, category, active, createdAt |
| `users/{uid}/sales/{id}` | items[{productId, name, price, qty, category}], total, payment, createdAt |

## Problemas comuns

| Sintoma | Solução |
| --- | --- |
| *Project is incompatible with this version of Expo Go* | `npx expo install expo@^57.0.0` e `npx expo install --fix` |
| *Missing or insufficient permissions* | Publicar as regras: `firebase deploy --only firestore:rules` |
| *auth/invalid-credential* | Conferir se o login por E-mail/senha está ativado no Firebase |
| Variáveis do `.env` vazias | Conferir o prefixo `EXPO_PUBLIC_` e rodar `npx expo start -c` |
| *Port 8081 is running this app in another window* | Fechar o outro `expo start` e iniciar de novo |

## Diferenças em relação à apostila

- Os emojis que o PDF perdeu (aparecem como `[*]`) foram restaurados.
- Linhas que o PDF quebrou no meio de textos foram corrigidas, assim como as aspas no texto
  "Nenhum produto ainda" da tela de Produtos.
- `src/webAlert.js`: no navegador, o `Alert.alert` do React Native não faz nada, então o
  "Sair da conta" e o "Excluir produto" não funcionavam na web. Esse arquivo resolve isso.
- No Painel, a largura dos gráficos é limitada a 700 px para ficar bom em telas grandes.
