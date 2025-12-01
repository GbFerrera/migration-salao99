# Script de Migração de Clientes - Salão99

Este repositório contém dois scripts de coleta (busca) de clientes do Salão99 e um script de envio desses clientes para a API Linkcallendar.

## 🗂️ Visão Geral dos Arquivos

- `migration.js` — Busca clientes em lotes e coleta detalhes de cada cliente (nome, email, telefone, CPF, sexo, instagram, aniversário). Salva em `clientes_detalhados_salao99.json`.
  - Nome sugerido: `migracao-salao99-detalhes.js`
- `pronto.js` — Busca apenas a lista básica de clientes em lotes, sem detalhes. Salva em `clientes_salao99.json`.
  - Nome sugerido: `migracao-salao99-lista.js`
- `send-clients.cjs` — Lê `clientes_detalhados_salao99.json`, mapeia os campos e envia via `POST` para `https://api.linkcallendar.com/clients`.
  - Nome sugerido: `enviar-clientes-linkcallendar.cjs`

## 🚀 Como usar (Coleta de Clientes)

### Executar o script
```bash
node migration.js
```

### Filtrar por nome específico
Para buscar apenas clientes com um nome específico, edite a última linha do arquivo `migration.js`:
```javascript
// Buscar todos os clientes
migration.run();

// OU buscar clientes com nome específico
migration.run('João');
```

## 📁 Arquivos de saída

### Saída do `pronto.js`

Gera `clientes_salao99.json` com a estrutura:
```json
{
  "timestamp": "2024-12-13T10:30:00.000Z",
  "total_clientes": 150,
  "clientes": [
    {
      // dados do cliente...
    }
  ]
}
```

### Saída do `migration.js`

Gera `clientes_detalhados_salao99.json` com a estrutura:
```json
{
  "timestamp": "2024-12-13T10:30:00.000Z",
  "total_clientes": 150,
  "clientes": [
    {
      "id": 123,
      "nome": "Cliente Exemplo",
      "email": "cliente@example.com",
      "telefone": "11999999999",
      "cpf": "00000000000",
      "sexo": 1,
      "instagram": "@cliente",
      "dataAniversario": "1990-05-10"
    }
  ]
}
```

## ⚠️ Problemas de Autenticação

Se você receber a mensagem "Resposta da API não contém lista de clientes válida", isso pode indicar:

1. **Token expirado**: O `accessToken` nos cookies pode ter expirado
2. **Sessão inválida**: A sessão de autenticação pode não estar mais válida
3. **Headers desatualizados**: Alguns headers podem precisar ser atualizados

### Como atualizar a autenticação:

1. Acesse https://www.salao99.com.br no seu navegador
2. Faça login na sua conta
3. Abra as ferramentas de desenvolvedor (F12)
4. Vá para a aba Network/Rede
5. Faça uma requisição para buscar clientes
6. Copie os novos headers e cookies da requisição
7. Atualize o arquivo `migration.js` com os novos dados

### Headers que podem precisar ser atualizados:
- `autorizacao-usuario`
- `colaborador`
- `negocio`
- `x-correlation-id`
- Todo o conteúdo da variável `cookies`

## 🔧 Funcionalidades

- ✅ Paginação automática (20 registros por vez)
- ✅ Tratamento de erros
- ✅ Logs detalhados do progresso
- ✅ Pausa entre requisições para não sobrecarregar a API
- ✅ Salvamento em arquivo JSON estruturado
- ✅ Filtro por nome (opcional)
- ✅ Timeout de 30 segundos por requisição

## � Envio para Linkcallendar

O script `send-clients.cjs` envia os clientes (preferencialmente os detalhados) para a API Linkcallendar.

### Como funciona
- Lê o arquivo `clientes_detalhados_salao99.json`.
- Mapeia os campos para o formato esperado pela API (`name`, `email`, `phone_number`, `document`, `password`, `birthday`).
- Gera valores padrão quando faltam dados (ex.: email e senha).
- Envia cada cliente via `POST` para `https://api.linkcallendar.com/clients`.
- Usa o header `company_id` (por padrão `11`, configurável por variável de ambiente).

### Variáveis de ambiente
- `COMPANY_ID` — ID da empresa para envio (padrão: `11`).
- `CALENDAR_API_URL` — URL da API (padrão: `https://api.linkcallendar.com/clients`).

### Executar
```bash
# Envio usando a URL padrão
node send-clients.cjs

# Envio com URL/empresa customizadas
COMPANY_ID=11 CALENDAR_API_URL="http://localhost:3000/clients" node send-clients.cjs
```

### Fluxo recomendado
1. Executar `migration.js` para gerar `clientes_detalhados_salao99.json` (inclui dados como CPF e aniversário).
2. Executar `send-clients.cjs` para enviar os clientes à API Linkcallendar.

## �📊 Exemplo de execução bem-sucedida

```
============================================================
🏪 MIGRAÇÃO DE CLIENTES - SALÃO99
============================================================
🚀 Iniciando migração de clientes do Salão99...

🔍 Buscando clientes - Offset: 0, Limit: 20
📦 Lote processado: 20 clientes
📊 Total acumulado: 20 clientes
🔍 Buscando clientes - Offset: 20, Limit: 20
📦 Lote processado: 20 clientes
📊 Total acumulado: 40 clientes
...
✅ Último lote processado.

🎉 Migração concluída! Total de clientes coletados: 150

============================================================
✅ MIGRAÇÃO CONCLUÍDA COM SUCESSO!
============================================================
📊 Clientes migrados: 150
💾 Arquivo salvo: clientes_salao99.json
```

## 🛠️ Dependências

- Node.js
- axios (já instalado no projeto)

## 📝 Notas importantes

- O script faz uma pausa de 1 segundo entre cada requisição para evitar sobrecarregar a API
- Todos os headers e cookies do cURL original foram preservados
- O script para automaticamente quando não há mais dados para buscar
- Em caso de erro, o script exibe informações detalhadas para debug

## 🏷️ Sugestões de nomenclatura
- `migration.js` → `migracao-salao99-detalhes.js`
- `pronto.js` → `migracao-salao99-lista.js`
- `send-clients.cjs` → `enviar-clientes-linkcallendar.cjs`
