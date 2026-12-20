# UK Police Data Explorer

A responsive React application for exploring publicly available UK street-level crime data using the official Police API.

## Features

- Retrieves police forces, crime categories and available reporting months when the application starts.
- Allows users to choose a crime category, month and geographic coordinates.
- Makes a new street-level crime API request when the user submits the filters.
- Retrieves selected police force details when a force is selected.
- Displays record totals, a category chart, approximate mapped locations and a records table.
- Includes loading states, validation, timeout handling, API error messages and responsive layouts.
- No application database, API key or backend server is required.

## Technology

- React 18
- Vite
- Recharts
- React Leaflet and Leaflet
- Lucide React icons
- UK Police API (`https://data.police.uk/api`)
- OpenStreetMap map tiles

## Run locally

Install Node.js (LTS), then from this project directory run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

To create a production build:

```bash
npm run build
npm run preview
```

The production-ready files are created in `dist/`.

## API endpoints used

| Purpose | Endpoint |
|---|---|
| Police forces | `/forces` |
| Crime categories | `/crime-categories` |
| Available crime months | `/crimes-street-dates` |
| Selected force details | `/forces/{force-id}` |
| Street-level crimes | `/crimes-street/{category}?date=YYYY-MM&lat=LAT&lng=LNG` |

The initial page load makes three API requests. Selecting a force makes a further request. Submitting the search makes a new crime-data request using the current filter values.

## Important data limitations

- Crime location markers are approximate and anonymised by the data provider. They do not identify the exact incident location.
- The API's point-based street-crime endpoint searches within approximately a one-mile radius.
- The selected police force is displayed as contextual information; the street-level crime endpoint is queried using the submitted coordinates and category, not restricted by the selected force.
- A missing result does not prove that no crime occurred.
- Data availability varies by reporting month and police force.
- The map uses OpenStreetMap tiles and requires an internet connection.

## Data and documentation

- [Police API documentation](https://data.police.uk/docs/)
- [Street-level crimes endpoint](https://data.police.uk/docs/method/crime-street/)
- [API availability](https://data.police.uk/docs/method/crimes-street-dates/)
- [Police data: about and limitations](https://data.police.uk/about/)
- [Open Government Licence](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)

## Suggested GitHub submission steps

1. Create a new public GitHub repository.
2. Upload the contents of this project (do not upload `node_modules/` or `dist/`).
3. Commit the source files and README.
4. Optionally deploy the repository using a static hosting service that supports Vite.
5. Include both the repository URL and hosted application URL in your assignment submission.

## Academic integrity

This is an original starter implementation created for the assignment brief. Review the code, test it, understand each API call and make your own changes before submitting it as your work. Include any required course certificate or payment evidence separately.
