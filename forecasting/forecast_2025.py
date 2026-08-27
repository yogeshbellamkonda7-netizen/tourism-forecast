import pandas as pd
import numpy as np
import joblib

from pathlib import Path


# ============================================================
# 1. FILE PATHS
# ============================================================

# Historical cleaned arrivals
INPUT_FILE = Path(
    "data/processed/clean_arrivals.csv"
)

MODEL_FILE = Path(
    "models/final_arrival_model.pkl"
)

PREPROCESSOR_FILE = Path(
    "models/final_arrival_preprocessor.pkl"
)

# Output file containing the 2025 forecasts
OUTPUT_FILE = Path(
    "data/processed/forecast_2025.csv"
)


# ============================================================
# 2. LOAD HISTORICAL DATA
# ============================================================

print("\nLoading historical arrival data...")

df = pd.read_csv(INPUT_FILE)

print("Dataset shape:", df.shape)


# ============================================================
# 3. SORT DATA
# ============================================================

# We need the years in chronological order for each country.

df = df.sort_values(
    ["country", "year"]
).reset_index(drop=True)


# ============================================================
# 4. LOAD TRAINED MODEL AND PREPROCESSOR
# ============================================================

print("\nLoading trained Random Forest model...")

model = joblib.load(
    MODEL_FILE
)

preprocessor = joblib.load(
    PREPROCESSOR_FILE
)

print("Model and preprocessor loaded successfully.")


# ============================================================
# 5. PREPARE 2025 INPUT DATA
# ============================================================

# For forecasting 2025, we need the previous three years:
#
# lag_1 = 2024 arrivals
# lag_2 = 2023 arrivals
# lag_3 = 2022 arrivals
#
# These are known historical values.
#
# We create one forecasting row for every country.

forecast_rows = []


countries = df["country"].unique()


for country in countries:

    # --------------------------------------------------------
    # Get this country's historical data
    # --------------------------------------------------------

    country_data = df[
        df["country"] == country
    ].sort_values("year")


    # --------------------------------------------------------
    # Get required historical years
    # --------------------------------------------------------

    arrivals_2022 = country_data.loc[
        country_data["year"] == 2022,
        "tourist_arrivals"
    ]

    arrivals_2023 = country_data.loc[
        country_data["year"] == 2023,
        "tourist_arrivals"
    ]

    arrivals_2024 = country_data.loc[
        country_data["year"] == 2024,
        "tourist_arrivals"
    ]


    # --------------------------------------------------------
    # Check that all required years exist
    # --------------------------------------------------------

    if (
        arrivals_2022.empty
        or arrivals_2023.empty
        or arrivals_2024.empty
    ):

        print(
            f"Skipping {country}: "
            "missing 2022, 2023 or 2024 data."
        )

        continue


    # --------------------------------------------------------
    # Create the 2025 forecasting row
    # --------------------------------------------------------

    forecast_rows.append({

        "country": country,

        "year": 2025,

        # Previous year
        "lag_1": arrivals_2024.iloc[0],

        # Two years earlier
        "lag_2": arrivals_2023.iloc[0],

        # Three years earlier
        "lag_3": arrivals_2022.iloc[0]
    })


# Convert the list into a DataFrame.

forecast_df = pd.DataFrame(
    forecast_rows
)


# ============================================================
# 6. CHECK FORECAST INPUT DATA
# ============================================================

print("\n--- 2025 FORECAST INPUTS ---")

print(
    forecast_df.head(10).to_string(
        index=False
    )
)

print(
    "\nCountries prepared:",
    len(forecast_df)
)


# ============================================================
# 7. DEFINE MODEL FEATURES
# ============================================================

FEATURES = [
    "country",
    "year",
    "lag_1",
    "lag_2",
    "lag_3"
]


X_forecast = forecast_df[
    FEATURES
]


# ============================================================
# 8. APPLY THE SAME PREPROCESSING
# ============================================================

# IMPORTANT:
#
# We DO NOT fit the preprocessor again.
#
# We use the preprocessor that was already fitted during
# model training.

X_forecast_processed = preprocessor.transform(
    X_forecast
)


# ============================================================
# 9. GENERATE 2025 FORECAST
# ============================================================

print("\nGenerating 2025 tourist-arrival forecasts...")

predictions = model.predict(
    X_forecast_processed
)


# Prevent any negative prediction caused by model behaviour.

predictions = np.maximum(
    predictions,
    0
)


# Add predictions to the forecast DataFrame.

forecast_df["predicted_arrivals"] = predictions


# ============================================================
# 10. ROUND FORECAST VALUES
# ============================================================

forecast_df["predicted_arrivals"] = (
    forecast_df["predicted_arrivals"]
    .round()
    .astype(int)
)


# ============================================================
# 11. DISPLAY FINAL FORECASTS
# ============================================================

print("\n" + "=" * 70)
print("2025 TOURIST ARRIVAL FORECAST")
print("=" * 70)

print(
    forecast_df[
        [
            "country",
            "year",
            "predicted_arrivals"
        ]
    ].to_string(index=False)
)


# ============================================================
# 12. SAVE FORECAST
# ============================================================

OUTPUT_FILE.parent.mkdir(
    parents=True,
    exist_ok=True
)

forecast_df.to_csv(
    OUTPUT_FILE,
    index=False
)


# ============================================================
# 13. FINAL MESSAGE
# ============================================================

print("\n2025 forecast saved to:")

print(
    OUTPUT_FILE
)

print(
    "\nForecasting completed successfully."
)