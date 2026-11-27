# 📱 Front-end — Projeto TCC

Este documento define o padrão básico para desenvolvimento do front-end do nosso TCC.

O objetivo é manter o projeto **organizado, simples e fácil de entender**, já que o desenvolvimento será feito por uma equipe.

---

## 🛠️ Tecnologias

* Angular
* TypeScript
* HTML
* CSS
* Git e GitHub

---

## 🔐 Login com Google

O login utiliza `@abacritt/angularx-social-login`. Para habilitá-lo, configure um OAuth Client ID do tipo **Aplicativo da Web** no Google Cloud Console e informe-o em `src/app/config/google-auth.config.ts`, na constante `GOOGLE_CLIENT_ID`. Adicione também a origem local ou de produção em **Origens JavaScript autorizadas**.

O front-end recebe os dados da conta autenticada pelo Google. Para autorizar o usuário em recursos protegidos do sistema, o backend deve validar o token de identidade recebido; não use os dados do front-end como prova de autenticação.

As notificações globais usam `@ngxpert/hot-toast`, compatível com Angular 22. Os componentes podem injetar `HotToastService` para exibir mensagens de sucesso, erro ou carregamento.

---

## 🎨 Tema visual

As cores, tipografia, bordas, raios, dimensões dos controles e espaçamentos compartilhados ficam como variáveis CSS em `src/styles.css`, no seletor `:root`. Use essas variáveis nos estilos dos componentes (por exemplo, `var(--acolher-color-primary)` e `var(--acolher-control-height)`) em vez de repetir valores diretamente.

---

# 📁 Estrutura do projeto

Vamos utilizar uma estrutura simples:

```text
src/
└── app/
    ├── pages/
    │   ├── home/
    │   ├── cadastro/
    │   └── historico/
    │   └── .../
    │
    ├── components/
    │   ├── header/
    │   ├── sidebar/
    │   └── modal/
    │
    ├── services/
    │   └── ...
    │
    ├── models/
    │   └── ...
    │
    ├── app.component.ts
    ├── app.routes.ts
    └── app.config.ts

assets/
├── images/
└── icons/
```

---

# 🧩 O que vai em cada pasta?

## 📄 Pages

Contém as **telas completas do sistema**.

Exemplos:

```text
pages/
├── home/
├── cadastro/
├── historico/
└── perfil/
```

Uma página representa uma tela que o usuário acessa.

### Exemplo

```text
home/
├── home.component.ts
├── home.component.html
└── home.component.css
```

**Regra:** se é uma tela inteira do sistema, fica em `pages`.

---

## 🧱 Components

Contém partes da interface que podem ser utilizadas em mais de uma tela.

Exemplos:

```text
components/
├── header/
├── sidebar/
├── modal/
└── button/
```

Por exemplo, se o mesmo `header` aparece na Home, no Histórico e no Cadastro, ele fica em `components`.

**Regra:** se é apenas uma parte da tela e pode ser reutilizada, fica em `components`.

---

## ⚙️ Services

Contém a lógica relacionada a dados e comunicação com a API.

Exemplos:

```text
services/
├── crianca.service.ts
├── usuario.service.ts
└── historico.service.ts
```

Exemplo:

```typescript
export class CriancaService {

  buscarCrianca() {
    // comunicação com API
  }

}
```

**Regra:** não colocar lógica de dados diretamente no HTML.

---

## 📦 Models

Contém as interfaces que representam os dados utilizados no sistema.

Exemplo:

```text
models/
└── crianca.model.ts
```

```typescript
export interface Crianca {
  id: number;
  nome: string;
  idade: number;
}
```

**Regra:** se precisamos definir o formato de um objeto, podemos criar um `model`.

---

# 🎨 HTML e CSS

Cada página ou componente deve ter seus próprios arquivos.

Exemplo:

```text
home/
├── home.component.ts
├── home.component.html
└── home.component.css
```

### HTML

Responsável pela estrutura da tela.

### CSS

Responsável pela aparência da tela.

### TypeScript

Responsável pela lógica da tela.

Evitar colocar CSS grande diretamente no HTML.

---

# 🧠 Regra simples para decidir onde colocar cada coisa

Quando estiver em dúvida, pense:

| O que estou criando?                   | Onde colocar?    |
| -------------------------------------- | ---------------- |
| Uma tela inteira                       | `pages/`         |
| Uma parte reutilizável da tela         | `components/`    |
| Comunicação com API ou lógica de dados | `services/`      |
| Estrutura/formato de um dado           | `models/`        |
| Imagem                                 | `assets/images/` |
| Ícone                                  | `assets/icons/`  |

### Resumindo:

```text
Página = tela inteira

Component = pedaço da tela

Service = dados e comunicação

Model = formato dos dados
```

---

# 🛣️ Rotas

As rotas ficam no arquivo:

```text
app.routes.ts
```

Exemplo:

```typescript
export const routes: Routes = [
  {
    path: '',
    component: HomeComponent
  },
  {
    path: 'cadastro',
    component: CadastroComponent
  },
  {
    path: 'historico',
    component: HistoricoComponent
  }
];
```

Não criar arquivos diferentes de rotas para cada página.

---

# 📝 Nome dos arquivos

Utilizar nomes em:

* minúsculo
* separados por hífen
* sem espaços

### Correto

```text
cadastro-crianca/
historico-atendimentos/
usuario.service.ts
crianca.model.ts
```

### Evitar

```text
CadastroCrianca/
Cadastro_Crianca/
Cadastro Crianca/
```

---

# 🏷️ Nome dos componentes

Utilizar o padrão do Angular.

Exemplo:

```text
home.component.ts
cadastro.component.ts
header.component.ts
modal.component.ts
```

Classes:

```typescript
export class HomeComponent {}

export class CadastroComponent {}

export class HeaderComponent {}
```

---

# 🔀 Git e GitHub

Cada integrante deve trabalhar em sua própria branch.

## Branch principal

```text
main
```

A `main` deve conter apenas código que esteja funcionando e que possa ser considerado estável.

---

## Branches

Cada tarefa deve possuir uma branch.

Formato:

```text
feature/nome-da-tarefa
```

Exemplos:

```text
feature/tela-home
feature/cadastro-crianca
feature/tela-historico
feature/componente-header
```

Para correções:

```text
fix/correcao-login
fix/correcao-formulario
```

---

# 💾 Commits

Os commits devem ser simples e objetivos.

### Exemplos:

```text
feat: cria tela inicial
feat: adiciona cadastro de criança
feat: cria componente de header
fix: corrige validação do formulário
style: ajusta espaçamento da home
refactor: organiza service de criança
```

Evitar commits como:

```text
coisas
teste
mudanças
arrumei
final
agora vai
```

---

# 🔄 Fluxo de trabalho

Para desenvolver uma nova funcionalidade:

### 1. Atualizar a main

```bash
git checkout main
git pull
```

### 2. Criar uma branch

```bash
git checkout -b feature/nome-da-tarefa
```

### 3. Desenvolver

Faça as alterações necessárias.

### 4. Testar

Antes de enviar, verificar se:

* A aplicação inicia;
* A tela funciona;
* Não existem erros no console;
* O código não quebrou outra funcionalidade.

### 5. Commit

```bash
git add .
git commit -m "feat: cria tela de cadastro"
```

### 6. Enviar para o GitHub

```bash
git push origin feature/nome-da-tarefa
```

### 7. Pull Request

Criar um Pull Request da branch para `dev`.

Sempre que possível, outra pessoa do grupo deve revisar antes do merge.

---

# 🚫 O que evitar

Não precisamos utilizar uma arquitetura complexa neste momento.

Evitar criar estruturas como:

```text
core/
shared/
features/
repositories/
use-cases/
adapters/
```

sem uma necessidade real.

Também evitar:

* Criar componentes para elementos que serão usados apenas uma vez;
* Criar services sem necessidade;
* Criar arquivos apenas para "deixar mais organizado";
* Colocar toda a lógica dentro de um único componente;
* Alterar código de outra pessoa sem necessidade;
* Fazer commits gigantes com várias funcionalidades diferentes.

---

# ✅ Checklist antes do Pull Request

Antes de abrir um PR:

* [ ] Minha branch está atualizada com a `main`
* [ ] A aplicação está funcionando
* [ ] Não existem erros no console
* [ ] Testei a funcionalidade
* [ ] O código está organizado
* [ ] Os nomes dos arquivos estão no padrão
* [ ] O commit possui uma mensagem clara
* [ ] Não coloquei arquivos desnecessários no projeto
