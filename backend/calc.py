#for calculating

def calculator(initial_lump_sum,monthly_investment_amount,
               years,expected_annual_return):
    yearly = []
    balance = initial_lump_sum
    # อัตราดอกเบิ้ยต่อเดือน
    r = expected_annual_return / 100 / 12
    for year in range(1,years+1): #year = 12 i = 0,1,....,11 : i+1 = 1,2,...,12
        #Monthly
        for month in range(1,13):
            # มูลค่าพอร์ตแต่ละเดือน (Core)
            balance = balance * (1 + r) + monthly_investment_amount

        #Yearly
        principal = initial_lump_sum + monthly_investment_amount * 12 * year
        profit = balance - principal
        yearly.append({"year": year,"principal": principal,"profit": profit,"balance": balance}) #value = balance


    # เงินต้นรวมและกำไร
    total_principal = initial_lump_sum + monthly_investment_amount * 12 * years

    total_value = balance
    # ข้อมูลรายปี สำหรับกราฟ/ตาราง
    compound_profit = total_value - total_principal

    return {"total_principal": total_principal,
            "compound_profit": compound_profit,
            "total_value": total_value,
            "yearly": yearly}






