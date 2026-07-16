#!/bin/bash
set -e

# Load .env variables jika file .env ada
if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
fi

# Gunakan variable environment, atau fallback ke default
LLM_MODEL=${OLLAMA_LLM_MODEL:-"qwen2.5:7b"}
EMBED_MODEL=${OLLAMA_EMBED_MODEL:-"nomic-embed-text"}
if [ -z "$FRONTEND_PORT" ]; then
    FRONTEND_PORT=3000
fi

echo "=== Memulai Setup Local RAG ==="

# 1. Cek Python Virtual Environment
if [ ! -d "venv" ]; then
    echo "[-] Virtual environment 'venv' tidak ditemukan. Membuat baru..."
    python3 -m venv venv
fi

echo "[-] Mengaktifkan virtual environment..."
source venv/bin/activate

# 2. Install dependencies
echo "[-] Mengecek dan menginstall dependencies..."
pip install -r requirements.txt -q

# 3. Cek Service Ollama
echo "[-] Mengecek status Ollama..."
if curl -s http://localhost:11434/ > /dev/null; then
    echo "[✓] Ollama sudah berjalan."
else
    echo "[-] Ollama belum berjalan. Memulai 'ollama serve' di latar belakang..."
    ollama serve > /dev/null 2>&1 &
    
    echo "[-] Menunggu Ollama merespon..."
    # Looping tunggu sampai port merespon
    while ! curl -s http://localhost:11434/ > /dev/null; do
        sleep 1
    done
    echo "[✓] Ollama berhasil dijalankan."
fi

# 4. Cek dan Pull Model LLM & Embedding
check_and_pull_model() {
    MODEL_NAME=$1
    # Cek apakah model ada di daftar list
    if ollama list | awk '{print $1}' | grep -q "^${MODEL_NAME}$"; then
        echo "[✓] Model '$MODEL_NAME' sudah tersedia."
    else
        echo "[-] Model '$MODEL_NAME' belum ada. Memulai unduhan (mohon tunggu, mungkin memakan waktu lama)..."
        ollama pull "$MODEL_NAME"
    fi
}

echo "[-] Mengecek ketersediaan Model AI lokal..."
check_and_pull_model "$LLM_MODEL"
check_and_pull_model "$EMBED_MODEL"

# 5. Jalankan Qdrant menggunakan Docker
echo "[-] Menjalankan service Qdrant via Docker..."
sudo docker compose up -d qdrant

# 6. Jalankan frontend Next.js
FRONTEND_PID=""
FRONTEND_URL="http://localhost:${FRONTEND_PORT}/"
if [ -d "frontend" ]; then
    echo "[-] Mengecek frontend Next.js..."

    if curl -fsS --max-time 3 "$FRONTEND_URL" > /dev/null 2>&1; then
        echo "[OK] Frontend sudah berjalan di http://localhost:${FRONTEND_PORT}."
    else
        if ss -ltn 2>/dev/null | grep -q ":${FRONTEND_PORT} "; then
            echo "[!] Port frontend ${FRONTEND_PORT} sedang dipakai, tetapi tidak merespon dalam 3 detik."
            echo "[!] Hentikan proses lama di port tersebut, lalu jalankan ulang ./run.sh."
            echo "[!] Cek proses: ss -ltnp | grep :${FRONTEND_PORT}"
            exit 1
        fi

        echo "[-] Menyiapkan dependencies frontend..."
        (
            cd frontend
            if [ ! -d "node_modules" ]; then
                npm install
            fi
        )

        echo "[-] Menjalankan frontend di http://localhost:${FRONTEND_PORT}..."
        rm -f /tmp/rag-frontend.log
        (
            cd frontend
            npm run dev -- --hostname 0.0.0.0 --port "$FRONTEND_PORT"
        ) > /tmp/rag-frontend.log 2>&1 &
        FRONTEND_PID=$!

        echo "[-] Menunggu frontend merespon..."
        FRONTEND_READY=0
        for _ in $(seq 1 60); do
            if curl -fsS --max-time 2 "$FRONTEND_URL" > /dev/null 2>&1; then
                FRONTEND_READY=1
                break
            fi
            if ! kill -0 "$FRONTEND_PID" 2>/dev/null; then
                echo "[!] Frontend gagal dijalankan. Cek log: /tmp/rag-frontend.log"
                exit 1
            fi
            sleep 1
        done

        if [ "$FRONTEND_READY" != "1" ]; then
            echo "[!] Frontend belum merespon setelah 60 detik. Cek log: /tmp/rag-frontend.log"
            exit 1
        fi

        echo "[OK] Frontend berhasil dijalankan."
    fi
else
    echo "[!] Folder frontend tidak ditemukan. Melewati frontend."
fi

# Setup cleanup function untuk menghentikan container ketika script dimatikan (Ctrl+C)
cleanup() {
    echo ""
    if [ -n "$FRONTEND_PID" ] && kill -0 "$FRONTEND_PID" 2>/dev/null; then
        echo "[-] Menghentikan frontend Next.js..."
        kill "$FRONTEND_PID" 2>/dev/null || true
    fi
    echo "[-] Menghentikan service Qdrant..."
    sudo docker compose stop qdrant
    echo "[✓] Local RAG API berhasil dihentikan."
}
trap cleanup EXIT

# 7. Jalankan aplikasi FastAPI
echo "========================================="
echo "   Menjalankan Local RAG API (FastAPI)   "
echo "   Swagger UI: http://localhost:8000/docs"
echo "   Health URL: http://localhost:8000/health"
echo "   Frontend:   http://localhost:${FRONTEND_PORT}"
echo "========================================="
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
