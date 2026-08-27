import pandas as pd
from pathlib import Path


# ============================================================
# 1. FILE PATHS
# ============================================================

# Clean dataset created during preprocessing
INPUT_FILE = Path("data/processed/clean_arrivals.csv")

# Output dataset containing lag features
OUTPUT_FILE = Path("data/processed/forecast_features.csv")


# ============================================================
# 2. LOAD CLEAN DATA
# ============================================================

print("\nLoading cleaned arrivals data...")

df = pd.read_csv(INPUT_FILE)

print("Dataset shape:", df.shape)


# ============================================================
# 3. SORT DATA BY COUNTRY AND YEAR
# ============================================================

# This is important for forecasting.
# We need each country's years in chronological order.

df = df.sort_values(
    ["country", "year"]
).reset_index(drop=True)


# ============================================================
# 4. CREATE THREE LAG FEATURES
# ============================================================

# lag_1 = previous year's arrivals
# lag_2 = arrivals from two years ago
# lag_3 = arrivals from three years ago
#
# Example:
#
# To predict 2022:
#
# lag_1 = 2021 arrivals
# lag_2 = 2020 arrivals
# lag_3 = 2019 arrivals
#
# The target remains:
# tourist_arrivals = 2022 arrivals

for lag in range(1, 4):

    df[f"lag_{lag}"] = (
        df.groupby("country")["tourist_arrivals"]
        .shift(lag)
    )


# ============================================================
# 5. REMOVE ROWS WITHOUT THREE YEARS OF HISTORY
# ============================================================

# The first three years of each country don't have
# enough previous years to create all three lag values.
#
# Example:
#
# 2014 → no lag_1, lag_2, lag_3
# 2015 → no lag_2, lag_3
# 2016 → no lag_3
# 2017 → first usable training example
#
# Therefore, those incomplete rows are removed.

df = df.dropna(
    subset=[
        "lag_1",
        "lag_2",
        "lag_3"
    ]
).copy()


# ============================================================
# 6. SORT AGAIN
# ============================================================

df = df.sort_values(
    ["country", "year"]
).reset_index(drop=True)


# ============================================================
# 7. DISPLAY THE RESULT
# ============================================================

print("\n--- FORECASTING FEATURES ---")

print(
    df[
        [
            "country",
            "year",
            "lag_1",
            "lag_2",
            "lag_3",
            "tourist_arrivals"
        ]
    ].head(15).to_string(index=False)
)


# ============================================================
# 8. CHECK FOR MISSING VALUES
# ============================================================

print("\n--- MISSING VALUES ---")

print(
    df[
        [
            "country",
            "year",
            "lag_1",
            "lag_2",
            "lag_3",
            "tourist_arrivals"
        ]
    ].isnull().sum()
)


# ============================================================
# 9. SHOW YEAR COVERAGE
# ============================================================

print("\nYear range after creating lag features:")

print(
    df["year"].min(),
    "to",
    df["year"].max()
)


# ============================================================
# 10. SAVE THE DATASET
# ============================================================

OUTPUT_FILE.parent.mkdir(
    parents=True,
    exist_ok=True
)

df.to_csv(
    OUTPUT_FILE,
    index=False
)

print("\nForecasting feature dataset saved to:")
print(OUTPUT_FILE)

print("\n3-lag feature creation completed successfully.")