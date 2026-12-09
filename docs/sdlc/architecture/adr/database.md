<!-- sdlc:auto:start adr -->
# ADR-0003: Use PostgreSQL 16 for Database

Status: Accepted  
Date: 2026-12-09

## Context and Problem Statement

Which Database technology does the project use? Decided in architecture v1.

## Considered Options

- PostgreSQL 16
- MySQL
- SQLite

## Decision Outcome

Chosen option: PostgreSQL 16, because Stores accounts, sessions, and saved translations with clean per-user ownership so private history and reliable deletes work exactly as required. Storage encryption at rest protects personal transcript text.

## Consequences

A relational store is slightly more setup than a document store, but per-user ownership and deletes are precisely its strength here.
<!-- sdlc:auto:end adr -->