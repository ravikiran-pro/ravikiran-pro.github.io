# Arka Labs open source

The site at [opensource.arkalabs.xyz](https://opensource.arkalabs.xyz): public projects by M S Ravikiran and Arka Labs, with a guide for each.

## Edit it

- Guides are in `content/*.md`
- The project list is in `content/projects.json`
- Styles are in `assets/site.css`

Rebuild and preview before you commit:

```bash
pip install markdown pygments
python3 build.py
python3 -m http.server
```

GitHub Pages publishes the `main` branch as it is. `/wan2.2-lab/` comes from its own repository, [wan2.2-lab](https://github.com/ravikiran-pro/wan2.2-lab), so do not add a folder with that name here.

The earlier Arka Labs studio site is kept on the `arka-labs-site-backup` branch.
