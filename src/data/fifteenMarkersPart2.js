// Part 2 of 22 Authentic Cambridge IGCSE (0478 / 0984) Paper 2 15-Mark Past-Paper Scenarios (Questions 12–22)
// Strict Exclusions Applied:
// - Original Q17 (0478/22 May/June 2025 Q10) — excluded (removed by Cambridge)
// - Original Q20 (0478/22 Oct/Nov 2025 Q2)   — excluded (multi-part written debugging question)

export const FIFTEEN_MARKERS_PART_2 = [
  // ============================================================================
  // QUESTION 12 — 0478/21 Oct/Nov 2024 Q11
  // ============================================================================
  {
    id: 'fm-12',
    number: 12,
    title: 'Running Club Results & Certificates',
    paperRef: '0478/21 Oct/Nov 2024 Q11',
    allowImplicitDeclare: true,
    mandatoryStructures: ['MemberName', 'MemberTime', 'MemberCertificate'],
    scenarioBrief: `A running club holds a race for its members. Member names are stored in the 1D array MemberName[], their race times in seconds are stored in the 1D array MemberTime[], and the names of members who earn a certificate are stored in the 1D array MemberCertificate[]. For example, member 3's name is stored in MemberName[3] and their race time is stored in MemberTime[3].

The arrays MemberName[], MemberTime[] and MemberCertificate[], and the constant ClubSize, have already been set up and the member names stored.

To prevent input errors, each member's time must be entered twice and only accepted when both entries match and are greater than zero. Prizes are awarded for "First", "Second" and "Third" fastest times, and a certificate is awarded to every member who completes the race in under 240 seconds.

Write a program that meets the following requirements:
• inputs and verifies each member's race time using double-entry verification and stores it in MemberTime[]
• sorts MemberTime[] and MemberName[] into ascending order of time
• outputs the names and times of the "First", "Second" and "Third" placed runners
• stores the names of all members with a time under 240 seconds in MemberCertificate[] and outputs the total number of certificates to be printed.`,
    scaffoldHints: `A running club stores member names in 1D array MemberName[1:ClubSize], run times (seconds) in 1D array MemberTime[1:ClubSize], and certificate winners in 1D array MemberCertificate[1:ClubSize]. (Scaled in setup: CONSTANT ClubSize <- 5.)

Prizes go to the top 3 fastest times ("First", "Second", "Third"), and certificates are awarded to every member with a time strictly under 240 seconds.
Write a program that:
• inputs each member's time TWICE (double-entry verification) until both entries match (and > 0), storing it in MemberTime[]
• sorts MemberTime[] and MemberName[] in ASCENDING order of time
• outputs the First, Second, and Third place names and times
• stores all members with time < 240 in MemberCertificate[] and outputs the number of certificates to print.`,
    requirements: {
      R1: {
        summary: 'Input each member time twice in a double-entry verification loop and store in MemberTime[]',
        techniques: ['iteration', 'input', 'validation', 'array1D'],
      },
      R2: {
        summary: 'Sort parallel arrays MemberTime[] and MemberName[] in ascending order and output top 3 ("First", "Second", "Third")',
        techniques: ['sorting', 'nestedIteration', 'output'],
      },
      R3: {
        summary: 'Store names of runners with time < 240 in MemberCertificate[] and output total certificate count',
        techniques: ['selection', 'counting', 'array1D', 'output'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT ClubSize <- 5
DECLARE MemberName : ARRAY[1:5] OF STRING
DECLARE MemberTime : ARRAY[1:5] OF INTEGER
DECLARE MemberCertificate : ARRAY[1:5] OF STRING
MemberName[1] <- "Zara"
MemberName[2] <- "Noah"
MemberName[3] <- "Mia"
MemberName[4] <- "Kai"
MemberName[5] <- "Leo"

// --- Write Your Solution Below ---
// 0478/21 Oct/Nov 2024 Q11 — Running Club Verification & Certificates
// Pre-set: ClubSize (5), MemberName[1:5], MemberTime[1:5], MemberCertificate[1:5]

// R1: Loop 1 TO ClubSize; input time twice and verify both match before storing in MemberTime[]

// R2: Parallel bubble sort MemberTime[] & MemberName[] ascending; output First, Second, Third

// R3: Store names with MemberTime[i] < 240 in MemberCertificate[] and output certificate count
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT ClubSize <- 5
DECLARE MemberName : ARRAY[1:5] OF STRING
DECLARE MemberTime : ARRAY[1:5] OF INTEGER
DECLARE MemberCertificate : ARRAY[1:5] OF STRING
MemberName[1] <- "Zara"
MemberName[2] <- "Noah"
MemberName[3] <- "Mia"
MemberName[4] <- "Kai"
MemberName[5] <- "Leo"

// --- Write Your Solution Below ---
// Declare verification, sorting, and certificate variables
DECLARE Position : ARRAY[1:3] OF STRING
DECLARE Index : INTEGER
DECLARE Time1 : INTEGER
DECLARE Time2 : INTEGER
DECLARE Swap : BOOLEAN
DECLARE Last : INTEGER
DECLARE TempTime : INTEGER
DECLARE TempName : STRING
DECLARE CertCount : INTEGER

Position[1] <- "First"
Position[2] <- "Second"
Position[3] <- "Third"

// R1: Double-entry verification of member times
FOR Index <- 1 TO ClubSize
  REPEAT
    OUTPUT "Enter time in seconds for ", MemberName[Index], ":"
    INPUT Time1
    OUTPUT "Re-enter time for verification:"
    INPUT Time2
    IF Time1 <> Time2 OR Time1 <= 0
      THEN
        OUTPUT "Verification failed — times must be positive and identical."
    ENDIF
  UNTIL Time1 = Time2 AND Time1 > 0
  MemberTime[Index] <- Time1
NEXT Index

// R2: Ascending parallel bubble sort of MemberTime[] and MemberName[]
Last <- ClubSize
REPEAT
  Swap <- FALSE
  FOR Index <- 1 TO Last - 1
    IF MemberTime[Index] > MemberTime[Index + 1]
      THEN
        TempTime <- MemberTime[Index]
        MemberTime[Index] <- MemberTime[Index + 1]
        MemberTime[Index + 1] <- TempTime
        TempName <- MemberName[Index]
        MemberName[Index] <- MemberName[Index + 1]
        MemberName[Index + 1] <- TempName
        Swap <- TRUE
    ENDIF
  NEXT Index
  Last <- Last - 1
UNTIL NOT Swap OR Last = 1

FOR Index <- 1 TO 3
  OUTPUT Position[Index], ": ", MemberName[Index], " (", MemberTime[Index], "s)"
NEXT Index

// R3: Collect certificate recipients (< 240s) and output count
CertCount <- 0
FOR Index <- 1 TO ClubSize
  IF MemberTime[Index] < 240
    THEN
      CertCount <- CertCount + 1
      MemberCertificate[CertCount] <- MemberName[Index]
  ENDIF
NEXT Index

OUTPUT "Number of certificates to be printed: ", CertCount`,
    testScenarios: [
      {
        name: 'Normal Race Times & 3 Certificates (< 240s)',
        category: 'Normal',
        inputs: ['250', '250', '210', '210', '235', '235', '195', '195', '260', '260'],
        expectedValues: ['First', 'Kai', 195, 'Second', 'Noah', 210, 'Third', 'Mia', 235, 3],
        forbiddenOutputs: [],
        stateChecks: [{ varName: 'MemberCertificate', nonEmptyArray: true, minPopulated: 3 }],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Double-Entry Mismatch Retry & Exact 240s Boundary Excluded',
        category: 'Validation',
        inputs: ['220', '225', '220', '220', '240', '240', '280', '280', '200', '200', '300', '300'],
        expectedValues: ['Kai', 200, 'Zara', 220, 'Noah', 240, 2],
        forbiddenOutputs: [],
        validates: ['R1', 'R3'],
      },
      {
        name: 'Zero Certificates Edge Case (All Runners >= 240s)',
        category: 'Edge',
        inputs: ['240', '240', '255', '255', '270', '270', '245', '245', '290', '290'],
        expectedValues: ['Zara', 240, 'Kai', 245, 'Noah', 255, 0],
        forbiddenOutputs: [],
        validates: ['R2', 'R3'],
      },
    ],
  },

  // ============================================================================
  // QUESTION 13 — 0478/22 Oct/Nov 2024 Q12
  // ============================================================================
  {
    id: 'fm-13',
    number: 13,
    title: 'House Room Area Analyser',
    paperRef: '0478/22 Oct/Nov 2024 Q12',
    allowImplicitDeclare: true,
    mandatoryStructures: ['Rooms', 'Dimensions', 'Number'],
    scenarioBrief: `A program is required to record and analyse the rooms in a house. Room names are stored in the 1D array Rooms[], and each room's length, width and calculated area (in metres and square metres) are stored in the 2D array Dimensions[]. For example, room 2's name is stored in Rooms[2], and its length, width and area are stored in Dimensions[2, 1], Dimensions[2, 2] and Dimensions[2, 3].

The variable Number stores the number of rooms in the house, which must be between 3 and 20 inclusive.

The arrays Rooms[] and Dimensions[], and the variable Number, have already been set up.

Write a program that meets the following requirements:
• inputs and validates Number
• inputs each room's name, length and width, calculates its area rounded to two decimal places, and stores all values in Rooms[] and Dimensions[]
• calculates the total area of the house and the average room area, rounded to two decimal places
• finds the names of the largest and smallest rooms by area
• outputs each room's name, length, width and area, followed by the largest room name, smallest room name, total house area and average room area.`,
    scaffoldHints: `A 1D STRING array Rooms[1:20] stores room names in a house, and a 2D REAL array Dimensions[1:20, 1:3] stores each room's length (col 1), width (col 2), and calculated area (col 3).
Variable Number stores the number of rooms (must be between 3 and 20 inclusive).

Write a program that:
• inputs and validates Number (3 to 20 inclusive)
• inputs each room's name, length, and width, storing its area (length * width, rounded to 2 d.p.) in Dimensions[i, 3]
• calculates total house area and average room area (rounded to 2 d.p.)
• finds the largest and smallest rooms by area
• outputs all rooms with their length, width, and area, followed by the largest room name, smallest room name, total area, and average area.`,
    requirements: {
      R1: {
        summary: 'Validate Number (3..20) and input room names, lengths, and widths into Rooms[] & Dimensions[]',
        techniques: ['input', 'validation', 'iteration', 'array1D', 'array2D'],
      },
      R2: {
        summary: 'Calculate & store rounded room areas, total area, rounded average area, and largest/smallest rooms',
        techniques: ['totalling', 'rounding', 'minMax', 'array2D'],
      },
      R3: {
        summary: 'Output all room details plus largest room, smallest room, total area, and average area',
        techniques: ['iteration', 'output'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
DECLARE Rooms : ARRAY[1:20] OF STRING
DECLARE Dimensions : ARRAY[1:20, 1:3] OF REAL
DECLARE Number : INTEGER

// --- Write Your Solution Below ---
// 0478/22 Oct/Nov 2024 Q12 — House Room Area Analyser
// Pre-set: Rooms[1:20], Dimensions[1:20, 1:3], Number

// R1: Validate Number (3 to 20) and input room name, length, and width for each room

// R2: Store rounded area in Dimensions[i, 3], total & average area (2 d.p.), and largest/smallest room

// R3: Output all room dimensions/areas and house summary
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
DECLARE Rooms : ARRAY[1:20] OF STRING
DECLARE Dimensions : ARRAY[1:20, 1:3] OF REAL
DECLARE Number : INTEGER

// --- Write Your Solution Below ---
// Declare loop counters, totals, and min/max room trackers
DECLARE InLoop : INTEGER
DECLARE TotArea : REAL
DECLARE AvArea : REAL
DECLARE LargestArea : REAL
DECLARE SmallestArea : REAL
DECLARE LargestIdx : INTEGER
DECLARE SmallestIdx : INTEGER

// R1: Input and validate number of rooms (3 to 20)
REPEAT
  OUTPUT "Enter number of rooms (3 to 20):"
  INPUT Number
  IF Number < 3 OR Number > 20
    THEN
      OUTPUT "Error: Number of rooms must be between 3 and 20."
  ENDIF
UNTIL Number >= 3 AND Number <= 20

TotArea <- 0.0
FOR InLoop <- 1 TO Number
  OUTPUT "Enter name of room ", InLoop, ":"
  INPUT Rooms[InLoop]
  OUTPUT "Enter length in metres:"
  INPUT Dimensions[InLoop, 1]
  OUTPUT "Enter width in metres:"
  INPUT Dimensions[InLoop, 2]

  // R2: Calculate and store area rounded to 2 d.p.
  Dimensions[InLoop, 3] <- ROUND(Dimensions[InLoop, 1] * Dimensions[InLoop, 2], 2)
  TotArea <- ROUND(TotArea + Dimensions[InLoop, 3], 2)
NEXT InLoop

AvArea <- ROUND(TotArea / Number, 2)

LargestArea <- Dimensions[1, 3]
SmallestArea <- Dimensions[1, 3]
LargestIdx <- 1
SmallestIdx <- 1

FOR InLoop <- 2 TO Number
  IF Dimensions[InLoop, 3] > LargestArea
    THEN
      LargestArea <- Dimensions[InLoop, 3]
      LargestIdx <- InLoop
  ENDIF
  IF Dimensions[InLoop, 3] < SmallestArea
    THEN
      SmallestArea <- Dimensions[InLoop, 3]
      SmallestIdx <- InLoop
  ENDIF
NEXT InLoop

// R3: Output full room breakdown and house summary
FOR InLoop <- 1 TO Number
  OUTPUT Rooms[InLoop], ": ", Dimensions[InLoop, 1], "m x ", Dimensions[InLoop, 2], "m = ", Dimensions[InLoop, 3], " sq m"
NEXT InLoop

OUTPUT "Largest room: ", Rooms[LargestIdx]
OUTPUT "Smallest room: ", Rooms[SmallestIdx]
OUTPUT "Total area: ", TotArea, " sq m"
OUTPUT "Average room area: ", AvArea, " sq m"`,
    testScenarios: [
      {
        name: 'Normal 3-Room House Calculation',
        category: 'Normal',
        inputs: ['3', 'Kitchen', '4.0', '3.5', 'Lounge', '5.5', '4.0', 'Study', '2.5', '2.0'],
        expectedValues: ['Kitchen', 14, 'Lounge', 22, 'Study', 5, 41, 13.67],
        forbiddenOutputs: [],
        stateChecks: [{ varName: 'Dimensions', nonEmptyArray: true, minPopulated: 9 }],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Room Count Validation Rejection (2 and 25 Rejected)',
        category: 'Validation',
        inputs: ['2', '25', '3', 'Bed1', '3.0', '3.0', 'Bed2', '4.0', '3.0', 'Bath', '2.0', '1.5'],
        expectedValues: ['Bed2', 12, 'Bath', 3, 24, 8],
        forbiddenOutputs: [],
        validates: ['R1', 'R2'],
      },
      {
        name: 'Decimal Precision Rounding (4 Rooms, 2 d.p.)',
        category: 'Edge',
        inputs: ['4', 'Hall', '2.25', '1.5', 'Dining', '4.1', '3.3', 'Attic', '6.2', '4.5', 'Porch', '1.5', '1.2'],
        expectedValues: [3.38, 13.53, 27.9, 1.8, 46.61, 11.65, 'Attic', 'Porch'],
        forbiddenOutputs: [],
        validates: ['R2', 'R3'],
      },
    ],
  },

  // ============================================================================
  // QUESTION 14 — 0478/23 Oct/Nov 2024 Q12
  // ============================================================================
  {
    id: 'fm-14',
    number: 14,
    title: 'Litter Picking Group Results',
    paperRef: '0478/23 Oct/Nov 2024 Q12',
    allowImplicitDeclare: true,
    mandatoryStructures: ['PickerName', 'PickedWeight', 'PickerCertificate'],
    scenarioBrief: `A local litter-picking group records the weight of litter collected by each member, in kilograms to one decimal place. Member names are stored in the 1D array PickerName[], collected weights are stored in the 1D array PickedWeight[], and the names of certificate winners are stored in the 1D array PickerCertificate[]. For example, member 2's name is stored in PickerName[2] and their collected weight is stored in PickedWeight[2].

The arrays PickerName[], PickedWeight[] and PickerCertificate[], and the constant GroupSize, have already been set up and the member names stored.

Each collected weight must be greater than 0.0 kg and less than 15.0 kg. Prizes are awarded for "Best in Group" and "Second best in Group", and a certificate is awarded to every member who collects more than 3.0 kg.

Write a program that meets the following requirements:
• inputs and validates each member's collected weight and stores it in PickedWeight[]
• sorts PickedWeight[] and PickerName[] into descending order of weight
• outputs "Best in Group" and "Second best in Group" with the corresponding member names and weights
• stores the names of all members who collected more than 3.0 kg in PickerCertificate[] and outputs the total number of certificates to be awarded.`,
    scaffoldHints: `Members of a litter-picking group have their names stored in 1D array PickerName[1:GroupSize] and picked weights (kg, 1 d.p.) stored in 1D array PickedWeight[1:GroupSize]. (Scaled in setup: CONSTANT GroupSize <- 4.)

Prizes go to the two heaviest weights ("Best in Group" and "Second best in Group"), and certificates are awarded to all members with a weight strictly over 3.0 kg (stored in PickerCertificate[]).
Write a program that:
• inputs and validates each member's picked weight (> 0 and < 15 kg)
• sorts PickedWeight[] and PickerName[] in DESCENDING order of weight
• outputs "Best in Group" and "Second best in Group" with member names and weights
• stores names with weight > 3.0 in PickerCertificate[] and outputs the certificate count.`,
    requirements: {
      R1: {
        summary: 'Input and validate each member weight into PickedWeight[]',
        techniques: ['iteration', 'input', 'validation', 'array1D'],
      },
      R2: {
        summary: 'Sort PickedWeight[] and PickerName[] in descending order of weight',
        techniques: ['sorting', 'nestedIteration', 'array1D'],
      },
      R3: {
        summary: 'Output top 2 ("Best in Group", "Second best in Group"), store > 3kg in PickerCertificate[], output count',
        techniques: ['selection', 'counting', 'array1D', 'output'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT GroupSize <- 4
DECLARE PickerName : ARRAY[1:4] OF STRING
DECLARE PickedWeight : ARRAY[1:4] OF REAL
DECLARE PickerCertificate : ARRAY[1:4] OF STRING
PickerName[1] <- "Ava"
PickerName[2] <- "Dan"
PickerName[3] <- "Ivy"
PickerName[4] <- "Max"

// --- Write Your Solution Below ---
// 0478/23 Oct/Nov 2024 Q12 — Litter Picking Leaderboard & Certificates
// Pre-set: GroupSize (4), PickerName[1:4], PickedWeight[1:4], PickerCertificate[1:4]

// R1: Input and validate picked weights (> 0 and < 15) for each member

// R2: Parallel bubble sort PickedWeight[] & PickerName[] in DESCENDING order

// R3: Output top 2 ("Best in Group", "Second best in Group"), store > 3.0 in PickerCertificate[], output count
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT GroupSize <- 4
DECLARE PickerName : ARRAY[1:4] OF STRING
DECLARE PickedWeight : ARRAY[1:4] OF REAL
DECLARE PickerCertificate : ARRAY[1:4] OF STRING
PickerName[1] <- "Ava"
PickerName[2] <- "Dan"
PickerName[3] <- "Ivy"
PickerName[4] <- "Max"

// --- Write Your Solution Below ---
// Declare sorting and certificate variables
DECLARE Position : ARRAY[1:2] OF STRING
DECLARE Index : INTEGER
DECLARE WeightIn : REAL
DECLARE Last : INTEGER
DECLARE Swap : BOOLEAN
DECLARE TempWeight : REAL
DECLARE TempName : STRING
DECLARE Count : INTEGER

Position[1] <- "Best in Group"
Position[2] <- "Second best in Group"

// R1: Input and validate weights (> 0 and < 15)
FOR Index <- 1 TO GroupSize
  REPEAT
    OUTPUT "Enter litter weight (kg) for ", PickerName[Index], ":"
    INPUT WeightIn
  UNTIL WeightIn > 0.0 AND WeightIn < 15.0
  PickedWeight[Index] <- ROUND(WeightIn, 1)
NEXT Index

// R2: Descending parallel bubble sort
Last <- GroupSize
REPEAT
  Swap <- FALSE
  FOR Index <- 1 TO Last - 1
    IF PickedWeight[Index] < PickedWeight[Index + 1]
      THEN
        TempWeight <- PickedWeight[Index]
        PickedWeight[Index] <- PickedWeight[Index + 1]
        PickedWeight[Index + 1] <- TempWeight
        TempName <- PickerName[Index]
        PickerName[Index] <- PickerName[Index + 1]
        PickerName[Index + 1] <- TempName
        Swap <- TRUE
    ENDIF
  NEXT Index
  Last <- Last - 1
UNTIL NOT Swap OR Last = 1

// R3: Output top two and populate PickerCertificate[] for weights > 3.0
FOR Index <- 1 TO 2
  OUTPUT Position[Index], ": ", PickerName[Index], " with ", PickedWeight[Index], " kg"
NEXT Index

Count <- 0
FOR Index <- 1 TO GroupSize
  IF PickedWeight[Index] > 3.0
    THEN
      Count <- Count + 1
      PickerCertificate[Count] <- PickerName[Index]
  ENDIF
NEXT Index

OUTPUT "Number of certificates to be printed: ", Count`,
    testScenarios: [
      {
        name: 'Normal Weights & 3 Certificates (> 3.0 kg)',
        category: 'Normal',
        inputs: ['4.2', '1.8', '8.4', '3.5'],
        expectedValues: ['Best in Group', 'Ivy', 8.4, 'Second best in Group', 'Ava', 4.2, 3],
        forbiddenOutputs: [],
        stateChecks: [{ varName: 'PickerCertificate', nonEmptyArray: true, minPopulated: 3 }],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Negative / Zero Rejection & Exact 3.0 kg Boundary Excluded',
        category: 'Validation',
        inputs: ['-2.5', '0', '5.0', '3.0', '2.4', '6.1'],
        expectedValues: ['Max', 6.1, 'Ava', 5, 2],
        forbiddenOutputs: [],
        validates: ['R1', 'R3'],
      },
      {
        name: 'Zero Certificates Edge Case (All Weights <= 3.0 kg)',
        category: 'Edge',
        inputs: ['1.2', '2.9', '0.8', '3.0'],
        expectedValues: ['Max', 3, 'Dan', 2.9, 0],
        forbiddenOutputs: [],
        validates: ['R2', 'R3'],
      },
    ],
  },

  // ============================================================================
  // QUESTION 15 — 0478/22 Feb/Mar 2025 Q10
  // ============================================================================
  {
    id: 'fm-15',
    number: 15,
    title: 'Sports Club Membership System',
    paperRef: '0478/22 Feb/Mar 2025 Q10',
    allowImplicitDeclare: true,
    mandatoryStructures: ['MemberID', 'Name', 'NewID'],
    scenarioBrief: `A sports club identifies every member by a unique 6-character membership code stored in the 1D array MemberID[]. Each member's first name and last name are stored in the 2D array Name[]. For example, member 1's code is stored in MemberID[1], their first name in Name[1, 1] and their last name in Name[1, 2]. The variable NewID is used to store a newly entered membership code.

The arrays MemberID[] and Name[], the variable NewID, and the constant MaxMembers have already been set up, with the first member ("CLUB01", "Sam", "Lee") already stored.

Write a program that meets the following requirements:
• displays a validated menu repeatedly until the user chooses to stop:
  1. add a new member
  2. display all members
  3. stop
• when adding a new member, inputs NewID and validates that it is exactly 6 characters long and has not already been used in MemberID[], displaying suitable error messages and re-prompting until a valid, unique code is entered; then stores NewID and the member's first and last name in the next available position
• when displaying members, outputs the membership code, first name and last name for every stored member.`,
    scaffoldHints: `A sports club identifies members with a unique 6-character alphanumeric code stored in 1D array MemberID[1:MaxMembers], and stores first/last names in 2D array Name[1:MaxMembers, 1:2]. Variable NewID holds a newly entered membership code. (Pre-set: CONSTANT MaxMembers <- 20, with slot 1 pre-populated as "CLUB01", "Sam", "Lee".)

Write a menu-driven program repeating until option 3 (stop) is chosen:
• 1 — Input a new member: input NewID, validate LENGTH(NewID) = 6 AND check that NewID is unique across existing MemberID[] entries (re-prompting if invalid or duplicate); store in the first empty slot and input first and last name into Name[]
• 2 — Output membership code, first name, and last name for every stored member
• 3 — Stop the program (validate menu choice 1 to 3).`,
    requirements: {
      R1: {
        summary: 'Display menu in a loop and validate menu choice (1, 2, or 3)',
        techniques: ['iteration', 'input', 'validation', 'selection', 'output'],
      },
      R2: {
        summary: 'Validate LENGTH(NewID) = 6, check uniqueness in MemberID[], and store NewID + first/last name in Name[]',
        techniques: ['stringLength', 'validation', 'array1D', 'array2D'],
      },
      R3: {
        summary: 'Output all stored member codes and names cleanly and repeat menu until option 3',
        techniques: ['iteration', 'output'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT MaxMembers <- 20
DECLARE MemberID : ARRAY[1:20] OF STRING
DECLARE Name : ARRAY[1:20, 1:2] OF STRING
DECLARE NewID : STRING
MemberID[1] <- "CLUB01"
Name[1, 1] <- "Sam"
Name[1, 2] <- "Lee"

// --- Write Your Solution Below ---
// 0478/22 Feb/Mar 2025 Q10 — Sports Club Membership System
// Pre-set: MaxMembers (20), MemberID[1:20], Name[1:20, 1:2], NewID (slot 1 has "CLUB01")

// R1: Menu loop (1=New Member, 2=Output Members, 3=Stop) with input validation

// R2: Option 1 — input NewID, validate LENGTH(NewID)=6 and uniqueness, then store NewID & Name[slot, 1..2]

// R3: Option 2 — output all non-empty MemberID[] and Name[] records
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT MaxMembers <- 20
DECLARE MemberID : ARRAY[1:20] OF STRING
DECLARE Name : ARRAY[1:20, 1:2] OF STRING
DECLARE NewID : STRING
MemberID[1] <- "CLUB01"
Name[1, 1] <- "Sam"
Name[1, 2] <- "Lee"

// --- Write Your Solution Below ---
// Declare menu, uniqueness flag, and index variables
DECLARE Answer : INTEGER
DECLARE Used : BOOLEAN
DECLARE IndexCheck : INTEGER
DECLARE IndexOut : INTEGER

REPEAT
  // R1: Display menu and validate option
  OUTPUT "1: Add new member  2: Output members  3: Stop"
  REPEAT
    INPUT Answer
    IF Answer < 1 OR Answer > 3
      THEN
        OUTPUT "Invalid option! Enter 1, 2, or 3:"
    ENDIF
  UNTIL Answer >= 1 AND Answer <= 3

  // R2: Validate 6-char unique NewID and store member details
  IF Answer = 1
    THEN
      REPEAT
        Used <- FALSE
        OUTPUT "Enter 6-character membership code:"
        INPUT NewID
        IF LENGTH(NewID) <> 6
          THEN
            OUTPUT "Error: Code must be exactly 6 characters."
          ELSE
            IndexCheck <- 1
            WHILE IndexCheck <= MaxMembers AND MemberID[IndexCheck] <> "" AND NOT Used DO
              IF NewID = MemberID[IndexCheck]
                THEN
                  Used <- TRUE
                  OUTPUT "Error: Code already in use."
                ELSE
                  IndexCheck <- IndexCheck + 1
              ENDIF
            ENDWHILE
            IF NOT Used
              THEN
                MemberID[IndexCheck] <- NewID
                OUTPUT "Enter first name:"
                INPUT Name[IndexCheck, 1]
                OUTPUT "Enter last name:"
                INPUT Name[IndexCheck, 2]
            ENDIF
        ENDIF
      UNTIL LENGTH(NewID) = 6 AND NOT Used
  ENDIF

  // R3: Output all stored member records
  IF Answer = 2
    THEN
      IndexOut <- 1
      WHILE IndexOut <= MaxMembers AND MemberID[IndexOut] <> "" DO
        OUTPUT MemberID[IndexOut], " - ", Name[IndexOut, 1], " ", Name[IndexOut, 2]
        IndexOut <- IndexOut + 1
      ENDWHILE
  ENDIF
UNTIL Answer = 3`,
    testScenarios: [
      {
        name: 'Normal Add New Unique 6-Char Member & List All',
        category: 'Normal',
        inputs: ['1', 'SP2025', 'Elena', 'Rostova', '2', '3'],
        expectedValues: ['CLUB01', 'Sam', 'Lee', 'SP2025', 'Elena', 'Rostova'],
        forbiddenOutputs: [],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Reject Invalid Menu (9), Wrong Length ("ABC"), and Duplicate ("CLUB01")',
        category: 'Validation',
        inputs: ['9', '1', 'ABC', 'TOOLONG99', 'CLUB01', 'GYM777', 'Tariq', 'Aziz', '2', '3'],
        expectedValues: ['GYM777', 'Tariq', 'Aziz'],
        forbiddenOutputs: [],
        validates: ['R1', 'R2'],
      },
      {
        name: 'Immediate Roster Display & Clean Exit',
        category: 'Edge',
        inputs: ['2', '3'],
        expectedValues: ['CLUB01', 'Sam', 'Lee'],
        forbiddenOutputs: [],
        validates: ['R1', 'R3'],
      },
    ],
  },

  // ============================================================================
  // QUESTION 16 — 0478/21 May/June 2025 Q11
  // ============================================================================
  {
    id: 'fm-16',
    number: 16,
    title: 'Five-Event Tournament',
    paperRef: '0478/21 May/June 2025 Q11',
    allowImplicitDeclare: true,
    mandatoryStructures: ['CompetitorName', 'CompetitorScore', 'Points'],
    scenarioBrief: `Competitors take part in a five-event tournament. Competitor names are stored in the 1D array CompetitorName[], their scores in each of the five events are stored in the 2D array CompetitorScore[], and each competitor's overall total points are stored in the 1D array Points[]. For example, competitor 2's name is stored in CompetitorName[2], their score in event 4 is stored in CompetitorScore[2, 4], and their overall total is stored in Points[2].

The arrays CompetitorName[], CompetitorScore[] and Points[], and the constant NumCompetitors, have already been set up and the competitor names stored.

Each event score must be between 0 and 100 inclusive. Suitable error messages must be displayed for any invalid score.

Write a program that meets the following requirements:
• inputs and validates the score for every competitor in each of the 5 events and stores them in CompetitorScore[]
• finds the highest score achieved in each of the 5 events and outputs the name(s) of all competitors who achieved that score
• calculates and stores each competitor's total points across all 5 events in Points[], finds the highest overall total, and outputs the name(s) of the overall tournament winner(s).`,
    scaffoldHints: `1D array CompetitorName[1:NumCompetitors] holds competitor names in a 5-event tournament. 2D array CompetitorScore[1:NumCompetitors, 1:5] stores event scores (0 to 100 inclusive), and 1D array Points[1:NumCompetitors] stores each competitor's total across all 5 events. (Scaled in setup: CONSTANT NumCompetitors <- 3.)

Write a program that:
• inputs and validates scores (0 to 100 inclusive) for each competitor in each of the 5 events, storing them in CompetitorScore[]
• finds the highest score in each of the 5 events and outputs all competitor name(s) achieving that event high score
• calculates total points per competitor in Points[], finds the highest overall total, and outputs the overall winner name(s).`,
    requirements: {
      R1: {
        summary: 'Input and validate scores (0..100) for all competitors across 5 events into CompetitorScore[]',
        techniques: ['nestedIteration', 'input', 'validation', 'array2D'],
      },
      R2: {
        summary: 'Find highest score per event and output medal-winning competitor name(s) for each event',
        techniques: ['nestedIteration', 'minMax', 'selection', 'output'],
      },
      R3: {
        summary: 'Total each competitor score in Points[] and output overall highest total winner(s)',
        techniques: ['totalling', 'minMax', 'array1D', 'output'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT NumCompetitors <- 3
DECLARE CompetitorName : ARRAY[1:3] OF STRING
DECLARE CompetitorScore : ARRAY[1:3, 1:5] OF INTEGER
DECLARE Points : ARRAY[1:3] OF INTEGER
CompetitorName[1] <- "Aria"
CompetitorName[2] <- "Bryn"
CompetitorName[3] <- "Cora"

// --- Write Your Solution Below ---
// 0478/21 May/June 2025 Q11 — Five-Event Tournament Medals
// Pre-set: NumCompetitors (3), CompetitorName[1:3], CompetitorScore[1:3, 1:5], Points[1:3]

// R1: Nested loops to input & validate (0..100) scores into CompetitorScore[Comp, Event]

// R2: Find and output highest scorer(s) for each of the 5 events

// R3: Total scores in Points[] and output overall tournament winner(s)
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT NumCompetitors <- 3
DECLARE CompetitorName : ARRAY[1:3] OF STRING
DECLARE CompetitorScore : ARRAY[1:3, 1:5] OF INTEGER
DECLARE Points : ARRAY[1:3] OF INTEGER
CompetitorName[1] <- "Aria"
CompetitorName[2] <- "Bryn"
CompetitorName[3] <- "Cora"

// --- Write Your Solution Below ---
// Declare event high-score array and loop variables
DECLARE HighestEvent : ARRAY[1:5] OF INTEGER
DECLARE Comp : INTEGER
DECLARE Event : INTEGER
DECLARE Score : INTEGER
DECLARE MaxTotal : INTEGER

FOR Comp <- 1 TO NumCompetitors
  Points[Comp] <- 0
NEXT Comp

FOR Event <- 1 TO 5
  HighestEvent[Event] <- -1
NEXT Event

// R1: Input and validate scores (0 to 100) for each event and competitor
FOR Event <- 1 TO 5
  FOR Comp <- 1 TO NumCompetitors
    REPEAT
      OUTPUT "Enter score (0-100) for ", CompetitorName[Comp], " in Event ", Event, ":"
      INPUT Score
    UNTIL Score >= 0 AND Score <= 100

    CompetitorScore[Comp, Event] <- Score
    Points[Comp] <- Points[Comp] + Score

    IF Score > HighestEvent[Event]
      THEN
        HighestEvent[Event] <- Score
    ENDIF
  NEXT Comp
NEXT Event

// R2: Output event medal winners
FOR Event <- 1 TO 5
  FOR Comp <- 1 TO NumCompetitors
    IF CompetitorScore[Comp, Event] = HighestEvent[Event]
      THEN
        OUTPUT "Event ", Event, " Winner: ", CompetitorName[Comp], " (", HighestEvent[Event], ")"
    ENDIF
  NEXT Comp
NEXT Event

// R3: Find and output overall highest total scorer(s)
MaxTotal <- -1
FOR Comp <- 1 TO NumCompetitors
  IF Points[Comp] > MaxTotal
    THEN
      MaxTotal <- Points[Comp]
  ENDIF
NEXT Comp

FOR Comp <- 1 TO NumCompetitors
  IF Points[Comp] = MaxTotal
    THEN
      OUTPUT "Overall Champion: ", CompetitorName[Comp], " (", MaxTotal, ")"
  ENDIF
NEXT Comp`,
    testScenarios: [
      {
        name: 'Normal 5-Event Tournament & Overall Winner',
        category: 'Normal',
        inputs: [
          '90', '70', '80',
          '60', '95', '85',
          '88', '72', '91',
          '92', '80', '75',
          '85', '90', '70',
        ],
        expectedValues: ['Aria', 'Bryn', 'Cora', 415],
        forbiddenOutputs: [],
        stateChecks: [{ varName: 'Points', nonEmptyArray: true, minPopulated: 3 }],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Out-of-Range Score Rejection (-5, 105)',
        category: 'Validation',
        inputs: [
          '-5', '105', '100', '50', '50',
          '100', '50', '50',
          '100', '50', '50',
          '100', '50', '50',
          '100', '50', '50',
        ],
        expectedValues: ['Aria', 500],
        forbiddenOutputs: [],
        validates: ['R1', 'R3'],
      },
      {
        name: 'Tied Overall Tournament Champions',
        category: 'Edge',
        inputs: [
          '80', '80', '60',
          '80', '80', '60',
          '80', '80', '60',
          '80', '80', '60',
          '80', '80', '60',
        ],
        expectedValues: ['Aria', 'Bryn', 400],
        forbiddenOutputs: ['Overall Champion: Cora'],
        validates: ['R2', 'R3'],
      },
    ],
  },

  // ============================================================================
  // QUESTION 17 (Original Paper Q18) — 0478/23 May/June 2025 Q8
  // (Note: Original Q17 0478/22 M/J 25 Q10 was removed by Cambridge and is excluded)
  // ============================================================================
  {
    id: 'fm-17',
    number: 17,
    title: 'Video Library Collection',
    paperRef: '0478/23 May/June 2025 Q8',
    allowImplicitDeclare: true,
    mandatoryStructures: ['Video', 'Results'],
    scenarioBrief: `A collector catalogues videos in a 2D array Video[]. Each row stores a video's title, format, release year and storage code. For example, the third video's title, format, release year and storage code are stored in Video[3, 1], Video[3, 2], Video[3, 3] and Video[3, 4]. A second 2D array Results[] is used to hold matching records found during a search.

The arrays Video[] and Results[], and the constant MaxVideos, have already been set up.

Write a program that meets the following requirements:
• initialises all elements of Video[] to empty strings
• displays a validated menu repeatedly until the user chooses to stop:
  1. add video(s) to the collection
  2. search for a video by title
  3. stop
• when adding videos, stores each video's title, format, release year and storage code in the next empty row of Video[], and asks the user whether they want to add another video ('Y' or 'N')
• when searching, clears Results[], inputs a title to search for, copies all matching rows from Video[] into Results[], and outputs every matching record found (or outputs "Not found" if there are no matches).`,
    scaffoldHints: `A collector stores video items in 2D STRING array Video[1:MaxVideos, 1:4] (col 1: title, col 2: format, col 3: release year, col 4: storage code). 2D STRING array Results[1:10, 1:4] stores search results. (Scaled in setup: CONSTANT MaxVideos <- 15.)

Write a program that:
• initialises all elements of Video[] to ""
• displays a validated menu in a loop until option 3 (stop) is chosen:
  - 1: Add video(s) into the next empty slot of Video[], asking "Another video (Y/N)?" after each entry
  - 2: Clear Results[] to "", input a search Title, copy ALL matching rows from Video[] into Results[], and output all rows from Results[] (or output "Not found" if no matches exist)
  - 3: Stop the program.`,
    requirements: {
      R1: {
        summary: 'Initialise Video[] to "", display menu, and validate menu input (1, 2, or 3)',
        techniques: ['nestedIteration', 'input', 'validation', 'selection', 'array2D'],
      },
      R2: {
        summary: 'Find first empty slot in Video[], store 4 fields per video, and repeat while user enters Y',
        techniques: ['iteration', 'counting', 'input', 'array2D'],
      },
      R3: {
        summary: 'Initialise Results[], linear-search Video[] copying all matches to Results[], and output Results[] or "Not found"',
        techniques: ['nestedIteration', 'selection', 'array2D', 'output'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT MaxVideos <- 15
DECLARE Video : ARRAY[1:15, 1:4] OF STRING
DECLARE Results : ARRAY[1:10, 1:4] OF STRING

// --- Write Your Solution Below ---
// 0478/23 May/June 2025 Q8 — Video Collection Library & Search
// Pre-set: MaxVideos (15), Video[1:15, 1:4], Results[1:10, 1:4]

// R1: Initialise Video[] to "" and run validated menu loop (1=Add, 2=Search, 3=Stop)

// R2: Option 1 — store Title, Format, Year, StorageCode in next free row; ask "Another video (Y/N)?"

// R3: Option 2 — clear Results[], copy all Title matches from Video[] to Results[], output Results[] or "Not found"
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT MaxVideos <- 15
DECLARE Video : ARRAY[1:15, 1:4] OF STRING
DECLARE Results : ARRAY[1:10, 1:4] OF STRING

// --- Write Your Solution Below ---
// Declare loop indices, menu variables, and search trackers
DECLARE Row : INTEGER
DECLARE Col : INTEGER
DECLARE Answer : INTEGER
DECLARE Store : INTEGER
DECLARE Another : CHAR
DECLARE SearchTitle : STRING
DECLARE ResultCount : INTEGER

// R1: Initialise Video[] with empty strings
FOR Row <- 1 TO MaxVideos
  FOR Col <- 1 TO 4
    Video[Row, Col] <- ""
  NEXT Col
NEXT Row

REPEAT
  OUTPUT "1: Add video  2: Search by title  3: Stop"
  REPEAT
    INPUT Answer
    IF Answer < 1 OR Answer > 3
      THEN
        OUTPUT "Please enter 1, 2, or 3:"
    ENDIF
  UNTIL Answer >= 1 AND Answer <= 3

  // R2: Add video(s) into first available slot
  IF Answer = 1
    THEN
      Store <- 1
      WHILE Store <= MaxVideos AND Video[Store, 1] <> "" DO
        Store <- Store + 1
      ENDWHILE

      REPEAT
        OUTPUT "Enter title:"
        INPUT Video[Store, 1]
        OUTPUT "Enter format:"
        INPUT Video[Store, 2]
        OUTPUT "Enter year:"
        INPUT Video[Store, 3]
        OUTPUT "Enter storage code:"
        INPUT Video[Store, 4]
        Store <- Store + 1
        OUTPUT "Another video (Y/N)?"
        INPUT Another
      UNTIL Another = 'N' OR Another = 'n' OR Store > MaxVideos
  ENDIF

  // R3: Clear Results[], copy all matching videos, and output
  IF Answer = 2
    THEN
      FOR Row <- 1 TO 10
        FOR Col <- 1 TO 4
          Results[Row, Col] <- ""
        NEXT Col
      NEXT Row

      OUTPUT "Enter title to search:"
      INPUT SearchTitle
      ResultCount <- 0

      FOR Row <- 1 TO MaxVideos
        IF Video[Row, 1] = SearchTitle
          THEN
            ResultCount <- ResultCount + 1
            FOR Col <- 1 TO 4
              Results[ResultCount, Col] <- Video[Row, Col]
            NEXT Col
        ENDIF
      NEXT Row

      IF ResultCount = 0
        THEN
          OUTPUT "Not found"
        ELSE
          FOR Row <- 1 TO ResultCount
            OUTPUT Results[Row, 1], " | ", Results[Row, 2], " | ", Results[Row, 3], " | ", Results[Row, 4]
          NEXT Row
      ENDIF
  ENDIF
UNTIL Answer = 3`,
    testScenarios: [
      {
        name: 'Add Two Editions of Same Title & Retrieve Both via Results[]',
        category: 'Normal',
        inputs: [
          '1',
          'Macbeth', 'DVD', '2010', 'DV101', 'Y',
          'Macbeth', '4K', '2021', 'UK404', 'N',
          '2', 'Macbeth',
          '3',
        ],
        expectedValues: ['Macbeth', 'DVD', '2010', 'DV101', '4K', '2021', 'UK404'],
        forbiddenOutputs: ['Not found'],
        stateChecks: [{ varName: 'Results', nonEmptyArray: true, minPopulated: 8 }],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Menu Validation Rejection (0 and 8 Rejected)',
        category: 'Validation',
        inputs: ['0', '8', '1', 'Dune', 'BD', '2021', 'BD09', 'N', '2', 'Dune', '3'],
        expectedValues: ['Dune', 'BD', '2021', 'BD09'],
        forbiddenOutputs: [],
        validates: ['R1', 'R2'],
      },
      {
        name: 'Search for Missing Title Outputs "Not found"',
        category: 'Edge',
        inputs: ['1', 'Hamlet', 'DG', '2018', 'DG55', 'N', '2', 'Othello', '3'],
        expectedValues: ['not found'],
        forbiddenOutputs: ['DG55'],
        validates: ['R3'],
      },
    ],
  },

  // ============================================================================
  // QUESTION 18 (Original Paper Q19) — 0478/21 Oct/Nov 2025 Q11
  // (Note: Original Q20 0478/22 O/N 25 Q2 is a written debugging question and is excluded)
  // ============================================================================
  {
    id: 'fm-18',
    number: 18,
    title: 'Archery Competition',
    paperRef: '0478/21 Oct/Nov 2025 Q11',
    allowImplicitDeclare: true,
    mandatoryStructures: ['CompetitorName', 'CompetitorScore'],
    scenarioBrief: `In an archery competition, each archer shoots 10 rounds and scores between 0 and 30 inclusive in each round. Archer names are stored in the 1D array CompetitorName[] and their round scores are stored in the 2D array CompetitorScore[]. For example, archer 2's name is stored in CompetitorName[2] and their score in round 5 is stored in CompetitorScore[2, 5].

The arrays CompetitorName[] and CompetitorScore[], and the constant NumCompetitors, have already been set up and the archer names stored.

To determine qualification, each archer's single highest round score and single lowest round score are discarded, and the remaining 8 round scores are totalled:
• 210 or more — qualified
• 180 to 209 inclusive — reserve
• below 180 — not qualified

Write a program that meets the following requirements:
• inputs and validates all 10 round scores for every archer and stores them in CompetitorScore[]
• calculates each archer's adjusted 8-round total by discarding their highest and lowest round scores
• outputs each archer's name and qualification status
• counts and outputs the total number of qualified, reserve and not qualified archers.`,
    scaffoldHints: `In an archery competition, 1D array CompetitorName[1:NumCompetitors] stores archer names and 2D array CompetitorScore[1:NumCompetitors, 1:10] stores scores across 10 rounds (0 to 30 inclusive per round). (Scaled in setup: CONSTANT NumCompetitors <- 3.)

After 10 rounds, each competitor's single highest score and single lowest score are discarded, leaving the sum of the remaining 8 rounds:
• >= 210: qualified
• 180 to 209 inclusive: reserve
• < 180: not qualified.

Write a program that:
• inputs and validates (0 to 30 inclusive) all 10 round scores per competitor into CompetitorScore[]
• calculates each competitor's adjusted 8-round total (discarding highest and lowest)
• outputs each competitor's name and qualification status, plus the total counts of qualified, reserve, and not qualified competitors.`,
    requirements: {
      R1: {
        summary: 'Input and validate (0 to 30 inclusive) scores for 10 rounds per competitor into CompetitorScore[]',
        techniques: ['nestedIteration', 'input', 'validation', 'array2D'],
      },
      R2: {
        summary: 'Sum all 10 rounds, identify highest and lowest round scores, and subtract both from total',
        techniques: ['nestedIteration', 'totalling', 'minMax'],
      },
      R3: {
        summary: 'Classify each archer (>=210 qualified, 180..209 reserve, <180 not qualified) and output category counts',
        techniques: ['selection', 'counting', 'output'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT NumCompetitors <- 3
DECLARE CompetitorName : ARRAY[1:3] OF STRING
DECLARE CompetitorScore : ARRAY[1:3, 1:10] OF INTEGER
CompetitorName[1] <- "Robin"
CompetitorName[2] <- "Marian"
CompetitorName[3] <- "Will"

// --- Write Your Solution Below ---
// 0478/21 Oct/Nov 2025 Q11 — Archery Competition Qualifier
// Pre-set: NumCompetitors (3), CompetitorName[1:3], CompetitorScore[1:3, 1:10]

// R1: Input and validate 10 round scores (0..30) per competitor

// R2: Calculate adjusted score = 10-round sum - Highest - Lowest

// R3: Output each competitor's status and total Qualified, Reserve, and Not Qualified counts
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT NumCompetitors <- 3
DECLARE CompetitorName : ARRAY[1:3] OF STRING
DECLARE CompetitorScore : ARRAY[1:3, 1:10] OF INTEGER
CompetitorName[1] <- "Robin"
CompetitorName[2] <- "Marian"
CompetitorName[3] <- "Will"

// --- Write Your Solution Below ---
// Declare round variables, extremes, and qualification counters
DECLARE Comp : INTEGER
DECLARE Round : INTEGER
DECLARE ScoreIn : INTEGER
DECLARE TotalScore : INTEGER
DECLARE Highest : INTEGER
DECLARE Lowest : INTEGER
DECLARE Qualified : INTEGER
DECLARE Reserve : INTEGER
DECLARE NotQualified : INTEGER

Qualified <- 0
Reserve <- 0
NotQualified <- 0

// R1: Input and validate scores (0 to 30) across 10 rounds
FOR Comp <- 1 TO NumCompetitors
  FOR Round <- 1 TO 10
    OUTPUT "Enter Round ", Round, " score (0-30) for ", CompetitorName[Comp], ":"
    INPUT ScoreIn
    WHILE ScoreIn < 0 OR ScoreIn > 30 DO
      OUTPUT "Invalid! Score must be 0 to 30:"
      INPUT ScoreIn
    ENDWHILE
    CompetitorScore[Comp, Round] <- ScoreIn
  NEXT Round
NEXT Comp

// R2 & R3: Discard highest and lowest round and classify each competitor
FOR Comp <- 1 TO NumCompetitors
  TotalScore <- 0
  Highest <- -1
  Lowest <- 999

  FOR Round <- 1 TO 10
    TotalScore <- TotalScore + CompetitorScore[Comp, Round]
    IF CompetitorScore[Comp, Round] > Highest
      THEN
        Highest <- CompetitorScore[Comp, Round]
    ENDIF
    IF CompetitorScore[Comp, Round] < Lowest
      THEN
        Lowest <- CompetitorScore[Comp, Round]
    ENDIF
  NEXT Round

  TotalScore <- TotalScore - Highest - Lowest

  IF TotalScore >= 210
    THEN
      OUTPUT CompetitorName[Comp], " (", TotalScore, "): Qualified"
      Qualified <- Qualified + 1
    ELSE
      IF TotalScore >= 180
        THEN
          OUTPUT CompetitorName[Comp], " (", TotalScore, "): Reserve"
          Reserve <- Reserve + 1
        ELSE
          OUTPUT CompetitorName[Comp], " (", TotalScore, "): Not qualified"
          NotQualified <- NotQualified + 1
      ENDIF
  ENDIF
NEXT Comp

OUTPUT "Qualified: ", Qualified
OUTPUT "Reserve: ", Reserve
OUTPUT "Not qualified: ", NotQualified`,
    testScenarios: [
      {
        name: 'One Qualified (224), One Reserve (192), One Not Qualified (120)',
        category: 'Normal',
        inputs: [
          '30', '10', '28', '28', '28', '28', '28', '28', '28', '28',
          '30', '0', '24', '24', '24', '24', '24', '24', '24', '24',
          '25', '5', '15', '15', '15', '15', '15', '15', '15', '15',
        ],
        expectedValues: ['Robin', 'Marian', 'Will', 1],
        forbiddenOutputs: [],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Out-of-Range Rejection (-3, 35) & Exact 210 / 180 Boundaries',
        category: 'Validation',
        inputs: [
          '-3', '35', '30', '20', '27', '27', '27', '27', '26', '26', '25', '25',
          '30', '10', '23', '23', '23', '23', '22', '22', '22', '22',
          '29', '10', '23', '22', '22', '22', '22', '22', '22', '22',
        ],
        expectedValues: [1, 2, 0],
        forbiddenOutputs: [],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'All Identical Scores Per Competitor (Duplicate High/Low Discard)',
        category: 'Edge',
        inputs: [
          '28', '28', '28', '28', '28', '28', '28', '28', '28', '28',
          '27', '27', '27', '27', '27', '27', '27', '27', '27', '27',
          '20', '20', '20', '20', '20', '20', '20', '20', '20', '20',
        ],
        expectedValues: [2, 0, 1],
        forbiddenOutputs: [],
        validates: ['R2', 'R3'],
      },
    ],
  },

  // ============================================================================
  // QUESTION 19 (Original Paper Q21) — 0478/22 Oct/Nov 2025 Q8
  // ============================================================================
  {
    id: 'fm-19',
    number: 19,
    title: 'Random Number Generator Fairness Test',
    paperRef: '0478/22 Oct/Nov 2025 Q8',
    allowImplicitDeclare: false,
    mandatoryStructures: ['RandomNumber', 'CountedNumber'],
    scenarioBrief: `A program is required to test the fairness of the random number generator by generating MaxRolls random whole numbers between 1 and 10 inclusive.

The 1D array RandomNumber[] must be used to store all generated integers. The 2D array CountedNumber[] must be used to store each integer from 1 to 10 alongside the number of times it occurred. For example, the integer 4 is stored in CountedNumber[4, 1] and its frequency count is stored in CountedNumber[4, 2].

Only the constant MaxRolls has been set up. All arrays and variables used in your program must be explicitly declared.

Write a program that meets the following requirements:
• declares RandomNumber[], CountedNumber[] and all other variables used
• generates MaxRolls random whole numbers from 1 to 10 inclusive and stores them in RandomNumber[]
• counts how many times each integer from 1 to 10 appears and stores the values and counts in CountedNumber[]
• sorts CountedNumber[] into descending order of frequency
• outputs each integer from 1 to 10 in sorted order together with its experimental probability (frequency divided by MaxRolls), rounded to four decimal places.`,
    scaffoldHints: `A program tests the fairness of RANDOM(). (Scaled in setup: CONSTANT MaxRolls <- 50; use MaxRolls instead of 100000.)
NOTE: All arrays and variables used MUST be declared with DECLARE for this question!

• 1D INTEGER array RandomNumber[1:MaxRolls] stores the generated random integers (1 to 10 inclusive).
• 2D INTEGER array CountedNumber[1:10, 1:2] stores the integers 1 to 10 (col 1) and their frequency counts (col 2).

Write a program that:
• declares RandomNumber[], CountedNumber[], and all loop/working variables
• generates MaxRolls random integers between 1 and 10 inclusive and stores them in RandomNumber[]
• counts the frequency of each integer 1..10 in CountedNumber[]
• sorts CountedNumber[] in DESCENDING order of frequency (col 2)
• outputs each integer 1..10 in sorted order with its probability chance = ROUND(frequency / MaxRolls, 4).`,
    requirements: {
      R1: {
        summary: 'Explicitly DECLARE arrays & variables, then generate MaxRolls random integers 1..10 in RandomNumber[]',
        techniques: ['declarations', 'iteration', 'random', 'rounding', 'array1D'],
      },
      R2: {
        summary: 'Initialise CountedNumber[1:10, 1:2], count frequencies, and bubble-sort descending by frequency',
        techniques: ['nestedIteration', 'counting', 'sorting', 'array2D'],
      },
      R3: {
        summary: 'Calculate probability ROUND(freq / MaxRolls, 4) and output all 10 integers and chances in sorted order',
        techniques: ['iteration', 'rounding', 'output'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT MaxRolls <- 50

// --- Write Your Solution Below ---
// 0478/22 Oct/Nov 2025 Q8 — Random Number Fairness Tester
// Pre-set: CONSTANT MaxRolls <- 50
// IMPORTANT: You MUST write DECLARE statements for RandomNumber, CountedNumber, and all variables!

// R1: DECLARE arrays/variables and populate RandomNumber[1:MaxRolls] with random integers 1..10

// R2: Count frequencies in CountedNumber[1:10, 1:2] and sort descending by frequency

// R3: Output each number and ROUND(frequency / MaxRolls, 4)
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT MaxRolls <- 50

// --- Write Your Solution Below ---
// R1: Explicit array and variable declarations
DECLARE RandomNumber : ARRAY[1:MaxRolls] OF INTEGER
DECLARE CountedNumber : ARRAY[1:10, 1:2] OF INTEGER
DECLARE Index1 : INTEGER
DECLARE Index2 : INTEGER
DECLARE Swap : BOOLEAN
DECLARE TempNum : INTEGER
DECLARE TempFreq : INTEGER
DECLARE Chance : REAL

// Generate MaxRolls random integers between 1 and 10 inclusive
FOR Index1 <- 1 TO MaxRolls
  RandomNumber[Index1] <- ROUND(RANDOM() * 9, 0) + 1
NEXT Index1

// R2: Initialise CountedNumber and tally frequencies
FOR Index1 <- 1 TO 10
  CountedNumber[Index1, 1] <- Index1
  CountedNumber[Index1, 2] <- 0
NEXT Index1

FOR Index1 <- 1 TO 10
  FOR Index2 <- 1 TO MaxRolls
    IF RandomNumber[Index2] = CountedNumber[Index1, 1]
      THEN
        CountedNumber[Index1, 2] <- CountedNumber[Index1, 2] + 1
    ENDIF
  NEXT Index2
NEXT Index1

// Sort CountedNumber in descending order of frequency
Swap <- TRUE
WHILE Swap DO
  Swap <- FALSE
  FOR Index1 <- 1 TO 9
    IF CountedNumber[Index1, 2] < CountedNumber[Index1 + 1, 2]
      THEN
        TempNum <- CountedNumber[Index1, 1]
        TempFreq <- CountedNumber[Index1, 2]
        CountedNumber[Index1, 1] <- CountedNumber[Index1 + 1, 1]
        CountedNumber[Index1, 2] <- CountedNumber[Index1 + 1, 2]
        CountedNumber[Index1 + 1, 1] <- TempNum
        CountedNumber[Index1 + 1, 2] <- TempFreq
        Swap <- TRUE
    ENDIF
  NEXT Index1
ENDWHILE

// R3: Output sorted frequencies as probabilities to 4 d.p.
FOR Index1 <- 1 TO 10
  Chance <- ROUND(CountedNumber[Index1, 2] / MaxRolls, 4)
  OUTPUT "Number ", CountedNumber[Index1, 1], " — Chance: ", Chance
NEXT Index1`,
    testScenarios: [
      {
        name: 'Seeded 50-Roll Simulation & Descending Probability Output',
        category: 'Normal',
        seed: 101,
        inputs: [],
        expectedValues: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        forbiddenOutputs: [],
        stateChecks: [
          { varName: 'RandomNumber', nonEmptyArray: true, minPopulated: 50 },
          { varName: 'CountedNumber', nonEmptyArray: true, minPopulated: 10 },
        ],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Skewed Sequence (All 50 Rolls = 1 -> Top Chance 1.0, Others 0)',
        category: 'Boundary',
        randomSequence: Array(50).fill(0.0),
        inputs: [],
        expectedValues: [1, 0],
        forbiddenOutputs: [],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Half-and-Half Distribution (25 Ones, 25 Tens -> 0.5 Each)',
        category: 'Edge',
        randomSequence: [...Array(25).fill(0.0), ...Array(25).fill(0.99)],
        inputs: [],
        expectedValues: [0.5, 0],
        forbiddenOutputs: [],
        validates: ['R2', 'R3'],
      },
    ],
  },

  // ============================================================================
  // QUESTION 20 (Original Paper Q22) — 0478/23 Oct/Nov 2025 Q10
  // ============================================================================
  {
    id: 'fm-20',
    number: 20,
    title: 'Two-Player Dice Comparison Game',
    paperRef: '0478/23 Oct/Nov 2025 Q10',
    allowImplicitDeclare: true,
    mandatoryStructures: ['NumberGenerated'],
    scenarioBrief: `Two players compete in a random dice comparison game lasting MaxRounds rounds. The 2D array NumberGenerated[] is used to store the random whole numbers (from 1 to 6 inclusive) generated for both players across all rounds. For example, Player 1's roll in round 3 is stored in NumberGenerated[1, 3] and Player 2's roll in round 3 is stored in NumberGenerated[2, 3].

The array NumberGenerated[] and the constant MaxRounds have already been set up.

In each round, the player with the higher roll scores 2 points; if both players roll the same number, each player scores 1 point. If the players finish with equal total points after MaxRounds rounds, tie-breaker pairs of random numbers (1 to 6) are rolled repeatedly until one player rolls higher than the other, earning 2 bonus points to win the game.

Write a program that meets the following requirements:
• inputs the names of Player 1 and Player 2, validating that neither name is left blank
• generates MaxRounds random whole numbers (1 to 6) for each player and stores them in NumberGenerated[]
• compares each round's rolls and totals both players' points
• breaks any tie at the end of the main rounds using the tie-breaker rule above
• outputs both players' names and final points in descending order of score (winner first, runner-up second).`,
    scaffoldHints: `Two players compete in a random number comparison game using 2D INTEGER array NumberGenerated[1:2, 1:MaxRounds]. (Scaled in setup: CONSTANT MaxRounds <- 10.)

Rules:
• Input and presence-validate (<> "") the names of Player 1 and Player 2.
• Generate MaxRounds random whole numbers (1 to 6 inclusive) for Player 1 (row 1) and Player 2 (row 2) in NumberGenerated[].
• Compare each round's pair: higher number wins 2 points; if equal, both players get 1 point.
• If total points are tied after MaxRounds, repeatedly generate new pairs of random numbers (1..6) until one player rolls higher, awarding 2 bonus points to break the tie.
• Output both players' names and final points in descending order (winner first, runner-up second).`,
    requirements: {
      R1: {
        summary: 'Input and presence-validate (<> "") both player names',
        techniques: ['input', 'validation', 'iteration', 'output'],
      },
      R2: {
        summary: 'Generate random numbers (1..6) in NumberGenerated[] and calculate points (2 for win, 1 each for draw)',
        techniques: ['nestedIteration', 'random', 'rounding', 'totalling', 'selection', 'array2D'],
      },
      R3: {
        summary: 'Resolve overall tie with sudden-death REPEAT loop and output 1st and 2nd place names and scores',
        techniques: ['iteration', 'selection', 'output'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT MaxRounds <- 10
DECLARE NumberGenerated : ARRAY[1:2, 1:10] OF INTEGER

// --- Write Your Solution Below ---
// 0478/23 Oct/Nov 2025 Q10 — Two-Player Dice Comparison Game
// Pre-set: MaxRounds (10), NumberGenerated[1:2, 1:10]

// R1: Input and validate (<> "") names for Player1 and Player2

// R2: Generate 1..6 rolls in NumberGenerated[1..2, 1..MaxRounds] and award 2 pts (win) or 1 pt each (tie)

// R3: Break any overall tie with sudden-death rolls (+2 pts) and output 1st & 2nd place with scores
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT MaxRounds <- 10
DECLARE NumberGenerated : ARRAY[1:2, 1:10] OF INTEGER

// --- Write Your Solution Below ---
// Declare player names, point totals, and sudden-death variables
DECLARE Player1 : STRING
DECLARE Player2 : STRING
DECLARE Points : ARRAY[1:2] OF INTEGER
DECLARE PlayerIdx : INTEGER
DECLARE RoundIdx : INTEGER
DECLARE Roll1 : INTEGER
DECLARE Roll2 : INTEGER

// R1: Presence-check validation on player names
OUTPUT "Enter Player 1 name:"
INPUT Player1
WHILE Player1 = "" DO
  OUTPUT "Name cannot be empty. Enter Player 1 name:"
  INPUT Player1
ENDWHILE

OUTPUT "Enter Player 2 name:"
INPUT Player2
WHILE Player2 = "" DO
  OUTPUT "Name cannot be empty. Enter Player 2 name:"
  INPUT Player2
ENDWHILE

// R2: Generate random 1..6 rolls and compare round by round
FOR PlayerIdx <- 1 TO 2
  Points[PlayerIdx] <- 0
  FOR RoundIdx <- 1 TO MaxRounds
    NumberGenerated[PlayerIdx, RoundIdx] <- ROUND(RANDOM() * 5, 0) + 1
  NEXT RoundIdx
NEXT PlayerIdx

FOR RoundIdx <- 1 TO MaxRounds
  IF NumberGenerated[1, RoundIdx] > NumberGenerated[2, RoundIdx]
    THEN
      Points[1] <- Points[1] + 2
    ELSE
      IF NumberGenerated[2, RoundIdx] > NumberGenerated[1, RoundIdx]
        THEN
          Points[2] <- Points[2] + 2
        ELSE
          Points[1] <- Points[1] + 1
          Points[2] <- Points[2] + 1
      ENDIF
  ENDIF
NEXT RoundIdx

// R3: Sudden-death tie-breaker if scores are equal
IF Points[1] = Points[2]
  THEN
    REPEAT
      Roll1 <- ROUND(RANDOM() * 5, 0) + 1
      Roll2 <- ROUND(RANDOM() * 5, 0) + 1
    UNTIL Roll1 <> Roll2
    IF Roll1 > Roll2
      THEN
        Points[1] <- Points[1] + 2
      ELSE
        Points[2] <- Points[2] + 2
    ENDIF
ENDIF

IF Points[1] > Points[2]
  THEN
    OUTPUT "1st: ", Player1, " — ", Points[1], " pts"
    OUTPUT "2nd: ", Player2, " — ", Points[2], " pts"
  ELSE
    OUTPUT "1st: ", Player2, " — ", Points[2], " pts"
    OUTPUT "2nd: ", Player1, " — ", Points[1], " pts"
ENDIF`,
    testScenarios: [
      {
        name: 'Normal 10-Round Game & Ordered Winner Output',
        category: 'Normal',
        seed: 42,
        inputs: ['hana', 'zayd'],
        expectedValues: ['hana', 'zayd'],
        forbiddenOutputs: [],
        stateChecks: [{ varName: 'NumberGenerated', nonEmptyArray: true, minPopulated: 20 }],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Empty Player Name Presence Check Rejection',
        category: 'Validation',
        randomSequence: [...Array(10).fill(0.95), ...Array(10).fill(0.05)],
        inputs: ['', '', 'Maya', '', 'Luca'],
        expectedValues: ['Maya', 'Luca'],
        forbiddenOutputs: [],
        validates: ['R1', 'R2'],
      },
      {
        name: 'Exact 10-10 Tie Broken by Sudden-Death (+2 Bonus -> 12 vs 10)',
        category: 'Edge',
        randomSequence: [...Array(20).fill(0.4), 0.4, 0.4, 0.95, 0.05],
        inputs: ['Noor', 'Jude'],
        expectedValues: ['Noor', 12, 'Jude', 10],
        forbiddenOutputs: [],
        validates: ['R2', 'R3'],
      },
    ],
  },

  // ============================================================================
  // QUESTION 21 (Original Paper Q23) — 0984/21 May/June 2026 Q12
  // ============================================================================
  {
    id: 'fm-21',
    number: 21,
    title: 'Monthly Sunshine Tracker',
    paperRef: '0984/21 May/June 2026 Q12',
    allowImplicitDeclare: true,
    mandatoryStructures: ['Sunshine', 'MonthDays'],
    scenarioBrief: `A weather station records the daily duration of sunshine in minutes for a chosen month in the 1D array Sunshine[]. The 1D array MonthDays[] stores the number of days in January (31), February (28) and March (31). For example, the number of days in February is stored in MonthDays[2], and the sunshine recorded on day 12 of the chosen month is stored in Sunshine[12].

The arrays Sunshine[] and MonthDays[] have already been set up and MonthDays[] populated.

In this scenario, a leap year is any year exactly divisible by 4, in which case February has 29 days. Each daily sunshine reading must be between 0 and 1440 minutes inclusive.

Write a program that meets the following requirements:
• inputs a year, determines whether it is a leap year, and updates MonthDays[2] accordingly
• inputs the name of a month ("January", "February" or "March")
• inputs and validates the daily sunshine in minutes for every day of that month and stores the values in Sunshine[]
• calculates the total monthly sunshine in whole hours and remaining minutes, and finds the highest daily sunshine recorded
• outputs the year, month name, total monthly sunshine in hours and minutes, and the highest daily sunshine.`,
    scaffoldHints: `A weather station records daily sunshine minutes in 1D array Sunshine[1:31]. 1D array MonthDays[1:3] stores days in January (31), February (28), and March (31).
In this scenario, a leap year is a year divisible by 4 with no remainder (MOD(Year, 4) = 0), which updates MonthDays[2] to 29.

Write a program that:
• inputs a Year, checks if it is a leap year, and updates MonthDays[2] to 29 (or 28) accordingly
• inputs a Month name ("January", "February", or "March")
• inputs and validates (0 to 1440 minutes inclusive) daily sunshine for every day of that month into Sunshine[]
• calculates total monthly sunshine in hours and minutes (using DIV and MOD) and finds the highest daily sunshine
• outputs the year, month, total sunshine in hours and minutes, and the highest daily sunshine.`,
    requirements: {
      R1: {
        summary: 'Input Year, update MonthDays[2] for leap year (MOD 4 = 0), and input Month name',
        techniques: ['input', 'selection', 'divMod', 'array1D'],
      },
      R2: {
        summary: 'Input & validate (0..1440) daily sunshine into Sunshine[], total minutes, and find max daily sunshine',
        techniques: ['iteration', 'validation', 'totalling', 'minMax', 'array1D'],
      },
      R3: {
        summary: 'Convert total minutes to hours & minutes (DIV/MOD) and output year, month, total, and highest daily',
        techniques: ['divMod', 'output'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
DECLARE Sunshine : ARRAY[1:31] OF INTEGER
DECLARE MonthDays : ARRAY[1:3] OF INTEGER
MonthDays[1] <- 31
MonthDays[2] <- 28
MonthDays[3] <- 31

// --- Write Your Solution Below ---
// 0984/21 May/June 2026 Q12 — Monthly Sunshine & Leap Year Tracker
// Pre-set: Sunshine[1:31], MonthDays[1:3] (31, 28, 31)

// R1: Input Year, update MonthDays[2] if MOD(Year, 4) = 0, and input Month ("January"/"February"/"March")

// R2: Loop 1 TO Days in chosen month; input & validate (0..1440) Sunshine[d], total & track max

// R3: Output Year, Month, total sunshine in hours & minutes (DIV/MOD), and highest daily sunshine
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
DECLARE Sunshine : ARRAY[1:31] OF INTEGER
DECLARE MonthDays : ARRAY[1:3] OF INTEGER
MonthDays[1] <- 31
MonthDays[2] <- 28
MonthDays[3] <- 31

// --- Write Your Solution Below ---
// Declare date, sunshine accumulators, and hour/minute variables
DECLARE Year : INTEGER
DECLARE Month : STRING
DECLARE MonthLower : STRING
DECLARE Days : INTEGER
DECLARE DayIdx : INTEGER
DECLARE Sun : INTEGER
DECLARE TotalMins : INTEGER
DECLARE MaxSun : INTEGER
DECLARE Hours : INTEGER
DECLARE Minutes : INTEGER

// R1: Input Year, adjust February days if leap year, and determine month length
OUTPUT "Enter year:"
INPUT Year
IF MOD(Year, 4) = 0
  THEN
    MonthDays[2] <- 29
  ELSE
    MonthDays[2] <- 28
ENDIF

OUTPUT "Enter month (January, February, or March):"
INPUT Month
MonthLower <- LCASE(Month)

CASE OF MonthLower
  "january" : Days <- MonthDays[1]
  "february" : Days <- MonthDays[2]
  "march" : Days <- MonthDays[3]
  OTHERWISE Days <- MonthDays[1]
ENDCASE

// R2: Input and validate daily sunshine (0 to 1440 minutes)
TotalMins <- 0
MaxSun <- -1

FOR DayIdx <- 1 TO Days
  REPEAT
    OUTPUT "Enter sunshine minutes (0-1440) for day ", DayIdx, ":"
    INPUT Sun
  UNTIL Sun >= 0 AND Sun <= 1440

  Sunshine[DayIdx] <- Sun
  TotalMins <- TotalMins + Sun
  IF Sun > MaxSun
    THEN
      MaxSun <- Sun
  ENDIF
NEXT DayIdx

// R3: Convert total to hours & minutes and output summary
Hours <- DIV(TotalMins, 60)
Minutes <- MOD(TotalMins, 60)

OUTPUT "Sunshine summary for ", Month, " ", Year
OUTPUT "Total sunshine: ", Hours, " hours and ", Minutes, " minutes"
OUTPUT "Highest daily sunshine: ", MaxSun, " minutes"`,
    testScenarios: [
      {
        name: 'Non-Leap February (2026 -> 28 Days)',
        category: 'Normal',
        inputs: ['2026', 'February', ...Array(27).fill('100'), '250'],
        expectedValues: [2026, 'February', 49, 10, 250],
        forbiddenOutputs: [],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Leap Year February (2028 -> 29 Days) & Out-of-Range Rejection (-10, 1500)',
        category: 'Validation',
        inputs: ['2028', 'February', '-10', '1500', '300', ...Array(28).fill('60')],
        expectedValues: [2028, 'February', 33, 0, 300],
        forbiddenOutputs: [],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: '31-Day January With Overcast Zero-Minute Days',
        category: 'Edge',
        inputs: ['2027', 'January', ...Array(30).fill('0'), '125'],
        expectedValues: [2027, 'January', 2, 5, 125],
        forbiddenOutputs: [],
        validates: ['R1', 'R2', 'R3'],
      },
    ],
  },

  // ============================================================================
  // QUESTION 22 (Original Paper Q24) — 0984/22 May/June 2026 Q10
  // ============================================================================
  {
    id: 'fm-22',
    number: 22,
    title: 'Annual Rainfall Analysis',
    paperRef: '0984/22 May/June 2026 Q10',
    allowImplicitDeclare: false,
    mandatoryStructures: ['Rainfall'],
    scenarioBrief: `A weather station records daily rainfall in millimetres over a period of YearDays days in a 1D array Rainfall[]. For example, the rainfall recorded on day 5 is stored in Rainfall[5].

Only the constant YearDays has been set up. All arrays and variables used in your program must be explicitly declared.

Each daily rainfall entry must not be negative. A dry day is a day on which the recorded rainfall is 0 mm. A drought is defined as a period of 15 or more consecutive dry days.

Write a program that meets the following requirements:
• declares Rainfall[] and all other variables used, and initialises all elements of Rainfall[] to 0
• inputs and validates the daily rainfall in millimetres for all YearDays days and stores them in Rainfall[]
• calculates:
  - the total rainfall in centimetres (10 mm = 1 cm), rounded to two decimal places
  - the mean daily rainfall in millimetres, rounded to four decimal places
  - the total number of dry days
  - the longest run of consecutive dry days
• outputs all four statistics and states whether there was a "drought" or "no drought".`,
    scaffoldHints: `A program records and analyses daily rainfall in millimetres using 1D REAL array Rainfall[1:YearDays]. (Scaled in setup: CONSTANT YearDays <- 20; use YearDays instead of 365.)
NOTE: All arrays and variables used MUST be declared with DECLARE for this question!

Write a program that:
• declares Rainfall[1:YearDays] and all variables, and initialises Rainfall[] to 0
• inputs daily rainfall in mm (>= 0) for each of the YearDays days into Rainfall[]
• calculates:
  - total rainfall in centimetres (1 cm = 10 mm), rounded to 2 d.p.
  - mean daily rainfall in millimetres, rounded to 4 d.p.
  - total number of dry days (rainfall = 0)
  - longest consecutive streak of dry days (rainfall = 0)
• outputs all four statistics and states whether there was a "drought" (longest dry streak >= 15 days) or "no drought".`,
    requirements: {
      R1: {
        summary: 'Explicitly DECLARE Rainfall[] & variables, initialise array to 0, and input daily rainfall',
        techniques: ['declarations', 'iteration', 'input', 'array1D'],
      },
      R2: {
        summary: 'Calculate total in cm (2 d.p.), mean in mm (4 d.p.), total dry days, and longest consecutive dry streak',
        techniques: ['totalling', 'counting', 'rounding', 'minMax', 'selection'],
      },
      R3: {
        summary: 'Output all four rainfall statistics and output drought (>= 15 consecutive dry days) or no drought message',
        techniques: ['selection', 'output'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT YearDays <- 20

// --- Write Your Solution Below ---
// 0984/22 May/June 2026 Q10 — Annual Rainfall & Drought Detector
// Pre-set: CONSTANT YearDays <- 20
// IMPORTANT: You MUST write DECLARE statements for Rainfall and all variables!

// R1: DECLARE Rainfall[1:YearDays] & variables, initialise to 0, and input daily rainfall (mm)

// R2: Compute total (cm, 2 d.p.), mean (mm, 4 d.p.), dry day count, and longest consecutive 0mm streak

// R3: Output statistics and state whether a drought (>= 15 consecutive dry days) occurred
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT YearDays <- 20

// --- Write Your Solution Below ---
// R1: Declare Rainfall array and statistical variables
DECLARE Rainfall : ARRAY[1:YearDays] OF REAL
DECLARE Index : INTEGER
DECLARE TotalMM : REAL
DECLARE TotalCM : REAL
DECLARE AverageMM : REAL
DECLARE NoRain : INTEGER
DECLARE CurrentDry : INTEGER
DECLARE MaxDryDays : INTEGER

FOR Index <- 1 TO YearDays
  Rainfall[Index] <- 0.0
NEXT Index

FOR Index <- 1 TO YearDays
  OUTPUT "Enter rainfall (mm) for day ", Index, ":"
  INPUT Rainfall[Index]
NEXT Index

// R2: Calculate total (cm), mean (mm), dry count, and longest dry streak
TotalMM <- 0.0
NoRain <- 0
CurrentDry <- 0
MaxDryDays <- 0

FOR Index <- 1 TO YearDays
  TotalMM <- TotalMM + Rainfall[Index]
  IF Rainfall[Index] = 0
    THEN
      NoRain <- NoRain + 1
      CurrentDry <- CurrentDry + 1
      IF CurrentDry > MaxDryDays
        THEN
          MaxDryDays <- CurrentDry
      ENDIF
    ELSE
      CurrentDry <- 0
  ENDIF
NEXT Index

TotalCM <- ROUND(TotalMM / 10, 2)
AverageMM <- ROUND(TotalMM / YearDays, 4)

// R3: Output statistics and drought evaluation
OUTPUT "Total rainfall: ", TotalCM, " cm"
OUTPUT "Mean daily rainfall: ", AverageMM, " mm"
OUTPUT "Days with no rainfall: ", NoRain
OUTPUT "Longest dry streak: ", MaxDryDays, " days"

IF MaxDryDays >= 15
  THEN
    OUTPUT "There was a drought (15 or more consecutive dry days)."
  ELSE
    OUTPUT "There was no drought."
ENDIF`,
    testScenarios: [
      {
        name: 'Normal Rainfall Year (Longest Dry Streak = 5 -> No Drought)',
        category: 'Normal',
        inputs: [
          '12.5', '0', '0', '4.0', '8.5',
          '0', '0', '0', '0', '0',
          '15.0', '2.5', '0', '6.0', '1.5',
          '0', '10.0', '0', '5.0', '5.0',
        ],
        expectedValues: [7, 3.5, 9, 5, 'no drought'],
        forbiddenOutputs: [],
        stateChecks: [{ varName: 'Rainfall', nonEmptyArray: true, minPopulated: 10 }],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: '16 Consecutive Dry Days Triggers Drought Alert (>= 15)',
        category: 'Validation',
        inputs: [
          '10.0', '5.3',
          ...Array(16).fill('0'),
          '4.2', '2.0',
        ],
        expectedValues: [2.15, 1.075, 16, 'drought'],
        forbiddenOutputs: ['no drought'],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Boundary 14 Dry Days (Just Below 15 -> No Drought) & Wet Streak Zero Test',
        category: 'Edge',
        inputs: [
          ...Array(14).fill('0'),
          '3.0', '3.0', '3.0', '3.0', '3.0', '5.0',
        ],
        expectedValues: [2, 1, 14, 'no drought'],
        forbiddenOutputs: [],
        validates: ['R2', 'R3'],
      },
    ],
  },
];
