# Juho Kim

Open `source/index.html` directly to preview the site. To test the GitHub
Pages build locally, run the following commands with Make and rsync installed
and visit [localhost:8000](http://localhost:8000/).

```sh
make html
python3 -m http.server --directory build/html
```

To add a publication, copy an article in `source/index.html`, set its
`data-type` to match a filter, and put it in display order. The count
and pagination update automatically.

On pushes to `main`, GitHub Actions runs `make html` and deploys `build/html/`
to GitHub Pages. The build mirrors `source/` and includes the root `CNAME`.
Keep files in `source/_static/` at their existing paths to preserve shared links.
