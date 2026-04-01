# Smart Inventory Admin

> Sistema administrativo de gestão de estoque inteligente — construído com Angular 17, Angular Material e arquitetura modular com Signals e Standalone Components.

---

## Visão Geral

Painel administrativo para controle de estoque com alertas visuais de baixo estoque, movimentações de entrada/saída/ajuste, histórico por produto e dashboard com indicadores. Funciona com mock data por padrão, pronto para integrar com qualquer backend REST.

---

## Stack

- Angular 17 (Standalone Components, Signals, Control Flow `@if/@for`)
- TypeScript 5.4
- Angular Material 17 (componentes UI)
- RxJS 7 (streams, operadores)
- Angular Router (lazy loading por rota)
- HttpClient com interceptors funcionais
- Karma + Jasmine (testes unitários)
- Docker + Nginx

---

## Arquitetura

```
src/app/
├── core/
│   ├── guards/         # authGuard (funcional)
│   ├── interceptors/   # authInterceptor, errorInterceptor (funcionais)
│   ├── models/         # Interfaces: Product, Movement, Auth
│   └── services/       # AuthService, ProductService, MovementService
├── features/
│   ├── auth/login/     # LoginComponent (standalone)
│   ├── dashboard/      # DashboardComponent
│   ├── products/
│   │   ├── product-list/       # Listagem com filtros e paginação
│   │   ├── product-detail/     # Detalhe + histórico de movimentações
│   │   └── movement-dialog/    # Dialog para nova movimentação
│   └── movements/
│       └── movement-list/      # Histórico global de movimentações
├── layout/
│   └── shell/          # ShellComponent (sidenav + toolbar)
└── app.routes.ts       # Lazy loading por feature
```

---

## Funcionalidades

- Login com JWT e persistência em localStorage
- Guard de rota para proteção de páginas autenticadas
- Dashboard com métricas: total de produtos, valor em estoque, alertas de baixo estoque
- Alertas visuais por status: Normal, Baixo, Crítico, Esgotado
- Listagem de produtos com filtros por nome/SKU, categoria e status de estoque
- Paginação server-side (ou client-side no mock)
- Detalhe do produto com histórico completo de movimentações
- Movimentações: Entrada, Saída, Ajuste com motivo obrigatório
- Histórico global de movimentações
- Interceptor de autenticação (Bearer token automático)
- Interceptor de erro (logout automático em 401)
- Estado de loading, erro e lista vazia em todas as telas

---

## Rodando Localmente

### Pré-requisitos
- Node.js 20+
- Angular CLI 17+

```bash
cd 05-smart-inventory-admin
npm install
ng serve
```

Acesse: http://localhost:4200

### Com Docker

```bash
docker build -t smart-inventory .
docker run -p 4200:80 smart-inventory
```

---

## Credenciais de Demonstração

| Email | Senha |
|---|---|
| admin@inventory.com | Admin@123 |

> O sistema usa mock data por padrão. Para conectar a um backend real, edite `src/environments/environment.ts` e defina `useMock: false` e `apiUrl` correto.

---

## Conectando a um Backend Real

1. Edite `src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://seu-backend/api/v1',
  useMock: false,
};
```

2. O backend deve expor os endpoints:
   - `POST /auth/login` → `{ accessToken, user }`
   - `GET /products` → `{ data[], meta }`
   - `GET /products/:id`
   - `GET /movements`
   - `POST /movements`
   - `GET /dashboard/inventory`

---

## Testes

```bash
ng test --watch=false --browsers=ChromeHeadless
```

Testes cobrem: AuthService (login, logout, estado), ProductService (mock data, filtros), getStockStatus (lógica de alertas).

---

## Decisões Técnicas

- **Signals** para estado local — reatividade granular sem overhead do RxJS para estado simples
- **Standalone Components** — sem NgModules, tree-shaking melhor, imports explícitos
- **Lazy loading por rota** — carregamento sob demanda de cada feature
- **Interceptors funcionais** — sem classes, mais simples e testáveis
- **Mock data integrado** — desenvolvimento e demonstração sem dependência de backend
- **Angular Material** — componentes acessíveis e consistentes sem CSS customizado excessivo
- **`@if/@for` control flow** — nova sintaxe Angular 17, mais performática que `*ngIf/*ngFor`

---

## Melhorias Futuras

- Gráficos de movimentação por período (ng2-charts)
- Exportação de relatório em CSV/Excel
- Notificações em tempo real (WebSocket) para alertas de estoque
- Cadastro e edição de produtos inline
- Filtros avançados com date range
- Tema escuro
