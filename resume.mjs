const SECTION_HEADING =
  /\{\\normalsize\s*\\textbf\{\\textcolor\{accent\}\{([^}]+)\}\}\}|\\(?:section|subsection)\*?\{([^{}]+)\}|\\cvsection\{([^{}]+)\}/g;
const MACRO_ARGUMENTS = {
  href: 2,
  textcolor: 2,
  textbf: 1,
  textit: 1,
  emph: 1,
  underline: 1,
  texttt: 1,
  small: 1,
  normalsize: 1,
  rule: 2,
  vspace: 1,
  vskip: 1,
  hspace: 1,
  begin: 1,
  end: 1,
};

function readGroup(source, start) {
  if (source[start] !== "{") {
    return null;
  }

  let depth = 0;
  for (let index = start; index < source.length; index += 1) {
    if (source[index] === "\\" && index + 1 < source.length) {
      index += 1;
      continue;
    }

    if (source[index] === "{") {
      depth += 1;
    } else if (source[index] === "}") {
      depth -= 1;
      if (depth === 0) {
        return { value: source.slice(start + 1, index), end: index + 1 };
      }
    }
  }

  return null;
}

function readMacroArguments(source, start, count) {
  const args = [];
  let index = start;

  for (let argument = 0; argument < count; argument += 1) {
    while (/\s/.test(source[index] ?? "")) {
      index += 1;
    }
    const group = readGroup(source, index);
    if (!group) {
      return null;
    }
    args.push(group.value);
    index = group.end;
  }

  return { args, end: index };
}

function getMacroCalls(source, command, argumentCount) {
  const pattern = new RegExp(`\\\\${command}(?![a-zA-Z])`, "g");
  const calls = [];

  for (const match of source.matchAll(pattern)) {
    const result = readMacroArguments(source, match.index + match[0].length, argumentCount);
    if (result) {
      calls.push({
        args: result.args,
        start: match.index,
        end: result.end,
      });
    }
  }

  return calls;
}

function extractSections(document) {
  const headings = [...document.matchAll(SECTION_HEADING)];
  const sectionCounts = new Map();

  return headings.map((heading, index) => {
    const contentStart = heading.index + heading[0].length;
    const contentEnd =
      index + 1 < headings.length ? headings[index + 1].index : document.length;
    const title = (heading[1] ?? heading[2] ?? heading[3]).trim();
    const baseId = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const count = (sectionCounts.get(baseId) ?? 0) + 1;
    sectionCounts.set(baseId, count);

    return {
      title,
      id: count === 1 ? baseId : `${baseId}-${count}`,
      content: document.slice(contentStart, contentEnd),
    };
  });
}

function getHeader(document) {
  const center = document.match(/\\begin\{center\}([\s\S]*?)\\end\{center\}/);
  const content = center?.[1] ?? "";
  const nameMatch = content.match(
    /\\textbf\{\\textcolor\{accent\}\{([^}]+)\}\}|\\textbf\{([^{}]+)\}/,
  );
  const name =
    (nameMatch?.[1] ?? nameMatch?.[2]) ??
    (content
      .split(/\\par/, 1)[0]
      .replace(/\\[a-zA-Z]+\*?/g, " ")
      .replace(/[{}]/g, " ")
      .replace(/\s+/g, " ")
      .trim());
  const contacts = [];
  const contactPattern = /\\href\{([^{}]+)\}\{([^{}]+)\}/g;

  for (const match of content.matchAll(contactPattern)) {
    contacts.push({ href: match[1].trim(), label: match[2].trim() });
  }

  const locationLine = content
    .replace(nameMatch?.[0] ?? content.split(/\\par/, 1)[0], "")
    .replace(contactPattern, "")
    .replace(/\\\\\[[^\]]*\]/g, " ")
    .replace(/\\textbar\\?/g, "|")
    .replace(/\\(?:vspace|hspace)\*?\s*\{[^}]*\}/g, " ")
    .replace(/\\(?:par|newline)\b/g, " ")
    .replace(/\\[a-zA-Z]+/g, " ")
    .replace(/[{}]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return {
    name,
    contacts,
    location: locationLine.split("|").map((part) => part.trim()).find(Boolean) ?? "",
    phone: locationLine
      .split("|")
      .map((part) => part.trim())
      .find((part) => /^\+?[\d\s().-]{7,}$/.test(part)) ?? "",
  };
}

export function parseResume(tex) {
  const documentStart = tex.indexOf("\\begin{document}");
  const documentEnd = tex.indexOf("\\end{document}");
  if (documentStart < 0 || documentEnd < 0 || documentEnd <= documentStart) {
    throw new Error("resume.tex must contain a complete document environment.");
  }

  const document = tex.slice(documentStart, documentEnd);
  const header = getHeader(document);
  const sections = extractSections(document);
  const experience = sections.find((section) =>
    /work experience|experience|employment|career/i.test(section.title),
  );
  const currentRole = experience
    ? getMacroCalls(experience.content, "cvheader", 4)[0]?.args[0]
    : "";
  const roleMatch = experience?.content.match(/\\textit\{([^{}]+)\}/);

  if (!header.name) {
    throw new Error("Could not find the resume name in the document header.");
  }
  if (sections.length === 0) {
    throw new Error("Could not find any resume sections.");
  }

  return {
    ...header,
    role: currentRole?.trim() ?? roleMatch?.[1]?.trim() ?? "",
    sections,
  };
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeHref(value) {
  try {
    const url = new URL(value);
    return ["https:", "mailto:", "tel:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function renderInline(source) {
  let html = "";
  for (let index = 0; index < source.length; ) {
    const character = source[index];

    if (character === "{") {
      const group = readGroup(source, index);
      if (group) {
        html += renderInline(group.value);
        index = group.end;
        continue;
      }
    }

    if (character === "}" || /\s/.test(character)) {
      html += character;
      index += 1;
      continue;
    }

    if (character !== "\\") {
      html += escapeHtml(character);
      index += 1;
      continue;
    }

    if (source[index + 1] === "\\") {
      html += "<br />";
      index += 2;
      continue;
    }

    const commandMatch = source.slice(index + 1).match(/^[a-zA-Z]+/);
    if (!commandMatch) {
      const symbol = source[index + 1] ?? "";
      html += escapeHtml(symbol);
      index += 2;
      continue;
    }

    const command = commandMatch[0];
    const commandEnd = index + command.length + 1;
    const argumentCount = MACRO_ARGUMENTS[command] ?? 0;
    const args = readMacroArguments(source, commandEnd, argumentCount);

    if (command === "textbar") {
      html += "|";
      index = commandEnd;
    } else if (args && command === "href") {
      const href = safeHref(args.args[0]);
      const label = renderInline(args.args[1]);
      html += href
        ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`
        : label;
      index = args.end;
    } else if (args && command === "textbf") {
      html += `<strong>${renderInline(args.args[0])}</strong>`;
      index = args.end;
    } else if (args && ["textit", "emph"].includes(command)) {
      html += `<em>${renderInline(args.args[0])}</em>`;
      index = args.end;
    } else if (args && command === "underline") {
      html += `<u>${renderInline(args.args[0])}</u>`;
      index = args.end;
    } else if (args && command === "texttt") {
      html += `<code>${renderInline(args.args[0])}</code>`;
      index = args.end;
    } else if (args && command === "textcolor") {
      html += renderInline(args.args[1]);
      index = args.end;
    } else if (args && ["small", "normalsize"].includes(command)) {
      html += renderInline(args.args[0]);
      index = args.end;
    } else if (args && command === "rule") {
      index = args.end;
    } else if (args && ["begin", "end"].includes(command)) {
      index = args.end;
    } else if (args && ["hspace", "vspace", "vskip"].includes(command)) {
      index = args.end;
    } else if (["hfill", "quad", "qquad"].includes(command)) {
      html += " <span class=\"resume-separator\">·</span> ";
      index = commandEnd;
    } else {
      index = commandEnd;
    }
  }

  return html;
}

function cleanSectionText(source) {
  return source
    .replace(/^\s*%.*$/gm, "")
    .replace(/\\textcolor\{accent\}\{\\rule\{\\linewidth\}\{[^}]+\}\}/g, "")
    .replace(/\\(?:vspace|vskip)\s*\{[^}]*\}/g, "")
    .replace(/\\\\\[[^\]]*\]/g, " ")
    .trim();
}

function readListItems(source) {
  const items = [];
  let index = 0;

  while (index < source.length) {
    const itemStart = source.indexOf("\\item", index);
    if (itemStart < 0) {
      break;
    }

    index = itemStart + "\\item".length;
    while (/\s/.test(source[index] ?? "")) {
      index += 1;
    }

    const group = readGroup(source, index);
    if (group) {
      let value = group.value.trim();
      if (value.startsWith("\\small")) {
        value = value.slice("\\small".length).trim();
      }
      items.push(value);
      index = group.end;
    } else {
      const nextItem = source.indexOf("\\item", index);
      const listEnd = [
        source.indexOf("\\end{itemize}", index),
        source.indexOf("\\end{enumerate}", index),
      ]
        .filter((end) => end >= 0)
        .reduce((end, candidate) => Math.min(end, candidate), source.length);
      const itemEnd = nextItem < 0 ? listEnd : Math.min(nextItem, listEnd);
      items.push(source.slice(index, itemEnd).trim());
      index = itemEnd;
    }
  }

  return items.filter(Boolean);
}

function getMacroGroups(source, command) {
  return getMacroCalls(source, command, 1).map((call) => ({
    value: call.args[0],
    start: call.start,
    end: call.end,
  }));
}

function splitEntries(source) {
  return source
    .split(/\\vspace\s*\{[^}]*\}/)
    .map(cleanSectionText)
    .filter((entry) => /\\(?:textbf|textit|begin\{itemize\})/.test(entry));
}

function splitProjectEntries(source) {
  const starts = [...source.matchAll(/^[ \t]*\\textbf\{/gm)].map(
    (heading) => heading.index,
  );
  if (starts.length === 0) {
    const firstTitle = source.indexOf("\\textbf{");
    if (firstTitle >= 0) {
      starts.push(firstTitle);
    }
  }

  let projectStart = starts[0];
  while (projectStart !== undefined) {
    const listEnds = [
      source.indexOf("\\end{itemize}", projectStart),
      source.indexOf("\\end{enumerate}", projectStart),
    ].filter((end) => end >= 0);
    if (listEnds.length === 0) {
      break;
    }

    const listEnd = Math.min(...listEnds);
    const nextTitle = source.indexOf("\\textbf{", listEnd);
    if (nextTitle < 0 || starts.includes(nextTitle)) {
      break;
    }
    starts.push(nextTitle);
    projectStart = nextTitle;
  }

  if (starts.length > 1) {
    starts.sort((left, right) => left - right);
    return starts.map((start, index) => {
      const end = starts[index + 1] ?? source.length;
      return cleanSectionText(source.slice(start, end));
    });
  }
  return splitEntries(source);
}

function parseSkillGroups(source) {
  const groups = [];
  const boldPattern = /\\textbf\{/g;

  for (const match of source.matchAll(boldPattern)) {
    const group = readGroup(source, match.index + match[0].length - 1);
    if (!group || !group.value.trim().endsWith(":")) {
      continue;
    }

    const lineEnd = source.indexOf("\\\\", group.end);
    const paragraphEnd = source.indexOf("\\par", group.end);
    const sectionSpacer = source.indexOf("\\vspace", group.end);
    const valueEnd = [lineEnd, paragraphEnd, sectionSpacer, source.length]
      .filter((end) => end >= 0)
      .reduce((end, candidate) => Math.min(end, candidate), source.length);
    const value = source.slice(group.end, valueEnd).replace(/[{}]/g, " ").trim();
    groups.push({
      category: group.value.trim().replace(/:$/, ""),
      skills: splitDelimitedValues(value, [","]),
    });
  }

  return groups;
}

function splitDelimitedValues(value, delimiters) {
  const values = [];
  let start = 0;
  let depth = 0;

  for (let index = 0; index < value.length; index += 1) {
    if (value[index] === "(") {
      depth += 1;
    } else if (value[index] === ")") {
      depth = Math.max(0, depth - 1);
    } else if (depth === 0 && delimiters.includes(value[index])) {
      values.push(value.slice(start, index).trim());
      start = index + 1;
    }
  }

  values.push(value.slice(start).trim());
  return values.filter(Boolean);
}

function renderTags(values, className = "tag") {
  return values
    .map((value) => `<span class="${className}">${renderInline(value)}</span>`)
    .join("");
}

function renderExperience(section) {
  const headers = getMacroCalls(section.content, "cvheader", 4);
  const entries = headers.length
    ? headers.map((header, index) => {
        const end =
          index + 1 < headers.length ? headers[index + 1].start : section.content.length;
        return {
          role: header.args[0],
          date: header.args[1],
          company: header.args[2],
          location: header.args[3],
          bullets: readListItems(section.content.slice(header.end, end)),
        };
      })
    : splitEntries(section.content).map((entry) => {
        const companies = getMacroGroups(entry, "textbf");
        const roles = getMacroGroups(entry, "textit");
        return {
          company: companies[0]?.value ?? "",
          location: companies[1]?.value ?? "",
          role: roles[0]?.value ?? "",
          date: roles[1]?.value ?? "",
          bullets: readListItems(entry),
        };
      });

  return `<div class="experience-list">${entries
    .map(
      (entry, index) => `
        <article class="experience-card">
          <div class="card-index mono">${String(index + 1).padStart(2, "0")}</div>
          <div class="experience-main">
            <div class="experience-heading">
              <div>
                ${entry.company ? `<h3>${renderInline(entry.company)}</h3>` : ""}
                ${entry.role ? `<p class="experience-role">${renderInline(entry.role)}</p>` : ""}
              </div>
              <div class="experience-meta">
                ${entry.location ? `<span>${renderInline(entry.location)}</span>` : ""}
                ${entry.date ? `<span class="date-badge">${renderInline(entry.date)}</span>` : ""}
              </div>
            </div>
            ${entry.bullets.length ? `<ul class="detail-list">${entry.bullets.map((bullet) => `<li>${renderInline(bullet)}</li>`).join("")}</ul>` : ""}
          </div>
        </article>`
    )
    .join("")}</div>`;
}

function getProjectEntries(section) {
  return splitProjectEntries(section.content).map((entry) => {
    const bold = getMacroGroups(entry, "textbf");
    const italic = getMacroGroups(entry, "textit");
    const link = getMacroCalls(entry, "href", 2).find((item) =>
      safeHref(item.args[0]),
    );
    const bullets = readListItems(entry);

    return {
      title: bold[0]?.value ?? "",
      year: bold[1]?.value ?? italic[1]?.value ?? "",
      technologies: italic[0]
        ? splitDelimitedValues(italic[0].value, ["|", ","])
        : [],
      description: bullets[0] ?? "",
      bullets,
      link: link
        ? { href: safeHref(link.args[0]), label: link.args[1] }
        : null,
    };
  });
}

function renderProjects(section) {
  const entries = getProjectEntries(section);
  return `<div class="projects-grid">${entries
    .map(
      (entry, index) => `
        <article class="project-card">
          <div class="project-topline">
            <span class="project-index mono">${String(index + 1).padStart(2, "0")}</span>
            ${entry.year ? `<span class="project-date mono">${renderInline(entry.year)}</span>` : ""}
          </div>
          ${entry.title ? `<h3>${renderInline(entry.title)}</h3>` : ""}
          ${entry.technologies.length ? `<div class="project-stack">${renderTags(entry.technologies)}</div>` : ""}
          ${entry.bullets.length ? `<ul class="detail-list">${entry.bullets.map((bullet) => `<li>${renderInline(bullet)}</li>`).join("")}</ul>` : ""}
          ${entry.link ? `<a class="project-link" href="${escapeHtml(entry.link.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(entry.link.label)} repository <span aria-hidden="true">↗</span></a>` : ""}
        </article>`,
    )
    .join("")}</div>`;
}

function renderSkills(section) {
  const groups = parseSkillGroups(section.content);
  return `<div class="skills-grid">${groups
    .map(
      (group) => `
        <article class="skill-card">
          <h3>${renderInline(group.category)}</h3>
          <div class="skill-tags">${renderTags(group.skills)}</div>
        </article>`,
    )
    .join("")}</div>`;
}

function renderEducation(section) {
  const source = cleanSectionText(section.content);
  const schools = getMacroGroups(source, "textbf");
  const dates = getMacroGroups(source, "textit");
  const header = getMacroCalls(source, "cvheader", 4)[0];
  const coursework = source.match(/\\textbf\{Relevant Coursework:\}\s*([\s\S]*?)(?:\}|$)/);
  const school = header?.args[0] ?? schools[0]?.value ?? "";
  const date = header?.args[1] ?? dates[1]?.value ?? "";
  const degree = header?.args[2] ?? dates[0]?.value ?? "";
  const location = header?.args[3] ?? schools[1]?.value ?? "";

  return `
    <article class="education-card">
      <div class="education-heading">
        <div>
          ${school ? `<h3>${renderInline(school)}</h3>` : ""}
          ${degree ? `<p>${renderInline(degree)}</p>` : ""}
        </div>
        <div class="education-meta">
          ${location ? `<span>${renderInline(location)}</span>` : ""}
          ${date ? `<span class="date-badge">${renderInline(date)}</span>` : ""}
        </div>
      </div>
      ${coursework ? `<div class="coursework"><span class="mono">COURSEWORK</span><p>${renderInline(coursework[1].trim())}</p></div>` : ""}
    </article>`;
}

function renderAchievements(section) {
  const items = readListItems(section.content);
  return `<div class="achievements-grid">${items
    .map((item, index) => {
      const title = getMacroGroups(item, "textbf")[0];
      const description = title ? item.slice(title.end).trim() : item;
      return `
        <article class="achievement-card">
          <span class="achievement-index mono">${String(index + 1).padStart(2, "0")}</span>
          ${title ? `<h3>${renderInline(title.value)}</h3>` : ""}
          <p>${renderInline(description)}</p>
        </article>`;
    })
    .join("")}</div>`;
}

function renderGenericSection(section) {
  const items = readListItems(section.content);
  if (items.length) {
    return `<div class="generic-grid">${items
      .map(
        (item, index) => `
          <article class="generic-card">
            <span class="achievement-index mono">${String(index + 1).padStart(2, "0")}</span>
            <p>${renderInline(item)}</p>
          </article>`,
      )
      .join("")}</div>`;
  }

  const paragraphs = cleanSectionText(section.content)
    .split(/\\\\(?:\[[^\]]*\])?/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  return paragraphs.length
    ? `<div class="generic-grid">${paragraphs
        .map((paragraph) => `<article class="generic-card"><p>${renderInline(paragraph)}</p></article>`)
        .join("")}</div>`
    : "";
}

export function renderSectionContent(section) {
  const title = section.title.toLowerCase();
  if (/experience|employment|career/.test(title)) {
    return renderExperience(section);
  }
  if (/project/.test(title)) {
    return renderProjects(section);
  }
  if (/skill|technology/.test(title)) {
    return renderSkills(section);
  }
  if (/education/.test(title)) {
    return renderEducation(section);
  }
  if (/achievement|leadership|award/.test(title)) {
    return renderAchievements(section);
  }
  return renderGenericSection(section);
}

export function renderSummary(section) {
  const bullets = readListItems(section.content);
  const content = bullets.length
    ? bullets.join(" ")
    : cleanSectionText(section.content)
        .replace(/\\(?:par|noindent|raggedright)\b/g, " ")
        .replace(/[{}]/g, " ")
        .replace(/\s+/g, " ")
        .trim();

  return content ? `<p class="hero-summary">${renderInline(content)}</p>` : "";
}

function renderPortfolio(resume) {
  const nav = document.querySelector("#nav-links");
  const navToggle = document.querySelector("#nav-toggle");
  const siteNav = document.querySelector(".site-nav");
  const hero = document.querySelector("#hero-content");
  const sectionsContainer = document.querySelector("#portfolio-sections");
  const footer = document.querySelector("#site-footer");
  const summarySection = resume.sections.find((section) =>
    /summary|profile|about me|description/i.test(section.title),
  );
  const portfolioSections = resume.sections.filter(
    (section) => section !== summarySection,
  );
  const projectsSection = portfolioSections.find((section) =>
    /project/i.test(section.title),
  );
  const featuredProject = projectsSection
    ? getProjectEntries(projectsSection)[0]
    : null;

  document.title = `${resume.name} — Portfolio`;
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute("content", `Portfolio of ${resume.name}.`);
  nav.innerHTML = portfolioSections
    .map(
      (section) =>
        `<a href="#${section.id}">${renderInline(section.title)}</a>`,
    )
    .join("");

  const setNavigationOpen = (isOpen) => {
    siteNav.classList.toggle("nav-open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation" : "Open navigation",
    );
  };
  navToggle.addEventListener("click", () => {
    setNavigationOpen(navToggle.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", () => setNavigationOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && siteNav.classList.contains("nav-open")) {
      setNavigationOpen(false);
      navToggle.focus();
    }
  });
  document.addEventListener("pointerdown", (event) => {
    if (
      siteNav.classList.contains("nav-open") &&
      !siteNav.contains(event.target)
    ) {
      setNavigationOpen(false);
    }
  });

  const contactCards = [
    ...(resume.phone
      ? [
          `<a class="contact-item" href="tel:${escapeHtml(resume.phone.replace(/[^\d+]/g, ""))}"><span class="contact-type mono">Phone</span><span class="contact-val">${escapeHtml(resume.phone)}</span></a>`,
        ]
      : []),
    ...resume.contacts.map((contact) => {
      const href = safeHref(contact.href);
      let value = "";
      if (href.startsWith("mailto:")) {
        value = href.slice("mailto:".length);
      } else if (href) {
        const url = new URL(href);
        value = `${url.host}${url.pathname.replace(/\/$/, "")}`;
      }
      return href
        ? `<a class="contact-item" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer"><span class="contact-type mono">${escapeHtml(href.startsWith("mailto:") ? "Email" : contact.label)}</span><span class="contact-val">${escapeHtml(value)}</span></a>`
        : "";
    }),
  ].join("");
  const skillGroups = resume.sections
    .filter((section) => /skill|technology/i.test(section.title))
    .flatMap((section) => parseSkillGroups(section.content));
  const featuredSkills = skillGroups.flatMap((group) => group.skills).slice(0, 5);

  hero.innerHTML = `
    <div class="hero-grid">
      <div class="hero-copy">
        <p class="hero-tag"><span class="mono">01 /</span> Portfolio</p>
        <h1 class="hero-name">${escapeHtml(resume.name)}</h1>
        ${resume.role ? `<p class="hero-role">${escapeHtml(resume.role)}</p>` : ""}
        ${summarySection ? renderSummary(summarySection) : ""}
        ${featuredSkills.length ? `<div class="hero-roles">${renderTags(featuredSkills, "role-chip")}</div>` : ""}
        <div class="hero-actions">
          ${resume.phone || resume.contacts.length ? `<a href="#contact" class="btn-primary">Let's connect</a>` : ""}
          <a href="#${projectsSection?.id ?? portfolioSections[0]?.id ?? "top"}" class="btn-ghost">${projectsSection ? "Explore my work" : "Explore"} ↘</a>
        </div>
      </div>
      ${featuredProject?.title ? `
        <aside class="featured-project">
          <div class="featured-project-top">
            <span class="mono">FEATURED BUILD</span>
            <span class="featured-project-mark" aria-hidden="true">↗</span>
          </div>
          <div class="featured-project-orbit" aria-hidden="true"></div>
          <h2>${renderInline(featuredProject.title)}</h2>
          ${featuredProject.description ? `<p>${renderInline(featuredProject.description)}</p>` : ""}
          ${featuredProject.technologies.length ? `<div class="project-stack">${renderTags(featuredProject.technologies)}</div>` : ""}
          <a class="featured-project-link" href="#${projectsSection.id}">Explore project <span aria-hidden="true">↓</span></a>
        </aside>` : ""}
    </div>
  `;

  sectionsContainer.innerHTML = portfolioSections
    .map(
      (section, index) => `
        <section class="section ${index % 2 ? "section-alt" : ""}" id="${section.id}" aria-labelledby="heading-${section.id}">
          <div class="container">
            <div class="section-label"><span class="mono">${String(index + 2).padStart(2, "0")} /</span> <h2 id="heading-${section.id}">${renderInline(section.title)}</h2></div>
            <div class="section-content">${renderSectionContent(section)}</div>
          </div>
        </section>`,
    )
    .join("");

  const hasContact = resume.phone || resume.contacts.length;
  if (hasContact) {
    const contactSection = document.createElement("section");
    contactSection.className = "section section-alt";
    contactSection.id = "contact";
    contactSection.innerHTML = `
      <div class="container contact-container">
        <div class="section-label"><span class="mono">${String(portfolioSections.length + 2).padStart(2, "0")} /</span> Contact</div>
        <h2 class="contact-heading">Let's build something<br /><em>together.</em></h2>
        <div class="contact-links">${contactCards}</div>
      </div>`;
    sectionsContainer.append(contactSection);
    nav.insertAdjacentHTML("beforeend", '<a href="#contact">Contact</a>');
  }

  footer.innerHTML = `
    <span class="mono">${escapeHtml(resume.name)}</span>
    <span class="footer-dot">·</span>
    <span>${resume.role ? escapeHtml(resume.role) : "Portfolio"}</span>
    ${resume.location ? `<span class="footer-dot">·</span><span class="mono">${escapeHtml(resume.location)}</span>` : ""}
  `;

  const navLinks = [...nav.querySelectorAll("a")];
  const sections = [...sectionsContainer.querySelectorAll("section")];
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            navLinks.forEach((link) => {
              const isActive = link.hash === `#${entry.target.id}`;
              link.classList.toggle("nav-active", isActive);
              if (isActive) {
                link.setAttribute("aria-current", "location");
              } else {
                link.removeAttribute("aria-current");
              }
            });
          }
        }
      },
      { rootMargin: "-25% 0px -65% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
  }
}

async function start() {
  const hero = document.querySelector("#hero-content");
  try {
    const response = await fetch("./resume.tex", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Could not load resume.tex (HTTP ${response.status}).`);
    }
    renderPortfolio(parseResume(await response.text()));
  } catch (error) {
    console.error("Portfolio could not be built from resume.tex.", error);
    hero.innerHTML = `
      <p class="hero-tag">Portfolio</p>
      <h1>Content unavailable</h1>
      <p class="loading-message" role="alert">
        ${escapeHtml(error instanceof Error ? error.message : "An unexpected error occurred.")}
        Open this page through a local web server (not as a file) and make sure resume.tex is alongside index.html.
      </p>`;
  }
}

if (typeof document !== "undefined") {
  start();
}
