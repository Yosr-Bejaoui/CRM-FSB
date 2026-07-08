import os
import argparse
from dotenv import load_dotenv

# Load environment variables (API keys)
load_dotenv()

from langchain_community.document_loaders import PyPDFLoader
from langchain_core.documents import Document
from pypdf import PdfReader
import glob
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_chroma import Chroma
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_openai import OpenAIEmbeddings

PDF_DIRECTORY = "data/pdfs"
CHROMA_PERSIST_DIR = "chroma_db"

def main():
    parser = argparse.ArgumentParser(description="Ingest PDFs into ChromaDB for RAG.")
    parser.add_argument("--provider", type=str, choices=["gemini", "openai", "groq", "local"], default="local",
                        help="The embedding provider to use. Default is 'local' (HuggingFace) - no API key needed. Use 'groq', 'gemini', or 'openai' for cloud-based embeddings.")
    args = parser.parse_args()

    print(f"Loading PDFs from {PDF_DIRECTORY}...")
    documents = []
    pdf_files = glob.glob(os.path.join(PDF_DIRECTORY, "*.pdf"))
    if not pdf_files:
        print(f"No PDF files found in {PDF_DIRECTORY}. Skipping ingestion.")
        return
    
    for pdf_file in pdf_files:
        try:
            loader = PyPDFLoader(pdf_file)
            docs = loader.load()
            documents.extend(docs)
        except Exception as e:
            print(f"Warning: PyPDFLoader failed for {pdf_file} - {e}")
            try:
                reader = PdfReader(pdf_file)
                text = []
                for page in reader.pages:
                    try:
                        text.append(page.extract_text() or "")
                    except Exception as page_err:
                        print(f"Warning: Page extraction failed in {pdf_file} - {page_err}")
                        continue
                page_text = "\n\n".join(text).strip()
                if page_text:
                    documents.append(Document(page_content=page_text, metadata={"source": pdf_file}))
                else:
                    print(f"Warning: Extracted empty text from {pdf_file} using PdfReader.")
            except Exception as pdf_err:
                print(f"Warning: Fallback PdfReader failed for {pdf_file} - {pdf_err}")
                print(f"Skipping unreadable PDF: {pdf_file}")
    print(f"Loaded {len(documents)} document pages from {len(pdf_files)} files.")

    print("Splitting text into chunks...")
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        length_function=len,
        is_separator_regex=False,
    )
    chunks = text_splitter.split_documents(documents)
    print(f"Created {len(chunks)} text chunks.")

    print(f"Initializing embedding model ({args.provider})...")
    if args.provider == "gemini":
        if not os.environ.get("GOOGLE_API_KEY"):
            print("ERROR: GOOGLE_API_KEY not found in .env. Please add it.")
            return
        embeddings = GoogleGenerativeAIEmbeddings(model="models/embedding-001")
    elif args.provider == "openai":
        if not os.environ.get("OPENAI_API_KEY"):
            print("ERROR: OPENAI_API_KEY not found in .env. Please add it.")
            return
        embeddings = OpenAIEmbeddings()
    elif args.provider == "groq":
        # Groq doesn't have native embeddings; use Gemini embeddings instead
        if not os.environ.get("GOOGLE_API_KEY"):
            print("ERROR: For Groq LLM, we use Gemini embeddings. Please add GOOGLE_API_KEY to .env.")
            return
        print("Using Google Gemini embeddings (Groq will be used for the LLM only)")
        embeddings = GoogleGenerativeAIEmbeddings(model="models/embedding-001")
    else: # local
        print("Using HuggingFace local embeddings (all-MiniLM-L6-v2)... this may download a model.")
        embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

    print("Saving to vector database...")
    # Create or update Chroma vector store
    vector_store = Chroma.from_documents(
        documents=chunks, 
        embedding=embeddings, 
        persist_directory=CHROMA_PERSIST_DIR
    )
    
    print(f"Successfully saved {len(chunks)} chunks to {CHROMA_PERSIST_DIR}.")

if __name__ == "__main__":
    main()
