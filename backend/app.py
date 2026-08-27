from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

import pandas as pd
from pathlib import Path


# ============================================================
# 1. CREATE FASTAPI APPLICATION
# ============================================================

app = FastAPI(
    title="TourSight AI - Tourist Arrival Forecast API",
    description="API for tourist arrival forecasting and tourism analytics",
    version="2.0"
)


# ============================================================
# 2. ENABLE CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# 3. FILE PATHS
# ============================================================

FORECAST_FILE = Path(
    "data/processed/forecast_2025.csv"
)

DESTINATIONS_FILE = Path(
    "data/destinations.csv"
)

HISTORY_FILE = Path(
    "data/processed/clean_arrivals.csv"
)

MODEL_COMPARISON_FILE = Path(
    "models/model_comparison.csv"
)


# ============================================================
# 4. CHECK FILES
# ============================================================

for file in [
    FORECAST_FILE,
    DESTINATIONS_FILE,
    HISTORY_FILE,
    MODEL_COMPARISON_FILE
]:

    if not file.exists():

        raise FileNotFoundError(
            f"Required file not found: {file}"
        )


# ============================================================
# 5. LOAD DATA
# ============================================================

forecast_df = pd.read_csv(
    FORECAST_FILE
)

destinations_df = pd.read_csv(
    DESTINATIONS_FILE
)

history_df = pd.read_csv(
    HISTORY_FILE
)

model_df = pd.read_csv(
    MODEL_COMPARISON_FILE
)


# ============================================================
# 6. CLEAN DATA TYPES
# ============================================================

forecast_df["country"] = (
    forecast_df["country"]
    .astype(str)
)

destinations_df["country"] = (
    destinations_df["country"]
    .astype(str)
)

destinations_df["destination"] = (
    destinations_df["destination"]
    .astype(str)
)

history_df["country"] = (
    history_df["country"]
    .astype(str)
)

history_df["year"] = (
    history_df["year"]
    .astype(int)
)

history_df["tourist_arrivals"] = (
    pd.to_numeric(
        history_df["tourist_arrivals"],
        errors="coerce"
    )
)


# ============================================================
# 7. COMPARISON REQUEST MODEL
# ============================================================

class CountryComparison(BaseModel):

    country_a: str
    country_b: str


# ============================================================
# 8. HOME / HEALTH CHECK
# ============================================================

@app.get("/")
def home():

    return {
        "message": "TourSight AI Tourist Arrival Forecast API is running",

        "forecast_year": 2025,

        "countries": int(
            forecast_df["country"].nunique()
        )
    }


# ============================================================
# 9. GET ALL 2025 FORECASTS
# ============================================================

@app.get("/forecast")
def get_all_forecasts():

    data = forecast_df[
        [
            "country",
            "year",
            "predicted_arrivals"
        ]
    ].copy()

    return data.to_dict(
        orient="records"
    )


# ============================================================
# 10. GET FORECAST FOR ONE COUNTRY
# ============================================================

@app.get("/forecast/{country}")
def get_country_forecast(
    country: str
):

    result = forecast_df[
        forecast_df["country"].str.lower()
        == country.lower()
    ]

    if result.empty:

        raise HTTPException(
            status_code=404,
            detail=f"Forecast not found for country: {country}"
        )


    row = result.iloc[0]


    # --------------------------------------------------------
    # Get previous actual year
    # --------------------------------------------------------

    actual_country_name = row["country"]

    previous = history_df[
        (
            history_df["country"].str.lower()
            == actual_country_name.lower()
        )
        &
        (
            history_df["year"] == 2024
        )
    ]


    actual_2024 = None
    change = None
    change_percent = None


    if not previous.empty:

        actual_2024 = float(
            previous.iloc[0]["tourist_arrivals"]
        )

        predicted_2025 = float(
            row["predicted_arrivals"]
        )

        change = (
            predicted_2025
            - actual_2024
        )

        if actual_2024 != 0:

            change_percent = (
                change
                / actual_2024
            ) * 100


    # --------------------------------------------------------
    # Get destinations from destinations.csv
    # --------------------------------------------------------

    destinations = destinations_df[
        destinations_df["country"].str.lower()
        == actual_country_name.lower()
    ]["destination"].tolist()


    # --------------------------------------------------------
    # Return forecast
    # --------------------------------------------------------

    return {

        "country": actual_country_name,

        "year": int(
            row["year"]
        ),

        "predicted_arrivals": int(
            row["predicted_arrivals"]
        ),

        "actual_2024": (
            int(actual_2024)
            if actual_2024 is not None
            else None
        ),

        "change": (
            int(change)
            if change is not None
            else None
        ),

        "change_percent": (
            round(
                change_percent,
                2
            )
            if change_percent is not None
            else None
        ),

        "destinations": destinations
    }


# ============================================================
# 11. HISTORICAL DATA FOR ONE COUNTRY
# ============================================================

@app.get("/history/{country}")
def get_country_history(
    country: str
):

    result = history_df[
        history_df["country"].str.lower()
        == country.lower()
    ].copy()


    if result.empty:

        raise HTTPException(
            status_code=404,
            detail=f"Historical data not found for country: {country}"
        )


    result = result.sort_values(
        "year"
    )


    # --------------------------------------------------------
    # Highest and lowest years
    # --------------------------------------------------------

    highest_row = result.loc[
        result["tourist_arrivals"].idxmax()
    ]

    lowest_row = result.loc[
        result["tourist_arrivals"].idxmin()
    ]


    history = []


    for _, row in result.iterrows():

        history.append({

            "year": int(
                row["year"]
            ),

            "tourist_arrivals": int(
                row["tourist_arrivals"]
            )
        })


    return {

        "country": result.iloc[0]["country"],

        "history": history,

        "highest_year": int(
            highest_row["year"]
        ),

        "highest_arrivals": int(
            highest_row["tourist_arrivals"]
        ),

        "lowest_year": int(
            lowest_row["year"]
        ),

        "lowest_arrivals": int(
            lowest_row["tourist_arrivals"]
        )
    }


# ============================================================
# 12. TOP 3 COUNTRIES
# ============================================================

@app.get("/top-countries")
def get_top_countries():

    top = (
        forecast_df
        .sort_values(
            "predicted_arrivals",
            ascending=False
        )
        .head(3)
        .copy()
    )


    result = []


    for rank, (_, row) in enumerate(
        top.iterrows(),
        start=1
    ):

        result.append({

            "rank": rank,

            "country": row["country"],

            "year": int(
                row["year"]
            ),

            "predicted_arrivals": int(
                row["predicted_arrivals"]
            )
        })


    return result


# ============================================================
# 13. COUNTRY COMPARISON
# ============================================================

@app.post("/compare")
def compare_countries(
    request: CountryComparison
):

    countries = [
        request.country_a,
        request.country_b
    ]


    comparison = []


    for country in countries:

        forecast = forecast_df[
            forecast_df["country"].str.lower()
            == country.lower()
        ]


        history = history_df[
            history_df["country"].str.lower()
            == country.lower()
        ].copy()


        if forecast.empty:

            raise HTTPException(
                status_code=404,
                detail=f"Forecast not found for {country}"
            )


        if history.empty:

            raise HTTPException(
                status_code=404,
                detail=f"History not found for {country}"
            )


        forecast_row = forecast.iloc[0]


        history = history.sort_values(
            "year"
        )


        actual_2024 = history[
            history["year"] == 2024
        ]


        actual_2024_value = None


        if not actual_2024.empty:

            actual_2024_value = int(
                actual_2024.iloc[0]["tourist_arrivals"]
            )


        comparison.append({

            "country": forecast_row["country"],

            "forecast_2025": int(
                forecast_row["predicted_arrivals"]
            ),

            "actual_2024": actual_2024_value,

            "history": [

                {
                    "year": int(
                        row["year"]
                    ),

                    "tourist_arrivals": int(
                        row["tourist_arrivals"]
                    )
                }

                for _, row in history.iterrows()
            ]
        })


    return {

        "country_a": comparison[0],

        "country_b": comparison[1]
    }


# ============================================================
# 14. MODEL PERFORMANCE
# ============================================================

@app.get("/model-performance")
def get_model_performance():

    data = model_df.copy()


    # Convert NaN values to None for JSON compatibility.

    data = data.where(
        pd.notnull(data),
        None
    )


    return data.to_dict(
        orient="records"
    )


# ============================================================
# 15. COUNTRY LIST
# ============================================================

@app.get("/countries")
def get_countries():

    countries = sorted(
        forecast_df["country"]
        .dropna()
        .unique()
        .tolist()
    )


    return {

        "countries": countries
    }


# ============================================================
# 16. FINISH
# ============================================================

print(
    f"Loaded {forecast_df['country'].nunique()} countries "
    f"for 2025 forecasting."
)

print(
    f"Loaded {len(destinations_df)} destination records."
)

print(
    "TourSight AI backend ready."
)