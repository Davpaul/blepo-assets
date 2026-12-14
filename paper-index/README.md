# KS2 maths reasoning paper index

A searchable index of the Key Stage 2 maths reasoning papers (Paper 2 and Paper 3) for 2016 to 2019 and 2024 to 2026, with their mark schemes. 318 questions, 270 with a parsed mark scheme.

This is a private study aid for checking what the SATs actually ask. It is not shipped in the plugin zip, and nothing here is copied into the app's questions.

- `build.py`: `python3 build.py <folder of pdftotext -layout files> index.json`. Expects `YYYY_p2.txt`, `YYYY_p3.txt`, `YYYY_ms.txt`.
- `index.json`: one record per question (id, year, paper, number, marks, tags, numbers, question text, mark scheme).
- `search.js`: `node search.js "hours" --tag time-units --year 2017 --paper 2 --ms`.

Known gaps: 48 questions have no mark scheme match (multi-part rows the parser did not split). Question text comes from PDF text extraction, so diagrams and tables are rough. Tags are keyword rules, so treat them as a first filter only.

## Source and licence

Test papers and mark schemes are Crown copyright, published by the Standards and Testing Agency on gov.uk under the Open Government Licence v3.0 (nationalarchives.gov.uk/doc/open-government-licence/version/3/).
