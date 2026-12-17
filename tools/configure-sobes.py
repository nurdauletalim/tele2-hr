"""Read the hackathon DOCX locally. Only the selected HR login is saved."""
import argparse
import json
import os
import re
import tempfile
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path


def extract(path):
    with zipfile.ZipFile(path) as doc:
        if doc.getinfo("word/document.xml").file_size > 8 * 1024**2:
            raise ValueError()
        root = ET.fromstring(doc.read("word/document.xml"))
    ns = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
    accounts = []
    phone = None
    for p in root.iter(ns + "p"):
        text = "".join(el.text or "" for el in p.iter(ns + "t")).strip()
        if text.startswith("Логин:"):
            phone = text.split(":", 1)[1].strip()
        elif phone and text.startswith("Пароль:"):
            password = text.split(":", 1)[1].strip()
            if re.fullmatch(r"\+7[\d ()-]+", phone) and password:
                accounts.append(dict(phone=phone, password=password))
            phone = None
    return accounts


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("docx", type=Path)
    parser.add_argument("--account", type=int, choices=(1, 2), default=2)
    args = parser.parse_args()
    try:
        credentials = extract(args.docx)[args.account - 1]
    except (ValueError, IndexError, OSError, KeyError, ET.ParseError, zipfile.BadZipFile):
        parser.error("Проверь документ Sobes и номер тестового профиля.")
    folder = Path(__file__).resolve().parents[1] / ".secrets"
    folder.mkdir(mode=0o700, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode="w", dir=folder, delete=False) as out:
        json.dump(credentials, out, ensure_ascii=False)
    os.replace(out.name, folder / "sobes.json")
    print("Локальный доступ Sobes подготовлен.")


if __name__ == "__main__":
    main()
