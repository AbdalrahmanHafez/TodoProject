# todoproject

An Electron application with React and TypeScript

## Recommended IDE Setup

- [VSCode](https://code.visualstudio.com/) + [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) + [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)

## Project Setup

### Install

```bash
$ npm install
```

### Development

```bash
$ npm run dev
```

### Build

```bash
# For windows
$ npm run build:win

# For macOS
$ npm run build:mac

# For Linux
$ npm run build:linux
```

### Windows packaging

`npm run build:win` creates the per-user NSIS installer at
`dist\todoproject-1.0.0-setup.exe`. The unpacked app can be run directly from
`dist\win-unpacked\todoproject.exe`.

The current optimized build is about 65 MB for the installer and 232 MB unpacked. It
includes only the `en-US` Chromium locale and bundles the app's runtime dependencies.

On Windows accounts without symlink privileges, seed electron-builder's `winCodeSign`
cache once from PowerShell in the project directory:

```powershell
$archive = "$env:TEMP\winCodeSign-2.6.0.7z"
curl.exe -L --fail -o $archive "https://github.com/electron-userland/electron-builder-binaries/releases/download/winCodeSign-2.6.0/winCodeSign-2.6.0.7z"
& .\node_modules\7zip-bin\win\x64\7za.exe t $archive
& .\node_modules\7zip-bin\win\x64\7za.exe x $archive "-o$env:LOCALAPPDATA\electron-builder\Cache\winCodeSign\winCodeSign-2.6.0" "-xr!darwin" -y
```

To build a portable executable instead of the installer, run `npm run build` followed by
`npx electron-builder --win portable`.
