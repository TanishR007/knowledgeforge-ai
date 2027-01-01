# 🧠 KnowledgeForge – AI-Powered Knowledge Management & RAG Platform

KnowledgeForge is an AI-powered knowledge management platform that enables users to build and interact with their own knowledge bases through intelligent conversational AI.

The platform is designed to transform unstructured documents into searchable knowledge, allowing users to retrieve relevant information and generate context-aware responses using Large Language Models (LLMs).

Built around a Retrieval-Augmented Generation (RAG) architecture, KnowledgeForge combines document processing, vector search, and LLM integration to provide a more context-aware approach to information retrieval.

## ✨ Key Features

- **Knowledge Base Management:** Organize and manage knowledge bases for storing and accessing information.
- **Document Management:** Upload and manage documents that form the foundation of individual knowledge bases.
- **Retrieval-Augmented Generation (RAG):** Retrieve relevant document context and use it to generate context-aware AI responses.
- **Semantic Search:** Leverage vector embeddings and similarity search to retrieve relevant information based on semantic meaning rather than exact keyword matches.
- **Conversational AI:** Interact with stored knowledge through a conversational interface.
- **Persistent Chat History:** Store conversations and individual messages in PostgreSQL, allowing users to retrieve previous chat sessions.
- **Conversation Management:** Organize conversations and associate them with relevant knowledge bases.
- **Microservice Architecture:** Separate application logic from AI processing using dedicated Node.js and Python services.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js |
| Backend | Node.js, Express.js |
| AI Service | Python |
| Database | PostgreSQL |
| ORM | Prisma 7 |
| Vector Database | Qdrant |
| Cache / Infrastructure | Redis |
| LLM Integration | Google Gemini |
| Containerization | Docker, Docker Compose |

## 🏗️ System Architecture

KnowledgeForge follows a modular service-oriented architecture, separating frontend operations, backend application logic, and AI processing.

### High-Level Architecture

```text
                 ┌──────────────────────┐
                 │      React UI        │
                 │      Frontend        │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │    Node.js Backend   │
                 │      Express.js      │
                 │                      │
                 │  Authentication      │
                 │  Knowledge Bases     │
                 │  Conversations       │
                 │  Message Management  │
                 └───────┬──────────────┘
                         │
             ┌───────────┼────────────┐
             ▼           ▼            ▼
       ┌──────────┐ ┌──────────┐ ┌──────────┐
       │PostgreSQL│ │ AI Service│ │  Redis   │
       │          │ │  Python   │ │          │
       │ Users    │ │          │ │ Cache /  │
       │ Documents│ │ RAG      │ │ Infra    │
       │ Messages │ │ Pipeline │ │          │
       └──────────┘ └────┬─────┘ └──────────┘
                         │
                    ┌────┴─────┐
                    ▼          ▼
               ┌─────────┐ ┌─────────┐
               │ Qdrant  │ │ Gemini  │
               │ Vector  │ │   LLM   │
               │ Search  │ │         │
               └─────────┘ └─────────┘
```

### Backend – Node.js & Express

Responsible for application-level operations:

- Authentication and user management.
- Knowledge base management.
- Document and conversation management.
- Message persistence and retrieval.
- Communication with the Python AI service.
- Database operations through Prisma ORM.

### AI Service – Python

Dedicated service for AI-related processing:

- Document processing and text extraction.
- Text chunking and preparation.
- Embedding generation.
- Vector similarity search.
- Retrieval of relevant document context.
- LLM-powered response generation.

### Vector Database – Qdrant

Qdrant is used as the vector database component for storing and retrieving document embeddings.

It enables semantic retrieval by finding relevant document chunks based on vector similarity.

### PostgreSQL

PostgreSQL acts as the primary relational database.

It is responsible for maintaining structured application data, including:

- User accounts.
- Knowledge bases.
- Uploaded document metadata.
- Conversations.
- Individual messages.
- Agent execution records.
- User feedback.

## 🔄 RAG Pipeline

The core AI workflow is based on Retrieval-Augmented Generation.

### Document Ingestion

```text
Document Upload
      │
      ▼
Document Processing
      │
      ▼
Text Extraction
      │
      ▼
Text Chunking
      │
      ▼
Embedding Generation
      │
      ▼
Store Vectors in Qdrant
```

### Query & Retrieval

```text
User Query
     │
     ▼
Generate Query Embedding
     │
     ▼
Semantic Search in Qdrant
     │
     ▼
Retrieve Relevant Chunks
     │
     ▼
Construct Contextual Prompt
     │
     ▼
Google Gemini LLM
     │
     ▼
Generate Context-Aware Response
     │
     ▼
Return Response to Frontend
```

## 💬 Persistent Conversation Management

KnowledgeForge is designed to maintain conversation history through PostgreSQL rather than relying exclusively on client-side state.

The database architecture separates conversations from individual messages.

**Conversation Model**
- Maintains individual chat sessions.
- Associates conversations with users and knowledge bases.
- Stores conversation metadata and timestamps.

**Message Model**
- Stores individual user and assistant messages.
- Associates messages with their respective conversations.
- Maintains message content and timestamps.

This structure allows previous conversations to be retrieved and provides the foundation for continuing existing chat sessions.

## 🗄️ Database Design

The Prisma data model includes the following entities:

| Model | Responsibility |
|---|---|
| User | User account information |
| RefreshToken | Refresh token management |
| KnowledgeBase | User knowledge base management |
| Document | Uploaded document metadata |
| Conversation | Chat session management |
| Message | Persistent conversation messages |
| AgentExecution | Agent execution tracking |
| Feedback | User feedback management |

The database uses relational associations, UUID-based identifiers, timestamps, indexes, uniqueness constraints, and cascading delete rules.

## 🐳 Infrastructure & Containerization

KnowledgeForge uses Docker Compose to define and orchestrate its supporting infrastructure and application services.

The architecture includes:

- PostgreSQL for relational data persistence.
- Qdrant for vector storage and retrieval.
- Redis for caching and supporting infrastructure.
- Node.js backend for application APIs.
- Python service for AI processing.

## ⚙️ Getting Started

### Prerequisites

- Node.js
- Python 3.x
- PostgreSQL
- Docker and Docker Compose
- Google Gemini API Key

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd genai-project
```

### 2. Configure Environment Variables

Create the required `.env` files for the backend and AI service.

Example backend configuration:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
```

Example AI service configuration:

```env
GEMINI_API_KEY=your_gemini_api_key
QDRANT_URL=http://localhost:6333
REDIS_URL=redis://localhost:6379
```

### 3. Start Infrastructure

```bash
docker compose up -d
```

### 4. Install Backend Dependencies

```bash
cd backend-node
npm install
```

Generate the Prisma client and apply database migrations according to the project's Prisma configuration.

```bash
npx prisma generate
```

### 5. Install AI Service Dependencies

```bash
cd ai-service
pip install -r requirements.txt
```

### 6. Start the Services

Start the Node.js backend and Python AI service using their respective development commands.

## 🔮 Future Enhancements

- Multi-agent knowledge retrieval and reasoning.
- Advanced document parsing for multiple file formats.
- Hybrid search combining keyword and semantic retrieval.
- Source citations and document-level references in generated responses.
- Reranking for improved retrieval relevance.
- Streaming AI responses.
- Advanced conversation memory.
- Knowledge base sharing and collaboration.
- Evaluation framework for RAG response quality.

## 👨‍💻 Author

**Tanish Rangnani**

Computer Engineering Student | Full-Stack Developer | AI Enthusiast

---

⭐ If you find KnowledgeForge interesting, consider giving the repository a star!
