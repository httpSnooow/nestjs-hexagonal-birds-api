<div align="center">

![NestJS](https://img.shields.io/badge/nestjs-%23E0234E.svg?style=for-the-badge&logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![SQLite](https://img.shields.io/badge/sqlite-%2307405E.svg?style=for-the-badge&logo=sqlite&logoColor=white)
![TypeORM](https://img.shields.io/badge/typeorm-%23FF4716.svg?style=for-the-badge&logo=typeorm&logoColor=white)
![Architecture](https://img.shields.io/badge/Architecture-Hexagonal-green?style=for-the-badge&logo=uml&logoColor=white)

*Uma aplicação RESTful isolando domínios centrais de detalhes de infraestrutura.*

</div>

---

Este projeto é uma **Atividade Avaliativa Bimestral** focada no desenvolvimento de uma API completa utilizando o framework NestJS. Baseado no **Tema 6: Observatório de Aves Migratórias**, ele explora persistência com modelo de dados relacional (TypeORM/SQLite 1:N) e implementa conceitos rigorosos de **Arquitetura Hexagonal (Ports and Adapters)**.

O coração arquitetural aqui desfruta do isolamento do "Core" em relação ao meio externo: Serviços e Domínios desconhecem completamente o banco de dados que as persiste ou o framework de roteamento que as expõe.

---

## 👥 Membros da Dupla e Tarefas

| Integrante | Tarefas | 
| :--- | :--- | 
| **Guilherme Eduardo de Deus Oliveira** | Implementação da Arquitetura, Exception handler e Validações de negócio | 
| **Johnathan Ramos** | Implementação das Entidades, TypeORM e Revisões de Endpoint | 


---

## 🏗 Arquitetura & Implementação (Hexagonal)

O projeto cumpre todas as rígidas determinações de isolamento por camada de responsabilidades:

| Camada / Padrão | Responsabilidade & Papel no Projeto |
| :--- | :--- |
| **Presentation / Controller** | Recebe os acessos HTTP e valida formatos brutos usando DTOs (`class-validator`). Não processa regra de negócios. |
| **Application / Service** | Orquestra e aplica as rotinas de negócio. O *Service* executa > 7 validações essenciais de domínio baseadas puramente TypeScript sem usar qualquer API externa. |
| **Ports & Adapters** | O núcleo (Service) interage com a base de dados via interface `RepositoryPort`. O adaptador (`TypeOrmRepository`) obedece a porta realizando as queries em SQlite. |
| **AllExceptionsFilter** | Captura generalizada de exceções (OCP), centralizando respostas formatadas globalmente na aplicação via JSON com `statusCode` e `timestamp`. |

---

## 🦜 Entidades de Domínio e Relacionamento

A organização de dados respeita uma cardinalidade `1:N`. Um posto hospeda *n* passagens de aves.

```mermaid
erDiagram
    POSTO_OBSERVACAO ||--o{ REGISTRO_MIGRACAO : "Possui 0 ou Muitos"

    POSTO_OBSERVACAO {
        number id PK
        varchar coordenadas "Ex: -25.4295,-49.2670"
        date dataInstalacao
        boolean ativo
        float alturaMt "Altitude"
    }

    REGISTRO_MIGRACAO {
        number id PK
        varchar especieAvis
        datetime dataAvistamento
        boolean nidificou
        int quantidadeIndiv
        boolean requerAuditoria
        number postoId FK
    }
```

---

## 🚦 Principais Endpoints (Swagger Automático)

A documentação auto-gerada visual está em uso! Quando rodar o projeto, abra no navegador:
👉 **[http://localhost:3000/api](http://localhost:3000/api)** 

Ou acesse de forma bruta via Postman/Insomnia:

* **Postos de Observação** (`/postos`)
  * `POST /postos` - *Cria um novo posto aplicando restrições de coordenada e altitude.*
  * `GET /postos` - *Lista os postos existentes.*
  * `GET /postos/:id/registros` - **Endpoint Especial**: *Traz um posto e um array populado de seus relacionamentos Filhos por LeftJoin visando alta performance e fuga do N+1.*
  * `PATCH /postos/:id` - *Atualização garantindo validação anti-desativação contendo filhos.*
  * `DELETE /postos/:id` - *Remove posto (barrado logicamente se possuir registros históricos).*

* **Registros de Migração** (`/registros`)
  * `POST /registros` - *Cria um avistamento (Valida obrigatoriedades e duplicidade).*
  * `GET /registros` - *Lista avistamentos gerais.*

---

## 🛠 Tecnologias Utilizadas

<div align="left">
  <img src="https://img.shields.io/badge/NestJS-Framework-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeORM-Database_ORM-FF4716?style=for-the-badge&logo=typeorm&logoColor=white" />
  <img src="https://img.shields.io/badge/SQLite-Local_DB-07405E?style=for-the-badge&logo=sqlite&logoColor=white" />
  <img src="https://img.shields.io/badge/Swagger-API_Docs-85EA2D?style=for-the-badge&logo=swagger&logoColor=black" />
</div>

---

## 📝 Instalação e Execução

### Pré-requisitos
* **Node.js** V18+ instalado.
* Terminal desobstruído nas políticas de execução (Padrão Windows).

### Inicialização Rápida

1. Clone o pacote e navegue até a pasta base:
   ```bash
   cd observatorio-aves-migratorias
   ```
2. Instale todas as dependências mapeadas:
   ```bash
   npm install
   ```
3. Exclua a verificação ou ative em modo desenvolvedor (Dev-Watch Mode):
   ```bash
   npm run start:dev
   ```
   *Nota para o laboratório*: Diferente do cenário produtivo, o `synchronize: true` do TypeORM está intencionalmente ligado (`database.config.ts`) pelo atalho didático exigido neste cenário em ambiente local. A DB gerada será colocada adequadamente em `data/aves.db`.
