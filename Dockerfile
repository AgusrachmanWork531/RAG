# ─── Stage: Runtime ───────────────────────────────────────────────────────────
FROM python:3.11-slim

# Set working directory di dalam container
WORKDIR /app

# Install dependencies sistem untuk PyMuPDF, Camelot, dan OCR Tesseract
RUN apt-get update && apt-get install -y --no-install-recommends \
    libmupdf-dev \
    ghostscript \
    tesseract-ocr \
    tesseract-ocr-ind \
    tesseract-ocr-eng \
    libgl1 \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements dan install terlebih dahulu (cache-friendly)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy seluruh source code ke dalam container
COPY . .

# Buat folder docs/ dan storage/ di dalam container jika belum ada
RUN mkdir -p /app/docs /app/storage

# Expose port FastAPI
EXPOSE 8000

# Perintah untuk menjalankan FastAPI dengan uvicorn
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
