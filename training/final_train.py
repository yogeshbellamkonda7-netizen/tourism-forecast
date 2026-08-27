import pandas as pd
import joblib

from pathlib import Path

from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import r2_score


# ============================================================
# 1. FILE PATHS
# ============================================================

INPUT_FILE = Path(
    "data/processed/forecast_features.csv"
)

MODEL_DIR = Path("models")


# ============================================================
# 2. LOAD ALL HISTORICAL FORECASTING DATA
# ============================================================

print("\nLoading forecasting feature data...")

df = pd.read_csv(INPUT_FILE)

print("Dataset shape:", df.shape)


# ============================================================
# 3. DEFINE FEATURES AND TARGET
# ============================================================

# The final model uses the same three lag features used
# during model evaluation.
#
# lag_1 = previous year
# lag_2 = two years earlier
# lag_3 = three years earlier

FEATURES = [
    "country",
    "year",
    "lag_1",
    "lag_2",
    "lag_3"
]

TARGET = "tourist_arrivals"


X = df[FEATURES]
y = df[TARGET]


# ============================================================
# 4. PREPROCESSING
# ============================================================

categorical_features = [
    "country"
]

numerical_features = [
    "year",
    "lag_1",
    "lag_2",
    "lag_3"
]


preprocessor = ColumnTransformer(
    transformers=[
        (
            "country",
            OneHotEncoder(
                handle_unknown="ignore"
            ),
            categorical_features
        ),
        (
            "numbers",
            StandardScaler(),
            numerical_features
        )
    ]
)


# ============================================================
# 5. FIT PREPROCESSOR ON ALL AVAILABLE HISTORICAL DATA
# ============================================================

print("\nFitting final preprocessor...")

X_processed = preprocessor.fit_transform(X)


# ============================================================
# 6. TRAIN FINAL RANDOM FOREST
# ============================================================

print("\nTraining final Random Forest...")

final_model = RandomForestRegressor(
    n_estimators=300,
    max_depth=10,
    random_state=42,
    n_jobs=-1
)


final_model.fit(
    X_processed,
    y
)


# ============================================================
# 7. SAVE FINAL MODEL
# ============================================================

MODEL_DIR.mkdir(
    parents=True,
    exist_ok=True
)


joblib.dump(
    final_model,
    MODEL_DIR / "final_arrival_model.pkl"
)


joblib.dump(
    preprocessor,
    MODEL_DIR / "final_arrival_preprocessor.pkl"
)


# ============================================================
# 8. INFORMATION
# ============================================================

print("\n" + "=" * 60)
print("FINAL MODEL TRAINING COMPLETED")
print("=" * 60)

print(
    "Training years:",
    df["year"].min(),
    "to",
    df["year"].max()
)

print(
    "Training rows:",
    len(df)
)

print(
    "Countries:",
    df["country"].nunique()
)

print("\nSaved files:")

print(
    "Final model:",
    MODEL_DIR / "final_arrival_model.pkl"
)

print(
    "Final preprocessor:",
    MODEL_DIR / "final_arrival_preprocessor.pkl"
)

print("\nFinal Random Forest is ready for 2025 forecasting.")
# ============================================================
# 7. CALCULATE FINAL TRAINING R²
# ============================================================

# This measures how well the final Random Forest fits
# the historical data it was trained on (2017–2024).
#
# IMPORTANT:
# This is TRAINING R², not future forecasting accuracy.

training_predictions = final_model.predict(
    X_processed
)

training_r2 = r2_score(
    y,
    training_predictions
)

print("\n" + "=" * 60)
print("FINAL MODEL TRAINING PERFORMANCE")
print("=" * 60)

print(
    f"Training R²: {training_r2:.4f}"
)

print(
    f"Training R² (%): {training_r2 * 100:.2f}%"
)