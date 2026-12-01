## the problem

IPB students on programs like Kampus Merdeka have to fill in an activity log on the Student Portal, one entry at a time, each with a photo. It takes forever.

## what I built

A Chrome extension that reads an Excel file and fills in the whole log automatically, including photos pulled from Google Drive. There's also a website with an Excel template, setup guide, and an iPhone version that runs as a userscript.

## stack

Chrome extension (Manifest V3), JavaScript, SheetJS. The Excel parser has its own tests.
