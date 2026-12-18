// Frontend validation. The backend repeats these rules, so never rely on this alone.
const NUMBER = /^-?\d+(\.\d+)?$/;

export function validateForm(f) {
  const errors = {};

  const lump = f.lump.trim() === "" ? 0 : null;
  let lumpValue = lump;
  if (lump === null) {
    if (!NUMBER.test(f.lump.trim())) errors.lump = "Enter a number, like 100000.";
    else if (Number(f.lump) < 0) errors.lump = "Cannot be negative.";
    else lumpValue = Number(f.lump);
  }

  let monthlyValue = null;
  if (!NUMBER.test(f.monthly.trim())) errors.monthly = "Enter a number, like 5000.";
  else if (Number(f.monthly) < 0) errors.monthly = "Cannot be negative.";
  else monthlyValue = Number(f.monthly);

  if (!/^-?\d+$/.test(f.years.trim())) errors.years = "Enter a whole number of years.";
  else if (Number(f.years) < 1 || Number(f.years) > 60) errors.years = "Must be between 1 and 60.";

  if (!NUMBER.test(f.rate.trim())) errors.rate = "Enter a number, like 7.";
  else if (Number(f.rate) < 0 || Number(f.rate) > 100) errors.rate = "Must be between 0 and 100.";

  if (!errors.lump && !errors.monthly && lumpValue + monthlyValue <= 0) {
    errors.monthly = "Enter a monthly amount or an initial lump sum above 0.";
  }
  return errors;
}

export function toPayload(f) {
  return {
    lump_sum: f.lump.trim() === "" ? 0 : Number(f.lump),
    monthly_amount: Number(f.monthly),
    years: Number(f.years),
    annual_return: Number(f.rate),
  };
}
