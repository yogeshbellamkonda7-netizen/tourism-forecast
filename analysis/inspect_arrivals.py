import pandas as pd

file_path = "data/raw/international-tourist-trips.csv"

df = pd.read_csv(file_path)

print("\n--- DATASET SHAPE ---")
print(df.shape)

print("\n--- COLUMNS ---")
print(df.columns.tolist())

print("\n--- DATA TYPES ---")
print(df.dtypes)

print("\n--- YEAR RANGE ---")
print("Minimum year:", df["Year"].min())
print("Maximum year:", df["Year"].max())

print("\n--- MISSING VALUES ---")
print(df.isnull().sum())

print("\n--- FIRST 30 ROWS ---")
print(df.head(30).to_string(index=False))