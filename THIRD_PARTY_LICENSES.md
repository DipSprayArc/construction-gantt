# Third-Party Licenses

This project includes code from the following third-party packages. Full license texts will be inlined before the first npm publish.

## @svar-ui/react-gantt

**Package:** `@svar-ui/react-gantt` ^2.6.1
**License:** MIT License
**Source:** https://github.com/svar-widgets/gantt

> Note: The full MIT license text and copyright notice for `@svar-ui/react-gantt` will be inlined here manually before the v0.1 npm publish, per ADR-004 attribution requirements.

## html-to-image

**Package:** `html-to-image` ^1.11.13
**License:** MIT License
**Source:** https://github.com/bubkoo/html-to-image

Used internally by `construction-gantt/export` to capture the rendered Gantt as a PNG.

## jsPDF

**Package:** `jspdf` ^2.5.2
**License:** MIT License
**Source:** https://github.com/parallax/jsPDF

Used internally by `construction-gantt/export` to embed the captured PNG in a PDF page.

## SheetJS Community Edition (xlsx)

**Package:** `xlsx` ^0.18.5
**License:** Apache License 2.0
**Source:** https://git.sheetjs.com/sheetjs/sheetjs

Used internally by `construction-gantt/export` to write the project's task data to `.xlsx`. Apache-2.0 is compatible with this package's MIT distribution; SheetJS sources remain under their original Apache-2.0 license.

## fast-xml-parser

**Package:** `fast-xml-parser` ^4.5.6
**License:** MIT License
**Source:** https://github.com/NaturalIntelligence/fast-xml-parser

Used internally by `construction-gantt`'s MSPDI XML interop (`parseMspdi`, `serializeMspdi`) for reading and writing MS Project Data Interchange documents.
