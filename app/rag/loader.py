import io
import os
import warnings

import fitz  # PyMuPDF

from app.config import settings

SUPPORTED_EXTENSIONS = {'.pdf', '.txt', '.md'}


def _clean_text(text: str | None) -> str:
    return (text or '').strip()


def _safe_pdf_metadata(reader) -> dict:
    metadata = reader.metadata or {}

    def pick(attr: str, key: str) -> str:
        value = getattr(metadata, attr, None)
        if value is None and hasattr(metadata, 'get'):
            value = metadata.get(key)
        return str(value).strip() if value else ''

    return {
        'pdf_title': pick('title', '/Title'),
        'pdf_author': pick('author', '/Author'),
        'pdf_subject': pick('subject', '/Subject'),
        'pdf_creator': pick('creator', '/Creator'),
        'pdf_producer': pick('producer', '/Producer'),
    }


def _extract_pypdf_pages(file_path: str) -> tuple[list[str], dict, int]:
    from pypdf import PdfReader

    reader = PdfReader(file_path)
    page_texts = [_clean_text(page.extract_text()) for page in reader.pages]
    page_count = len(reader.pages)
    return page_texts, _safe_pdf_metadata(reader), page_count


def _extract_ocr_text(file_path: str, page_index: int) -> str:
    from PIL import Image
    import pytesseract

    with fitz.open(file_path) as pdf:
        page = pdf[page_index]
        pixmap = page.get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False)
        image = Image.open(io.BytesIO(pixmap.tobytes('png')))
        return _clean_text(pytesseract.image_to_string(image, lang=settings.pdf_ocr_lang))


def _extract_tables_for_page(file_path: str, page_number: int) -> list[str]:
    if not settings.pdf_table_extraction_enabled:
        return []

    try:
        import camelot
    except Exception as e:
        print(f'[WARN] Camelot tidak tersedia untuk ekstraksi tabel: {e}')
        return []

    tables = []
    for flavor in ('lattice', 'stream'):
        try:
            with warnings.catch_warnings():
                warnings.simplefilter('ignore')
                detected = camelot.read_pdf(file_path, pages=str(page_number), flavor=flavor)
        except Exception as e:
            print(f'[WARN] Camelot {flavor} gagal di halaman {page_number}: {e}')
            continue

        for idx, table in enumerate(detected, start=1):
            dataframe = table.df
            if dataframe.shape[0] < 2 or dataframe.shape[1] < 2:
                continue

            markdown = _clean_text(dataframe.to_markdown(index=False))
            if markdown:
                tables.append(f'[Table page={page_number} index={idx} flavor={flavor}]\n{markdown}')

        if tables:
            break

    return tables


def _load_pdf(file_path: str) -> list[dict]:
    documents = []
    source = os.path.basename(file_path)

    try:
        page_texts, pdf_metadata, page_count = _extract_pypdf_pages(file_path)
    except Exception as e:
        print(f'[WARN] PyPDF gagal membaca PDF {file_path}: {e}')
        return documents

    for page_index, pypdf_text in enumerate(page_texts):
        page_number = page_index + 1
        text_parts = []
        extraction_methods = []
        ocr_used = False

        text = pypdf_text
        if text:
            text_parts.append(text)
            extraction_methods.append('pypdf_text')

        if settings.pdf_ocr_enabled and len(text) < settings.pdf_ocr_min_text_chars:
            try:
                ocr_text = _extract_ocr_text(file_path, page_index)
            except Exception as e:
                print(f'[WARN] OCR gagal di {source} halaman {page_number}: {e}')
                ocr_text = ''

            if ocr_text and ocr_text not in text_parts:
                text_parts.append(ocr_text)
                extraction_methods.append('ocr')
                ocr_used = True

        table_texts = _extract_tables_for_page(file_path, page_number)
        if table_texts:
            text_parts.extend(table_texts)
            extraction_methods.append('camelot_table')

        page_text = '\n\n'.join(part for part in text_parts if part).strip()
        if not page_text:
            continue

        metadata = {
            'source': source,
            'page': page_number,
            'page_count': page_count,
            'file_type': 'pdf',
            'extraction_methods': extraction_methods,
            'ocr_used': ocr_used,
            'table_count': len(table_texts),
            **pdf_metadata,
        }
        documents.append({'text': page_text, 'metadata': metadata})

    return documents


def _load_text(file_path: str, file_type: str) -> list[dict]:
    try:
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            text = f.read().strip()
        if not text:
            return []
        return [{
            'text': text,
            'metadata': {
                'source': os.path.basename(file_path),
                'page': 1,
                'file_type': file_type,
            }
        }]
    except Exception as e:
        print(f'[WARN] Gagal membaca file {file_path}: {e}')
        return []


def load_documents(directory_path: str) -> list[dict]:
    if not os.path.isdir(directory_path):
        raise ValueError(f'Folder {directory_path} tidak ditemukan.')

    all_docs: list[dict] = []
    found_files = 0

    for filename in sorted(os.listdir(directory_path)):
        file_path = os.path.join(directory_path, filename)
        ext = os.path.splitext(filename)[1].lower()

        if not os.path.isfile(file_path) or ext not in SUPPORTED_EXTENSIONS:
            continue

        found_files += 1

        if ext == '.pdf':
            all_docs.extend(_load_pdf(file_path))
        elif ext in ('.txt', '.md'):
            all_docs.extend(_load_text(file_path, ext.lstrip('.')))

    if found_files == 0:
        raise ValueError(
            f'Tidak ada file yang didukung (.pdf, .txt, .md) di folder {directory_path}.'
        )

    return all_docs
