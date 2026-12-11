# Build Environment & Setup Fixes

This document tracks build environment, toolchain, and CI setup failures encountered during cross-platform builds and their resolutions.

---

## 1. Android CI: `sdkmanager tools` fails with `Warning: Failed to find package 'tools'`

### Failure
During the GitHub Actions Android job (`ubuntu-latest`), `android-actions/setup-android@v3` failed immediately after accepting SDK licenses:

```text
/usr/local/lib/android/sdk/cmdline-tools/16.0/bin/sdkmanager tools
Warning: Failed to find package 'tools'
Error: The process '/usr/local/lib/android/sdk/cmdline-tools/16.0/bin/sdkmanager' failed with exit code 1
```

### Cause
`android-actions/setup-android@v3` attempts to install the deprecated legacy Android SDK `tools` package by default. Newer Android SDK `cmdline-tools` (16.0+) and Google's SDK repository no longer publish the legacy `tools` package, causing `sdkmanager` to exit with code `1`.

### Fix
Removed `android-actions/setup-android@v3` from `.github/workflows/build.yml` and used the pre-installed Android SDK on `ubuntu-latest` directly:
- Locate `sdkmanager` under `${ANDROID_HOME}/cmdline-tools` (falling back to `/usr/local/lib/android/sdk`).
- Export `ANDROID_HOME` and `ANDROID_SDK_ROOT` to `GITHUB_ENV` and add the `sdkmanager` directory to `GITHUB_PATH`.
- Accept licenses and install only the modern pinned packages directly via `sdkmanager --sdk_root="${SDK_ROOT}"`:
  - `platform-tools`
  - `platforms;android-34`
  - `platforms;android-35`
  - `build-tools;35.0.1`
  - `ndk;27.2.12479018`

---

## 2. Debian CI Container: Non-UTF-8 `"C"` (`ANSI_X3.4-1968`) Locale Warning

### Failure / Warning
Inside the `debian:trixie` container, Qt 6 build tools (`qmlcachegen`) and test executables emitted locale fallback warnings:

```text
Detected locale "C" with character encoding "ANSI_X3.4-1968", which is not UTF-8.
Qt depends on a UTF-8 locale, and has switched to "C.UTF-8" instead.
```

### Cause
Minimal `debian:trixie` container images default to the POSIX `"C"` locale (`ANSI_X3.4-1968`) unless a UTF-8 locale environment variable is explicitly set.

### Fix
Set UTF-8 locale environment variables on the `debian` job in `.github/workflows/build.yml`:

```yaml
env:
  LANG: C.UTF-8
  LC_ALL: C.UTF-8
```
