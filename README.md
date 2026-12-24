# Zeyad Gamil · Portfolio

[View the live portfolio](https://zeyad-gamil.zeyad-gamil-8422.chatgpt.site) · [GitHub profile](https://github.com/Ziad48-a)

A browser-based portfolio exploring machine learning, retrieval and computer vision. The site uses HTML, CSS, JavaScript, Canvas and SVG. Fonts and interactive examples run locally. There is no build step or API key.

![Zeyad Gamil portfolio cover with a blue particle knot](public/cover.png)

## Try the projects

| Project | What to try |
| --- | --- |
| [Employee Attrition HR Assistant](https://github.com/nour-hatem/Employee-Attrition-HR-Assistant) | Switch between prediction, policy retrieval and graph views to see how each part works. |
| [Search Engine](https://github.com/Ziad48-a/Search_engine-) | Enter `car repair`, enable synonyms and compare the cosine scores. |
| [Face Recognition & Attendance](https://github.com/Ziad48-a/Face_Recognition_System) | Follow a synthetic face through detection, embedding and classification. |
| [Handwritten Character Recognition](https://github.com/Ziad48-a/OCR) | Draw a letter and change the grid resolution to inspect the pixels. |

The search example ranks six titles using TF-IDF and a small synonym dictionary. The original search project also uses Word2Vec and FAISS. The diagrams and drawing pad illustrate the other pipelines without running trained models or uploading visitor data.

## Run locally

Open `public/index.html` directly, or serve the site from the repository root with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory public
```

Visit [localhost:8000](http://localhost:8000). Switch between light, dark and device themes. Pause the particle animation or enable reduced motion on your device.

## Run checks

Use Node.js 22 or later. No package installation is needed.

```sh
node --check public/main.js
node --check public/search.js
node --test
```

GitHub Actions runs the checks on pushes and pull requests. The tests cover search ranking, edge cases, local assets and static navigation targets.

## Maintain and deploy

- Edit the biography, education and contact links in [index.html](public/index.html).
- Update the project entries and visual interactions in [main.js](public/main.js).
- Change the sample corpus or scoring rules in [search.js](public/search.js).
- Adjust the theme colors, motion and responsive layout in [style.css](public/style.css).

Serve the contents of `public/` at the web root on any static host. The live site linked above is hosted separately. Pushing this repository runs checks and does not change that deployment.

## Credits

DM Sans and DM Mono are bundled under the SIL Open Font License. See the [DM Sans license](public/dm-sans-license.txt) and [DM Mono license](public/dm-mono-license.txt). The CV and personal content belong to Zeyad Gamil.
