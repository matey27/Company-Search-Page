# Company search page approaches

**Created:** 12/29/2026 16:26:01  
**Updated:** 12/29/2026 17:56:31  
**Exported:** 12/29/2026 18:26:43  
**Link:** [https://claude.ai/chat/aa61273c-a9b4-3a7f-8655-e52664ae2a02](https://claude.ai/chat/aa61273c-a9b4-3a7f-8655-e52664ae2a02)  

## User:

> 12/29/2026 16:26:01

> File: companies.csv

I am building a company search page with following specifications:
The task: build a company search
People rarely type a company’s name the way it’s registered. Build a search page over our list of 600 made-up companies that finds the right one anyway. It should:

* Find companies by name, old name or company number, even with a spelling mistake
* Show enough to tell two similar companies apart
* Filter by state and status
* Make it clear when nothing matches, and what to try next

I have also attached the csv file which includes the company information.
Don't give me the code yet. First suggest me different ways in which i can build this along with its pros and cons.

## Assistant:

> 12/29/2026 16:26:24

I'll look through the company data first, so the options fit what's actually in it.

> Comparing candidate approaches for the company-matching tool.
>
> - Read guidance for inspecting uploaded files
> - Profile the company CSV
> - Checking the structure of company registration numbers.
> - Check duplicates and number patterns
> - Comparing candidate approaches for the company-matching tool.
> - **Done**

I'd do the matching in the browser with our own ranking rules (option 1). The list is small (600 rows, about 61 KB), and the hard part is telling lookalikes apart.

**What the data shows**

- **Shared names are the norm.** 308 companies have exactly the same current name as at least one other, and 57 share both name and state.
- **Old names can collide with current ones.** 30 records have an old name that is also a current name in the list, so results need to say which one matched.
- **Spellings vary.** There are forms like "Pvt Ltd" and "Private Limited", or "(India)" and "India".
- **Company numbers are structured.** They include the state and incorporation year, and these match the other columns in every row.

**Ways to build it**

**1. In the browser, with our own matching.** The page loads all the data, cleans up names, and scores typos with rules we write.

- Pros: it's instant, needs no server and is easy to host. We control the ranking and can explain why each result matched.
- Cons: we have to write and test the typo handling ourselves. The whole list is downloaded by every visitor, and this would need rethinking if it grew very large.

**2. In the browser, with a search library** such as Fuse.js or MiniSearch.

- Pros: typo tolerance comes ready-made, so there's less to build. It still needs no server.
- Cons: the scores can be harder to explain and tune, and loose settings return junk instead of "no match". Company numbers and old names still need custom rules.

**3. A backend with a database**, such as PostgreSQL with its trigram (similar-text) matching.

- Pros: it handles much larger and frequently updated lists. The data stays on the server, and filtering is straightforward.
- Cons: you have to run a server and database. Ranking still needs tuning, which is a lot of setup for 600 rows.

**4. A dedicated search engine** such as Typesense, Meilisearch or Elasticsearch.

- Pros: strong typo tolerance, filtering and speed at scale.
- Cons: it's another service to run or pay for, and keep in sync. Its general-purpose ranking still needs adjusting for old names and company numbers.

I wouldn't use AI or meaning-based search here. The problem is misspellings and near-identical names, and it would add cost and make results less predictable.

**What matters whichever you choose**

- **Ranking:** exact number first, then exact current name, old name, and close spellings.
- **Telling companies apart:** show number, state, status, incorporation date, old name and paid-up capital.
- **Number typos:** label these "close match", because one wrong digit could point to a different company.
- **No results:** say if filters are hiding matches, offer to clear them, and suggest a shorter name or the company number.

Is this a demo or small internal tool with a fairly fixed list, or will the list grow and change often? For the first, I'd go with option 1, as a single page you can open directly. For the second, I'd pick option 3.

## User:

> 12/29/2026 16:34:51

if i choose the option 1, how will we go about the project? what will be the steps involved and how is the matching exactly performed please explain.

## Assistant:

> 12/29/2026 16:35:02

> Checking the old-name match for the company.
>
> - Checking the old-name match for the company.
> - **Done**

We build the matching first and test it, then put the screen around it.

## Steps

1. **Prepare the data.** Convert the CSV into data embedded in the page, so it opens with a double-click. Each record keeps its original text for display, plus a cleaned copy for searching.
2. **Write test searches.** List what people might type and which companies should come up, including searches that should return nothing.
3. **Build the matching** and adjust it until those tests pass.
4. **Build the page:** search box, state and status filters, result cards and the no-match message.
5. **Try it by hand** with sloppy typing, lookalike names and a phone-sized screen.

## How matching works

**Cleaning.** The same rules apply to the company data and to what's typed: lowercase, remove punctuation and extra spaces, and treat "Pvt" as "Private" and "Ltd" as "Limited". So "(India)" and "India" become the same.

**Name or number?** Input that looks like a company number (mostly digits, or the U/L pattern) is matched against numbers. Everything else is matched against current and old names.

**Spelling mistakes.** We compare word by word and count the edits needed to turn one word into the other: a letter added, missed, wrong or swapped with its neighbour. "Quilon" is one edit from "Quillon".

| Length of typed word | Mistakes allowed |
|---|---|
| 1–3 letters | None |
| 4–7 letters | 1 |
| 8 or more | 2 |

Every important word you type must match something, in any order, and half-typed words count ("textil" finds "Textiles"). "Private" and "Limited" are optional, but help the ranking when they match. We also check for missing or extra spaces ("blue peak" for "Bluepeak").

**Company numbers.** A full exact number goes straight to the top. Part of a number, such as the last six digits, also works. A full number with one or two wrong characters appears only as a labelled "close match".

## How results are ordered

1. Exact company number
2. Exact current name
3. Exact old name
4. Partial name (all typed words found)
5. Misspelled name, fewest mistakes first

Within a tie, I'd show Active companies first, then sort alphabetically. Each result says why it matched, for example "Matched old name: Everline Foods Pvt Ltd".

## Filters and no matches

Filters narrow the matches after scoring. If they hide everything, the page says how many matches are hidden and offers to clear them. If nothing matches at all, it suggests fewer words, the old name or the company number.

The main trade-off is strictness: allowing more mistakes finds more, but also brings in wrong companies. The limits above are a starting point that the test searches will check.

If this approach and the Active-first ordering suit you, shall I go ahead and build it?

## User:

> 12/29/2026 16:40:58

draw the system architecture for this system.

## Assistant:

> 12/29/2026 16:41:18

> Sketching the diagram's layout and color scheme.
>
> - Sketching the diagram's layout and color scheme.
> - **Done**

Everything runs in the visitor's browser, and the CSV is converted into page data once, before anyone searches. Here's the drawing.

> [Interactive Widget: company_search_architecture]

The main thing to notice is that there's no server or database: after the page loads, every search and filter happens on the visitor's device. The catch is that when the company list changes, you need to run the data preparation again and republish the page.

## User:

> 12/29/2026 16:47:20

suggest the best technology stack for this architecture

## Assistant:

> 12/29/2026 16:47:25

> Choosing the stack for the project.
>
> - Choosing the stack for the project.
> - **Done**

For this design I'd keep it very small: **plain HTML, CSS and JavaScript, with Python to prepare the data.**

| Part | Choice | Why |
|---|---|---|
| Page | HTML and CSS | One search box, two filters and a result list need no framework |
| Logic | JavaScript | Runs in every browser with nothing to install |
| Matching | Our own code | Gives control over typo limits, old names and number matches |
| Data preparation | Python script | Reads the CSV, cleans the text and builds it into the page |
| Tests | Node's built-in test runner | Checks the test searches without extra libraries |
| Hosting | Any static host, such as GitHub Pages or Netlify | There's no server code to run |

The end product is **a single HTML file** with the data, styles and script inside. It opens with a double-click and works offline once you have it.

**What I'd leave out**

- **React or Vue:** worth adding if this grows into several screens or becomes part of an existing app. If your team already uses one, use it.
- **TypeScript:** helpful for a larger or long-lived codebase, but it adds a compile step here.
- **Fuse.js or MiniSearch:** our rules for old names and lookalike companies would still have to be written around them.
- **A database or backend:** only needed if the list gets much bigger, changes often or must not be fully downloadable.

**Project layout**

- `companies.csv`: the source data
- `build.py`: prepares the data and produces the page
- `src/`: the page, styles and matching code
- `tests/`: the test searches
- `dist/index.html`: the finished page

The matching code should live in its own file, separate from the screen code. That lets us test it directly, and reuse its logic if you later move to React or a backend.

## User:

> 12/29/2026 16:50:41

Since we have finalized the algorithm and tech stack, lets start the implementation now.

## Assistant:

> 12/29/2026 16:51:30

> Choosing the order of match tiers and the cleaning rules.
>
> - Choosing the order of match tiers and the cleaning rules.
> - **Done**

I'll start by building the matching and testing it against your data, then put the search page around it.

> Checking the test data file's location.
>
> - Read design guidance for the search page
> - Write the project, build the page and run tests
> - Checking the test data file's location.
> - Rebuild and run the tests
> - Copy the page and project to outputs
> - Presenting file(s)...
> - **Done**

I've built the search page. Open `company-search.html` in any browser, with no server or install needed. The zip has the source, the build script and the tests.

It searches by current name, old name or company number, allows for spelling and spacing mistakes, and filters by state and status. Each result shows why it matched and warns when other companies share the exact name. If nothing shows, it says whether your filters are hiding matches or suggests what to try next.

All 12 matching tests pass on your data. I haven't tried the screen itself in a browser, so please check the layout on your computer and phone.

Some searches to try:

- `quilon agro` (misspelled)
- `Everline Foods` (an old name)
- `100411` (last digits of a company number)
- `blue peak` (extra space)
- `zzqxv` (no match)

When the list changes, replace `companies.csv`, run `python build.py` and use the new `dist/index.html`.

> File: [/mnt/user-data/outputs/company-search.html](https://claude.ai/api/organizations/270b20b2-8ae5-4700-9430-d9180fe28cd6/conversations/aa61273c-a9b4-3a7f-8655-e52664ae2a02/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fcompany-search.html)

> File: [/mnt/user-data/outputs/company-search-project.zip](https://claude.ai/api/organizations/270b20b2-8ae5-4700-9430-d9180fe28cd6/conversations/aa61273c-a9b4-3a7f-8655-e52664ae2a02/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fcompany-search-project.zip)

## User:

> 12/29/2026 17:06:03

explain the code in each file and how is it happening?

## Assistant:

> 12/29/2026 17:06:14

> Checking how the matcher scores company names.
>
> - Checking how the matcher scores company names.
> - **Done**

The project has one flow: `build.py` turns the CSV into a finished page, and that page runs the search in the browser.

`companies.csv` + `matcher.js` + `page.html` → `build.py` → `index.html`

## `build.py`: assembles the page

1. Reads `companies.csv` and renames the columns to short keys, such as `company_number` to `number`.
2. Reads `page.html`, which has two placeholders, `/*MATCHER*/` and `/*DATA*/`.
3. Replaces them with the matching code and the company data. Any `<` in the data is escaped, so it can't break out of the script.
4. Writes `dist/index.html`, plus `dist/data.json` for the tests.

`company-search.html` is a copy of that `index.html`.

## `src/matcher.js`: decides what matches

| Function | What it does |
|---|---|
| `clean` | Lowercases, strips punctuation, expands "Pvt" and "Ltd", and splits into words |
| `core` | Drops "private" and "limited", unless nothing else is left |
| `allowed` | Sets the mistake limit (0, 1 or 2) by word length |
| `distance` | Counts the edits between two strings, with a neighbouring-letter swap counting as one |
| `typoCost` | Also compares against the start of a word, for half-typed words with typos |
| `matchName` | Tries an exact match, then word by word, then with spaces removed |
| `looksLikeNumber` | Decides whether you typed a number or a name |
| `matchNumber` | Checks for an exact, partial or close number |
| `matchCompany` | Tries current and old names and keeps the better one |
| `search` | Scores every company, sorts, then filters and counts what's hidden |

Each match gets a **tier** (1 is best): exact number, exact name, exact old name, partial, then misspelled. Ties go to fewer mistakes, then closer wording, current over old name, Active status, and alphabetical order.

For example, with `quilon agro`:

1. `clean` gives `quilon` and `agro`.
2. `agro` matches directly.
3. `quilon` is one edit from `quillon`, which is within the limit for six letters.
4. Quillon Agro lands in tier 5, labelled "Similar spelling of name".

## `src/page.html`: what you see

- **HTML and CSS:** the search box, two dropdowns, result list and light and dark colours.
- **Setup:** fills the dropdowns from the data and counts companies that share a name.
- `render`: calls `Matcher.search`, then writes the count, messages and first 25 results.
- `card`: builds one result, escaping the text so it displays safely.
- **Events:** typing or changing a filter redraws the list. "Show more" adds 25.

## `tests/matcher.test.js`: checks the matching

It runs searches against your real data: misspellings, an old name, number fragments, spacing errors, nonsense input and hidden filter matches. Run `python build.py` first, then `node --test tests/matcher.test.js`.

The tests cover only the matching, not the screen. To tune strictness, change `allowed` in `matcher.js`, rebuild and rerun them.

## User:

> 12/29/2026 17:21:13

i have two questions:

1. when my typing company number, it is showing no matches till i type the 4th number, why is that so
2. when i type quiolln, it is showing no matches found , why?

## Assistant:

> 12/29/2026 17:21:22

> Deciding how short input matches company numbers.
>
> - Deciding how short input matches company numbers.
> - **Done**

Both come from limits in the matching rules, and both can be changed.

## 1. Company numbers need 4 characters

Part of a number is only searched once you've typed at least 4 characters (`q.length >= 4` in `matchNumber`). So `U91` shows nothing, while `U915` starts matching.

The limit is there because very short fragments match a lot of companies. But showing "no company matches" while you're still typing is misleading. A better behaviour would be to show "Keep typing: enter at least 4 characters of the number".

## 2. `quiolln` has two mistakes

To turn `quiolln` into `quillon`, you have to remove the `o` after `i`, then add an `o` before `n`. That's 2 edits.

The word has 7 letters, and words of 4–7 letters are allowed only 1 mistake, so it's rejected.

The fix is to allow 2 mistakes from 7 letters instead of 8, by changing this line in `matcher.js`:

```js
const allowed = n => n < 4 ? 0 : n < 7 ? 1 : 2;
```

The trade-off is that looser matching can bring in unrelated companies. Results with fewer mistakes still rank higher, but I'd test it against your data first.

Shall I make both changes, add `quiolln` and a short number to the tests, and rebuild the page?

## User:

> 12/29/2026 17:26:39

what should i edit in the code so that it shows, "Keep typing: enter at least 4 characters of the number" when the user has entered only 3

## Assistant:

> 12/29/2026 17:26:45

> Extending the number-like check in page.html.
>
> - Extending the number-like check in page.html.
> - **Done**

Edit `src/page.html`, inside the `render` function. Find the line that starts `$('note').innerHTML = note;` and add these two lines **just above it**:

```js
  if (/^([UL]\d{1,2}|\d{1,3})$/i.test(query.trim()))
    note = '<p>Keep typing: enter at least 4 characters of the number.</p>';
```

Then rebuild the page:

```
python build.py
```

Open the new `dist/index.html`. The `company-search.html` you downloaded earlier is a separate copy and won't change.

The pattern catches the start of a number that's still too short:

| Typed | Message shown? |
|---|---|
| `100` or `U91` | Yes |
| `1` or `U9` | Yes, since these are also too short |
| `U915` or `1004` | No, the search runs |
| `U` or `Uda` | No, these are treated as names |

If you want the message only at exactly 3 characters, use `/^([UL]\d{2}|\d{3})$/i` instead.

You don't need to change `matcher.js` for this.

## User:

> 12/29/2026 17:34:06

is this how it is supposed to be done?

```html
  if (/^([UL]\d{1,2}|\d{1,3})$/i.test(query.trim()))
    note = '<p>Keep typing: enter at least 4 characters of the number.</p>';
  $('note').innerHTML = note;
```

## Assistant:

> 12/29/2026 17:34:09

> Checking how short search queries match names.
>
> - Checking how short search queries match names.
> - **Done**

Yes, that's correct. The check sits just above `$('note').innerHTML = note;`, so it replaces the "no match" message before it appears on screen.

Make sure these lines are inside the `render` function in `src/page.html`, after the existing `if (!total) ...` statement ends with its semicolon. Then run `python build.py`, open `dist/index.html` and type `100`. You should see the "Keep typing" message, and adding a fourth digit should bring up results.

## User:

> 12/29/2026 17:35:30

![1798545906403_image.png](https://claude.ai/api/270b20b2-8ae5-4700-9430-d9180fe28cd6/files/fcc3ed6f-ecad-42fe-8de9-014f57db396f/preview)

```text
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Company search</title>
<style>
:root{color-scheme:light dark;--bg:#f3f6f5;--card:#fff;--ink:#14272e;--soft:#526a72;--line:#cbd8d7;--accent:#0b6b63;--ok:#1d6b35;--warn:#8a5300;--bad:#a12d2d}
@media(prefers-color-scheme:dark){:root{--bg:#101a1d;--card:#172528;--ink:#e6efee;--soft:#9db3b7;--line:#30454a;--accent:#63c9bd;--ok:#7fd196;--warn:#e8b35c;--bad:#f09a9a}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 "Segoe UI",system-ui,sans-serif}
main{max-width:46rem;margin:auto;padding:2rem 1rem}
h1{font:600 1.9rem/1.2 Georgia,serif;margin:0 0 1rem}
input,select,button{font:inherit;color:inherit;background:var(--card);border:1px solid var(--line);border-radius:6px;padding:.55rem .7rem}
#q{width:100%;border:2px solid var(--accent);font-size:1.15rem}
.filters{display:flex;gap:.5rem;flex-wrap:wrap;margin:.6rem 0 1.2rem}
button{cursor:pointer}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
ul{list-style:none;margin:0;padding:0;background:var(--card);border-top:2px solid var(--ink)}
li{padding:.9rem 1rem;border-bottom:1px solid var(--line)}
h2{font:600 1.1rem Georgia,serif;margin:0}
.head{display:flex;justify-content:space-between;gap:1rem;align-items:baseline}
.status{font-weight:600;white-space:nowrap;color:var(--bad)}
.Active{color:var(--ok)}.Amalgamated{color:var(--warn)}
p{margin:.2rem 0}
.soft{color:var(--soft);font-size:.9rem}
.why{color:var(--accent);font-size:.9rem}
dl{display:flex;flex-wrap:wrap;gap:.2rem 1.5rem;margin:.4rem 0 0;font-size:.9rem}
dt{color:var(--soft);font-size:.8rem}dd{margin:0;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.note{margin:0 0 .8rem}
#more{margin-top:1rem}
</style>
</head>
<body>
<main>
<h1>Company search</h1>
<label for="q">Name, old name or company number</label>
<input id="q" type="search" autocomplete="off" spellcheck="false" autofocus>
<div class="filters">
<select id="state" aria-label="State"><option value="">All states</option></select>
<select id="status" aria-label="Status"><option value="">All statuses</option></select>
</div>
<div id="note" class="note" aria-live="polite"></div>
<ul id="list"></ul>
<button id="more">Show more</button>
</main>
<script>/*MATCHER*/</script>
<script>
const DATA = /*DATA*/;
const $ = id => document.getElementById(id);
const esc = s => s.replace(/[&<>"]/g, ch => `&#${ch.charCodeAt(0)};`);
let limit = 25;
for (const key of ['state', 'status'])
  for (const v of [...new Set(DATA.map(c => c[key]))].sort()) $(key).add(new Option(v, v));
const sameName = {};
for (const c of DATA) sameName[c.name] = (sameName[c.name] || 0) + 1;

function card({ c, m }) {
  const date = new Date(c.date + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const others = sameName[c.name] - 1;
  const fields = [['Company number', c.number], ['State', c.state], ['Incorporated', date],
    ['Paid-up capital', '₹' + Number(c.capital).toLocaleString('en-IN')]];
  return `<li><div class="head"><h2>${esc(c.name)}</h2><span class="status ${esc(c.status)}">${esc(c.status)}</span></div>
  ${m.why ? `<p class="why">${esc(m.why)}</p>` : ''}
  ${c.oldName ? `<p class="soft">Formerly ${esc(c.oldName)}</p>` : ''}
  ${others ? `<p class="soft">${others} other ${others > 1 ? 'companies have' : 'company has'} this exact name. Check the number and state.</p>` : ''}
  <dl>${fields.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></li>`;
}

function render() {
  const query = $('q').value, filters = { state: $('state').value, status: $('status').value };
  const { results, hidden } = Matcher.search(DATA, query, filters);
  const total = results.length;
  const clear = '<button id="clear">Clear filters</button>';
  let note = `<p>${total} ${total === 1 ? 'company' : 'companies'}</p>`;
  if (hidden && query.trim()) note += `<p class="soft">${hidden} more hidden by filters. ${clear}</p>`;
  if (!total) note = hidden
    ? `<p><strong>Your filters hide ${hidden === 1 ? 'the only match' : `all ${hidden} matches`}.</strong></p>${clear}`
    : `<p><strong>No company matches this search.</strong></p><p>Try one distinctive word from the name, a former name, or the last six digits of the company number.</p>`;
  if (/^([UL]\d{1,2}|\d{1,3})$/i.test(query.trim()))
    note = '<p>Keep typing: enter at least 4 characters of the number.</p>';
  $('note').innerHTML = note;
  $('list').innerHTML = results.slice(0, limit).map(card).join('');
  $('more').hidden = total <= limit;
  if ($('clear')) $('clear').onclick = () => { $('state').value = $('status').value = ''; refresh(); };
}
const refresh = () => { limit = 25; render(); };
$('q').oninput = $('state').onchange = $('status').onchange = refresh;
$('more').onclick = () => { limit += 25; render(); };
render();
</script>
</body>
</html>
```

no i dont see it.
this is my page.html

## Assistant:

> 12/29/2026 17:35:34

> Checking whether the page file has been rebuilt.
>
> - Checking whether the page file has been rebuilt.
> - **Done**

Your code is correct, so the page in your screenshot was most likely built before the edit, or is still the old copy. Editing `page.html` doesn't change the page until you rebuild it.

1. Save `page.html` in the `src` folder.
2. Open a terminal in the project's main folder (the one with `build.py`) and run:
   ```
   python build.py
   ```
   It should print `600 companies built`.
3. Open `dist/index.html`, not the `company-search.html` you downloaded earlier. If it's already open, refresh it.

Check the browser's address bar: it should end in `dist/index.html`.

If it still doesn't appear, open `dist/index.html` in a text editor and search for `Keep typing`. If it isn't there, the build used a different `page.html`, often because there's a second copy of the project or the file was saved elsewhere.

Your screenshot also shows the search box's outline cutting into the label above it. To fix that, add this line inside `<style>` before rebuilding:

```css
label{display:block;margin-bottom:.4rem}
```

## User:

> 12/29/2026 17:41:58

take different cases and stepwise explain how the input moves through the system

## Assistant:

> 12/29/2026 17:42:09

> Checking the search query "quilon agro" against company names.
>
> - Checking the search query "quilon agro" against company names.
> - **Done**

Every search follows the same path, and the cases differ mainly at the matching step.

## The common path

1. You type, and `oninput` calls `refresh`.
2. `refresh` resets the list to 25 and calls `render`.
3. `render` reads the text and filters and calls `Matcher.search`.
4. `search` checks each of the 600 companies, sorts the matches, then applies the filters.
5. `render` shows the message and result cards.

## Case 1: misspelled name, `quilon agro`

1. `looksLikeNumber` says no, so it's treated as a name.
2. `clean` produces `quilon`, `agro`.
3. For Quillon Agro India, `agro` matches, and `quilon` is one edit from `quillon`.
4. It gets tier 5, labelled "Similar spelling of name".

## Case 2: old name, `Everline Foods`

1. It's treated as a name and compared with both current and old names.
2. The old name is "Everline Foods Pvt Ltd". Ignoring "private" and "limited", it's an exact match.
3. It gets tier 3, and the card shows which old name matched.

## Case 3: one wrong digit, `U91543WB1991PTC100412`

1. It's recognised as a number.
2. It isn't an exact number or part of one.
3. `matchNumber` finds it's one edit from `U91543WB1991PTC100411`.
4. It gets tier 5 with a warning to check the number.

## Case 4: extra space, `blue peak`

1. Word by word, `blue` matches the start of `bluepeak`, but `peak` fails.
2. The spaces are removed, giving `bluepeak`.
3. Names starting with that match at tier 4.

## Case 5: short number, `100`

1. With only 3 characters and no U or L, it's treated as a **name**.
2. No name matches, so there are no results.
3. In your edited `render`, the pattern replaces the no-match message with "Keep typing".

## Case 6: filtered out, a full number with the wrong state

1. `U91543WB1991PTC100411` matches exactly, at tier 1.
2. With the state set to Kerala, the filter removes this West Bengal company.
3. `results` is 0 and `hidden` is 1, so the page says your filters hide the only match and offers to clear them.

## Case 7: nonsense, `zzqxv`

1. Name matching fails word by word and with spaces removed.
2. `results` and `hidden` are both 0, so you see "No company matches this search" and what to try next.

Powered by Claude Exporter (https://www.ai-chat-exporter.net)
