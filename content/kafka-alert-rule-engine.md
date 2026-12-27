title: kafka-alert-rule-engine
description: Run the proof of concept that applies rules to Postgres changes streamed through Kafka.

This proof of concept shows how a database change can trigger an action without the app asking for it. The example is a leave request: an employee applies, and the engine notifies their lead.

## How it works

1. A row changes in PostgreSQL.
2. Debezium reads the change and publishes it to a Kafka topic.
3. The Node.js service receives the message and finds the rules for that table.
4. If the conditions match, it creates, updates or deletes rows as the rule says.

## Before you start

You need Docker and Node.js.

## Run the example

Start PostgreSQL, Kafka, Debezium and the Kafdrop viewer:

```bash
git clone https://github.com/ravikiran-pro/kafka-alert-rule-engine.git
cd kafka-alert-rule-engine
docker compose up -d
npm install
```

Register the PostgreSQL connector:

```bash
curl -X POST http://localhost:8083/connectors \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "trigger-connector",
    "config": {
      "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
      "database.hostname": "postgres",
      "database.port": "5432",
      "database.user": "postgres",
      "database.password": "postgres",
      "database.dbname": "postgres",
      "database.server.name": "trigger",
      "table.include.list": "public.leave,public.leave_status,public.notification"
    }
  }'
```

Start the service:

```bash
npm start
```

Add a leave request to PostgreSQL on port 5234, and a row should appear in the `notification` table:

```sql
INSERT INTO public.Leave (sender_id, receiver_id, reason) VALUES (3, 2, 'Fever');
```

Kafdrop shows the messages at `http://localhost:9000`.

## What a rule looks like

Rules are in `services/rules/index.js`. Each one names a table, a set of conditions, and what to do when they pass. This is a shortened version:

```js
{
  name: "notify_trigger",
  table: "leave",
  rule: {
    all: [
      { and: [{ column: "status", value: "pending", compare: "equal" }] }
    ]
  },
  actions: {
    success: [{ type: "create", table: "notification", columns: [/* ... */] }]
  }
}
```

Conditions can also look up a related table, such as checking that the receiver is a lead.

## Limits

This is a local demo with fixed connection details and sample data. The rules are written in code, and it is not meant for production use.
