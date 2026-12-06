# IntentFlow

IntentFlow is a commerce app you can navigate by describing what you want to do. Ask it to “compare three laptops under ₹60,000 and add the cheapest one to my cart.” It shows the steps it found, runs them with your account permissions, and checks that the item appears in your cart.

[Open IntentFlow](https://intentflow-cc4i.onrender.com)

## What you can do

- **Shop** — compare products by budget and specifications, update your cart, and check out with sandbox payments.
- **Investigate payments** — select a failed transaction, inspect its recorded failure reason, and download a report.
- **Manage inventory and sales** — find low-stock products, review restock requests, or compare monthly sales. Available actions depend on your role.
- **Follow a workflow** — inspect the plan, answer a clarification, approve a sensitive change, and reopen the action history to see what happened.

## How it works

The [React frontend](frontend/) sends the objective and any selected records to the [Express backend](backend/). The [workflow engine](backend/engine/) turns the request into goals and finds the lowest-cost sequence among the actions available to that user.

The backend checks permissions again before execution, saves each completed step, and verifies the resulting state. Socket.IO sends progress updates to the browser. If a step fails, the engine can retry it or look for another permitted path.

| Layer | Technology |
| --- | --- |
| Interface | React, Vite, TanStack Query, React Flow |
| API and live updates | Node.js, Express, Socket.IO |
| Storage | SQLite for the local demo, MongoDB for deployment |
| Intent interpretation | Built-in parser with optional Gemini or OpenAI integration |

## Run locally

Install Node.js 24, then run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173). The local demo includes sample products and accounts and runs without an API key.

## Deployment

Render runs the frontend and backend as one Docker service. Express serves the compiled React app and the API from the same address. Production uses a MongoDB replica set and requires `MONGODB_URI`, `CLIENT_URL` (the public HTTPS origin), and a `JWT_SECRET` of at least 32 characters. [Render configuration](render.yaml)
