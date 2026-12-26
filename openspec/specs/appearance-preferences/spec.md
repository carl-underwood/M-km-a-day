# appearance-preferences Specification

## Purpose

Defines how the tracker selects its color theme from the device preference or a user-selected override that persists between visits.

## Requirements

### Requirement: The theme follows the device preference by default
When the user's selected theme is System, the system MUST use the device's preferred light or dark color scheme and reflect changes to that preference.

#### Scenario: Use the device's dark preference
- **GIVEN** the selected theme is System and the device prefers dark mode
- **WHEN** the tracker is displayed
- **THEN** the tracker uses its dark theme

#### Scenario: Follow a device preference change
- **GIVEN** the selected theme is System
- **WHEN** the device's preferred color scheme changes
- **THEN** the tracker updates to the newly preferred theme

### Requirement: Users can override and restore the device theme
The system MUST let users select System, Light, or Dark from the global burger menu at every view level and MUST persist the selected theme in browser-local storage.

#### Scenario: Open theme controls from the menu
- **WHEN** a user opens the burger menu at any view level
- **THEN** the System, Light, and Dark choices are available

#### Scenario: Persist a light theme override
- **GIVEN** the device prefers dark mode
- **WHEN** the user selects Light and later reopens the tracker
- **THEN** the tracker uses the light theme

#### Scenario: Restore the device theme
- **GIVEN** the user has selected Light or Dark
- **WHEN** the user selects System
- **THEN** the tracker follows the device preference, including after reopening
