#Test .Py
from calc import calculator

monthly = float(input("monthly: "))

init_lump_sum = float(input("Initial Lump Sum: "))

years = int(input("How many years: "))

expected = float(input("Expected: "))



output = calculator(init_lump_sum, monthly , years, expected)
for k, v in output.items(): # {float,float,list[dict]}
    if k == "yearly":
        print()
        print(k)
        for item in v: #[{year : x, prin: f, proj: f, bal : f}
           for key , val in item.items():
               print(f"{key} : {val:.2f}")
        #print(f"{v:.2f}")
        print()
    else:
        print(f"{k}: {v:.2f}")

