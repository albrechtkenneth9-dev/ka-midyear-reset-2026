# Build scripts

These regenerate every file in `side-income/`. They are the full source, not notes.

```bash
cd side-income/_build
node intake.js ../01-resume-service/Client-Intake-Questionnaire.docx
node sample.js ../01-resume-service/Sample-Before-and-After.docx
node flyer.js ../03-softball /tmp/preview.png /tmp/flyer.html   # PDF + social PNG
```

Requires Node with the `docx` and `playwright` packages.
To change the flyer details, edit the `C` object at the top of `flyer.js`.
