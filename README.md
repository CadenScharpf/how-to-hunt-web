# How to Hunt

The [game site](https://howtohunt.cadenscharpf.com/) includes an illustrated cover, a gallery of actual gameplay, a field guide and the Windows playtest. This repository contains the public website and the compiled player. Unity source, local configuration and save files stay out of the site.

## Development

Use Node 24 and pnpm 11.25.0. Run `pnpm install --frozen-lockfile` and `pnpm dev`. Vite serves the TanStack Start app locally on port 3000. Run `pnpm build`, `pnpm typecheck` and `pnpm test` to check a release.

## Windows builds

Run `pnpm sync:game` after packaging a tested player in the sibling game checkout or pass the path to a new ZIP. Verify the archive with `pnpm test`. Commit the archive, SHA256SUMS and src/release.json together. The download URL includes the hash so updates get a new cache key. All LAN players need the same build.

## Deployment

Run `bash build.prod.sh` locally, then `bash scripts/smoke-production.sh`. The default gateway listens on 127.0.0.1 port 18470. The read-only download mount supports partial requests without passing the ZIP through the rendering process. Shut down the test stack with `docker compose down`.

Push to main. GitHub Actions verifies the release and private Compose topology, runs the production smoke test and promotes the tested commit to production. The central HomeLab task polls that branch, builds the isolated stack, checks public health and verifies the downloaded bytes. Only the gateway joins the shared ingress network. The proposed entry in homelab is disabled by design. The live registry belongs to the infrastructure repo.

The two typefaces are distributed under the SIL Open Font License. See public/fonts/ThirdPartyNotices.txt and the notices in the Windows archive.
