import httpx
try:
    resp = httpx.post('http://localhost:8000/retrieve', json={'question': 'apa itu lorem ipsum?', 'top_k': 3})
    print(resp.status_code)
    print(resp.text)
except Exception as e:
    print('Failed:', e)
