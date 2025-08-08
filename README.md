# Throxy Data Ingester

## How to run

1. Install packages
2. Rename `.env.example` to `.env` and fill in missing variables
3. Run command `next dev`
4. Open `http://localhost:3000`
5. Ingest data using datasets `test-1.csv` (default CSV file from task) and `test-2.csv`

## Architecture

Next.js app router

```tree
public/                                # assets directory containing test datasets
src/
  app/
    layout.tsx                         # entry point layout file that installs fonts and providers
    page.tsx                           # home page with the company data table
    globals.css                        # main CSS file to import tailwind
    api/                               # api routes
      companies/
        route.ts                       # endpoint that returns all companies based on input filters
      upload/
        route.ts                       # endpoint that takes in a CSV file and parses its contents to insert them in the database
  components/
    ui/                                # shadCN or UI-related React components
    data-table/                        # company table components used in home page
  lib/
    csv-parser.ts                      # function that converts CSV data to JSON
    utils.ts                           # re-usable functions
  server/
    db/
      index.ts                         # get database client function
      schema.ts                        # drizzle ORM schema definitions
    ai.ts                              # function that calls AI SDK
  data.ts                              # constant data exports (employee sizes and countries)
  env.ts                               # environment variable schema definition and caller
  validation.ts                        # re-usable zod schemas
.env.example                           # environment variable file template
```

## Pages and API endpoints

- GET /
  - Main page that renders the company data table
- GET /api/companies
  - API endpoint that returns a list of companies
- POST /api/upload
  - API endpoint that takes in a CSV file and parses its contents.
  - This function will:
    1. Read the CSV contents.
    2. Convert the data to JSON.
    3. Clean and normalize the data.
    4. If a company data row is still incomplete or invalid, fallback to an LLM call that will try to fix the data by cleaning, normalizing and enriching its raw contents.
    5. Validate all the data from the deterministic and AI flows to exclude invalid rows.
    6. Insert all valid rows and ignore any duplicates based on a unique constraint on the (slugified) company name.