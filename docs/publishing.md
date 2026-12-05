# Publishing Catch

The publishing flow deliberately separates reproducible packaging from store
submission:

1. Pull requests and pushes to `main` run `.github/workflows/ci.yml`.
2. A semantic version tag such as `v1.2.3` builds both variants and creates a
   GitHub release with `catch-chrome-1.2.3.zip` and
   `catch-firefox-1.2.3.zip`.
3. The manually dispatched `Publish to browser stores` workflow rebuilds that
   exact tag and submits one or both variants for store review.

Store submission is manual at the GitHub Actions level so a release can be
inspected before an irreversible review submission. Configure the
`browser-stores` GitHub environment with required reviewers for an additional
approval gate.

## One-time Chrome setup

The first listing should be created in the Chrome Web Store Developer
Dashboard. Upload a release ZIP, then complete the store listing, distribution,
privacy, permissions justification, support contact, and screenshots. The
listing must exist before the v2 API can upload an update.

Enable the Chrome Web Store API in a Google Cloud project and create a service
account. Add that service account to the publisher account in the Chrome Web
Store Developer Dashboard. Connect GitHub Actions to the service account with
Google Workload Identity Federation; avoid a long-lived JSON key.

Set these GitHub environment variables on `browser-stores`:

- `GCP_WORKLOAD_IDENTITY_PROVIDER`: full provider resource name, for example
  `projects/123456789/locations/global/workloadIdentityPools/github/providers/repository`
- `GCP_SERVICE_ACCOUNT`: service account email
- `CWS_PUBLISHER_ID`: publisher ID from the Developer Dashboard
- `CWS_EXTENSION_ID`: ID of the existing Catch listing

The workflow uses the Chrome Web Store API v2. It uploads the ZIP, waits for
processing, and submits it for review with automatic publishing after approval.

## One-time Firefox setup

Create an account on addons.mozilla.org and submit the first release manually.
Keep the permanent Manifest V3 add-on ID `catch@sorkos.net`; changing it would
create a different extension. Complete the listing, privacy disclosures,
categories, license, support details, screenshots, and reviewer notes.

Create AMO API credentials and set these GitHub environment secrets on
`browser-stores`:

- `AMO_JWT_ISSUER`
- `AMO_JWT_SECRET`

Later versions are submitted by `web-ext` to the existing listed add-on. Firefox
signs approved packages; the unsigned GitHub ZIP remains useful for review and
temporary development installs.

## Release checklist

1. Merge the intended release commit into `main` and confirm CI is green.
2. Update store text, screenshots, privacy disclosures, and reviewer notes when
   extension behavior or permissions changed.
3. Create and push an annotated semantic version tag:

   ```text
   git tag -a v1.2.3 -m "Catch 1.2.3"
   git push origin v1.2.3
   ```

4. Inspect the two ZIP files attached to the generated GitHub release.
5. Run **Actions -> Publish to browser stores -> Run workflow**, enter the same
   tag, and choose the target.
6. Follow both store reviews in their developer dashboards. A successful
   workflow means "submitted for review", not necessarily "already public".

Do not reuse a version number: Chrome and AMO both require every uploaded update
to have a version higher than the currently submitted version.
