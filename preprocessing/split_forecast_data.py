import pandas as pd
from pathlib import Path


# ============================================================
# 1. FILE PATHS
# ============================================================

INPUT_FILE = Path(
    "data/processed/forecast_features.csv"
)

TRAIN_FILE = Path(
    "data/processed/forecast_train.csv"
)

VALIDATION_FILE = Path(
    "data/processed/forecast_validation.csv"
)

TEST_FILE = Path(
    "data/processed/forecast_test.csv"
)


# ============================================================
# 2. LOAD FORECASTING DATA
# ============================================================

print("\nLoading forecasting feature dataset...")

df = pd.read_csv(INPUT_FILE)

print("Dataset shape:", df.shape)


# ============================================================
# 3. SORT CHRONOLOGICALLY
# ============================================================

df = df.sort_values(
    ["country", "year"]
).reset_index(drop=True)


# ============================================================
# 4. TIME-BASED SPLIT
# ============================================================

# We never randomly shuffle the years.
#
# Training:
#     Historical years up to 2022
#
# Validation:
#     2023
#
# Testing:
#     2024
#
# This allows us to simulate real forecasting:
#
# Past → predict future.

train_df = df[
    df["year"] <= 2022
].copy()

validation_df = df[
    df["year"] == 2023
].copy()

test_df = df[
    df["year"] == 2024
].copy()


# ============================================================
# 5. DISPLAY SPLIT INFORMATION
# ============================================================

print("\n--- FORECASTING DATA SPLIT ---")

print("\nTraining:")
print(
    "Years:",
    train_df["year"].min(),
    "to",
    train_df["year"].max()
)
print("Rows:", len(train_df))
print("Countries:", train_df["country"].nunique())


print("\nValidation:")
print("Year:", validation_df["year"].unique())
print("Rows:", len(validation_df))
print("Countries:", validation_df["country"].nunique())


print("\nTesting:")
print("Year:", test_df["year"].unique())
print("Rows:", len(test_df))
print("Countries:", test_df["country"].nunique())


# ============================================================
# 6. SAVE SPLITS
# ============================================================

TRAIN_FILE.parent.mkdir(
    parents=True,
    exist_ok=True
)

train_df.to_csv(
    TRAIN_FILE,
    index=False
)

validation_df.to_csv(
    VALIDATION_FILE,
    index=False
)

test_df.to_csv(
    TEST_FILE,
    index=False
)


# ============================================================
# 7. CONFIRMATION
# ============================================================

print("\n--- FILES CREATED ---")

print("Training:", TRAIN_FILE)
print("Validation:", VALIDATION_FILE)
print("Testing:", TEST_FILE)

print("\nForecasting data preparation completed successfully.")