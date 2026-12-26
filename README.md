# Portfolio

The portfolio reads `resume.tex` in the browser. It uses that file as its content source, then presents the information as a designed portfolio: work entries, project cards, skill groups, education, achievements, and contact links. The name, role, contact links, navigation, and section content update from the TeX source; there is no second copy of the content to maintain.

## Run locally

The browser must load the resume over HTTP; opening `index.html` directly as a `file://` URL will prevent the fetch from working.

From this folder, run:

```powershell
python -m http.server 8000
```

Then open <http://localhost:8000>. After editing `resume.tex`, refresh the page to see the updated portfolio. Sections can use `\cvsection{...}`, the earlier colored heading format, or standard `\section{...}` / `\subsection{...}` headings. Portfolio sections stay in the same order as the TeX; adding or moving Skills changes its position automatically. A Summary, Profile, About Me, or Description section is promoted into the hero instead of being repeated below. Add or remove `itemize` / `enumerate` rows as needed; unrecognized sections still adapt into content cards. Common formatting such as `\textbf`, `\textit`, `\texttt`, `\href`, and the `\cvheader` entry macro is supported.
