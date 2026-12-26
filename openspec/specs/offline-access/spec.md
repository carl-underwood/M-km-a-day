# offline-access Specification

## Purpose

Allows participants to open the tracker and retain their challenge records without requiring an active network connection.

## Requirements

### Requirement: The tracker is available offline after initial loading
The system MUST allow a user who has loaded the tracker while online to reopen and use it without a network connection.

#### Scenario: Reopen the tracker offline
- **GIVEN** the user has previously loaded the tracker while online
- **WHEN** the user opens the tracker without a network connection
- **THEN** the tracker loads and its tracking features remain available

### Requirement: The tracker is installable as a progressive web app
When served from a secure context in a browser and on a platform that supports progressive web app installation, the system MUST allow the user to install the tracker as an app. Its manifest MUST use the current app icon in SVG and required raster sizes.

#### Scenario: Install the tracker
- **GIVEN** the tracker is open in a browser and platform that support PWA installation
- **WHEN** the user opens the browser's installation control
- **THEN** the browser offers to install the tracker as an app named "M km a day"
- **AND** the app is represented by the current app icon

#### Scenario: Launch the installed tracker
- **GIVEN** the user has installed the tracker
- **WHEN** the user launches it from the platform's app launcher
- **THEN** the tracker opens as an app and restores the user's locally saved completion statuses

### Requirement: Challenge records persist locally
The system MUST save completion changes in browser-local storage and restore them when the tracker is reopened, without requiring a network connection.

#### Scenario: Restore saved completion statuses
- **GIVEN** the user has recorded completed dates
- **WHEN** the user reopens the tracker offline
- **THEN** the previously recorded completion statuses are restored

#### Scenario: Save a completion change offline
- **GIVEN** the tracker is open without a network connection
- **WHEN** the user changes an editable date's completion status
- **THEN** the system saves the change locally and retains it after the tracker is reopened
