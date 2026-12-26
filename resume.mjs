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

const ICONS = {
  "arrow-up-right":
    '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>',
  "arrow-down":
    '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  "arrow-up":
    '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
  mail:
    '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  phone:
    '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  github:
    '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
  linkedin:
    '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>',
  globe:
    '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  "map-pin":
    '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  printer:
    '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  copy:
    '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  check:
    '<path d="M20 6 9 17l-5-5"/>',
  code:
    '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
  layers:
    '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  shield:
    '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  cpu:
    '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>',
  graduation:
    '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  trophy:
    '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  users:
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  mic:
    '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>',
  award:
    '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
  terminal:
    '<polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/>',
  briefcase:
    '<rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
};

function icon(name, size = 16, className = "") {
  const paths = ICONS[name] ?? ICONS["arrow-up-right"];
  const cls = className ? ` class="${className}"` : "";
  return `<svg${cls} viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

function stripLatexComments(source) {
  return source
    .split(/\r?\n/)
    .map((line) => {
      let result = "";
      for (let i = 0; i < line.length; i += 1) {
        if (line[i] === "\\" && i + 1 < line.length) {
          result += line[i] + line[i + 1];
          i += 1;
          continue;
        }
        if (line[i] === "%") {
          break;
        }
        result += line[i];
      }
      return result;
    })
    .join("\n");
}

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
  const content = stripLatexComments(center?.[1] ?? "");
  const nameMatch = content.match(
    /\\textbf\{\\textcolor\{accent\}\{([^}]+)\}\}|\\textbf\{([^{}]+)\}/,
  );
  const name =
    (nameMatch?.[1] ?? nameMatch?.[2]) ??
    content
      .split(/\\par/, 1)[0]
      .replace(/\\[a-zA-Z]+\*?/g, " ")
      .replace(/[{}]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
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

  const parts = locationLine
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean);

  return {
    name,
    contacts,
    location: parts.find((part) => !/^\+?[\d\s().-]{7,}$/.test(part)) ?? "",
    phone: parts.find((part) => /^\+?[\d\s().-]{7,}$/.test(part)) ?? "",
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
  const firstHeader = experience
    ? getMacroCalls(experience.content, "cvheader", 4)[0]
    : null;
  const roleMatch = experience?.content.match(/\\textit\{([^{}]+)\}/);

  if (!header.name) {
    throw new Error("Could not find the resume name in the document header.");
  }
  if (sections.length === 0) {
    throw new Error("Could not find any resume sections.");
  }

  return {
    ...header,
    role: firstHeader?.args[0]?.trim() ?? roleMatch?.[1]?.trim() ?? "",
    company: firstHeader?.args[2]?.trim() ?? "",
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

function renderInline(source, options = {}) {
  const preserveDashes = options.preserveDashes ?? false;
  let html = "";
  for (let index = 0; index < source.length; ) {
    const character = source[index];

    if (character === "{") {
      const group = readGroup(source, index);
      if (group) {
        html += renderInline(group.value, options);
        index = group.end;
        continue;
      }
    }

    if (character === "}" || /\s/.test(character)) {
      html += character;
      index += 1;
      continue;
    }

    if (!preserveDashes && character === "-") {
      if (source.startsWith("---", index)) {
        html += "\u2014";
        index += 3;
        continue;
      }
      if (source.startsWith("--", index)) {
        html += "\u2013";
        index += 2;
        continue;
      }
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
      const label = renderInline(args.args[1], options);
      html += href
        ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`
        : label;
      index = args.end;
    } else if (args && command === "textbf") {
      html += `<strong>${renderInline(args.args[0], options)}</strong>`;
      index = args.end;
    } else if (args && ["textit", "emph"].includes(command)) {
      html += `<em>${renderInline(args.args[0], options)}</em>`;
      index = args.end;
    } else if (args && command === "underline") {
      html += `<u>${renderInline(args.args[0], options)}</u>`;
      index = args.end;
    } else if (args && command === "texttt") {
      html += `<code>${renderInline(args.args[0], { preserveDashes: true })}</code>`;
      index = args.end;
    } else if (args && command === "textcolor") {
      html += renderInline(args.args[1], options);
      index = args.end;
    } else if (args && ["small", "normalsize"].includes(command)) {
      html += renderInline(args.args[0], options);
      index = args.end;
    } else if (args && ["rule", "begin", "end", "hspace", "vspace", "vskip"].includes(command)) {
      index = args.end;
    } else if (["hfill", "quad", "qquad"].includes(command)) {
      html += ' <span class="resume-separator">·</span> ';
      index = commandEnd;
    } else {
      index = commandEnd;
    }
  }

  return html;
}

const METRIC_PATTERN =
  /(\b\d+(?:\.\d+)?\+|\b(?:1st|2nd|3rd)\s+(?:Prize|Place)\b|\b\d+\s+hours?\b|\b\d+-byte\b|\b\d+(?:\.\d+)?\/\d+\b)/g;

function emphasizeMetrics(html) {
  let skipDepth = 0;
  return html
    .split(/(<[^>]+>)/g)
    .map((part) => {
      if (part.startsWith("<")) {
        if (/^<(?:a|code)\b/i.test(part)) skipDepth += 1;
        else if (/^<\/(?:a|code)\s*>/i.test(part)) skipDepth = Math.max(0, skipDepth - 1);
        return part;
      }
      if (skipDepth > 0) return part;
      return part.replace(METRIC_PATTERN, '<strong class="metric-em">$1</strong>');
    })
    .join("");
}

function cleanSectionText(source) {
  return stripLatexComments(source)
    .replace(/\\textcolor\{accent\}\{\\rule\{\\linewidth\}\{[^}]+\}\}/g, "")
    .replace(/\\(?:vspace|vskip)\s*\{[^}]*\}/g, "")
    .replace(/\\\\\[[^\]]*\]/g, " ")
    .trim();
}

function formatSectionTitle(title) {
  const letters = title.replace(/[^a-zA-Z]/g, "");
  if (letters.length > 0 && letters === letters.toUpperCase()) {
    return title
      .toLowerCase()
      .replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
  }
  return title;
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

function getExperienceEntries(section) {
  const headers = getMacroCalls(section.content, "cvheader", 4);
  if (headers.length) {
    return headers.map((header, index) => {
      const end =
        index + 1 < headers.length ? headers[index + 1].start : section.content.length;
      return {
        role: header.args[0].trim(),
        date: header.args[1].trim(),
        company: header.args[2].trim(),
        location: header.args[3].trim(),
        bullets: readListItems(section.content.slice(header.end, end)),
      };
    });
  }

  return splitEntries(section.content).map((entry) => {
    const companies = getMacroGroups(entry, "textbf");
    const roles = getMacroGroups(entry, "textit");
    return {
      company: companies[0]?.value?.trim() ?? "",
      location: companies[1]?.value?.trim() ?? "",
      role: roles[0]?.value?.trim() ?? "",
      date: roles[1]?.value?.trim() ?? "",
      bullets: readListItems(entry),
    };
  });
}

function getCombinedDateRange(roles) {
  const firstEnd = roles[0]?.date.split(/\s*--?\s*/)[1]?.trim() ?? "";
  const lastStart = roles[roles.length - 1]?.date.split(/\s*--?\s*/)[0]?.trim() ?? "";
  if (lastStart && firstEnd) {
    return `${lastStart} \u2013 ${firstEnd}`;
  }
  return roles[0]?.date ?? "";
}

function renderExperience(section) {
  const entries = getExperienceEntries(section);
  const groups = [];

  for (const entry of entries) {
    const last = groups[groups.length - 1];
    if (
      last &&
      entry.company &&
      last.company.toLowerCase() === entry.company.toLowerCase()
    ) {
      last.roles.push(entry);
    } else {
      groups.push({
        company: entry.company,
        location: entry.location,
        roles: [entry],
      });
    }
  }

  return `<div class="experience-list">${groups
    .map((group, groupIndex) => {
      const isGrouped = group.roles.length > 1;
      const combinedDate = isGrouped
        ? getCombinedDateRange(group.roles)
        : group.roles[0]?.date ?? "";
      const hasCurrent = group.roles.some((r) => /present|current/i.test(r.date));

      return `
        <article class="experience-company spotlight-card" data-reveal style="--reveal-delay: ${groupIndex * 80}ms">
          <div class="experience-aside">
            <div class="company-title-group">
              <div class="company-icon" aria-hidden="true">${icon("briefcase", 17)}</div>
              <div>
                ${group.company ? `<h3>${renderInline(group.company)}</h3>` : ""}
                ${group.location ? `<p class="company-location">${icon("map-pin", 12)} ${renderInline(group.location)}</p>` : ""}
              </div>
            </div>
            <div class="experience-meta">
              ${combinedDate ? `<span class="date-badge${hasCurrent ? " date-badge--active" : ""}">${hasCurrent ? '<span class="status-dot status-dot--live" aria-hidden="true"></span>' : ""}${renderInline(combinedDate)}</span>` : ""}
              ${isGrouped ? `<span class="role-count mono">${group.roles.length} roles · progression</span>` : ""}
            </div>
          </div>

          <div class="experience-roles${isGrouped ? " experience-roles--grouped" : ""}">
            ${group.roles
              .map((role) => {
                const isCurrent = /present|current/i.test(role.date);
                return `
                  <div class="role-entry">
                    ${isGrouped ? `<span class="role-node${isCurrent ? " role-node--active" : ""}" aria-hidden="true"></span>` : ""}
                    <div class="role-header">
                      ${role.role ? `<h4 class="experience-role">${renderInline(role.role)}</h4>` : ""}
                      ${isGrouped && role.date ? `<span class="role-date mono">${renderInline(role.date)}</span>` : ""}
                    </div>
                    ${role.bullets.length ? `<ul class="detail-list">${role.bullets.map((bullet) => `<li>${emphasizeMetrics(renderInline(bullet))}</li>`).join("")}</ul>` : ""}
                  </div>`;
              })
              .join("")}
          </div>
        </article>`;
    })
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
      title: bold[0]?.value?.trim() ?? "",
      year: bold[1]?.value?.trim() ?? italic[1]?.value?.trim() ?? "",
      technologies: italic[0]
        ? splitDelimitedValues(italic[0].value, ["|", ","])
        : [],
      description: bullets[0] ?? "",
      bullets,
      link: link
        ? { href: safeHref(link.args[0]), label: link.args[1].trim() }
        : null,
    };
  });
}

function buildPipelineStrip(bullets) {
  const joined = bullets.join(" ");
  const stages = [];
  if (/wire protocol|frame decoder|binary/i.test(joined)) {
    const idx = bullets.findIndex((b) => /wire protocol|frame decoder|binary/i.test(b));
    stages.push({ label: "Wire Decoder", bulletIndex: idx });
  }
  if (/fifo|order book/i.test(joined)) {
    const idx = bullets.findIndex((b) => /fifo|order book/i.test(b));
    stages.push({ label: "FIFO Book", bulletIndex: idx });
  }
  if (/journal|crash recovery/i.test(joined)) {
    const idx = bullets.findIndex((b) => /journal|crash recovery/i.test(b));
    stages.push({ label: "Command Journal", bulletIndex: idx });
  }
  if (/reference matcher|benchmark/i.test(joined)) {
    const idx = bullets.findIndex((b) => /reference matcher|benchmark/i.test(b));
    stages.push({ label: "Ref. Matcher", bulletIndex: idx });
  }

  if (stages.length < 3) return "";

  return `
    <div class="arch-pipeline" role="group" aria-label="System architecture stages — select to highlight detail">
      ${stages
        .map(
          (stage, i) => `
            <button type="button" class="arch-node mono" data-highlight-bullet="${stage.bulletIndex}">
              <span class="arch-step">${String(i + 1).padStart(2, "0")}</span>
              <span class="arch-label">${escapeHtml(stage.label)}</span>
            </button>${i < stages.length - 1 ? '<span class="arch-arrow" aria-hidden="true">→</span>' : ""}`,
        )
        .join("")}
    </div>`;
}

function renderProjects(section) {
  const entries = getProjectEntries(section);

  if (entries.length === 1) {
    const entry = entries[0];
    const isActive = /present|current/i.test(entry.year);
    const pipelineHtml = buildPipelineStrip(entry.bullets);
    const slug = entry.title
      ? entry.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
      : "project";
    return `
      <article class="project-showcase spotlight-card" data-reveal>
        <div class="spec-window-bar showcase-window-bar">
          <div class="window-bar-left">
            <span class="window-dots" aria-hidden="true"><span></span><span></span><span></span></span>
            <span class="spec-window-title mono">${escapeHtml(slug)}</span>
          </div>
          <div class="window-bar-right">
            ${entry.year ? `<span class="mono featured-badge">${isActive ? '<span class="status-dot status-dot--live" aria-hidden="true"></span>' : ""}${renderInline(entry.year)}</span>` : ""}
          </div>
        </div>
        <div class="project-showcase-grid">
          <div class="project-showcase-main">
            <span class="mono detail-eyebrow">Flagship Project · 01</span>
            ${entry.title ? `<h3>${renderInline(entry.title)}</h3>` : ""}
            ${entry.technologies.length ? `<div class="project-stack">${renderTags(entry.technologies)}</div>` : ""}
            ${entry.link ? `<a class="btn-primary project-cta" href="${escapeHtml(entry.link.href)}" target="_blank" rel="noopener noreferrer">${icon("github", 16)} View on ${escapeHtml(entry.link.label)} ${icon("arrow-up-right", 14)}</a>` : ""}
          </div>
          ${entry.bullets.length ? `
            <div class="project-showcase-details">
              <span class="mono detail-eyebrow">Engineering Highlights</span>
              <ul class="detail-list project-highlight-list">${entry.bullets.map((bullet, idx) => `<li data-bullet-index="${idx}">${emphasizeMetrics(renderInline(bullet))}</li>`).join("")}</ul>
              ${pipelineHtml}
            </div>` : ""}
        </div>
      </article>`;
  }

  const allTechs = [...new Set(entries.flatMap((entry) => entry.technologies))];
  const showFilters = entries.length >= 2 && allTechs.length >= 2;

  return `
    ${showFilters ? `
      <div class="project-filters" role="group" aria-label="Filter projects by technology">
        <button type="button" class="filter-chip is-active" data-filter="all">All <span class="mono">${entries.length}</span></button>
        ${allTechs
          .map(
            (tech) =>
              `<button type="button" class="filter-chip" data-filter="${escapeHtml(tech.toLowerCase())}">${renderInline(tech)}</button>`,
          )
          .join("")}
      </div>` : ""}
    <div class="projects-grid">${entries
      .map((entry, index) => {
        const isActive = /present|current/i.test(entry.year);
        const techData = entry.technologies.map((t) => t.toLowerCase()).join("|");
        return `
          <article class="project-card spotlight-card" data-techs="${escapeHtml(techData)}" data-reveal style="--reveal-delay: ${index * 60}ms">
            <div class="project-topline">
              <span class="project-index mono">${String(index + 1).padStart(2, "0")}</span>
              ${entry.year ? `<span class="project-date mono">${isActive ? '<span class="status-dot" aria-hidden="true"></span> ' : ""}${renderInline(entry.year)}</span>` : ""}
            </div>
            ${entry.title ? `<h3>${renderInline(entry.title)}</h3>` : ""}
            ${entry.technologies.length ? `<div class="project-stack">${renderTags(entry.technologies)}</div>` : ""}
            ${entry.bullets.length ? `<ul class="detail-list">${entry.bullets.map((bullet) => `<li>${emphasizeMetrics(renderInline(bullet))}</li>`).join("")}</ul>` : ""}
            ${entry.link ? `<a class="project-link" href="${escapeHtml(entry.link.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(entry.link.label)} repository ${icon("arrow-up-right", 14)}</a>` : ""}
          </article>`;
      })
      .join("")}</div>`;
}

function getSkillIcon(category) {
  const value = category.toLowerCase();
  if (/lang|program/.test(value)) return "code";
  if (/back|data|frame|api|web/.test(value)) return "layers";
  if (/cloud|sec|tool|devops|infra/.test(value)) return "shield";
  if (/core|concept|system|cs|fund/.test(value)) return "cpu";
  return "terminal";
}

function renderSkills(section) {
  const groups = parseSkillGroups(section.content);
  return `<div class="skills-grid">${groups
    .map(
      (group, index) => `
        <article class="skill-card spotlight-card" data-reveal style="--reveal-delay: ${index * 60}ms">
          <div class="skill-card-header">
            <div class="skill-title-wrap">
              <span class="skill-icon" aria-hidden="true">${icon(getSkillIcon(group.category), 16)}</span>
              <h3>${renderInline(group.category)}</h3>
            </div>
            <span class="count-pill mono" aria-label="${group.skills.length} skills">${group.skills.length}</span>
          </div>
          <div class="skill-tags">${renderTags(group.skills)}</div>
        </article>`,
    )
    .join("")}</div>`;
}

function parseEducationInfo(section) {
  const source = cleanSectionText(section.content);
  const schools = getMacroGroups(source, "textbf");
  const dates = getMacroGroups(source, "textit");
  const header = getMacroCalls(source, "cvheader", 4)[0];
  const coursework = source.match(/\\textbf\{Relevant Coursework:\}\s*([\s\S]*?)(?:\}|$)/);
  const school = header?.args[0]?.trim() ?? schools[0]?.value?.trim() ?? "";
  const date = header?.args[1]?.trim() ?? dates[1]?.value?.trim() ?? "";
  const rawDegree = header?.args[2]?.trim() ?? dates[0]?.value?.trim() ?? "";
  const location = header?.args[3]?.trim() ?? schools[1]?.value?.trim() ?? "";

  const cleanDegree = rawDegree
    .replace(/\\hspace\*?\{[^}]*\}/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const degreeParts = cleanDegree.split("|").map((p) => p.trim()).filter(Boolean);
  const grade = degreeParts.find((p) => /cgpa|gpa|score|percent/i.test(p)) ?? "";
  const degree = degreeParts.filter((p) => p !== grade).join(" · ");

  const courses = coursework
    ? splitDelimitedValues(
        coursework[1].replace(/\\par\b/g, "").replace(/[{}]/g, "").trim(),
        [","],
      )
    : [];

  return { school, date, degree, grade, location, courses };
}

function renderEducation(section) {
  const { school, date, degree, grade, location, courses } = parseEducationInfo(section);

  return `
    <article class="education-card spotlight-card" data-reveal>
      <div class="education-layout">
        <div class="education-aside">
          <div class="company-icon" aria-hidden="true">${icon("graduation", 18)}</div>
          <div>
            ${school ? `<h3>${renderInline(school)}</h3>` : ""}
            ${location ? `<p class="company-location">${icon("map-pin", 12)} ${renderInline(location)}</p>` : ""}
            ${date ? `<span class="date-badge education-date">${renderInline(date)}</span>` : ""}
          </div>
        </div>
        <div class="education-body">
          <div class="degree-row">
            ${degree ? `<p class="degree-title">${renderInline(degree)}</p>` : ""}
            ${grade ? `<span class="grade-pill mono">${renderInline(grade)}</span>` : ""}
          </div>
          ${courses.length ? `
            <div class="coursework">
              <span class="mono detail-eyebrow">Relevant Coursework</span>
              <div class="coursework-chips">${renderTags(courses, "course-chip")}</div>
            </div>` : ""}
        </div>
      </div>
    </article>`;
}

function getAchievementIcon(title, description) {
  const text = `${title} ${description}`.toLowerCase();
  if (/competitive|leetcode|codeforces|algorithm/.test(text)) return "terminal";
  if (/prize|winner|1st|tournament|hackathon|coding/.test(text)) return "trophy";
  if (/club|gdsc|led|team|community|coordinat/.test(text)) return "users";
  if (/speak|forum|present|talk|debate/.test(text)) return "mic";
  return "award";
}

function extractAchievementMetric(description) {
  const match = description.match(/(\b\d+\+|\b(?:1st|2nd|3rd)\s+(?:Prize|Place)\b)/i);
  if (!match) return null;
  const raw = match[1];
  const short = raw.replace(/\s+(Prize|Place)/i, "");
  return { short, raw };
}

function renderAchievements(section) {
  const items = readListItems(section.content);
  return `<div class="achievements-grid">${items
    .map((item, index) => {
      const titleGroup = getMacroGroups(item, "textbf")[0];
      const cleanTitle = titleGroup ? titleGroup.value.trim().replace(/:\s*$/, "") : "";
      const description = titleGroup ? item.slice(titleGroup.end).trim() : item;
      const iconName = getAchievementIcon(cleanTitle, description);
      const metric = extractAchievementMetric(description);
      return `
        <article class="achievement-card spotlight-card" data-reveal style="--reveal-delay: ${index * 60}ms">
          <div class="achievement-top">
            ${metric ? `<span class="achievement-metric">${escapeHtml(metric.short)}</span>` : `<span class="achievement-index mono">${String(index + 1).padStart(2, "0")}</span>`}
            <span class="achievement-icon" aria-hidden="true">${icon(iconName, 16)}</span>
          </div>
          ${cleanTitle ? `<h3>${renderInline(cleanTitle)}</h3>` : ""}
          <p>${emphasizeMetrics(renderInline(description))}</p>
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
          <article class="generic-card spotlight-card" data-reveal style="--reveal-delay: ${index * 50}ms">
            <span class="achievement-index mono">${String(index + 1).padStart(2, "0")}</span>
            <p>${emphasizeMetrics(renderInline(item))}</p>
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
        .map((paragraph) => `<article class="generic-card spotlight-card" data-reveal><p>${renderInline(paragraph)}</p></article>`)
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

function getInitials(name) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return (words[0] ?? "P").slice(0, 2).toUpperCase();
}

function getContactIcon(href, label) {
  if (href.startsWith("mailto:")) return "mail";
  if (href.startsWith("tel:")) return "phone";
  const lower = `${href} ${label}`.toLowerCase();
  if (lower.includes("github")) return "github";
  if (lower.includes("linkedin")) return "linkedin";
  return "globe";
}

function isSelfPortfolioLink(href, label) {
  if (typeof window === "undefined") return false;
  try {
    const url = new URL(href);
    return (
      label.toLowerCase() === "portfolio" &&
      url.hostname === window.location.hostname
    );
  } catch {
    return false;
  }
}

let toastTimer = null;
function showToast(message) {
  const toast = document.querySelector("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2200);
}

function setupThemeToggle() {
  const button = document.querySelector("#theme-toggle");
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (!button) return;

  const syncState = () => {
    const isLight = document.documentElement.dataset.theme === "light";
    button.setAttribute(
      "aria-label",
      isLight ? "Switch to dark theme" : "Switch to light theme",
    );
    metaTheme?.setAttribute("content", isLight ? "#f8f7f4" : "#09090b");
  };

  syncState();
  button.addEventListener("click", () => {
    const isLight = document.documentElement.dataset.theme === "light";
    const next = isLight ? "dark" : "light";
    if (next === "light") {
      document.documentElement.dataset.theme = "light";
    } else {
      delete document.documentElement.dataset.theme;
    }
    try {
      localStorage.setItem("portfolio-theme", next);
    } catch {}
    syncState();
  });
}

function setupScrollEffects(siteNav, sections, navLinks) {
  const progressBar = document.querySelector("#scroll-progress");
  let ticking = false;

  const updateScroll = () => {
    const scrollY = window.scrollY;
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));

    siteNav.classList.toggle("is-scrolled", scrollY > 24);
    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    // Reliable active state when scrolled near the very bottom (Contact section)
    if (scrollY + window.innerHeight >= document.documentElement.scrollHeight - 48) {
      const lastSection = sections[sections.length - 1];
      if (lastSection) {
        navLinks.forEach((link) => {
          const isActive = link.hash === `#${lastSection.id}`;
          link.classList.toggle("nav-active", isActive);
          if (isActive) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      }
    }

    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScroll);
      }
    },
    { passive: true },
  );
  updateScroll();

  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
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
    sections.forEach((section) => navObserver.observe(section));
  }
}

function setupRevealAnimations() {
  const targets = [...document.querySelectorAll("[data-reveal]")];
  if (!targets.length) return;

  const prefersReduced =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  if (prefersReduced || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-revealed"));
    return;
  }

  document.documentElement.classList.add("js-reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -36px 0px" },
  );
  targets.forEach((el) => observer.observe(el));
}

function setupSpotlightCards() {
  if (!window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) {
    return;
  }

  document.addEventListener(
    "pointermove",
    (event) => {
      const card = event.target.closest?.(".spotlight-card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    },
    { passive: true },
  );
}

function setupCopyButtons() {
  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async (event) => {
      event.preventDefault();
      event.stopPropagation();
      const value = button.getAttribute("data-copy") ?? "";
      const label = button.getAttribute("data-copy-label") ?? "Value";
      try {
        await navigator.clipboard.writeText(value);
        button.classList.add("is-copied");
        button.innerHTML = icon("check", 14);
        showToast(`${label} copied to clipboard`);
        setTimeout(() => {
          button.classList.remove("is-copied");
          button.innerHTML = icon("copy", 14);
        }, 2000);
      } catch {
        showToast(`Could not copy ${label.toLowerCase()}`);
      }
    });
  });
}

function setupPipelineHighlight() {
  const nodes = [...document.querySelectorAll(".arch-node[data-highlight-bullet]")];
  const bullets = [...document.querySelectorAll(".project-highlight-list li[data-bullet-index]")];
  if (!nodes.length || !bullets.length) return;

  let activeIdx = null;
  const apply = (idx) => {
    nodes.forEach((node) => {
      const match = idx !== null && node.getAttribute("data-highlight-bullet") === String(idx);
      node.classList.toggle("is-active", match);
    });
    bullets.forEach((li) => {
      const isMatch = idx !== null && li.getAttribute("data-bullet-index") === String(idx);
      li.classList.toggle("is-highlighted", isMatch);
      li.classList.toggle("is-dimmed", idx !== null && !isMatch);
    });
  };

  nodes.forEach((node) => {
    const idx = node.getAttribute("data-highlight-bullet");
    node.addEventListener("click", () => {
      activeIdx = activeIdx === idx ? null : idx;
      apply(activeIdx);
    });
    node.addEventListener("mouseenter", () => {
      if (activeIdx === null) apply(idx);
    });
    node.addEventListener("mouseleave", () => {
      if (activeIdx === null) apply(null);
    });
  });
}

async function detectCompiledResumePdf() {
  const btn = document.querySelector("#print-resume-btn");
  if (!btn) return null;
  try {
    const response = await fetch("./resume.pdf", { method: "HEAD", cache: "no-store" });
    if (response.ok) {
      const link = document.createElement("a");
      link.href = "./resume.pdf";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.className = btn.className;
      link.id = btn.id;
      link.title = "Open compiled PDF resume";
      link.innerHTML = `${icon("arrow-up-right", 15)} <span>Resume PDF</span>`;
      btn.replaceWith(link);
      return "./resume.pdf";
    }
  } catch {
    // Fall back to print stylesheet when resume.pdf is not present
  }
  btn.addEventListener("click", () => window.print());
  return null;
}

function setupCommandPalette(commands) {
  const trigger = document.querySelector("#cmd-trigger");
  const shortcut = document.querySelector("#cmd-shortcut");
  const backdrop = document.querySelector("#cmd-palette");
  const input = document.querySelector("#cmd-input");
  const list = document.querySelector("#cmd-list");
  if (!trigger || !backdrop || !input || !list) return;

  const isMac = /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);
  if (shortcut) shortcut.textContent = isMac ? "⌘K" : "Ctrl K";

  let filtered = [...commands];
  let selectedIndex = 0;
  let lastFocused = null;

  const renderList = () => {
    if (!filtered.length) {
      list.innerHTML = '<div class="cmd-empty mono">No matching commands</div>';
      return;
    }

    let lastGroup = "";
    list.innerHTML = filtered
      .map((cmd, index) => {
        const heading =
          cmd.group !== lastGroup
            ? `<div class="cmd-group-label mono">${escapeHtml(cmd.group)}</div>`
            : "";
        lastGroup = cmd.group;
        return `${heading}
          <button type="button" class="cmd-item${index === selectedIndex ? " is-selected" : ""}" role="option" aria-selected="${index === selectedIndex}" data-cmd-index="${index}">
            <span class="cmd-item-left">
              <span class="cmd-item-icon" aria-hidden="true">${icon(cmd.icon, 15)}</span>
              <span>${escapeHtml(cmd.label)}</span>
            </span>
            ${cmd.hint ? `<span class="cmd-item-hint mono">${escapeHtml(cmd.hint)}</span>` : ""}
          </button>`;
      })
      .join("");

    const activeEl = list.querySelector(".cmd-item.is-selected");
    activeEl?.scrollIntoView({ block: "nearest" });
  };

  const open = () => {
    lastFocused = document.activeElement;
    backdrop.hidden = false;
    input.value = "";
    filtered = [...commands];
    selectedIndex = 0;
    renderList();
    requestAnimationFrame(() => input.focus());
  };

  const close = () => {
    if (backdrop.hidden) return;
    backdrop.hidden = true;
    if (lastFocused instanceof HTMLElement) lastFocused.focus();
  };

  const runSelected = () => {
    const cmd = filtered[selectedIndex];
    if (!cmd) return;
    close();
    cmd.run();
  };

  trigger.addEventListener("click", open);
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) close();
  });
  list.addEventListener("click", (event) => {
    const item = event.target.closest(".cmd-item");
    if (!item) return;
    selectedIndex = Number(item.getAttribute("data-cmd-index"));
    runSelected();
  });
  input.addEventListener("input", () => {
    const query = input.value.trim().toLowerCase();
    filtered = query
      ? commands.filter((cmd) =>
          `${cmd.label} ${cmd.group} ${cmd.hint ?? ""}`.toLowerCase().includes(query),
        )
      : [...commands];
    selectedIndex = 0;
    renderList();
  });
  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (backdrop.hidden) open();
      else close();
      return;
    }
    if (backdrop.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (filtered.length) {
        selectedIndex = (selectedIndex + 1) % filtered.length;
        renderList();
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (filtered.length) {
        selectedIndex = (selectedIndex - 1 + filtered.length) % filtered.length;
        renderList();
      }
    } else if (event.key === "Enter") {
      event.preventDefault();
      runSelected();
    }
  });
}

function setupProjectFilters() {
  const buttons = [...document.querySelectorAll(".filter-chip")];
  const cards = [...document.querySelectorAll(".project-card[data-techs]")];
  if (!buttons.length || !cards.length) return;

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.getAttribute("data-filter") ?? "all";
      buttons.forEach((btn) => btn.classList.toggle("is-active", btn === button));
      cards.forEach((card) => {
        const techs = (card.getAttribute("data-techs") ?? "").split("|");
        const visible = filter === "all" || techs.includes(filter);
        card.hidden = !visible;
      });
    });
  });
}

function renderPortfolio(resume) {
  const brandLink = document.querySelector("#brand-link");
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
  const experienceSection = portfolioSections.find((section) =>
    /experience|employment|career/i.test(section.title),
  );
  const projectsSection = portfolioSections.find((section) =>
    /project/i.test(section.title),
  );
  const educationSection = portfolioSections.find((section) =>
    /education/i.test(section.title),
  );
  const featuredProject = projectsSection
    ? getProjectEntries(projectsSection)[0]
    : null;
  const skillGroups = resume.sections
    .filter((section) => /skill|technology/i.test(section.title))
    .flatMap((section) => parseSkillGroups(section.content));
  const totalSkills = skillGroups.reduce((sum, group) => sum + group.skills.length, 0);
  const eduInfo = educationSection ? parseEducationInfo(educationSection) : null;

  document.title = `${resume.name} — Portfolio`;
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute(
      "content",
      `${resume.name}${resume.role ? ` — ${resume.role}` : ""}${resume.location ? ` based in ${resume.location}` : ""}.`,
    );

  if (brandLink) {
    brandLink.innerHTML = `${escapeHtml(getInitials(resume.name))}<span>/</span>`;
  }

  nav.innerHTML = portfolioSections
    .map(
      (section) =>
        `<a href="#${section.id}">${renderInline(formatSectionTitle(section.title))}</a>`,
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

  const visibleContacts = resume.contacts.filter((contact) => {
    const href = safeHref(contact.href);
    return href && !isSelfPortfolioLink(href, contact.label);
  });

  const heroSocials = visibleContacts
    .filter((c) => {
      const href = safeHref(c.href);
      return href.startsWith("mailto:") || /github|linkedin/i.test(href);
    })
    .slice(0, 4)
    .map((contact) => {
      const href = safeHref(contact.href);
      const isMail = href.startsWith("mailto:");
      const label = isMail ? "Email" : contact.label;
      return `<a class="hero-social-link" href="${escapeHtml(href)}" ${isMail ? "" : 'target="_blank" rel="noopener noreferrer"'} aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}">${icon(getContactIcon(href, label), 17)}</a>`;
    })
    .join("");

  const contactCards = [
    ...(resume.phone
      ? [
          `<div class="contact-card spotlight-card">
            <a class="contact-card-link" href="tel:${escapeHtml(resume.phone.replace(/[^\d+]/g, ""))}">
              <span class="contact-icon" aria-hidden="true">${icon("phone", 18)}</span>
              <span class="contact-meta">
                <span class="contact-type mono">Phone</span>
                <span class="contact-val">${escapeHtml(resume.phone)}</span>
              </span>
            </a>
            <button type="button" class="copy-btn" data-copy="${escapeHtml(resume.phone)}" data-copy-label="Phone number" aria-label="Copy phone number" title="Copy phone number">${icon("copy", 14)}</button>
          </div>`,
        ]
      : []),
    ...visibleContacts.map((contact) => {
      const href = safeHref(contact.href);
      const isMail = href.startsWith("mailto:");
      const typeLabel = isMail ? "Email" : contact.label;
      let displayVal = "";
      if (isMail) {
        displayVal = href.slice("mailto:".length);
      } else {
        const url = new URL(href);
        displayVal = `${url.host}${url.pathname.replace(/\/$/, "")}`;
      }

      return `<div class="contact-card spotlight-card">
        <a class="contact-card-link" href="${escapeHtml(href)}" ${isMail ? "" : 'target="_blank" rel="noopener noreferrer"'}>
          <span class="contact-icon" aria-hidden="true">${icon(getContactIcon(href, typeLabel), 18)}</span>
          <span class="contact-meta">
            <span class="contact-type mono">${escapeHtml(typeLabel)}</span>
            <span class="contact-val">${escapeHtml(displayVal)}</span>
          </span>
        </a>
        ${isMail
          ? `<button type="button" class="copy-btn" data-copy="${escapeHtml(displayVal)}" data-copy-label="Email" aria-label="Copy email address" title="Copy email address">${icon("copy", 14)}</button>`
          : `<span class="contact-ext" aria-hidden="true">${icon("arrow-up-right", 14)}</span>`}
      </div>`;
    }),
  ].join("");

  const heroMetaItems = [
    resume.company
      ? `<div class="hero-stat"><span class="hero-stat-label mono">Currently at</span><span class="hero-stat-value">${escapeHtml(resume.company.replace(/\s*Private\s*Limited/i, ""))}</span></div>`
      : "",
    eduInfo?.degree || eduInfo?.grade
      ? `<div class="hero-stat"><span class="hero-stat-label mono">Education</span><span class="hero-stat-value">${escapeHtml(eduInfo.grade || eduInfo.degree)}</span></div>`
      : "",
    totalSkills > 0
      ? `<div class="hero-stat"><span class="hero-stat-label mono">Toolkit</span><span class="hero-stat-value">${totalSkills} Skills · ${skillGroups.length} Areas</span></div>`
      : "",
  ].filter(Boolean);

  const featuredIsActive =
    featuredProject && /present|current/i.test(featuredProject.year);

  const featuredSpecs = (() => {
    if (!featuredProject) return [];
    const text = featuredProject.bullets.join(" ");
    const rows = [];
    if (/41-byte/i.test(text)) rows.push(["Protocol", "41-byte binary frame"]);
    if (/fifo.*order book/i.test(text)) rows.push(["Engine", "Deterministic FIFO book"]);
    if (/command journal/i.test(text)) rows.push(["Recovery", "Durable command journal"]);
    if (/p50,\s*p99,\s*p99\.9/i.test(text)) rows.push(["Metrics", "p50 / p99 / p99.9 latency"]);
    return rows;
  })();

  const featuredSlug = featuredProject?.title
    ? featuredProject.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
    : "featured-build";

  hero.innerHTML = `
    <div class="hero-grid">
      <div class="hero-copy">
        <div class="hero-eyebrow">
          <p class="hero-tag"><span class="mono">[01]</span> Portfolio</p>
          ${resume.location ? `<span class="location-pill mono"><span class="status-dot status-dot--live" aria-hidden="true"></span>${escapeHtml(resume.location)}</span>` : ""}
        </div>
        <h1 class="hero-name">${escapeHtml(resume.name)}</h1>
        ${resume.role ? `<p class="hero-role mono"><span class="prompt-glyph" aria-hidden="true">›</span> ${escapeHtml(resume.role)}${resume.company ? ` <span class="role-divider">@</span> <span class="role-company">${escapeHtml(resume.company)}</span>` : ""}</p>` : ""}
        ${summarySection ? renderSummary(summarySection) : ""}
        <div class="hero-actions">
          ${resume.phone || visibleContacts.length ? `<a href="#contact" class="btn-primary">Let's connect ${icon("arrow-down", 15)}</a>` : ""}
          <a href="#${projectsSection?.id ?? portfolioSections[0]?.id ?? "top"}" class="btn-ghost">${projectsSection ? "Explore work" : "Explore"} ${icon("arrow-up-right", 15)}</a>
          <button type="button" class="btn-subtle" id="print-resume-btn" title="Print or save resume as PDF">${icon("printer", 15)} <span>Resume PDF</span></button>
        </div>
        ${heroSocials ? `<div class="hero-socials" aria-label="Quick links">${heroSocials}</div>` : ""}
        ${heroMetaItems.length ? `<div class="hero-stats">${heroMetaItems.join("")}</div>` : ""}
      </div>

      ${featuredProject?.title ? `
        <aside class="featured-project spotlight-card" aria-label="Featured project">
          <div class="spec-window-bar">
            <div class="window-bar-left">
              <span class="window-dots" aria-hidden="true"><span></span><span></span><span></span></span>
              <span class="spec-window-title mono">${escapeHtml(featuredSlug)}</span>
            </div>
            <span class="mono featured-badge">${featuredIsActive ? '<span class="status-dot status-dot--live" aria-hidden="true"></span>ACTIVE' : escapeHtml(featuredProject.year || "BUILD")}</span>
          </div>
          <div class="featured-project-body">
            <div class="featured-meta-row mono">
              <span>FEATURED SYSTEM</span>
              ${featuredProject.year ? `<span>${renderInline(featuredProject.year)}</span>` : ""}
            </div>
            <h2>${renderInline(featuredProject.title)}</h2>
            ${featuredProject.description ? `<p>${emphasizeMetrics(renderInline(featuredProject.description))}</p>` : ""}
            ${featuredSpecs.length ? `
              <dl class="spec-table mono">
                ${featuredSpecs.map(([k, v]) => `<div class="spec-row"><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join("")}
              </dl>` : ""}
            ${featuredProject.technologies.length ? `<div class="project-stack">${renderTags(featuredProject.technologies)}</div>` : ""}
          </div>
          <div class="featured-project-actions">
            <a class="featured-project-link" href="#${projectsSection.id}">Inspect architecture ${icon("arrow-down", 14)}</a>
            ${featuredProject.link ? `<a class="featured-repo-link mono" href="${escapeHtml(featuredProject.link.href)}" target="_blank" rel="noopener noreferrer">${icon("github", 14)} source ${icon("arrow-up-right", 13)}</a>` : ""}
          </div>
        </aside>` : ""}
    </div>
    ${skillGroups.length ? `
      <div class="focus-ribbon mono" aria-label="Core technical focus">
        <span class="focus-ribbon-label">FOCUS</span>
        <span class="focus-ribbon-items">${skillGroups.map((g) => `<span>${renderInline(g.category)}</span>`).join('<span class="focus-sep" aria-hidden="true">·</span>')}</span>
      </div>` : ""}
  `;

  sectionsContainer.innerHTML = portfolioSections
    .map(
      (section, index) => `
        <section class="section ${index % 2 ? "section-alt" : ""}" id="${section.id}" aria-labelledby="heading-${section.id}">
          <div class="container">
            <div class="section-label">
              <span class="mono section-idx">[${String(index + 2).padStart(2, "0")}]</span>
              <h2 id="heading-${section.id}">${renderInline(formatSectionTitle(section.title))}</h2>
            </div>
            <div class="section-content">${renderSectionContent(section)}</div>
          </div>
        </section>`,
    )
    .join("");

  const hasContact = resume.phone || visibleContacts.length;
  if (hasContact) {
    const contactSection = document.createElement("section");
    contactSection.className = "section section-alt";
    contactSection.id = "contact";
    contactSection.setAttribute("aria-labelledby", "heading-contact");
    contactSection.innerHTML = `
      <div class="container contact-container">
        <div class="section-label">
          <span class="mono section-idx">[${String(portfolioSections.length + 2).padStart(2, "0")}]</span>
          <h2 id="heading-contact">Contact</h2>
        </div>
        <div class="contact-panel spotlight-card" data-reveal>
          <p class="contact-heading">Let's talk <em>engineering.</em></p>
          <p class="contact-subcopy">Interested in backend systems, security, or building something reliable? Reach out directly.</p>
          <div class="contact-grid">${contactCards}</div>
        </div>
      </div>`;
    sectionsContainer.append(contactSection);
    nav.insertAdjacentHTML("beforeend", '<a href="#contact">Contact</a>');
  }

  footer.innerHTML = `
    <div class="container footer-inner">
      <div class="footer-meta">
        <span class="mono footer-name">${escapeHtml(resume.name)}</span>
        <span class="footer-dot" aria-hidden="true">·</span>
        <span>${resume.role ? escapeHtml(resume.role) : "Portfolio"}</span>
        ${resume.location ? `<span class="footer-dot" aria-hidden="true">·</span><span class="mono">${escapeHtml(resume.location)}</span>` : ""}
      </div>
      <a href="#top" class="back-to-top mono">Back to top ${icon("arrow-up", 13)}</a>
    </div>
  `;

  const navLinks = [...nav.querySelectorAll("a")];
  const sections = [...sectionsContainer.querySelectorAll("section")];
  setupThemeToggle();
  setupScrollEffects(siteNav, sections, navLinks);
  setupRevealAnimations();
  setupSpotlightCards();
  setupCopyButtons();
  setupProjectFilters();
  setupPipelineHighlight();

  let resumePdfUrl = null;
  detectCompiledResumePdf().then((url) => {
    resumePdfUrl = url;
  });

  const emailContact = visibleContacts.find((c) => safeHref(c.href).startsWith("mailto:"));
  const emailValue = emailContact ? safeHref(emailContact.href).slice("mailto:".length) : "";
  const githubContact = visibleContacts.find((c) => /github\.com/i.test(c.href));
  const linkedinContact = visibleContacts.find((c) => /linkedin\.com/i.test(c.href));

  const commands = [
    ...portfolioSections.map((section, idx) => ({
      group: "Navigate",
      label: formatSectionTitle(section.title),
      hint: String(idx + 2).padStart(2, "0"),
      icon: /project/i.test(section.title)
        ? "code"
        : /skill/i.test(section.title)
          ? "layers"
          : /educat/i.test(section.title)
            ? "graduation"
            : /achiev/i.test(section.title)
              ? "trophy"
              : "briefcase",
      run: () => document.getElementById(section.id)?.scrollIntoView({ behavior: "smooth" }),
    })),
    ...(hasContact
      ? [
          {
            group: "Navigate",
            label: "Contact",
            hint: String(portfolioSections.length + 2).padStart(2, "0"),
            icon: "mail",
            run: () => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" }),
          },
        ]
      : []),
    {
      group: "Actions",
      label: "Resume PDF",
      hint: "Open / Print",
      icon: "printer",
      run: () => {
        if (resumePdfUrl) window.open(resumePdfUrl, "_blank", "noopener,noreferrer");
        else window.print();
      },
    },
    ...(emailValue
      ? [
          {
            group: "Actions",
            label: "Copy Email",
            hint: emailValue,
            icon: "copy",
            run: async () => {
              try {
                await navigator.clipboard.writeText(emailValue);
                showToast("Email copied to clipboard");
              } catch {
                showToast("Could not copy email");
              }
            },
          },
        ]
      : []),
    ...(resume.phone
      ? [
          {
            group: "Actions",
            label: "Copy Phone",
            hint: resume.phone,
            icon: "phone",
            run: async () => {
              try {
                await navigator.clipboard.writeText(resume.phone);
                showToast("Phone number copied to clipboard");
              } catch {
                showToast("Could not copy phone number");
              }
            },
          },
        ]
      : []),
    {
      group: "Actions",
      label: "Toggle Color Theme",
      hint: "Dark / Light",
      icon: "cpu",
      run: () => document.querySelector("#theme-toggle")?.click(),
    },
    ...(githubContact
      ? [
          {
            group: "Links",
            label: "Open GitHub",
            hint: "↗",
            icon: "github",
            run: () => window.open(safeHref(githubContact.href), "_blank", "noopener,noreferrer"),
          },
        ]
      : []),
    ...(linkedinContact
      ? [
          {
            group: "Links",
            label: "Open LinkedIn",
            hint: "↗",
            icon: "linkedin",
            run: () => window.open(safeHref(linkedinContact.href), "_blank", "noopener,noreferrer"),
          },
        ]
      : []),
  ];
  setupCommandPalette(commands);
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
      <h1 class="hero-name" style="font-size: clamp(2.4rem, 5vw, 3.6rem);">Content unavailable</h1>
      <p class="loading-message" role="alert">
        ${escapeHtml(error instanceof Error ? error.message : "An unexpected error occurred.")}
        Open this page through a local web server (not as a file) and make sure resume.tex is alongside index.html.
      </p>`;
  }
}

if (typeof document !== "undefined") {
  start();
}
