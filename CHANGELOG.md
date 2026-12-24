# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-17

### Added

- First version of the ekWateur integration, created from the Gladys JavaScript template.
- One device per ekWateur contract (electricity, gas): consumption index, price per kWh and monthly subscription, read from the customer account (cloud, France).
- Scene triggers `new_reading` and `price_changed`, scene action `refresh_data`, dashboard widget `energy_summary`.
- Configuration test button, and documentation and manifest texts in English, French, German and Spanish.

### Removed

- The demo devices and the Open-Meteo example of the template.

### Changed

- The SDK is already at its latest version (0.16.1): no upgrade needed.

### Fixed

- Manifest: the `email` and `api_url` configuration fields use the `string` type (`text` is not accepted by the store).

[Unreleased]: https://github.com/gboulvin/gladys-ekwateur/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-ekwateur/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-ekwateur/releases/tag/v1.1.0
