# TourSight AI – Tourist Arrival Forecasting

TourSight AI is a machine learning-based web application that forecasts
**tourist arrivals for countries** using historical tourist-arrival data.

The project combines time-series preprocessing, machine learning,
a FastAPI backend, and a React frontend to provide country-level
tourist-arrival forecasts for 2025.

---

## 🎯 Problem Statement

Tourism is an important part of many countries' economies, but estimating
future tourist arrivals can be difficult using historical data alone.

TourSight AI uses historical tourist-arrival patterns to forecast future
arrivals and presents the results through a simple web application.

---

## 💡 Solution

Historical tourist-arrival data is cleaned and transformed into
time-based forecasting features.

The model uses the previous three years of tourist arrivals as lag
features. Multiple machine learning models are trained and compared,
after which the best-performing model is selected.

Random Forest was selected as the final model and retrained using
historical forecasting data through 2024 to generate 2025 forecasts.

```text
Historical Arrival Data
          ↓
     Preprocessing
          ↓
    3 Lag Features
          ↓
Time-Based Train / Validation / Test
          ↓
    Model Comparison
          ↓
   Random Forest Selected
          ↓
 Final Training (2017–2024)
          ↓
     2025 Forecast
          ↓
    FastAPI Backend
          ↓
     React Frontend
````

---

## 📊 Dataset

The project uses annual country-level tourist-arrival data.

The final dataset contains:

* **59 countries**
* Historical data covering **2014–2024**
* **467 usable forecasting rows** after creating lag features

The cleaned dataset is stored in:

```text
data/processed/clean_arrivals.csv
```

---

## ⚙️ Preprocessing

The preprocessing stage includes:

* Cleaning the arrival data
* Checking missing values
* Selecting countries with suitable historical data
* Sorting observations chronologically
* Creating three lag features
* Creating time-based training, validation, and test datasets

### Lag Features

```text
lag_1 → previous year's tourist arrivals
lag_2 → arrivals from two years earlier
lag_3 → arrivals from three years earlier
```

For example, the 2025 forecast uses:

```text
2024 arrivals → lag_1
2023 arrivals → lag_2
2022 arrivals → lag_3
```

---

## 🤖 Machine Learning

Four models were evaluated:

1. Linear Regression
2. Random Forest
3. Gradient Boosting
4. Artificial Neural Network (ANN)

The data was split chronologically:

```text
2017–2022 → Training
2023      → Validation
2024      → Testing
```

### Best Model

Random Forest achieved the best performance:

```text
Validation R² : 0.5227
Test R²       : 0.5758
```

Random Forest was therefore selected as the final forecasting model.

After evaluation, the final Random Forest was retrained using all
available forecasting data from **2017–2024**.

---

## 🎯 2025 Forecast

The final Random Forest generates tourist-arrival forecasts for
**2025 across 59 countries**.

The forecasts are saved in:

```text
data/processed/forecast_2025.csv
```

Example:

```text
Country          2025 Forecast
India            11,923,957
Italy            55,526,591
Spain            62,507,271
United Kingdom   39,613,391
United States    73,348,389
```

These values are **model-generated forecasts**, not actual 2025
arrival figures.

---

## 🌐 Application Features

The application provides:

* Country selection
* 2025 tourist-arrival forecast
* Historical arrival information
* Forecast visualization
* Model performance information
* Machine learning model comparison
* Tourism analytics
* FastAPI backend integration
* Responsive tourism-themed interface

---

## 🛠️ Technologies

### Machine Learning

* Python
* Pandas
* NumPy
* Scikit-learn
* Joblib

### Backend

* FastAPI
* Uvicorn
* Pydantic

### Frontend

* React
* Vite
* Tailwind CSS
* JavaScript
* Lucide React

---

## 📁 Project Structure

```text
tourism-forecast-project/
│
├── analysis/
│   └── ...
│
├── backend/
│   └── app.py
│
├── data/
│   ├── raw/
│   └── processed/
│       ├── clean_arrivals.csv
│       ├── forecast_features.csv
│       ├── forecast_train.csv
│       ├── forecast_validation.csv
│       ├── forecast_test.csv
│       └── forecast_2025.csv
│
├── models/
│   ├── best_arrival_model.pkl
│   ├── arrival_preprocessor.pkl
│   ├── final_arrival_model.pkl
│   ├── final_arrival_preprocessor.pkl
│   └── model_comparison.csv
│
├── preprocessing/
│   ├── create_lag_features.py
│   └── split_forecast_data.py
│
├── training/
│   ├── train_models.py
│   └── final_train.py
│
├── forecasting/
│   └── forecast_2025.py
│
├── ui/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── requirements.txt
└── README.md
```

---

## 🚀 How to Run

### Backend

From the project root:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn backend.app:app --reload
```

Backend:

```text
http://localhost:8000
```

### Frontend

Open another terminal:

```bash
cd ui
npm install
npm run dev
```

Frontend:

```text
http://localhost:5173
```

---

## 🔌 API Endpoints

### Health Check

```text
GET /
```

### Get All 2025 Forecasts

```text
GET /forecast
```

### Get Forecast for a Country

```text
GET /forecast/{country}
```

Example:

```text
GET /forecast/India
```

Example response:

```json
{
  "country": "India",
  "year": 2025,
  "predicted_arrivals": 11923957
}
```

---

## 👥 Project Team

This project was developed as a team project by:

* **Yogesh** – Frontend & Project Integration
* **Bhargavi** – Machine Learning
* **Navya Sri** – Data Preprocessing & Analysis
* **Sargayu** – UI / Frontend Design

