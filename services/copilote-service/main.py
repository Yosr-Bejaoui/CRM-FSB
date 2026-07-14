from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import sys
import os

# Add the current directory to the path so we can import from app.py
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app import init_rag_chain

app = FastAPI(title="Copilote Service (RAG)")

class ChatRequest(BaseModel):
    query: str

# Initialize the RAG chain
qa_chain = init_rag_chain()

@app.post("/api/copilote/chat")
async def chat_endpoint(request: ChatRequest):
    if not qa_chain:
        raise HTTPException(status_code=500, detail="RAG system is not initialized properly. Check API keys and vector db.")
    
    try:
        res = qa_chain.invoke({"query": request.query})
        
        # Format the response
        answer = res['result']
        source_docs = res.get('source_documents', [])
        
        sources = []
        if source_docs:
            sources_added = set()
            for doc in source_docs:
                source = doc.metadata.get("source", "Unknown")
                if source not in sources_added:
                    sources.append(os.path.basename(source))
                    sources_added.add(source)
                    
        return {
            "answer": answer,
            "sources": sources
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
def health_check():
    return {"status": "ok", "rag_initialized": qa_chain is not None}
