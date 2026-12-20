# Jiayi Ji

A static portfolio for Vercel, with no install or build step.

Open `index.html` in a browser, or run `python3 -m http.server 8000` in this directory and visit `http://localhost:8000`.

- `index.html` is the homepage and featured selection.
- `projects.html` lists every project, with one HTML page per project.
- `contact.html` contains the public contact link.
- `timeline.html` contains the timeline. Add a new entry as a list item, ordered by start date, newest first.
- New pages can reuse the shared stylesheet and navigation. The photographs sit alongside the HTML pages.

For Vercel, import the GitHub repository as an Other (static) project. Leave the build command blank and serve the repository root.
