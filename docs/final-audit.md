# Final release cleanup

The branch retains the production gate (`publishReadme: false`) until credential qualification. Only README.md is generated; historical P01–P03 artwork studies remain recoverable from their original commits. The artwork sources and optimized inventory, all six animated/static pairs and four live navigation assets are retained. The legacy workflows and legacy public assets remain solely for the rollback window until production verification. Historical phase reports describe their original trees, not current file paths.

Public browser audit: all ten candidate images decoded, all four navigation anchors appeared, and the voyage ship changed position between captures. Public profile remained on the legacy design. The LinkedIn destination was aligned with the link publicly listed in the profile sidebar. External destination access and the new workflow's first real run still need verification.

Before merging: qualify PROFILE_DATA_TOKEN, refresh a closed period, enable publishReadme, rerender, run tests and checks, reconcile current main, and verify the release branch. After cutover, manually publish once, verify the public profile and workflow, then remove the legacy workflows and their unused assets in a separate reversible commit.
