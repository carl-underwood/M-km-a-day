# daily-distance-tracking Specification

## Purpose

Defines how participants record daily challenge completion and review their calendar and distance progress throughout a challenge year.

## Requirements

### Requirement: Daily distance is determined by the calendar month
The system MUST count a completed day as a distance in kilometers equal to that day's calendar month number.

#### Scenario: Daily distance in May
- **WHEN** a user completes a day in May
- **THEN** the system counts 5 km for that day

#### Scenario: Daily distance in December
- **WHEN** a user completes a day in December
- **THEN** the system counts 12 km for that day

### Requirement: Users can edit completion for today and past days
The system MUST let users toggle completion for today or an earlier date by tapping its cell in the month view, and MUST NOT let users edit a future date.

#### Scenario: Complete an eligible date
- **WHEN** a user taps an incomplete date that is today or earlier in the month view
- **THEN** the system records the date as complete

#### Scenario: Undo a completion
- **GIVEN** a date is complete
- **WHEN** a user taps that date in the month view
- **THEN** the system records the date as incomplete

#### Scenario: Future date cannot be edited
- **WHEN** a user views a future date in the month view
- **THEN** its date cell is unavailable for completion changes

### Requirement: Calendar views cover year and month
The system MUST provide a year overview containing a compact calendar for each month and a calendar-month view. Every date MUST be represented in its calendar view, and users MUST be able to navigate from the year overview to a month and back.

#### Scenario: View a challenge year
- **WHEN** a user opens the year view
- **THEN** the system shows all twelve months as compact calendars with a cell for each date in that challenge year

#### Scenario: Open a month from its tile
- **WHEN** a user activates any part of a month tile in the year view
- **THEN** the system opens that month's calendar view

#### Scenario: View a calendar month
- **WHEN** a user opens a month from the year view
- **THEN** the system shows the dates in that calendar month and their completion status

#### Scenario: Return to the year overview
- **WHEN** a user activates the year navigation control in a month view
- **THEN** the system opens the year overview for that month’s year

### Requirement: Full-screen view transitions respect direction and reduced-motion preferences
When the browser supports the View Transitions API, the system MUST transition the full viewport when navigating between year and month views. Navigation from year to month MUST zoom in, and navigation from month to year MUST zoom out. The system MUST suppress the transition when the user prefers reduced motion. When the API is unavailable, the system MUST change views without a zoom transition.

#### Scenario: Animate view navigation
- **GIVEN** the user has not requested reduced motion
- **AND** the browser supports the View Transitions API
- **WHEN** the user opens a month from the year view
- **THEN** the full viewport zooms in to the selected month

#### Scenario: Zoom out to the year overview
- **GIVEN** the user has not requested reduced motion
- **AND** the browser supports the View Transitions API
- **WHEN** the user returns from a month view to the year overview
- **THEN** the full viewport zooms out to the year view

#### Scenario: Suppress zoom animation for reduced motion
- **GIVEN** the user prefers reduced motion
- **WHEN** the user navigates between year and month views
- **THEN** the view changes without a non-essential zoom animation

#### Scenario: Navigate when view transitions are unavailable
- **GIVEN** the browser does not support the View Transitions API
- **WHEN** the user navigates between year and month views
- **THEN** the destination view appears without a zoom transition

### Requirement: Completed dates have a red X marker
The system MUST identify each completed date with a hand-drawn-style red X, not a text character. When a date is newly marked complete, the system MUST animate the X being drawn unless the user prefers reduced motion.

#### Scenario: Render a completed date
- **WHEN** a calendar view displays a completed date
- **THEN** that date is marked with a red X

#### Scenario: Animate a newly completed date
- **GIVEN** the user does not prefer reduced motion
- **WHEN** the user taps an editable date to complete it in the month view
- **THEN** the red X appears with an animation that draws its strokes

#### Scenario: Show a static X for reduced motion
- **GIVEN** the user prefers reduced motion
- **WHEN** the user taps an editable date to complete it in the month view
- **THEN** the red X appears in its completed state without a drawing animation

#### Scenario: Do not replay animation for saved completions
- **GIVEN** a date was already saved as complete
- **WHEN** a calendar view displays that date
- **THEN** the red X appears in its completed state without replaying the drawing animation

#### Scenario: Render completion in the year overview
- **WHEN** a compact month calendar in the year view contains a completed date
- **THEN** the date's cell is marked with a red X

### Requirement: The current month is the initial view
The system MUST open to the current month based on the user's local calendar date.

#### Scenario: Open the tracker
- **WHEN** a user opens the tracker
- **THEN** the system shows the current local month view

### Requirement: Current periods are visually distinguished
The system MUST visually distinguish today in its month view and the current month in the current-year overview, without marking other dates or months as current.

#### Scenario: Highlight today in month view
- **GIVEN** the selected month is the current local month
- **WHEN** the month view is displayed
- **THEN** today's date cell has a visible current-day highlight

#### Scenario: Highlight the current month in the year view
- **GIVEN** the selected year is the current local year
- **WHEN** the year overview is displayed
- **THEN** the current month's tile has a visible highlight

#### Scenario: Do not mark a viewed past or future period as current
- **GIVEN** the selected month or year is not the current local period
- **WHEN** its calendar view is displayed
- **THEN** no date or month tile is highlighted as current

### Requirement: Progress summaries show covered and remaining distance
The system MUST show distance completed and distance remaining for the selected year or calendar month.

#### Scenario: Summarize a calendar month
- **WHEN** a user views progress for a month
- **THEN** the completed distance is the sum for completed days in that month and the remaining distance is the month's total target minus the completed distance

#### Scenario: Summarize a challenge year
- **WHEN** a user views progress for a year
- **THEN** the completed distance is the sum for completed days in that year and the remaining distance is the year's total target minus the completed distance

### Requirement: The title reflects the selected period
The system MUST show the challenge distance in the app header and document title for a month view, and restore the general challenge title in the year view.

#### Scenario: Show the selected month's daily distance
- **WHEN** a user views month number N
- **THEN** the app header and document title read “N km a day”

#### Scenario: Restore the general title in year view
- **WHEN** a user views the year overview
- **THEN** the app header and document title read “M km a day”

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

### Requirement: Current-period completed graph lines end at today
When viewing the current local month or year, the completed-distance line MUST end at today's date rather than continuing horizontally through future dates. The line MUST include a visible segment when today is the first day of the period.

#### Scenario: Stop the current month line at today
- **GIVEN** the user views the current local month
- **WHEN** the monthly progress graph is displayed
- **THEN** the completed-distance line ends at today's date

#### Scenario: Stop the current year line at today
- **GIVEN** the user views the current local year
- **WHEN** the annual progress graph is displayed
- **THEN** the completed-distance line ends at today's date

#### Scenario: Keep a visible line on the first day
- **GIVEN** today is the first day of the current month or year
- **WHEN** its progress graph is displayed
- **THEN** the completed-distance line has a visible segment

#### Scenario: Show full series for non-current periods
- **GIVEN** the user views a month or year other than the current local period
- **WHEN** its progress graph is displayed
- **THEN** the completed-distance line covers that period's full date range

### Requirement: Progress graphs show a labeled kilometer axis
The system MUST show a visible Y axis with kilometer labels on the monthly and annual progress graphs. The scale MUST begin at zero and extend through the applicable target.

#### Scenario: Read monthly distance scale
- **WHEN** a user views a month's progress graph
- **THEN** its Y axis displays distance labels in kilometers from zero through the month's target

#### Scenario: Read annual distance scale
- **WHEN** a user views a year's progress graph
- **THEN** its Y axis displays distance labels in kilometers from zero through the annual target

### Requirement: Global controls are available from an accessible menu
The system MUST place the theme selector and year-navigation controls inside a burger menu. The theme selector MUST be available at every view level, and the previous/next year controls MUST be available in the year view.

#### Scenario: Open global controls
- **WHEN** a user activates the menu button
- **THEN** the menu opens and exposes the theme selector and the year-navigation controls applicable to the current view

#### Scenario: Close global controls
- **WHEN** a user closes the open menu
- **THEN** the menu is hidden and the menu button reports its collapsed state
