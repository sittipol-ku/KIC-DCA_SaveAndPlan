#database handler
import json
import sqlite3

DB_PATH = "plans.db"

def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row   # ให้อ่านค่าด้วยชื่อ column ได้ เช่น row["name"]
    return conn

def init_db():
    conn = get_conn()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS plans (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            lump_sum REAL NOT NULL,
            monthly_amount REAL NOT NULL,
            years INTEGER NOT NULL,
            annual_return REAL NOT NULL,
            total_principal REAL NOT NULL,
            compound_profit REAL NOT NULL,
            total_value REAL NOT NULL,
            yearly_breakdown TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        )
    """)
    conn.commit()
    conn.close()

def create_plan(name, inputs, results):    # INSERT แล้วคืนแผนที่เพิ่งสร้าง
    conn = get_conn()
    cur = conn.execute(
        """
        INSERT INTO plans (name, lump_sum, monthly_amount, years, annual_return,
                           total_principal, compound_profit, total_value, yearly_breakdown)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            name,
            inputs["lump_sum"],
            inputs["monthly_amount"],
            inputs["years"],
            inputs["annual_return"],
            results["total_principal"],
            results["compound_profit"],
            results["total_value"],
            json.dumps(results["yearly"]),   # list -> ข้อความ JSON
        ),
    )
    new_id = cur.lastrowid
    conn.commit()
    conn.close()
    return get_plan(new_id)

def list_plans():                          # สรุป: id, name, years, total_value
    conn = get_conn()
    rows = conn.execute(
        "SELECT id, name, years, total_value FROM plans ORDER BY id DESC"
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]

def get_plan(plan_id):                     # คืน None ถ้าไม่เจอ
    conn = get_conn()
    row = conn.execute("SELECT * FROM plans WHERE id = ?", (plan_id,)).fetchone()
    conn.close()
    if row is None:
        return None
    plan = dict(row)
    plan["yearly_breakdown"] = json.loads(plan["yearly_breakdown"])   # ข้อความ JSON -> list
    return plan

def delete_plan(plan_id):                  # คืน True/False ว่าลบได้ไหม
    conn = get_conn()
    cur = conn.execute("DELETE FROM plans WHERE id = ?", (plan_id,))
    conn.commit()
    deleted = cur.rowcount > 0  # rowcount = จำนวนแถวที่ถูกลบ ถ้า 0 แปลว่าไม่มี id นี้
    conn.close()
    return deleted