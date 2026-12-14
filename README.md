# CHATVOCATE

# CHATVOCATE – AI Legal Assistant

CHATVOCATE is a Generative AI chatbot that uses Retrieval-Augmented Generation (RAG) to answer questions based on the Indian Penal Code (IPC) PDF.

It retrieves relevant legal information from ChromaDB and generates context-based answers using OpenAI GPT-4.1-mini.

## Features

- IPC-related question answering
- PDF text extraction and cleaning
- Section-based document chunking
- Semantic search using ChromaDB
- AI-generated answers with section numbers and page references
- Conversation history and follow-up questions
- User-friendly chatbot interface
- REST API integration

## Technologies Used

| Component | Technology |
|---|---|
| Programming Language | Python, JavaScript |
| Backend | Django REST Framework |
| Frontend | React.js |
| Database | MySQL |
| Vector Database | ChromaDB |
| Embedding Model | text-embedding-3-small |
| LLM | GPT-4.1-mini |
| AI Technique | RAG |
| PDF Processing | PyPDF |
| Development Tools | Google Colab, VS Code, Git, GitHub |

## RAG Workflow

1. Extract text from the IPC PDF.
2. Clean and split the text into section-based chunks.
3. Generate embeddings using OpenAI.
4. Store embeddings and metadata in ChromaDB.
5. Convert the user question into an embedding.
6. Retrieve relevant documents using similarity search.
7. Pass the retrieved context to GPT-4.1-mini.
8. Generate an answer with section and page references.
9. Store conversation history.

## Project Architecture

User → React Frontend → Django REST API → RAG Pipeline → ChromaDB → OpenAI LLM → Response

## Setup Instructions

- Clone the repository.
- Create and activate a Python virtual environment.
- Install the required Python dependencies.
- Configure MySQL and environment variables.
- Generate embeddings and populate ChromaDB using the IPC PDF.
- Run the Django backend.
- Install frontend dependencies and start the React application.

## Security

API keys, database credentials and secret keys are stored in environment variables and are not included in the repository.

## Disclaimer

This project is developed for educational and informational purposes. The chatbot provides answers based on the uploaded IPC document and does not provide professional legal advice.

The IPC was replaced by the Bharatiya Nyaya Sanhita (BNS) from 1 July 2024, subject to applicable transitional provisions.

## Author

**Shanumol S**

GitHub: https://github.com/shanumols