# RUBI Eagles — preview no GitHub Codespaces

Esta configuração prepara um ambiente de desenvolvimento no navegador. Ela não publica o aplicativo e não altera o Supabase.

## Abrir a prévia

1. No repositório, selecione a branch `chore/codespaces-visual-preview`.
2. Clique em **Code → Codespaces → Create codespace on chore/codespaces-visual-preview**.
3. Aguarde a criação do ambiente e a instalação de dependências (`npm ci`).
4. No terminal do Codespaces, execute:

   ```sh
   npm run dev -- --host 0.0.0.0
   ```

5. Abra a porta **5173** na aba **Ports**. A configuração tenta abrir o navegador automaticamente quando a porta for detectada.

Se a porta 5173 não aparecer, confira a porta informada pelo Vite no terminal e encaminhe-a manualmente.

## Limites e segurança

- Este ambiente é uma prévia de desenvolvimento, não homologação nem produção.
- O cliente Supabase atualmente aponta para o projeto configurado no código do RUBI. A interface não está isolada do banco de produção apenas por rodar no Codespaces.
- Não faça cadastro real, onboarding, compra, alteração de perfil, upload, publicação ou qualquer ação que grave dados enquanto o preview não estiver apontado para um projeto Supabase de staging separado.
- A autenticação do preview usa armazenamento local do navegador fora do iframe do Lovable. Não conte com a sessão já aberta no Lovable; a sessão será independente.
- Não adicione chaves secretas ao repositório, ao arquivo `.env.example` ou a mensagens. `SUPABASE_SERVICE_ROLE_KEY` é exclusivamente server-side e nunca deve receber prefixo `VITE_`.
- Algumas funções de servidor podem não funcionar sem as variáveis privadas previstas em `.env.example`. Para avaliar telas estáticas, não é necessário configurar credenciais privadas.

## Comandos úteis

```sh
npm run dev -- --host 0.0.0.0
npm run build
```

Mantenha a porta do Codespaces privada. Não altere sua visibilidade para pública para compartilhar a aplicação.
