# Travel Booking Prototype

## Product Spec

### Goal
Build a demo travel booking experience for travel agents that feels like a guided journey instead of a single page.

The first version is a mock-data prototype only. The priority is to define the product flow, page structure, and interaction model clearly enough that a full implementation can be built in the second step.

### Primary User
Travel agents who need to:
- search and compare trips quickly
- guide a traveler through planning
- review booking details
- complete a booking-style flow

### Core Experience
The app should behave like a journey with separate pages:
1. Search and discovery
2. Results and comparison
3. Chat-assisted planning with bot present on right corner at bottom in all screens
4. Review and booking approval
5. Payment details/confirmation
6. Booking Completion

The experience should feel conversational and structured, not like everything is displayed at once.

### Product Direction
- Demo/prototype only
- Use mock data for all results and booking content
- Keep the current visual polish
- Make the flow feel like a multi-step travel planning journey
- Preserve placeholder user identity data such as `John / Gold`

## Initial Requirements

### Functional Requirements
- Show a landing or entry page for travel planning
- Allow selection of travel product types such as flights, cars, stays, and packages
- Support a travel search form with origin, destination, dates, travelers, budget, timing, stops and baggage 
- Show mock search results based on the selected trip inputs
- Provide a chat assistant that can accept trip planning prompts and update the search state
- Support a best-price or recommended option selection
- Move the user through review, approval, payment, and completion pages
- Use separate screens or pages for each major stage of the journey

### Non-Functional Requirements
- Keep the app visually polished and premium
- Keep interactions simple and understandable for a travel agent user
- Avoid backend dependencies for the prototype
- Keep the structure easy to replace with real APIs later
- Make the flow clear on desktop and acceptable on smaller screens

### Information Architecture
Recommended page structure:
- `Home` or `Search`
- `Results both departing and returning flights`
- `Chat / Assistant`
- `Review`
- `Payment`
- `Confirmation`

### Data Model Assumptions
Mock data should include:
- 5 user profile
- 5 trip origin and destination
- departure and return dates
- cabin/class
- flight or trip options
- pricing
- timing
- stops
- baggage
- airline/vendor metadata
- booking status

### Interaction Rules
- Search actions should update the results view
- Chat input should be able to parse simple trip requests
- Selecting a highlighted result should move the flow forward
- Approval and payment steps should be explicit and separated
- Completion should show a final confirmation state

### Scope For First Build
In scope:
- multi-step journey layout
- mock results
- chat assistant
- add mock data in data folder
- booking flow screens
- placeholder user identity

Out of scope for now:
- real payments
- real API integration
- authentication
- persistence across sessions
- inventory syncing

## Implementation Notes

- The existing vanilla app in `app.js` and `index.html` should be treated as the source of truth for the next phase.
- The React version in `src/` can be ignored for now unless it helps with later migration.
- The next implementation should split the experience into distinct pages rather than one large page.
- The visual style should stay premium and travel-focused, but the flow should become cleaner and more guided.

## Open Questions

- Should the journey be implemented as separate routes or as full-page sections with transitions?
   Journey should be implemented as separate routes
- Should chat live on every page or only on the search and results pages? 
    On all pages
- Should the booking flow use a left-to-right stepper, a linear wizard, or distinct page transitions?
   distinct page transitions
- Which mock destinations, airlines, and traveler scenarios should be featured first?
   Austin to Paris, 5 nights, starting July 30 to August 4 , 1 adults, starting in the evening, budget $2,000, evening, 1 baggage, 1 stop
