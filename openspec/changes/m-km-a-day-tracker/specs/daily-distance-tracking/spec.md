# Spec Delta

## Purpose

Defines how participants record daily challenge completion and review their calendar and distance progress throughout a challenge year.

## ADDED Requirements

### Requirement: Daily distance is determined by the calendar month
The system MUST count a completed day as a distance in kilometers equal to that day's calendar month number.

#### Scenario: Daily distance in May
- **WHEN** a user completes a day in May
- **THEN** the system counts 5 km for that day

#### Scenario: Daily distance in December
- **WHEN** a user completes a day in December
- **THEN** the system counts 12 km for that day

### Requirement: Users can edit completion for today and past days
The system MUST let users mark today or an earlier calendar day complete or incomplete, and MUST NOT let users edit a future day.

#### Scenario: Complete today
- **WHEN** a user marks today's date complete
- **THEN** the system records the date as complete

#### Scenario: Correct a past date
- **WHEN** a user changes the completion status of a past date
- **THEN** the system records the updated status

#### Scenario: Future date cannot be edited
- **WHEN** a user views a future date
- **THEN** the system shows its completion control as unavailable

### Requirement: Calendar views cover year, month, and day
The system MUST provide a year overview containing a compact calendar for each month, a calendar-month view, and an individual-day view. Every date MUST be represented in its calendar view, and users MUST be able to navigate from a year to a month and from a month to a day by selecting them.

#### Scenario: View a challenge year
- **WHEN** a user opens the year view
- **THEN** the system shows all twelve months as compact calendars with a cell for each date in that challenge year

#### Scenario: Zoom from year to month
- **WHEN** a user selects a month in the year view
- **THEN** the system opens that month's calendar view

#### Scenario: View a calendar month
- **WHEN** a user opens a month from the year view
- **THEN** the system shows the dates in that calendar month and their completion status

#### Scenario: View a day
- **WHEN** a user opens a date from a month view
- **THEN** the system shows that date's challenge target and completion status

#### Scenario: Zoom from month to day
- **WHEN** a user selects a date in the month view
- **THEN** the system opens that day's view

### Requirement: Zoom navigation respects reduced-motion preferences
The system MUST animate zoom transitions between year, month, and day views unless the user prefers reduced motion, in which case it MUST suppress non-essential transition animation.

#### Scenario: Animate view navigation
- **GIVEN** the user has not requested reduced motion
- **WHEN** the user navigates between year, month, and day views
- **THEN** the destination view appears with a zoom transition

#### Scenario: Suppress zoom animation for reduced motion
- **GIVEN** the user prefers reduced motion
- **WHEN** the user navigates between year, month, and day views
- **THEN** the view changes without a non-essential zoom animation

### Requirement: Completed dates have a red X marker
The system MUST identify each completed date with a hand-drawn-style red X, not a text character. When a date is newly marked complete, the system MUST animate the X being drawn unless the user prefers reduced motion.

#### Scenario: Render a completed date
- **WHEN** a calendar view displays a completed date
- **THEN** that date is marked with a red X

#### Scenario: Animate a newly completed date
- **GIVEN** the user does not prefer reduced motion
- **WHEN** the user marks an editable date complete
- **THEN** the red X appears with an animation that draws its strokes

#### Scenario: Show a static X for reduced motion
- **GIVEN** the user prefers reduced motion
- **WHEN** the user marks an editable date complete
- **THEN** the red X appears in its completed state without a drawing animation

#### Scenario: Do not replay animation for saved completions
- **GIVEN** a date was already saved as complete
- **WHEN** a calendar view displays that date
- **THEN** the red X appears in its completed state without replaying the drawing animation

#### Scenario: Render completion in the year overview
- **WHEN** a compact month calendar in the year view contains a completed date
- **THEN** the date's cell is marked with a red X

### Requirement: Progress summaries show covered and remaining distance
The system MUST show distance completed and distance remaining for the selected year, calendar month, or day.

#### Scenario: Summarize a calendar month
- **WHEN** a user views progress for a month
- **THEN** the completed distance is the sum for completed days in that month and the remaining distance is the month's total target minus the completed distance

#### Scenario: Summarize a challenge year
- **WHEN** a user views progress for a year
- **THEN** the completed distance is the sum for completed days in that year and the remaining distance is the year's total target minus the completed distance

#### Scenario: Summarize a day
- **WHEN** a user views progress for a day
- **THEN** the target is the calendar month's distance and the remaining distance is zero if complete or the full target if incomplete

### Requirement: Progress graphs compare completed distance with targets
The system MUST provide cumulative distance graphs for a calendar month and a challenge year, with the target shown as a dashed line.

#### Scenario: View monthly cumulative progress
- **WHEN** a user views a month's graph
- **THEN** it shows cumulative completed distance by day and a dashed target that increases by the month's daily distance without including dates from another month

#### Scenario: View annual cumulative progress
- **WHEN** a user views a year's graph
- **THEN** it shows cumulative completed distance by day and a dashed line at the total distance target for that challenge year

#### Scenario: Calculate annual target across a leap year
- **WHEN** the selected challenge year is a leap year
- **THEN** the annual target includes the daily distance target for all 366 calendar days
