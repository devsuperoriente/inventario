<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## PostgreSQL

Start the PostgreSQL service with Docker Compose:

```bash
$ docker compose up -d postgres
```

It listens on `localhost:5432` and uses a named volume (`postgres_data`) so the
database persists when the container is stopped. The local development defaults
are database `inventory`, user `inventory`, and password `inventory`. Override
them by setting `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, and
optionally `POSTGRES_PORT` in your environment or an untracked `.env` file.
Change the default password before using this service outside local development.

To stop the service without deleting its data:

```bash
$ docker compose down
```

## Roles and permissions

Run the database migrations with `npm run migration:run`. The roles migration
creates these initial roles:

| Role | Permission |
| --- | --- |
| `admin` | All permissions |
| `supervisor` | Create orders |
| `dosificador` | Read production orders and consume materials |
| `recepcion de materia prima` | Manage batches/lots |

Roles can be managed through `/roles` and assigned through
`PATCH /users/:id/role/:roleId`. Both operations require an administrator.
To bootstrap the first administrator, assign the seeded `admin` role directly
to a trusted existing user in PostgreSQL:

```sql
UPDATE users
SET role_id = (SELECT id FROM roles WHERE name = 'admin')
WHERE username = '<trusted-username>';
```

The role assignments are checked on each authenticated request, so changes
take effect without waiting for a new access token. The role permissions protect
order creation (`POST /pedidos` and `POST /detalle-pedidos`), production-order
queries (`GET /ordenes-produccion`), production material consumption, and all
batch/lot operations (`/batchs`).

## Siesa inventory query

The backend exposes `GET /siesa/consultas/entradas-directas` to query Siesa's
`API_v2_Inventarios_Entradas_Directas` standard query. It requires a logged-in
user with the `batches:manage` permission; the `recepcion de materia prima` and
`admin` roles have access by default.

```text
GET /siesa/consultas/entradas-directas?numPag=1&tamPag=100&<filtro>=<valor>
```

The backend converts pagination into Siesa's `paginacion=numPag=1|tamPag=100`
parameter and URL-encodes it. Additional single-value query parameters are
forwarded as filters; at most 20 are accepted, each up to 500 characters.
Page size is limited to 100. The response is returned as JSON when Siesa sends
JSON, otherwise as text. Siesa requests have a 15-second timeout.

`CONNI_KEY` and `CONNI_TOKEN` must be set in the backend environment. The
optional `SIESA_API_URL`, `SIESA_COMPANY_ID`, and `SIESA_QUERY_DESCRIPTION`
settings default to the QA endpoint and query shown above. Keep the credentials
out of frontend code, URLs, logs, and version control.

The Siesa endpoint URL can be read or changed by an authenticated administrator
through `GET /siesa/configuracion/url` and `PUT /siesa/configuracion/url`.
Send the new URL as JSON, for example:

```json
{ "apiUrl": "https://serviciosqa.siesacloud.com/api/siesa/v3/ejecutarconsultaestandar" }
```

The URL is stored in PostgreSQL and used by subsequent Siesa queries. Only
HTTPS URLs without embedded credentials or fragments are accepted. Run
`npm run migration:run` before using this setting; updating it requires the
`siesa:manage` permission.

This integration intentionally implements the read-only method only. A
registration method should be added as a separate, typed operation once its
Siesa endpoint, HTTP method, request schema, and success/error response contract
are confirmed; the query endpoint must not be used to write inventory.

## Production material requirements

Recipes are linked to their finished product through `productId` when creating
or updating a recipe. A product must have the `Producto Final` category to be
assigned to a recipe; `DetailsRecipe.product` remains exclusively the
raw-material product. Run the migrations before using this relationship.
Existing recipes remain unassigned by the migration and must be linked to their
finished products before they can be used for a production-order calculation.

`GET /ordenes-produccion/:id/insumos-requeridos` calculates each material's
required quantity as `detail amount * scheduled quantity / recipe base yield`.
`baseYield` is the quantity of finished product represented by the
recipe's material amounts; it must be greater than zero. If more than one
active recipe is linked to the product, the endpoint returns an error instead
of choosing one. Calculated quantities retain decimal precision to ten places
for repeating divisions. Each finished product should have one active recipe.
This endpoint is a read-only calculation and does not change inventory.

`POST /ordenes-produccion/:id/consumos-materia-prima` records the consumption
for an order in `EN DOSIFICACION`. It accepts no material quantities from the
client: the server recalculates them from the active recipe and the order's
scheduled quantity. Since inventory and consumption quantities use
`numeric(10,2)`, amounts are rounded half-up to two decimal places before
they are persisted.

The operation allocates stock from non-expired lots using FEFO (earliest
expiration first). In a single database transaction, it records each
consumption, updates the lot's available quantity, and creates a `SALIDA`
inventory movement with the before/after balances. A retry after successful
consumption returns a conflict instead of consuming stock twice; insufficient
stock or a missing active `SALIDA` movement type aborts the entire operation.
The previous direct create/update/delete endpoints for raw-material
consumption records have been removed so these records cannot bypass the
inventory transaction. The `dosificador` role receives the
`production-orders:consume` permission from the new migration.

Authentication uses `POST /auth/login` to set HTTP-only `access_token` and
`refresh_token` cookies. Browser clients should use `credentials: 'include'`
for API requests and do not need to store or manually send JWTs. Call
`POST /auth/refresh` to rotate both cookies, and `POST /auth/logout` to revoke
the session and clear them. Apply all migrations before using these endpoints;
existing access tokens must be replaced by logging in again. In production,
use HTTPS; if the frontend and backend are on different sites, configure the
cookies for cross-site use (`SameSite=None; Secure`) and add CSRF protection.

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Observability

In production applications, observability is essential for understanding how your system behaves, detecting issues early, and maintaining reliable performance.

[NestJS Observe](https://observe.nestjs.com) automatically instruments your NestJS application, giving you deep visibility into your system with minimal setup:

- **Distributed tracing:** Follow requests across services and understand how they flow through your system.
- **Waterfall analysis:** Visualize request execution and identify slow operations, bottlenecks, and unexpected delays.
- **Performance analysis:** Analyze application performance in real time and quickly pinpoint areas that need optimization.
- **Metrics:** Track key application and infrastructure metrics to understand system health and performance trends.
- **Logging:** Centralize and correlate logs with traces and other telemetry to make debugging easier.
- **Error tracking:** Detect errors quickly and investigate their root causes with the surrounding context.
- **SLA monitoring:** Track service-level objectives and identify when your application is approaching or exceeding defined thresholds.
- **Alarms and alerts:** Set up alerts for critical errors, performance degradation, SLA violations, and other anomalies so your team can react quickly.

To add it to this project:

```bash
$ npm install @nestjs/observe
```

Then follow the [setup guide](https://docs.nestjs.com/observability/overview) - it takes a single import and an app key.

The free plan needs no payment details and covers 300,000 events a month. You can also browse the [live demo](https://www.observe-demo.nestjs.com/dashboard) first - the whole dashboard over a busy service's data, with nothing to install.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Auto-instrument your application with [NestJS Observe](https://observe.nestjs.com). Distributed tracing, metrics, and logging made easy. Error tracking and performance monitoring for your NestJS applications.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
