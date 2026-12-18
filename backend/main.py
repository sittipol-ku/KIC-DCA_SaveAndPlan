from fastapi import FastAPI
from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi import FastAPI, HTTPException, Response
from pydantic import BaseModel, Field, field_validator, model_validator
from pydantic import BaseModel, Field
from calc import calculator #currently cal belongs to the same dir import path as filename
from pydantic import model_validator
import db

app = FastAPI()
db.init_db()

class CalcInput(BaseModel):
    lump_sum: float = Field(0, ge=0)
    monthly_amount: float = Field(..., ge=0)
    years: int = Field(..., ge=1, le=60)
    annual_return: float = Field(..., ge=0, le=100)

    # value ถ้าเงินต้น + monthly <= 0
    @model_validator(mode="after")
    def must_invest_something(self):
        if self.lump_sum + self.monthly_amount <= 0:
            raise ValueError("lump_sum or monthly_amount must be greater than 0")
        return self

class PlanCreate(CalcInput):
    name: str

    @field_validator("name")
    @classmethod
    def check_name(cls, v):
        v = v.strip()
        if not 1 <= len(v) <= 100:
            raise ValueError("name must be 1 to 100 characters")
        return v

def fix_yearly(rows):
    return [{"year": r["year"], "principal": round(r["principal"], 2),
             "profit": round(r["profit"], 2), "value": round(r["balance"], 2)} for r in rows]

def shape_results(r):
    return {"total_principal": round(r["total_principal"], 2),
            "compound_profit": round(r["compound_profit"], 2),
            "total_value": round(r["total_value"], 2),
            "yearly_breakdown": fix_yearly(r["yearly"])}

def shape_plan(p):
    return {"id": p["id"], "name": p["name"], "created_at": p["created_at"],
            "inputs": {"lump_sum": p["lump_sum"], "monthly_amount": p["monthly_amount"],
                       "years": p["years"], "annual_return": p["annual_return"]},
            "results": {"total_principal": p["total_principal"],
                        "compound_profit": p["compound_profit"],
                        "total_value": p["total_value"],
                        "yearly_breakdown": fix_yearly(p["yearly_breakdown"])}}

def inputs_of(data):
    return {"lump_sum": data.lump_sum, "monthly_amount": data.monthly_amount,
            "years": data.years, "annual_return": data.annual_return}

@app.post("/api/calculate")        # แทนของเดิม
def calculate(data: CalcInput):
    result = calculator(data.lump_sum, data.monthly_amount, data.years, data.annual_return)
    return {"inputs": inputs_of(data), "results": shape_results(result)}

#value == 0
@app.exception_handler(RequestValidationError)
async def validation_error_handler(request: Request, exc: RequestValidationError):
    errors = []
    for e in exc.errors():
        errors.append({"field": str(e["loc"][-1]), "message": e["msg"]})
    return JSONResponse(status_code=400, content={"detail": errors}) #status_code = 400 ตาม requirement

@app.post("/api/plans", status_code=201)
def create_plan(data: PlanCreate):
    result = calculator(data.lump_sum, data.monthly_amount, data.years, data.annual_return)
    return shape_plan(db.create_plan(data.name, inputs_of(data), result))

@app.get("/api/plans")
def list_plans():
    return db.list_plans()

@app.get("/api/plans/{plan_id}")
def get_plan(plan_id: int):
    plan = db.get_plan(plan_id)
    if plan is None:
        raise HTTPException(status_code=404, detail="Plan not found")
    return shape_plan(plan)

@app.delete("/api/plans/{plan_id}", status_code=204)
def delete_plan(plan_id: int):
    if not db.delete_plan(plan_id):
        raise HTTPException(status_code=404, detail="Plan not found")
    return Response(status_code=204)