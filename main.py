from __future__ import annotations

import json
import sqlite3
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent
import os

DB_PATH = Path(
    os.environ.get(
        "DATABASE_PATH",
        str(BASE_DIR / "studycore.db")
    )
)
ADMIN_USERNAME = "Jino"
ADMIN_PASSWORD = "jino123"
def connect():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with connect() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS students (
                id INTEGER PRIMARY KEY,
                name TEXT NOT NULL DEFAULT '',
                department TEXT NOT NULL DEFAULT '',
                data_json TEXT NOT NULL
            )
        """)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS staff (
                id INTEGER PRIMARY KEY,
                name TEXT NOT NULL DEFAULT '',
                department TEXT NOT NULL DEFAULT '',
                username TEXT NOT NULL UNIQUE,
                data_json TEXT NOT NULL
            )
        """)

def read_records(table: str) -> list[dict[str, Any]]:
    if table not in {"students", "staff"}:
        raise ValueError("Invalid table")
    with connect() as conn:
        rows = conn.execute(f"SELECT data_json FROM {table} ORDER BY id").fetchall()
    return [json.loads(row["data_json"]) for row in rows]

def replace_records(table: str, records: list[dict[str, Any]]):
    if table not in {"students", "staff"}:
        raise ValueError("Invalid table")
    seen_ids, seen_usernames = set(), set()
    with connect() as conn:
        try:
            for item in records:
                if not isinstance(item, dict):
                    raise HTTPException(status_code=422, detail="Each record must be an object.")
                try:
                    record_id = int(item.get("id"))
                except (TypeError, ValueError):
                    raise HTTPException(status_code=422, detail="Each record needs a numeric id.")
                if record_id in seen_ids:
                    raise HTTPException(status_code=422, detail="Duplicate record id.")
                seen_ids.add(record_id)
                name = str(item.get("name", "")).strip()
                department = str(item.get("department", "")).strip()
                payload = json.dumps(item, ensure_ascii=False)
                if table == "students":
                    conn.execute(
                        "INSERT INTO students(id,name,department,data_json) VALUES(?,?,?,?) "
                        "ON CONFLICT(id) DO UPDATE SET name=excluded.name, department=excluded.department, data_json=excluded.data_json",
                        (record_id, name, department, payload)
                    )
                else:
                    username = str(item.get("username", "")).strip()
                    if not username:
                        raise HTTPException(status_code=422, detail="Staff username is required.")
                    if username in seen_usernames:
                        raise HTTPException(status_code=409, detail="Duplicate staff username.")
                    seen_usernames.add(username)
                    conn.execute(
                        "INSERT INTO staff(id,name,department,username,data_json) VALUES(?,?,?,?,?) "
                        "ON CONFLICT(id) DO UPDATE SET name=excluded.name, department=excluded.department, username=excluded.username, data_json=excluded.data_json",
                        (record_id, name, department, username, payload)
                    )
            ids = list(seen_ids)
            if ids:
                placeholders = ",".join("?" for _ in ids)
                conn.execute(f"DELETE FROM {table} WHERE id NOT IN ({placeholders})", ids)
            else:
                conn.execute(f"DELETE FROM {table}")
        except sqlite3.IntegrityError as exc:
            raise HTTPException(status_code=409, detail="A staff username is already in use.") from exc

@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield

app = FastAPI(title="StudyCore API", version="1.0.0", lifespan=lifespan)

class LoginRequest(BaseModel):
    role: str
    username: str
    password: str

class DataBundle(BaseModel):
    students: list[dict[str, Any]] = []
    staff: list[dict[str, Any]] = []

@app.get("/api/health")
def health():
    return {"status": "ok", "database": str(DB_PATH.name)}

@app.post("/api/auth/login")
def login(body: LoginRequest):
    if body.role == "admin":
        if body.username == ADMIN_USERNAME and body.password == ADMIN_PASSWORD:
            return {"role": "admin", "username": body.username}
        raise HTTPException(status_code=401, detail="Invalid Admin username or password.")
    if body.role == "staff":
        staff_list = read_records("staff")
        member = next((s for s in staff_list if s.get("username") == body.username
                       and s.get("password") == body.password), None)
        if not member:
            raise HTTPException(status_code=401, detail="Invalid Staff username or password.")
        safe_member = {k: v for k, v in member.items() if k != "password"}
        return {"role": "staff", "staff": safe_member}
    raise HTTPException(status_code=400, detail="Select Admin or Staff.")

@app.get("/api/students")
def get_students():
    return read_records("students")

@app.put("/api/students")
def put_students(records: list[dict[str, Any]]):
    replace_records("students", records)
    return {"saved": len(records)}

@app.get("/api/staff")
def get_staff():
    return read_records("staff")

@app.put("/api/staff")
def put_staff(records: list[dict[str, Any]]):
    replace_records("staff", records)
    return {"saved": len(records)}

@app.get("/api/data")
def get_data():
    return {"students": read_records("students"), "staff": read_records("staff")}

@app.put("/api/data")
def put_data(bundle: DataBundle):
    replace_records("students", bundle.students)
    replace_records("staff", bundle.staff)
    return {"students_saved": len(bundle.students), "staff_saved": len(bundle.staff)}

@app.get("/")
def home():
    return RedirectResponse(url="/HTML/index.html")

# Serve the existing frontend through FastAPI so relative API requests and pages
# use the same origin. API routes are registered before static mounts.
for folder in ("HTML", "CSS", "JS", "IMAGES"):
    path = BASE_DIR / folder
    if path.exists():
        app.mount(f"/{folder}", StaticFiles(directory=path), name=folder.lower())
