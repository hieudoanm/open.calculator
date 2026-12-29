# Assets

Canonical brand assets for Open Math. The identity is intentionally monochrome:
flat black and white only, with no gradients or accent colors.

| Path            | Purpose                                  |
| --------------- | ---------------------------------------- |
| `branding/svg/` | Editable vector masters                  |
| `branding/png/` | Generated raster versions of the masters |
| `demo/`         | Captured product screenshots/demo media  |

## Scripts

```bash
assets/svg-to-png.sh    # render every SVG master to a sibling PNG
assets/sync-assets.sh   # sync branding into packages and regenerate app icons
```

`sync-assets.sh` copies `logo.svg` and `favicon.svg` into both package public
folders, renders web PNG/ICO assets, and invokes `tauri icon` for the mobile
shell. Set `SKIP_TAURI_ICONS=1` to skip the Tauri icon regeneration.
