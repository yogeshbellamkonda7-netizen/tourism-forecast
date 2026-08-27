import pandas as pd
import numpy as np
import joblib

from pathlib import Path

from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.compose import ColumnTransformer

from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor

from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

from sklearn.neural_network import MLPRegressor


# ============================================================
# 1. FILE PATHS
# ============================================================

TRAIN_FILE = Path(
    "data/processed/forecast_train.csv"
)

VALIDATION_FILE = Path(
    "data/processed/forecast_validation.csv"
)

TEST_FILE = Path(
    "data/processed/forecast_test.csv"
)

MODEL_DIR = Path("models")


# ============================================================
# 2. LOAD DATA
# ============================================================

print("\nLoading forecasting datasets...")

train_df = pd.read_csv(TRAIN_FILE)
validation_df = pd.read_csv(VALIDATION_FILE)
test_df = pd.read_csv(TEST_FILE)

print("Training rows:", len(train_df))
print("Validation rows:", len(validation_df))
print("Test rows:", len(test_df))


# ============================================================
# 3. DEFINE FEATURES AND TARGET
# ============================================================

# The model uses:
#
# country = identifies the country
# year    = current year being predicted
# lag_1   = previous year's arrivals
# lag_2   = arrivals two years earlier
# lag_3   = arrivals three years earlier
#
# Target:
# tourist_arrivals = actual arrivals for that year

FEATURES = [
    "country",
    "year",
    "lag_1",
    "lag_2",
    "lag_3"
]

TARGET = "tourist_arrivals"


# Training data
X_train = train_df[FEATURES]
y_train = train_df[TARGET]


# Validation data
X_validation = validation_df[FEATURES]
y_validation = validation_df[TARGET]


# Test data
X_test = test_df[FEATURES]
y_test = test_df[TARGET]


# ============================================================
# 4. PREPROCESS FEATURES
# ============================================================

# Country is categorical.
# We convert each country into numerical columns using
# One-Hot Encoding.
#
# Year and lag values are numerical.
# We standardize them using StandardScaler.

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
# 5. FIT PREPROCESSING ONLY ON TRAINING DATA
# ============================================================

# Important:
# We fit the preprocessing using ONLY training data.
#
# Validation and test data are transformed using the same
# preprocessing rules.
#
# This prevents future information from leaking into training.

X_train_processed = preprocessor.fit_transform(
    X_train
)

X_validation_processed = preprocessor.transform(
    X_validation
)

X_test_processed = preprocessor.transform(
    X_test
)


# ============================================================
# 6. DEFINE THE ML MODELS
# ============================================================

models = {

    # --------------------------------------------------------
    # Linear Regression
    # --------------------------------------------------------

    "Linear Regression": LinearRegression(),


    # --------------------------------------------------------
    # Random Forest
    # --------------------------------------------------------

    "Random Forest": RandomForestRegressor(
        n_estimators=300,
        random_state=42,
        max_depth=10
    ),


    # --------------------------------------------------------
    # Gradient Boosting
    # --------------------------------------------------------

    "Gradient Boosting": GradientBoostingRegressor(
        n_estimators=200,
        learning_rate=0.05,
        max_depth=3,
        random_state=42
    ),


    # --------------------------------------------------------
    # Artificial Neural Network
    # --------------------------------------------------------

    "ANN": MLPRegressor(
        hidden_layer_sizes=(64, 32),
        activation="relu",
        solver="adam",
        learning_rate_init=0.001,
        max_iter=2000,
        early_stopping=True,
        random_state=42
    )
}


# ============================================================
# 7. TRAIN AND EVALUATE ALL MODELS
# ============================================================

results = []

trained_models = {}


for name, model in models.items():

    print("\n" + "=" * 60)
    print(f"TRAINING: {name}")
    print("=" * 60)


    # --------------------------------------------------------
    # TRAIN MODEL
    # --------------------------------------------------------

    # The model sees only the training data.

    model.fit(
        X_train_processed,
        y_train
    )

    trained_models[name] = model


    # ========================================================
    # VALIDATION PREDICTION
    # ========================================================

    # 2023 data is used to evaluate the models before
    # selecting the final model.

    validation_prediction = model.predict(
        X_validation_processed
    )


    # Calculate validation metrics.

    validation_mae = mean_absolute_error(
        y_validation,
        validation_prediction
    )

    validation_rmse = np.sqrt(
        mean_squared_error(
            y_validation,
            validation_prediction
        )
    )

    validation_r2 = r2_score(
        y_validation,
        validation_prediction
    )


    # ========================================================
    # TEST PREDICTION
    # ========================================================

    # 2024 is completely unseen future data.
    # It is used for the final evaluation.

    test_prediction = model.predict(
        X_test_processed
    )


    # Calculate test metrics.

    test_mae = mean_absolute_error(
        y_test,
        test_prediction
    )

    test_rmse = np.sqrt(
        mean_squared_error(
            y_test,
            test_prediction
        )
    )

    test_r2 = r2_score(
        y_test,
        test_prediction
    )


    # ========================================================
    # STORE RESULTS
    # ========================================================

    results.append({

        "Model": name,

        "Validation MAE": validation_mae,
        "Validation RMSE": validation_rmse,
        "Validation R2": validation_r2,

        "Test MAE": test_mae,
        "Test RMSE": test_rmse,
        "Test R2": test_r2
    })


    # ========================================================
    # DISPLAY RESULTS
    # ========================================================

    print("\nValidation:")

    print(
        f"MAE  : {validation_mae:,.2f}"
    )

    print(
        f"RMSE : {validation_rmse:,.2f}"
    )

    print(
        f"R²   : {validation_r2:.4f}"
    )


    print("\nTest:")

    print(
        f"MAE  : {test_mae:,.2f}"
    )

    print(
        f"RMSE : {test_rmse:,.2f}"
    )

    print(
        f"R²   : {test_r2:.4f}"
    )


# ============================================================
# 8. CREATE MODEL COMPARISON TABLE
# ============================================================

results_df = pd.DataFrame(
    results
)


print("\n\n" + "=" * 80)
print("MODEL COMPARISON")
print("=" * 80)

print(
    results_df.to_string(
        index=False
    )
)


# ============================================================
# 9. SELECT BEST MODEL USING VALIDATION
# ============================================================

# The validation data is used to select the best model.
#
# Lower RMSE means smaller forecasting error.
#
# We do NOT select the model using the test results.

best_model_name = results_df.loc[
    results_df["Validation RMSE"].idxmin(),
    "Model"
]

best_model = trained_models[
    best_model_name
]


print("\n" + "=" * 60)
print("BEST MODEL")
print("=" * 60)

print(
    "Selected model:",
    best_model_name
)


# ============================================================
# 10. SAVE BEST MODEL
# ============================================================

MODEL_DIR.mkdir(
    parents=True,
    exist_ok=True
)


# Save the selected model.

joblib.dump(
    best_model,
    MODEL_DIR / "best_arrival_model.pkl"
)


# Save the preprocessing object.
#
# We need this later when the application receives a country
# and historical arrival values for a 2025 forecast.

joblib.dump(
    preprocessor,
    MODEL_DIR / "arrival_preprocessor.pkl"
)


# Save model comparison results.

results_df.to_csv(
    MODEL_DIR / "model_comparison.csv",
    index=False
)


# ============================================================
# 11. FINAL MESSAGE
# ============================================================

print("\nSaved files:")

print(
    "Best model:",
    MODEL_DIR / "best_arrival_model.pkl"
)

print(
    "Preprocessor:",
    MODEL_DIR / "arrival_preprocessor.pkl"
)

print(
    "Comparison:",
    MODEL_DIR / "model_comparison.csv"
)

print("\nModel training completed successfully.")