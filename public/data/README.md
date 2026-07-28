# County data contract

The county explorer is currently wired with demo county metrics so the UI works immediately.
For production, export a CSV from Google Earth Engine with one row per county-year and these fields:

county, year, forest, shrub_grass, water_wetlands, farmland, suburban, urban, desert_barren, open_space, developed

Open space should equal forest + shrub_grass + water_wetlands.
Developed should equal urban + suburban.
