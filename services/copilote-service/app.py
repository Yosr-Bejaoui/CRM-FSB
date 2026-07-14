import os
import streamlit as st
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from langchain_chroma import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings

# Initialize page config
st.set_page_config(page_title="FSB University CRM Assistant", page_icon="🎓", layout="centered")

CHROMA_PERSIST_DIR = "chroma_db"

@st.cache_resource
def init_rag_chain():
    provider = "groq"  # Options: "groq", "gemini", "openai", "local"
    
    try:
        if provider == "groq":
            from langchain_groq import ChatGroq
            if not os.environ.get("GROQ_API_KEY"):
                st.error("GROQ_API_KEY not found in .env. Please add it.")
                return None
            # Use a currently supported Groq model. Replace with a newer valid model if available.
            llm = ChatGroq(model="llama-3.1-8b-instant", temperature=0.3)
        elif provider == "gemini":
            from langchain_google_genai import ChatGoogleGenerativeAI
            llm = ChatGoogleGenerativeAI(model="gemini-1.5-pro", temperature=0.3)
        elif provider == "openai":
            from langchain_openai import ChatOpenAI
            if not os.environ.get("OPENAI_API_KEY"):
                st.error("OPENAI_API_KEY not found in .env. Please add it.")
                return None
            llm = ChatOpenAI(model_name="gpt-3.5-turbo", temperature=0.3)
        else:
            from langchain_community.llms import Ollama
            llm = Ollama(model="llama3")

        embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

        if not os.path.exists(CHROMA_PERSIST_DIR):
            st.error("Vector database not found. Please run `python ingest.py` first.")
            return None
        
        vector_store = Chroma(persist_directory=CHROMA_PERSIST_DIR, embedding_function=embeddings)

        template = """Use the following pieces of context to answer the user's question. 
If you don't know the answer based on the context, just say that you don't know, don't try to make up an answer.
Keep your answer clear and concise, as it is for a university CRM.

Context:
{context}

Question: {question}

Helpful Answer:"""

        class RAGChain:
            def __init__(self, llm, vector_store, template):
                self.llm = llm
                self.vector_store = vector_store
                self.template = template

            def invoke(self, query_dict):
                query = query_dict.get("query", "")
                docs = self.vector_store.similarity_search(query, k=5)
                context = "\n\n".join([doc.page_content for doc in docs])
                prompt = self.template.format(context=context, question=query)
                answer = self.llm.invoke(prompt)
                return {"result": str(answer), "source_documents": docs}

        return RAGChain(llm, vector_store, template)

    except Exception as e:
        st.error(f"Error initializing RAG chain: {e}")
        import traceback
        st.error(traceback.format_exc())
        return None

# UI Implementation
st.title("🎓 FSB University Assistant")
st.markdown("Ask any question about syllabus, procedures, or administrative forms.")

qa_chain = init_rag_chain()

# Initialize chat history
if "messages" not in st.session_state:
    st.session_state.messages = []

# Display chat history
for message in st.session_state.messages:
    with st.chat_message(message["role"]):
        st.markdown(message["content"])

# User Input
if prompt := st.chat_input("Ask a question..."):
    # Display user message
    st.chat_message("user").markdown(prompt)
    st.session_state.messages.append({"role": "user", "content": prompt})

    if qa_chain:
        with st.spinner("Searching knowledge base..."):
            try:
                # Get the answer from the RAG chain
                res = qa_chain.invoke({"query": prompt})
                answer = res['result']
                source_docs = res.get('source_documents', [])
                
                # Format the response
                formatted_response = answer
                
                if source_docs:
                    formatted_response += "\n\n**Sources:**\n"
                    sources_added = set()
                    for doc in source_docs:
                        source = doc.metadata.get("source", "Unknown")
                        if source not in sources_added:
                            formatted_response += f"- `{os.path.basename(source)}`\n"
                            sources_added.add(source)

                # Display assistant message
                with st.chat_message("assistant"):
                    st.markdown(formatted_response)
                
                # Save to history
                st.session_state.messages.append({"role": "assistant", "content": formatted_response})
                
            except Exception as e:
                st.error(f"Error generating answer: {e}")
                import traceback
                st.error(traceback.format_exc())
    else:
        st.error("System is not properly initialized. Please check API keys and run ingestion.")
