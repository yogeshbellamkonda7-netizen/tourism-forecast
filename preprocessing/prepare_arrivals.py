import pandas as pd
from pathlib import Path


# ============================================================
# 1. FILE PATHS
# ============================================================

# Original OWID tourism-arrivals dataset
INPUT_FILE = Path("data/raw/international-tourist-trips.csv")

# Clean dataset that will be used for model training
OUTPUT_FILE = Path("data/processed/clean_arrivals.csv")


# ============================================================
# 2. LOAD DATASET
# ============================================================

print("\nLoading tourism arrivals dataset...")

df = pd.read_csv(INPUT_FILE)

print(f"Original dataset shape: {df.shape}")


# ============================================================
# 3. KEEP ONLY REQUIRED COLUMNS
# ============================================================

# We only need the country, year and tourist-arrival value.
# The region is not required for our forecasting model.

df = df[
    [
        "Entity",
        "Code",
        "Year",
        "Arrivals of tourists from abroad"
    ]
].copy()


# Rename columns to simpler names for the project.

df = df.rename(
    columns={
        "Entity": "country",
        "Code": "country_code",
        "Year": "year",
        "Arrivals of tourists from abroad": "tourist_arrivals"
    }
)


# ============================================================
# 4. CONVERT VALUES TO NUMERIC FORMAT
# ============================================================

# Make sure year and tourist arrivals are numerical values.
# Invalid values are converted to NaN so they can be handled.

df["year"] = pd.to_numeric(
    df["year"],
    errors="coerce"
)

df["tourist_arrivals"] = pd.to_numeric(
    df["tourist_arrivals"],
    errors="coerce"
)


# ============================================================
# 5. REMOVE MISSING ARRIVAL VALUES
# ============================================================

# A missing arrival value cannot be used as an observation
# in our time-series forecasting model.

df = df.dropna(
    subset=["country", "year", "tourist_arrivals"]
).copy()


# ============================================================
# 6. REMOVE DUPLICATE COUNTRY-YEAR RECORDS
# ============================================================

# Each country should have only one arrival value per year.

df = df.drop_duplicates(
    subset=["country", "year"]
).copy()


# ============================================================
# 7. SORT CHRONOLOGICALLY
# ============================================================

# Time-series data must be ordered by country and then year.

df = df.sort_values(
    ["country", "year"]
).reset_index(drop=True)


# ============================================================
# 8. FIND COUNTRIES WITH CONTINUOUS 2019–2024 DATA
# ============================================================

# These are the six years we need:
# 2019, 2020, 2021, 2022, 2023 and 2024.
#
# A country is selected only if it has an arrival value
# for EVERY one of these years.

required_years = set(range(2019, 2025))

eligible_countries = []

for country, group in df.groupby("country"):

    available_years = set(
        group["year"].astype(int)
    )

    # Check whether all required years exist.
    if required_years.issubset(available_years):
        eligible_countries.append(country)


# ============================================================
# 9. KEEP ONLY ELIGIBLE COUNTRIES
# ============================================================

df = df[
    df["country"].isin(eligible_countries)
].copy()


# ============================================================
# 10. KEEP ONLY 2014–2024
# ============================================================

# We only need the six years required for our current
# forecasting experiment.

df = df[
    df["year"].between(2014, 2024)
].copy()


# Sort again after filtering.

df = df.sort_values(
    ["country", "year"]
).reset_index(drop=True)


# ============================================================
# 11. DISPLAY PREPROCESSING RESULTS
# ============================================================

print("\n--- PREPROCESSING RESULTS ---")

print(
    f"Countries with continuous 2019–2024 data: "
    f"{len(eligible_countries)}"
)

print("\nEligible countries:")

for country in eligible_countries:
    print(f" - {country}")


print("\nYear coverage:")
print(
    df.groupby("country")["year"]
    .agg(["min", "max", "count"])
    .to_string()
)


print("\nMissing values:")
print(df.isnull().sum())


print("\nFinal dataset shape:")
print(df.shape)


# ============================================================
# 12. CREATE OUTPUT DIRECTORY
# ============================================================

# Create data/processed if it doesn't already exist.

OUTPUT_FILE.parent.mkdir(
    parents=True,
    exist_ok=True
)


# ============================================================
# 13. SAVE CLEAN DATASET
# ============================================================

df.to_csv(
    OUTPUT_FILE,
    index=False
)

print("\nClean dataset saved to:")
print(OUTPUT_FILE)