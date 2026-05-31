# Enterprise Data Ingestion & Schema Parsing Engine

A production-ready full-stack analytical engine that transforms raw, chaotic, and unstructured data streams into deterministic, validated JSON payloads and CRM-ready CSV reports.

Built with **Node.js/Express**, **React (Vite)**, and **Tailwind CSS v4**, utilizing the **OpenAI Structured Outputs API** to eliminate model hallucinations.

---

## 🚀 Key Architectural Features

- **Deterministic JSON Extraction:** Enforces rigid schema parsing via native OpenAI `json_schema` constraints to ensure incoming data always maps correctly to downstream databases.
- **Granular Token & Overhead Tracking:** Tracks explicit execution metadata (`prompt_tokens`, `completion_tokens`) and calculates micro-cent execution costs in real-time.
- **CRM & Task-Manager Optimized CSV Export:** Flattens structured arrays into multi-row exports, making files perfectly formatted for direct ingestion into Jira, Asana, HubSpot, or Salesforce.
- **Persistent Session Logging:** LocalStorage-backed state machine allows seamless navigation and historical payload re-hydration without triggering repetitive upstream API calls.

---

## 🛠️ Tech Stack

- **Backend:** Node.js, Express, OpenAI SDK (`v4`)
- **Frontend:** React (Vite), Tailwind CSS v4
- **Security & Optimization:** Deterministic schema enforcement, explicit CORS handling, isolated environment configurations.

---

## 💻 Local Infrastructure Setup

### 1. Clone & Configure Environment

```bash
git clone [https://github.com/YOUR_USERNAME/YOUR_REPOSITORY_NAME.git](https://github.com/YOUR_USERNAME/YOUR_REPOSITORY_NAME.git)
cd upwork-ai-processor
```
