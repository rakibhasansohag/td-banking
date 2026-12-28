# Contributing

Start with the [setup guide](README.md#local-setup). Use fictional names and amounts in examples, tests and screenshots. Keep credentials, environment files and private connection details out of issues and commits.

1. Create a branch and keep each commit focused on one behavior.
2. Add a test for the behavior you changed. Use a disposable local database for ledger tests.
3. Run the [project checks](README.md#checks). For interface changes, check keyboard navigation, narrow screens and both themes.
4. Describe what changed and how you verified it in the pull request. Include before and after screenshots for visible changes.

For issues involving private data, contact the maintainer privately. Avoid posting sensitive details in public issues.

## Project conventions

- Derive balances and charts from signed cents. Show the time period and account scope. Keep demo changes separate from the registered PostgreSQL ledger.
- Keep the existing brand, blue accent, responsive sidebar and shadcn/ui controls. Label accounts with their last four digits.
- Match loading skeletons to each route. Give empty states a next step and preserve keyboard focus and reduced motion.
- Validate ownership and transfers on the server. Only suggest previous recipients to registered users.
- When `graphify-out/` exists, read its graph report and wiki index before architecture work. Use Graphify queries to trace dependencies and run `python -m graphify update .` after code changes. Skip Graphify when the directory is absent.
