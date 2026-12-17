# Build scripts

These regenerate every file in `side-income/`. They are the full source, not notes.

```bash
cd side-income/_build
node intake.js ../01-resume-service/Client-Intake-Questionnaire.docx
node sample.js ../01-resume-service/Sample-Before-and-After.docx
node flyer.js ../03-softball /tmp/preview.png /tmp/flyer.html   # PDF + social PNG

# Etsy youth-sports kit
python3 youth_xlsx.py /path/to/empty-dir             # both workbooks; then run the xlsx skill's recalc.py on each
node youth_web.js ../04-etsy-youth-sports/buyer-files # phone versions, scorecard PDF, Start-Here.pdf
node youth_heroes.js <xlsx-render-dir> <scratch-dir>  # 2000x2000 listing images
```

Copy the recalculated workbooks into `buyer-files/1-true-cost/` and `buyer-files/3-season-command-center/`.
The hero script needs PNG renders of the workbooks (LibreOffice to PDF, then `pdftoppm -png -r 110`).

Requires Node with the `docx` and `playwright` packages; Python with `openpyxl` and `Pillow`.
To change the flyer details, edit the `C` object at the top of `flyer.js`.
