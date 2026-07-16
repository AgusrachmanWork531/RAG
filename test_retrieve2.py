import sys
from app.rag.retriever import retrieve_context

try:
    print(retrieve_context('apa itu lorem ipsum?', 3))
except Exception as e:
    import traceback
    traceback.print_exc()
