// Part 1 of 22 Authentic Cambridge IGCSE (0478 / 0984) Paper 2 15-Mark Past-Paper Scenarios (Questions 1–11)

export const FIFTEEN_MARKERS_PART_1 = [
  // ============================================================================
  // QUESTION 1 — 0478/22 Feb/Mar 2023 Q11
  // ============================================================================
  {
    id: 'fm-01',
    number: 1,
    title: 'Sports League Match Results',
    paperRef: '0478/22 Feb/Mar 2023 Q11',
    allowImplicitDeclare: true,
    mandatoryStructures: ['TeamName', 'TeamPoints', 'LeagueSize', 'MatchNo'],
    scenarioBrief: `The 1D array TeamName[] contains the names of teams in a sports league. The 2D array TeamPoints[] contains the points awarded for each match. The position of each team's data in the two arrays is the same. For example, the name of team 2 is stored in TeamName[2] and the points awarded for team 2's third match are stored in TeamPoints[2, 3].

The points awarded for each match are:
• 3 — away win
• 2 — home win
• 1 — drawn match
• 0 — lost match

The arrays TeamName[] and TeamPoints[], and the constants LeagueSize (number of teams) and MatchNo (number of matches played), have already been set up and the data stored.

Write a program that meets the following requirements:
• calculates the total points for all matches played for each team
• counts the total number of away wins, home wins, drawn matches and lost matches for each team
• outputs for each team: name, total points, total number of away wins, home wins, drawn matches and lost matches
• finds and outputs the name of the team with the highest total points
• finds and outputs the name of the team with the lowest total points.`,
    scaffoldHints: `The 1D array TeamName[] contains the names of teams in a sports league. The 2D array TeamPoints[] contains the points awarded for each match:
• 3 — away win
• 2 — home win
• 1 — drawn match
• 0 — lost match

The variable LeagueSize contains the number of teams in the league, and MatchNo contains the number of matches played. All arrays and variables have already been set up and populated.

Write a program that:
• calculates the total points for all matches played for each team
• counts the total number of away wins, home wins, drawn matches, and lost matches for each team
• outputs for each team: name, total points, away wins, home wins, drawn matches, and lost matches
• finds and outputs the name of the team with the highest total points
• finds and outputs the name of the team with the lowest total points.`,
    requirements: {
      R1: {
        summary: 'Iterate over all teams and matches to total points and count away wins, home wins, draws, and losses',
        techniques: ['nestedIteration', 'totalling', 'counting', 'selection', 'array2D'],
      },
      R2: {
        summary: 'Track highest and lowest total points and identify the top and bottom team names',
        techniques: ['minMax', 'selection', 'array1D'],
      },
      R3: {
        summary: 'Output each team summary and the overall highest and lowest scoring team names with clear messages',
        techniques: ['output'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT LeagueSize <- 3
CONSTANT MatchNo <- 4
DECLARE TeamName : ARRAY[1:3] OF STRING
DECLARE TeamPoints : ARRAY[1:3, 1:4] OF INTEGER
TeamName[1] <- "Falcons"
TeamName[2] <- "Sharks"
TeamName[3] <- "Titans"
TeamPoints[1, 1] <- 3
TeamPoints[1, 2] <- 2
TeamPoints[1, 3] <- 1
TeamPoints[1, 4] <- 0
TeamPoints[2, 1] <- 3
TeamPoints[2, 2] <- 3
TeamPoints[2, 3] <- 2
TeamPoints[2, 4] <- 1
TeamPoints[3, 1] <- 0
TeamPoints[3, 2] <- 1
TeamPoints[3, 3] <- 0
TeamPoints[3, 4] <- 0

// --- Write Your Solution Below ---
// 0478/22 Feb/Mar 2023 Q11 — Sports League Match Results
// Pre-set: TeamName[1:LeagueSize], TeamPoints[1:LeagueSize, 1:MatchNo], LeagueSize, MatchNo

// R1: Loop through each team and match to calculate total points and result counts

// R2: Track highest and lowest scoring teams

// R3: Output team statistics and highest/lowest team names
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT LeagueSize <- 3
CONSTANT MatchNo <- 4
DECLARE TeamName : ARRAY[1:3] OF STRING
DECLARE TeamPoints : ARRAY[1:3, 1:4] OF INTEGER
TeamName[1] <- "Falcons"
TeamName[2] <- "Sharks"
TeamName[3] <- "Titans"
TeamPoints[1, 1] <- 3
TeamPoints[1, 2] <- 2
TeamPoints[1, 3] <- 1
TeamPoints[1, 4] <- 0
TeamPoints[2, 1] <- 3
TeamPoints[2, 2] <- 3
TeamPoints[2, 3] <- 2
TeamPoints[2, 4] <- 1
TeamPoints[3, 1] <- 0
TeamPoints[3, 2] <- 1
TeamPoints[3, 3] <- 0
TeamPoints[3, 4] <- 0

// --- Write Your Solution Below ---
// Declare working counters and extreme trackers
DECLARE TeamIdx : INTEGER
DECLARE MatchIdx : INTEGER
DECLARE TotalPts : INTEGER
DECLARE AwayWins : INTEGER
DECLARE HomeWins : INTEGER
DECLARE Draws : INTEGER
DECLARE Losses : INTEGER
DECLARE HighestPts : INTEGER
DECLARE LowestPts : INTEGER
DECLARE BestTeam : STRING
DECLARE WorstTeam : STRING

HighestPts <- -1
LowestPts <- 9999
BestTeam <- ""
WorstTeam <- ""

// R1 & R2: Process each team's match results and update league extremes
FOR TeamIdx <- 1 TO LeagueSize
  TotalPts <- 0
  AwayWins <- 0
  HomeWins <- 0
  Draws <- 0
  Losses <- 0

  FOR MatchIdx <- 1 TO MatchNo
    TotalPts <- TotalPts + TeamPoints[TeamIdx, MatchIdx]
    CASE OF TeamPoints[TeamIdx, MatchIdx]
      3 : AwayWins <- AwayWins + 1
      2 : HomeWins <- HomeWins + 1
      1 : Draws <- Draws + 1
      0 : Losses <- Losses + 1
    ENDCASE
  NEXT MatchIdx

  // Output individual team breakdown
  OUTPUT "Team: ", TeamName[TeamIdx], " | Points: ", TotalPts
  OUTPUT "Away: ", AwayWins, " Home: ", HomeWins, " Drawn: ", Draws, " Lost: ", Losses

  IF TotalPts > HighestPts
    THEN
      HighestPts <- TotalPts
      BestTeam <- TeamName[TeamIdx]
  ENDIF
  IF TotalPts < LowestPts
    THEN
      LowestPts <- TotalPts
      WorstTeam <- TeamName[TeamIdx]
  ENDIF
NEXT TeamIdx

// R3: Output league leader and bottom team
OUTPUT "Highest scoring team: ", BestTeam
OUTPUT "Lowest scoring team: ", WorstTeam`,
    testScenarios: [
      {
        name: 'Normal League Dataset',
        category: 'Normal',
        inputs: [],
        expectedValues: ['Falcons', 6, 'Sharks', 9, 2, 'Titans', 1, 3],
        forbiddenOutputs: [],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Boundary Scores (All Wins vs All Losses)',
        category: 'Boundary',
        inputs: [],
        setupOverride: `CONSTANT LeagueSize <- 3
CONSTANT MatchNo <- 4
DECLARE TeamName : ARRAY[1:3] OF STRING
DECLARE TeamPoints : ARRAY[1:3, 1:4] OF INTEGER
TeamName[1] <- "Rovers"
TeamName[2] <- "United"
TeamName[3] <- "City"
TeamPoints[1, 1] <- 0
TeamPoints[1, 2] <- 0
TeamPoints[1, 3] <- 0
TeamPoints[1, 4] <- 0
TeamPoints[2, 1] <- 3
TeamPoints[2, 2] <- 3
TeamPoints[2, 3] <- 3
TeamPoints[2, 4] <- 3
TeamPoints[3, 1] <- 2
TeamPoints[3, 2] <- 2
TeamPoints[3, 3] <- 1
TeamPoints[3, 4] <- 1`,
        expectedValues: ['Rovers', 0, 4, 'United', 12, 'City', 6],
        forbiddenOutputs: [],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Edge Case (Close Mid-Table Totals)',
        category: 'Edge',
        inputs: [],
        setupOverride: `CONSTANT LeagueSize <- 3
CONSTANT MatchNo <- 4
DECLARE TeamName : ARRAY[1:3] OF STRING
DECLARE TeamPoints : ARRAY[1:3, 1:4] OF INTEGER
TeamName[1] <- "Comets"
TeamName[2] <- "Vipers"
TeamName[3] <- "Eagles"
TeamPoints[1, 1] <- 2
TeamPoints[1, 2] <- 2
TeamPoints[1, 3] <- 2
TeamPoints[1, 4] <- 2
TeamPoints[2, 1] <- 1
TeamPoints[2, 2] <- 1
TeamPoints[2, 3] <- 1
TeamPoints[2, 4] <- 1
TeamPoints[3, 1] <- 3
TeamPoints[3, 2] <- 3
TeamPoints[3, 3] <- 3
TeamPoints[3, 4] <- 0`,
        expectedValues: ['Comets', 8, 'Vipers', 4, 'Eagles', 9],
        forbiddenOutputs: [],
        validates: ['R1', 'R2', 'R3'],
      },
    ],
  },

  // ============================================================================
  // QUESTION 2 — 0478/21 May/June 2023 Q11
  // ============================================================================
  {
    id: 'fm-02',
    number: 2,
    title: 'Weekly Hourly Temperature Logger',
    paperRef: '0478/21 May/June 2023 Q11',
    allowImplicitDeclare: true,
    mandatoryStructures: ['Days', 'Readings', 'AverageTemp'],
    scenarioBrief: `The 1D array Days[] contains the names of the days of the week. A 2D array Readings[] is used to store 24 hourly temperatures, taken once an hour, for each of the days. A 1D array AverageTemp[] is used to store the average temperature for each day. For example, the name of day 2 is stored in Days[2], the second hourly reading for day 2 is stored in Readings[2, 2], and day 2's average temperature is stored in AverageTemp[2].

The arrays Days[], Readings[] and AverageTemp[], and the constants NumDays and HoursPerDay, have already been set up.

All temperatures are recorded in degrees Celsius and must be between -20.0 °C and +50.0 °C inclusive. Suitable error messages must be displayed if an out-of-range temperature is entered, and the user must be prompted to re-enter the reading.

Write a program that meets the following requirements:
• stores the names of the days (starting from "Sunday") in Days[]
• inputs and validates all hourly temperature readings for each day and stores them in Readings[]
• calculates and stores the average temperature for each day in AverageTemp[], rounded to one decimal place
• calculates the overall average temperature for the period, rounded to one decimal place
• converts each daily average and the overall average to degrees Fahrenheit, rounded to one decimal place
• outputs the name of each day with its average temperature in Celsius and Fahrenheit, followed by the overall average in Celsius and Fahrenheit.`,
    scaffoldHints: `A 1D array Days[] stores day names, a 2D array Readings[] stores hourly Celsius temperature readings, and a 1D array AverageTemp[] stores each day's average temperature.
(For instant interactive testing, CONSTANT NumDays <- 3 and CONSTANT HoursPerDay <- 2 are pre-configured; use NumDays and HoursPerDay instead of hardcoded 7 and 24.)

Temperatures must be between -20.0 °C and +50.0 °C inclusive.
Write a program that:
• initialises Days[] ("Sunday", "Monday", "Tuesday", ...)
• inputs and validates hourly temperatures for each day (-20.0 to +50.0 inclusive)
• calculates and stores each day's average temperature (rounded to 1 d.p.) in AverageTemp[]
• calculates the overall average temperature for the period (rounded to 1 d.p.)
• converts all averages to Fahrenheit (Fahrenheit = Celsius * 9 / 5 + 32, rounded to 1 d.p.)
• outputs daily and overall averages in both Celsius and Fahrenheit.`,
    requirements: {
      R1: {
        summary: 'Populate Days[], input hourly readings in nested loops, and validate between -20.0 and +50.0',
        techniques: ['nestedIteration', 'input', 'validation', 'array2D'],
      },
      R2: {
        summary: 'Calculate and store rounded daily averages in AverageTemp[] and calculate overall average',
        techniques: ['totalling', 'rounding', 'array1D'],
      },
      R3: {
        summary: 'Convert daily and overall averages to Fahrenheit (1 d.p.) and output with clear messages',
        techniques: ['rounding', 'output'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT NumDays <- 3
CONSTANT HoursPerDay <- 2
DECLARE Days : ARRAY[1:7] OF STRING
DECLARE Readings : ARRAY[1:7, 1:24] OF REAL
DECLARE AverageTemp : ARRAY[1:7] OF REAL

// --- Write Your Solution Below ---
// 0478/21 May/June 2023 Q11 — Weekly Temperature Logger
// Pre-set: NumDays (3), HoursPerDay (2), Days[1:7], Readings[1:7, 1:24], AverageTemp[1:7]

// R1: Populate Days[] and input/validate hourly readings (-20.0 to 50.0)

// R2: Store rounded daily averages in AverageTemp[] and calculate overall average

// R3: Convert to Fahrenheit (C * 9 / 5 + 32) and output all averages (1 d.p.)
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT NumDays <- 3
CONSTANT HoursPerDay <- 2
DECLARE Days : ARRAY[1:7] OF STRING
DECLARE Readings : ARRAY[1:7, 1:24] OF REAL
DECLARE AverageTemp : ARRAY[1:7] OF REAL

// --- Write Your Solution Below ---
// Declare loop counters and temperature accumulators
DECLARE WeekLoop : INTEGER
DECLARE DayLoop : INTEGER
DECLARE InTemp : REAL
DECLARE TotalDayTemp : REAL
DECLARE TotalWeekTemp : REAL
DECLARE AverageWeekTemp : REAL

// Populate Days[] array
Days[1] <- "Sunday"
Days[2] <- "Monday"
Days[3] <- "Tuesday"
Days[4] <- "Wednesday"
Days[5] <- "Thursday"
Days[6] <- "Friday"
Days[7] <- "Saturday"

// R1 & R2: Input and validate readings per day, then store daily averages
TotalWeekTemp <- 0
FOR WeekLoop <- 1 TO NumDays
  TotalDayTemp <- 0
  FOR DayLoop <- 1 TO HoursPerDay
    OUTPUT "Enter temperature ", DayLoop, " for ", Days[WeekLoop]
    INPUT InTemp
    WHILE InTemp < -20.0 OR InTemp > 50.0 DO
      OUTPUT "Invalid! Temperature must be between -20.0 and 50.0:"
      INPUT InTemp
    ENDWHILE
    Readings[WeekLoop, DayLoop] <- ROUND(InTemp, 1)
    TotalDayTemp <- TotalDayTemp + Readings[WeekLoop, DayLoop]
  NEXT DayLoop

  AverageTemp[WeekLoop] <- ROUND(TotalDayTemp / HoursPerDay, 1)
  TotalWeekTemp <- TotalWeekTemp + AverageTemp[WeekLoop]
NEXT WeekLoop

AverageWeekTemp <- ROUND(TotalWeekTemp / NumDays, 1)

// R3: Output daily and overall averages in Celsius and Fahrenheit
FOR WeekLoop <- 1 TO NumDays
  OUTPUT Days[WeekLoop], ": ", AverageTemp[WeekLoop], " C / ", ROUND(AverageTemp[WeekLoop] * 9 / 5 + 32, 1), " F"
NEXT WeekLoop

OUTPUT "Overall Average: ", AverageWeekTemp, " C / ", ROUND(AverageWeekTemp * 9 / 5 + 32, 1), " F"`,
    testScenarios: [
      {
        name: 'Normal Readings (3 Days x 2 Hours)',
        category: 'Normal',
        inputs: ['10', '20', '20', '30', '0', '10'],
        expectedValues: ['Sunday', 15, 59, 'Monday', 25, 77, 'Tuesday', 5, 41],
        forbiddenOutputs: [],
        stateChecks: [{ varName: 'AverageTemp', nonEmptyArray: true, minPopulated: 3 }],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Out-of-Range Rejection & Extreme Boundaries (-20 and +50)',
        category: 'Validation',
        inputs: ['-25', '55.5', '-20', '-20', '50', '50', '0', '0'],
        expectedValues: [-20, -4, 50, 122, 32, 10],
        forbiddenOutputs: [],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Decimal Rounding Precision (1 d.p. C & F)',
        category: 'Edge',
        inputs: ['12.4', '15.2', '-5.5', '-2.5', '21.2', '23.0'],
        expectedValues: [13.8, 56.8, -4, 24.8, 22.1, 71.8, 10.6, 51.1],
        forbiddenOutputs: [],
        validates: ['R2', 'R3'],
      },
    ],
  },

  // ============================================================================
  // QUESTION 3 — 0478/22 May/June 2023 Q12
  // ============================================================================
  {
    id: 'fm-03',
    number: 3,
    title: 'Bank Account System',
    paperRef: '0478/22 May/June 2023 Q12',
    allowImplicitDeclare: true,
    mandatoryStructures: ['Account', 'AccDetails', 'Size'],
    scenarioBrief: `A bank stores customer details in two 2D arrays. The array Account[] stores each customer's name and password. The array AccDetails[] stores each customer's current balance, overdraft limit and withdrawal limit (for example, a balance of 250.00, an overdraft limit of 100.00 allowing a balance down to -100.00, and a single withdrawal limit of 200.00).

The position of each customer's data in the two arrays is the same and is used as their account ID. For example, account ID 2's details are held in Account[2, 1] (name) and Account[2, 2] (password), and in AccDetails[2, 1] (balance), AccDetails[2, 2] (overdraft limit) and AccDetails[2, 3] (withdrawal limit).

The arrays Account[] and AccDetails[], and the constant Size (number of accounts), have already been set up and the data stored.

Write a program that meets the following requirements:
• inputs an account ID, name and password, checks that the account ID exists and that the name and password match the stored details, and displays a suitable error message if verification fails
• displays a menu of actions repeatedly until the user chooses to exit:
  1. display balance
  2. withdraw money
  3. deposit money
  4. exit
• completes actions 1, 2 and 3 using separate procedures that each receive the account ID as a parameter
• validates deposits and withdrawals, displaying suitable error messages if a withdrawal cannot take place (for example, if the single withdrawal limit or the available overdraft limit is exceeded) or if a deposit amount is not positive.`,
    scaffoldHints: `A 2D STRING array Account[1:Size, 1:2] stores account holders' names (col 1) and passwords (col 2).
A 2D REAL array AccDetails[1:Size, 1:3] stores:
• col 1: current balance (can be negative down to -overdraft limit)
• col 2: overdraft limit (e.g. 100.00 allows balance down to -100.00)
• col 3: single withdrawal limit (e.g. 200.00 max per withdrawal).

Write a program that:
• checks the entered account ID (1 to Size) exists and that the entered name and password match Account[]
• displays a menu in a loop until option 4 (exit) is chosen:
  1. display balance   2. withdraw money   3. deposit money   4. exit
• completes actions 1, 2, and 3 using separate PROCEDUREs that each take the account ID as a parameter, validating withdrawal limits, available funds (balance + overdraft), and positive deposits.`,
    requirements: {
      R1: {
        summary: 'Validate account ID range and verify name and password against Account[]',
        techniques: ['input', 'selection', 'array2D', 'output'],
      },
      R2: {
        summary: 'Display banking menu repeatedly and handle menu choice selection until exit (4)',
        techniques: ['iteration', 'selection', 'input', 'output'],
      },
      R3: {
        summary: 'Implement parameterised procedures for balance, validated withdrawal, and validated deposit',
        techniques: ['procedures', 'validation', 'array2D'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT Size <- 3
DECLARE Account : ARRAY[1:3, 1:2] OF STRING
DECLARE AccDetails : ARRAY[1:3, 1:3] OF REAL
Account[1, 1] <- "Ali"
Account[1, 2] <- "pass1"
AccDetails[1, 1] <- 250.0
AccDetails[1, 2] <- 100.0
AccDetails[1, 3] <- 200.0
Account[2, 1] <- "Bea"
Account[2, 2] <- "sec99"
AccDetails[2, 1] <- 50.0
AccDetails[2, 2] <- 50.0
AccDetails[2, 3] <- 150.0
Account[3, 1] <- "Cal"
Account[3, 2] <- "pin42"
AccDetails[3, 1] <- -20.0
AccDetails[3, 2] <- 100.0
AccDetails[3, 3] <- 100.0

// --- Write Your Solution Below ---
// 0478/22 May/June 2023 Q12 — Banking Program with Procedures
// Pre-set: Size (3), Account[1:3, 1:2], AccDetails[1:3, 1:3]

// R3: Define PROCEDUREs taking (AccID : INTEGER) for Balance, Withdrawal, and Deposit

// R1: Input AccountNumber and verify Name & Password

// R2: Display menu (1=Balance, 2=Withdraw, 3=Deposit, 4=Exit) in a loop
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT Size <- 3
DECLARE Account : ARRAY[1:3, 1:2] OF STRING
DECLARE AccDetails : ARRAY[1:3, 1:3] OF REAL
Account[1, 1] <- "Ali"
Account[1, 2] <- "pass1"
AccDetails[1, 1] <- 250.0
AccDetails[1, 2] <- 100.0
AccDetails[1, 3] <- 200.0
Account[2, 1] <- "Bea"
Account[2, 2] <- "sec99"
AccDetails[2, 1] <- 50.0
AccDetails[2, 2] <- 50.0
AccDetails[2, 3] <- 150.0
Account[3, 1] <- "Cal"
Account[3, 2] <- "pin42"
AccDetails[3, 1] <- -20.0
AccDetails[3, 2] <- 100.0
AccDetails[3, 3] <- 100.0

// --- Write Your Solution Below ---
// R3: Procedures for each banking action with AccID parameter
PROCEDURE DisplayBalance(AccID : INTEGER)
  OUTPUT "Current balance: ", AccDetails[AccID, 1]
ENDPROCEDURE

PROCEDURE Withdrawal(AccID : INTEGER)
  DECLARE Amount : REAL
  DECLARE ValidWithdraw : BOOLEAN
  ValidWithdraw <- FALSE
  REPEAT
    OUTPUT "Enter amount to withdraw:"
    INPUT Amount
    IF Amount <= 0
      THEN
        OUTPUT "Withdrawal amount must be positive."
      ELSE
        IF Amount > AccDetails[AccID, 3]
          THEN
            OUTPUT "Error: Exceeds single withdrawal limit."
          ELSE
            IF Amount > AccDetails[AccID, 1] + AccDetails[AccID, 2]
              THEN
                OUTPUT "Error: Insufficient funds including overdraft."
              ELSE
                AccDetails[AccID, 1] <- AccDetails[AccID, 1] - Amount
                ValidWithdraw <- TRUE
            ENDIF
        ENDIF
    ENDIF
  UNTIL ValidWithdraw = TRUE
ENDPROCEDURE

PROCEDURE Deposit(AccID : INTEGER)
  DECLARE Amount : REAL
  REPEAT
    OUTPUT "Enter positive amount to deposit:"
    INPUT Amount
  UNTIL Amount > 0
  AccDetails[AccID, 1] <- AccDetails[AccID, 1] + Amount
ENDPROCEDURE

// R1: Authenticate account holder
DECLARE AccountNumber : INTEGER
DECLARE HolderName : STRING
DECLARE HolderPass : STRING
DECLARE Choice : INTEGER

OUTPUT "Enter account ID:"
INPUT AccountNumber

IF AccountNumber < 1 OR AccountNumber > Size
  THEN
    OUTPUT "Invalid account number"
  ELSE
    OUTPUT "Enter name:"
    INPUT HolderName
    OUTPUT "Enter password:"
    INPUT HolderPass
    IF HolderName <> Account[AccountNumber, 1] OR HolderPass <> Account[AccountNumber, 2]
      THEN
        OUTPUT "Invalid name or password"
      ELSE
        // R2: Menu loop
        REPEAT
          OUTPUT "1. Display balance  2. Withdraw  3. Deposit  4. Exit"
          INPUT Choice
          CASE OF Choice
            1 : CALL DisplayBalance(AccountNumber)
            2 : CALL Withdrawal(AccountNumber)
            3 : CALL Deposit(AccountNumber)
            4 : OUTPUT "Goodbye"
            OTHERWISE OUTPUT "Invalid menu choice"
          ENDCASE
        UNTIL Choice = 4
    ENDIF
ENDIF`,
    testScenarios: [
      {
        name: 'Normal Login, Deposit, Withdraw & Balance Check',
        category: 'Normal',
        inputs: ['1', 'Ali', 'pass1', '1', '3', '50', '2', '120', '1', '4'],
        expectedValues: [250, 180],
        forbiddenOutputs: ['Invalid account'],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Overdraft & Withdrawal Limit Rejection Loop',
        category: 'Validation',
        inputs: ['2', 'Bea', 'sec99', '9', '2', '200', '120', '80', '1', '4'],
        expectedValues: [-30],
        forbiddenOutputs: [],
        validates: ['R2', 'R3'],
      },
      {
        name: 'Invalid Account ID / Wrong Credentials Blocked',
        category: 'Edge',
        inputs: ['99'],
        expectedValues: ['Invalid'],
        forbiddenOutputs: ['250'],
        validates: ['R1'],
      },
    ],
  },

  // ============================================================================
  // QUESTION 4 — 0478/23 May/June 2023 Q11
  // ============================================================================
  {
    id: 'fm-04',
    number: 4,
    title: 'Contacts Manager',
    paperRef: '0478/23 May/June 2023 Q11',
    allowImplicitDeclare: true,
    mandatoryStructures: ['Contacts', 'CurrentSize'],
    scenarioBrief: `A mobile phone application stores a user's personal contacts in a 2D array Contacts[]. Each row holds a contact's name (in the format "Last, First") and their telephone number. For example, the third contact's name is stored in Contacts[3, 1] and their telephone number is stored in Contacts[3, 2]. The variable CurrentSize stores the number of contacts currently held in the array.

The array Contacts[], the variable CurrentSize and the constant MaxContacts have already been set up and initialised.

Write a program that meets the following requirements:
• displays a validated menu repeatedly until the user chooses to exit:
  1. enter new contact details
  2. display all contact details
  3. delete all contact details
  4. exit
• allows between 1 and 5 new contacts to be entered at a time, rejecting invalid quantities or entries that would exceed MaxContacts, updating CurrentSize, and keeping Contacts[] sorted in alphabetical order by name whenever two or more contacts are stored
• displays all stored contact names and telephone numbers, or a suitable message when no contacts are stored
• clears all stored contact details and resets CurrentSize when option 3 is chosen.`,
    scaffoldHints: `A 2D STRING array Contacts[1:MaxContacts, 1:2] stores contact names ("Last, First" in col 1) and telephone numbers (col 2). CurrentSize tracks how many contacts are stored. (CONSTANT MaxContacts <- 10 is pre-set.)

Write a menu-driven program that repeats until option 4 (exit) is entered:
• 1 — Enter new contacts (validate 1 to 5 contacts at a time, and ensure CurrentSize + NewContacts <= MaxContacts; store entries, update CurrentSize, and bubble-sort Contacts[] alphabetically by col 1 if CurrentSize >= 2)
• 2 — Display all stored contact names and phone numbers (or a message if empty)
• 3 — Delete all contacts (clear Contacts[] to "" and reset CurrentSize to 0)
• 4 — Exit program (validate menu input as 1 to 4).`,
    requirements: {
      R1: {
        summary: 'Display menu in a loop and validate menu choice (1 to 4, and block adding when full)',
        techniques: ['iteration', 'input', 'validation', 'output'],
      },
      R2: {
        summary: 'Validate count of new contacts (1..5 and within capacity), input details, update CurrentSize, and bubble sort',
        techniques: ['validation', 'totalling', 'sorting', 'array2D'],
      },
      R3: {
        summary: 'Display all contacts and implement full array reset / deletion when option 3 is selected',
        techniques: ['nestedIteration', 'output', 'array2D'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT MaxContacts <- 10
DECLARE Contacts : ARRAY[1:10, 1:2] OF STRING
DECLARE CurrentSize : INTEGER
CurrentSize <- 0

// --- Write Your Solution Below ---
// 0478/23 May/June 2023 Q11 — Contacts Manager & Bubble Sort
// Pre-set: MaxContacts (10), Contacts[1:10, 1:2], CurrentSize (0)

// R1: Menu loop with validated choice (1=Add, 2=Display, 3=Delete All, 4=Exit)

// R2: Input 1..5 new contacts (within MaxContacts), update CurrentSize, and bubble sort

// R3: Display contacts (option 2) and clear array + reset CurrentSize (option 3)
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT MaxContacts <- 10
DECLARE Contacts : ARRAY[1:10, 1:2] OF STRING
DECLARE CurrentSize : INTEGER
CurrentSize <- 0

// --- Write Your Solution Below ---
// Declare menu, loop, and sorting variables
DECLARE Cont : BOOLEAN
DECLARE Choice : INTEGER
DECLARE NewContacts : INTEGER
DECLARE Count : INTEGER
DECLARE Count2 : INTEGER
DECLARE Flag : BOOLEAN
DECLARE TempName : STRING
DECLARE TempPhone : STRING

Cont <- TRUE
WHILE Cont DO
  // R1: Display menu and validate choice
  OUTPUT "1: Add contacts  2: Display contacts  3: Delete all  4: Exit"
  INPUT Choice
  WHILE Choice < 1 OR Choice > 4 OR (Choice = 1 AND CurrentSize = MaxContacts) DO
    OUTPUT "Invalid choice or contacts full. Enter 1, 2, 3, or 4:"
    INPUT Choice
  ENDWHILE

  // R2: Add new contacts and bubble sort alphabetically
  IF Choice = 1
    THEN
      OUTPUT "How many contacts to add (1 to 5)?"
      INPUT NewContacts
      WHILE NewContacts < 1 OR NewContacts > 5 OR CurrentSize + NewContacts > MaxContacts DO
        OUTPUT "Enter between 1 and 5 within remaining space (", MaxContacts - CurrentSize, "):"
        INPUT NewContacts
      ENDWHILE

      FOR Count <- CurrentSize + 1 TO CurrentSize + NewContacts
        OUTPUT "Enter name (Last, First):"
        INPUT Contacts[Count, 1]
        OUTPUT "Enter telephone number:"
        INPUT Contacts[Count, 2]
      NEXT Count

      CurrentSize <- CurrentSize + NewContacts

      IF CurrentSize >= 2
        THEN
          REPEAT
            Flag <- FALSE
            FOR Count <- 1 TO CurrentSize - 1
              IF Contacts[Count + 1, 1] < Contacts[Count, 1]
                THEN
                  TempName <- Contacts[Count, 1]
                  TempPhone <- Contacts[Count, 2]
                  Contacts[Count, 1] <- Contacts[Count + 1, 1]
                  Contacts[Count, 2] <- Contacts[Count + 1, 2]
                  Contacts[Count + 1, 1] <- TempName
                  Contacts[Count + 1, 2] <- TempPhone
                  Flag <- TRUE
              ENDIF
            NEXT Count
          UNTIL NOT Flag
      ENDIF
  ENDIF

  // R3: Display all contacts
  IF Choice = 2
    THEN
      IF CurrentSize = 0
        THEN
          OUTPUT "Contact list is empty"
        ELSE
          FOR Count <- 1 TO CurrentSize
            OUTPUT Contacts[Count, 1], " - ", Contacts[Count, 2]
          NEXT Count
      ENDIF
  ENDIF

  // R3: Delete all contacts
  IF Choice = 3
    THEN
      FOR Count <- 1 TO MaxContacts
        FOR Count2 <- 1 TO 2
          Contacts[Count, Count2] <- ""
        NEXT Count2
      NEXT Count
      CurrentSize <- 0
      OUTPUT "All contacts deleted"
  ENDIF

  IF Choice = 4
    THEN
      Cont <- FALSE
      OUTPUT "Exiting"
  ENDIF
ENDWHILE`,
    testScenarios: [
      {
        name: 'Normal Add 3 Contacts & Sorted Display',
        category: 'Normal',
        inputs: [
          '1',
          '3',
          'Zane, Leo',
          '07701',
          'Adams, Mia',
          '07702',
          'Baker, Sam',
          '07703',
          '2',
          '4',
        ],
        expectedValues: ['Adams, Mia', '07702', 'Baker, Sam', '07703', 'Zane, Leo', '07701'],
        forbiddenOutputs: [],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Menu & Batch Size Validation (Reject >5 and 0)',
        category: 'Validation',
        inputs: ['9', '1', '6', '0', '2', 'Patel, Raj', '0111', 'Chen, Wei', '0222', '2', '4'],
        expectedValues: ['Chen, Wei', '0222', 'Patel, Raj', '0111'],
        forbiddenOutputs: [],
        validates: ['R1', 'R2'],
      },
      {
        name: 'Delete All Contacts & Verify Empty State',
        category: 'Edge',
        inputs: ['1', '2', 'Fox, Ben', '9999', 'Ash, Eve', '8888', '3', '2', '4'],
        expectedValues: ['empty'],
        forbiddenOutputs: ['Fox, Ben'],
        validates: ['R3'],
      },
    ],
  },

  // ============================================================================
  // QUESTION 5 — 0478/21 Oct/Nov 2023 Q10
  // ============================================================================
  {
    id: 'fm-05',
    number: 5,
    title: 'Evening Theatre Seat Booking',
    paperRef: '0478/21 Oct/Nov 2023 Q10',
    allowImplicitDeclare: true,
    mandatoryStructures: ['Evening'],
    scenarioBrief: `A theatre uses a 2D array Evening[] to store whether each seat for an evening performance is booked or available. Each element holds TRUE if the seat is booked and FALSE if it is available. For example, the status of seat 4 in row 2 is stored in Evening[2, 4].

The array Evening[] and the constants MaxRow, MaxColumn and HouseFull have already been set up and the current booking data stored.

Up to 4 seats can be booked at a time. Seats are allocated sequentially in row-by-row order from the available seats.

Write a program that meets the following requirements:
• counts and outputs the number of seats already booked for the performance
• inputs the number of seats required and validates that it is between 1 and 4 inclusive
• checks whether enough seats are available:
  - if all seats are already booked, outputs "House full"
  - otherwise, if fewer seats remain than requested, outputs a message stating how many seats are left
  - otherwise, updates Evening[] to mark the allocated seats as booked and outputs the row number and seat number for each seat allocated.`,
    scaffoldHints: `Seats for an evening play are stored in a 2D BOOLEAN array Evening[1:MaxRow, 1:MaxColumn] where FALSE = available and TRUE = booked. (Scaled to CONSTANT MaxRow <- 4, CONSTANT MaxColumn <- 5, CONSTANT HouseFull <- 20 in setup.)

Up to 4 seats can be booked at once, allocated sequentially in order from those available.
Write a program that:
• counts and outputs how many seats are already booked in Evening[]
• inputs and validates the number of seats required (1 to 4 inclusive)
• checks seat availability:
  - if all seats are already booked, outputs "House full"
  - else if not enough seats remain, outputs how many seats are left
  - else marks the allocated seats as TRUE in Evening[] and outputs the row and seat number for each booked seat.`,
    requirements: {
      R1: {
        summary: 'Count already-booked seats in 2D array Evening[] using nested loops and output the count',
        techniques: ['nestedIteration', 'counting', 'selection', 'array2D', 'output'],
      },
      R2: {
        summary: 'Input and validate requested number of seats (1 to 4 inclusive)',
        techniques: ['input', 'validation', 'iteration'],
      },
      R3: {
        summary: 'Check availability ("House full" / seats left) or allocate FALSE -> TRUE and output row & seat numbers',
        techniques: ['selection', 'array2D', 'output'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT MaxRow <- 4
CONSTANT MaxColumn <- 5
CONSTANT HouseFull <- 20
DECLARE Evening : ARRAY[1:4, 1:5] OF BOOLEAN
Evening[1, 1] <- TRUE
Evening[1, 2] <- TRUE
Evening[1, 3] <- FALSE
Evening[1, 4] <- TRUE
Evening[1, 5] <- FALSE
Evening[2, 1] <- TRUE
Evening[2, 2] <- TRUE
Evening[2, 3] <- TRUE

// --- Write Your Solution Below ---
// 0478/21 Oct/Nov 2023 Q10 — Evening Theatre Seat Booking
// Pre-set: MaxRow (4), MaxColumn (5), HouseFull (20), Evening[1:4, 1:5]

// R1: Count and output seats already booked (TRUE)

// R2: Input and validate number of seats requested (1 to 4)

// R3: Handle "House full", insufficient seats left, or book available seats & output Row/Seat
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT MaxRow <- 4
CONSTANT MaxColumn <- 5
CONSTANT HouseFull <- 20
DECLARE Evening : ARRAY[1:4, 1:5] OF BOOLEAN
Evening[1, 1] <- TRUE
Evening[1, 2] <- TRUE
Evening[1, 3] <- FALSE
Evening[1, 4] <- TRUE
Evening[1, 5] <- FALSE
Evening[2, 1] <- TRUE
Evening[2, 2] <- TRUE
Evening[2, 3] <- TRUE

// --- Write Your Solution Below ---
// Declare counters and booking trackers
DECLARE Row : INTEGER
DECLARE Column : INTEGER
DECLARE SeatCounter : INTEGER
DECLARE NumSeats : INTEGER
DECLARE BookedNow : INTEGER

// R1: Count seats already booked
SeatCounter <- 0
FOR Row <- 1 TO MaxRow
  FOR Column <- 1 TO MaxColumn
    IF Evening[Row, Column] = TRUE
      THEN
        SeatCounter <- SeatCounter + 1
    ENDIF
  NEXT Column
NEXT Row
OUTPUT "Seats already booked: ", SeatCounter

// R2: Input and validate seats requested (1 to 4)
OUTPUT "How many seats do you want to book (1 to 4)?"
INPUT NumSeats
WHILE NumSeats < 1 OR NumSeats > 4 DO
  OUTPUT "Invalid! Enter 1, 2, 3, or 4 seats:"
  INPUT NumSeats
ENDWHILE

// R3: Check availability and allocate sequentially
IF SeatCounter = HouseFull
  THEN
    OUTPUT "House full"
  ELSE
    IF SeatCounter + NumSeats > HouseFull
      THEN
        OUTPUT "Only ", HouseFull - SeatCounter, " seats left"
      ELSE
        BookedNow <- 0
        FOR Row <- 1 TO MaxRow
          FOR Column <- 1 TO MaxColumn
            IF Evening[Row, Column] = FALSE AND BookedNow < NumSeats
              THEN
                Evening[Row, Column] <- TRUE
                BookedNow <- BookedNow + 1
                OUTPUT "Booked Row ", Row, " Seat ", Column
            ENDIF
          NEXT Column
        NEXT Row
    ENDIF
ENDIF`,
    testScenarios: [
      {
        name: 'Normal Allocation of 3 Available Seats',
        category: 'Normal',
        inputs: ['3'],
        expectedValues: [6, 'Row 1', '3', '5', 'Row 2', '4'],
        forbiddenOutputs: ['House full'],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Validation Rejection (0, 5) & Only 2 Seats Remaining',
        category: 'Validation',
        inputs: ['0', '5', '4'],
        setupOverride: `CONSTANT MaxRow <- 2
CONSTANT MaxColumn <- 3
CONSTANT HouseFull <- 6
DECLARE Evening : ARRAY[1:2, 1:3] OF BOOLEAN
Evening[1, 1] <- TRUE
Evening[1, 2] <- TRUE
Evening[1, 3] <- TRUE
Evening[2, 1] <- TRUE
Evening[2, 2] <- FALSE
Evening[2, 3] <- FALSE`,
        expectedValues: [4, 2, 'left'],
        forbiddenOutputs: ['House full'],
        validates: ['R2', 'R3'],
      },
      {
        name: 'Edge Case: Theatre Completely Booked ("House full")',
        category: 'Edge',
        inputs: ['2'],
        setupOverride: `CONSTANT MaxRow <- 2
CONSTANT MaxColumn <- 2
CONSTANT HouseFull <- 4
DECLARE Evening : ARRAY[1:2, 1:2] OF BOOLEAN
Evening[1, 1] <- TRUE
Evening[1, 2] <- TRUE
Evening[2, 1] <- TRUE
Evening[2, 2] <- TRUE`,
        expectedValues: [4, 'House full'],
        forbiddenOutputs: ['Booked Row'],
        validates: ['R1', 'R3'],
      },
    ],
  },

  // ============================================================================
  // QUESTION 6 — 0478/22 Oct/Nov 2023 Q11
  // ============================================================================
  {
    id: 'fm-06',
    number: 6,
    title: 'Wood Flooring Quotation System',
    paperRef: '0478/22 Oct/Nov 2023 Q11',
    allowImplicitDeclare: true,
    mandatoryStructures: ['WoodType', 'Price', 'Customers', 'Quotations'],
    scenarioBrief: `A wood flooring company calculates quotations for customers. The 1D array WoodType[] stores the three available wood types and the 1D array Price[] stores the corresponding price per square metre:
• 1 — "Laminate" at 29.99 per square metre
• 2 — "Pine" at 39.99 per square metre
• 3 — "Oak" at 54.99 per square metre

Customer names are stored in the 1D array Customers[] and their quotation figures (room length, room width, area required, wood choice and total price) are stored in the 2D array Quotations[]. For example, customer 1's name is stored in Customers[1] and their quotation details are stored in Quotations[1, 1] to Quotations[1, 5].

The arrays WoodType[], Price[], Customers[] and Quotations[] have already been set up.

Room lengths and widths must be between 1.5 and 10.0 metres inclusive. Suitable error messages must be displayed if invalid measurements or wood choices are entered.

Write a program that meets the following requirements:
• stores the wood types and prices in WoodType[] and Price[]
• inputs a customer's name and validates the room length and width
• calculates the room area rounded up to the next whole square metre
• inputs and validates the customer's choice of wood (1 to 3), calculates the total price rounded to two decimal places, and stores all details in Customers[] and Quotations[]
• outputs the customer's name, chosen wood type and total price, then asks whether to enter another customer ('Y' or 'N').`,
    scaffoldHints: `A wood flooring company stores up to 100 customers in 1D array Customers[] and quotation data in 2D array Quotations[1:100, 1:5] (length, width, rounded-up whole area, wood choice index, total price).
Wood options in WoodType[1:3] and Price[1:3]:
• 1: "Laminate" — 29.99
• 2: "Pine" — 39.99
• 3: "Oak" — 54.99

Room measurements must be between 1.5 and 10.0 metres inclusive.
Write a program that:
• initialises WoodType[] and Price[]
• inputs customer name and validates room length and width (1.5 to 10.0 inclusive)
• calculates room area rounded UP to the next whole square metre
• inputs and validates wood choice (1 to 3), calculates price (rounded to 2 d.p.), and stores all values in Customers[] and Quotations[]
• outputs customer name, wood type name, and total price, then asks whether to continue for another customer ('Y' or 'N').`,
    requirements: {
      R1: {
        summary: 'Input customer name and validate room length and width between 1.5 and 10.0 with error messages',
        techniques: ['input', 'validation', 'iteration', 'output'],
      },
      R2: {
        summary: 'Initialise WoodType[] & Price[], round area up, validate wood choice 1..3, calculate cost, and store in Quotations[]',
        techniques: ['rounding', 'array1D', 'array2D', 'validation'],
      },
      R3: {
        summary: 'Output full quotation details and repeat for next customer until user stops',
        techniques: ['output', 'iteration'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
DECLARE WoodType : ARRAY[1:3] OF STRING
DECLARE Price : ARRAY[1:3] OF REAL
DECLARE Customers : ARRAY[1:100] OF STRING
DECLARE Quotations : ARRAY[1:100, 1:5] OF REAL

// --- Write Your Solution Below ---
// 0478/22 Oct/Nov 2023 Q11 — Wood Flooring Quotation System
// Pre-set: WoodType[1:3], Price[1:3], Customers[1:100], Quotations[1:100, 1:5]

// R2: Initialise WoodType[] and Price[]

// R1: Loop for customers: input name, validate length & width (1.5 to 10.0)

// R2 & R3: Calculate ceiling area & cost, store in Quotations[], output quote, ask Y/N to continue
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
DECLARE WoodType : ARRAY[1:3] OF STRING
DECLARE Price : ARRAY[1:3] OF REAL
DECLARE Customers : ARRAY[1:100] OF STRING
DECLARE Quotations : ARRAY[1:100, 1:5] OF REAL

// --- Write Your Solution Below ---
// Initialise wood catalogue arrays
DECLARE CurrentCustomer : INTEGER
DECLARE Cont : CHAR
DECLARE RoomLength : REAL
DECLARE RoomWidth : REAL
DECLARE RawArea : REAL
DECLARE RoomArea : INTEGER
DECLARE WoodChoice : INTEGER
DECLARE WoodCost : REAL
DECLARE Count : INTEGER

WoodType[1] <- "Laminate"
WoodType[2] <- "Pine"
WoodType[3] <- "Oak"
Price[1] <- 29.99
Price[2] <- 39.99
Price[3] <- 54.99

CurrentCustomer <- 1
Cont <- 'Y'

WHILE Cont = 'Y' OR Cont = 'y' DO
  // R1: Input customer name and validate dimensions
  OUTPUT "Enter customer name:"
  INPUT Customers[CurrentCustomer]

  OUTPUT "Enter room length (1.5 to 10.0):"
  INPUT RoomLength
  WHILE RoomLength < 1.5 OR RoomLength > 10.0 DO
    OUTPUT "Error: Length must be between 1.5 and 10.0:"
    INPUT RoomLength
  ENDWHILE

  OUTPUT "Enter room width (1.5 to 10.0):"
  INPUT RoomWidth
  WHILE RoomWidth < 1.5 OR RoomWidth > 10.0 DO
    OUTPUT "Error: Width must be between 1.5 and 10.0:"
    INPUT RoomWidth
  ENDWHILE

  // R2: Calculate area rounded up to next whole number
  RawArea <- ROUND(RoomLength, 1) * ROUND(RoomWidth, 1)
  IF RawArea > ROUND(RawArea, 0)
    THEN
      RoomArea <- ROUND(RawArea, 0) + 1
    ELSE
      RoomArea <- ROUND(RawArea, 0)
  ENDIF

  FOR Count <- 1 TO 3
    OUTPUT Count, ": ", WoodType[Count], " ($", Price[Count], ")"
  NEXT Count

  OUTPUT "Choose wood (1 to 3):"
  INPUT WoodChoice
  WHILE WoodChoice < 1 OR WoodChoice > 3 DO
    OUTPUT "Error: Enter 1, 2, or 3:"
    INPUT WoodChoice
  ENDWHILE

  WoodCost <- ROUND(RoomArea * Price[WoodChoice], 2)

  Quotations[CurrentCustomer, 1] <- ROUND(RoomLength, 1)
  Quotations[CurrentCustomer, 2] <- ROUND(RoomWidth, 1)
  Quotations[CurrentCustomer, 3] <- RoomArea
  Quotations[CurrentCustomer, 4] <- WoodChoice
  Quotations[CurrentCustomer, 5] <- WoodCost

  // R3: Output quotation and prompt to continue
  OUTPUT "Customer: ", Customers[CurrentCustomer]
  OUTPUT "Wood: ", WoodType[WoodChoice]
  OUTPUT "Total Price: $", WoodCost

  CurrentCustomer <- CurrentCustomer + 1
  IF CurrentCustomer > 100
    THEN
      CurrentCustomer <- 1
  ENDIF

  OUTPUT "Enter another customer? (Y/N)"
  INPUT Cont
ENDWHILE`,
    testScenarios: [
      {
        name: 'Normal Customer Quote (Pine, 3.3m x 2.5m -> 9 sq m)',
        category: 'Normal',
        inputs: ['Sarah', '3.3', '2.5', '2', 'N'],
        expectedValues: ['Sarah', 'Pine', 359.91],
        forbiddenOutputs: [],
        stateChecks: [{ varName: 'Quotations', nonEmptyArray: true, minPopulated: 5 }],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Dimension & Wood Choice Validation Rejection',
        category: 'Validation',
        inputs: ['Omar', '1.2', '11.5', '4.2', '0.9', '3.5', '0', '4', '3', 'N'],
        expectedValues: ['Omar', 'Oak', 824.85],
        forbiddenOutputs: [],
        validates: ['R1', 'R2'],
      },
      {
        name: 'Multi-Customer Loop Continuation (Y then N)',
        category: 'Edge',
        inputs: ['Liam', '2.0', '2.5', '1', 'Y', 'Maya', '1.5', '2.0', '3', 'N'],
        expectedValues: ['Liam', 'Laminate', 149.95, 'Maya', 'Oak', 164.97],
        forbiddenOutputs: [],
        validates: ['R2', 'R3'],
      },
    ],
  },

  // ============================================================================
  // QUESTION 7 — 0478/23 Oct/Nov 2023 Q10
  // ============================================================================
  {
    id: 'fm-07',
    number: 7,
    title: 'Weather Station Temperature Summary',
    paperRef: '0478/23 Oct/Nov 2023 Q10',
    allowImplicitDeclare: true,
    mandatoryStructures: ['Temperatures', 'MaxDay', 'MinDay', 'AvDay', 'MaxWeek', 'MinWeek', 'AvWeek'],
    scenarioBrief: `A weather station records hourly temperature readings in degrees Celsius for a week (Monday to Sunday) in a 2D array Temperatures[]. Each column represents one day of the week and each row represents an hourly reading. For example, the third reading on Tuesday (day 2) is stored in Temperatures[3, 2].

The array Temperatures[] and the constants Hours and Days have already been set up and the data stored.

The variables MaxDay, MinDay and AvDay are used for each day's maximum, minimum and average temperature. The variables MaxWeek, MinWeek and AvWeek are used for the week's overall maximum, minimum and average temperature.

Write a program that meets the following requirements:
• calculates MaxDay, MinDay and AvDay for each day of the week
• outputs the name of each day ("Monday" to "Sunday") together with its maximum, minimum and average temperature, rounded to two decimal places
• calculates and outputs MaxWeek, MinWeek and AvWeek for the whole week, rounded to two decimal places.`,
    scaffoldHints: `A weather station records hourly temperatures for a week (Monday to Sunday) in 2D array Temperatures[1:Hours, 1:Days]. (Scaled to CONSTANT Hours <- 4, CONSTANT Days <- 7 in setup.)

Mandatory variables:
• MaxDay, MinDay, AvDay — daily maximum, minimum, and average
• MaxWeek, MinWeek, AvWeek — weekly maximum, minimum, and average.

Write a program that:
• finds MaxDay, MinDay, and AvDay for each day and outputs the day name ("Monday" to "Sunday") with all three values rounded to 2 d.p.
• finds MaxWeek, MinWeek, and AvWeek across the whole week and outputs all three rounded to 2 d.p.`,
    requirements: {
      R1: {
        summary: 'Calculate MaxDay, MinDay, and AvDay for each column/day in Temperatures[]',
        techniques: ['nestedIteration', 'minMax', 'totalling', 'array2D'],
      },
      R2: {
        summary: 'Calculate overall MaxWeek, MinWeek, and AvWeek across all readings',
        techniques: ['minMax', 'totalling'],
      },
      R3: {
        summary: 'Map day numbers to Monday–Sunday and output all daily and weekly metrics rounded to 2 d.p.',
        techniques: ['selection', 'rounding', 'output'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT Hours <- 4
CONSTANT Days <- 7
DECLARE Temperatures : ARRAY[1:4, 1:7] OF REAL
Temperatures[1, 1] <- 10.0
Temperatures[2, 1] <- 12.0
Temperatures[3, 1] <- 14.0
Temperatures[4, 1] <- 16.0
Temperatures[1, 2] <- 8.0
Temperatures[2, 2] <- 10.0
Temperatures[3, 2] <- 12.0
Temperatures[4, 2] <- 14.0
Temperatures[1, 3] <- 15.0
Temperatures[2, 3] <- 18.0
Temperatures[3, 3] <- 21.0
Temperatures[4, 3] <- 24.0
Temperatures[1, 4] <- 5.0
Temperatures[2, 4] <- 7.0
Temperatures[3, 4] <- 9.0
Temperatures[4, 4] <- 11.0
Temperatures[1, 5] <- 11.0
Temperatures[2, 5] <- 13.0
Temperatures[3, 5] <- 15.0
Temperatures[4, 5] <- 17.0
Temperatures[1, 6] <- 20.0
Temperatures[2, 6] <- 22.0
Temperatures[3, 6] <- 25.0
Temperatures[4, 6] <- 21.0
Temperatures[1, 7] <- 6.0
Temperatures[2, 7] <- 8.0
Temperatures[3, 7] <- 10.0
Temperatures[4, 7] <- 12.0

// --- Write Your Solution Below ---
// 0478/23 Oct/Nov 2023 Q10 — Weather Station 2D Analysis
// Pre-set: Hours (4), Days (7), Temperatures[1:4, 1:7]
// Mandatory variables: MaxDay, MinDay, AvDay, MaxWeek, MinWeek, AvWeek

// R1 & R2: Traverse Temperatures[Hour, Day] to compute daily and weekly extremes & averages

// R3: Output Monday..Sunday stats and weekly summary rounded to 2 d.p.
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT Hours <- 4
CONSTANT Days <- 7
DECLARE Temperatures : ARRAY[1:4, 1:7] OF REAL
Temperatures[1, 1] <- 10.0
Temperatures[2, 1] <- 12.0
Temperatures[3, 1] <- 14.0
Temperatures[4, 1] <- 16.0
Temperatures[1, 2] <- 8.0
Temperatures[2, 2] <- 10.0
Temperatures[3, 2] <- 12.0
Temperatures[4, 2] <- 14.0
Temperatures[1, 3] <- 15.0
Temperatures[2, 3] <- 18.0
Temperatures[3, 3] <- 21.0
Temperatures[4, 3] <- 24.0
Temperatures[1, 4] <- 5.0
Temperatures[2, 4] <- 7.0
Temperatures[3, 4] <- 9.0
Temperatures[4, 4] <- 11.0
Temperatures[1, 5] <- 11.0
Temperatures[2, 5] <- 13.0
Temperatures[3, 5] <- 15.0
Temperatures[4, 5] <- 17.0
Temperatures[1, 6] <- 20.0
Temperatures[2, 6] <- 22.0
Temperatures[3, 6] <- 25.0
Temperatures[4, 6] <- 21.0
Temperatures[1, 7] <- 6.0
Temperatures[2, 7] <- 8.0
Temperatures[3, 7] <- 10.0
Temperatures[4, 7] <- 12.0

// --- Write Your Solution Below ---
// Declare required variables and loop counters
DECLARE DayCounter : INTEGER
DECLARE HourCounter : INTEGER
DECLARE MaxDay : REAL
DECLARE MinDay : REAL
DECLARE AvDay : REAL
DECLARE MaxWeek : REAL
DECLARE MinWeek : REAL
DECLARE AvWeek : REAL
DECLARE DayTotal : REAL
DECLARE WeekTotal : REAL
DECLARE DayName : STRING

MaxWeek <- -1000.0
MinWeek <- 1000.0
WeekTotal <- 0.0

// R1 & R2: Nested iteration over 7 days and Hours per day
FOR DayCounter <- 1 TO Days
  MaxDay <- -1000.0
  MinDay <- 1000.0
  DayTotal <- 0.0

  FOR HourCounter <- 1 TO Hours
    DayTotal <- DayTotal + Temperatures[HourCounter, DayCounter]
    IF Temperatures[HourCounter, DayCounter] > MaxDay
      THEN
        MaxDay <- Temperatures[HourCounter, DayCounter]
    ENDIF
    IF Temperatures[HourCounter, DayCounter] < MinDay
      THEN
        MinDay <- Temperatures[HourCounter, DayCounter]
    ENDIF
  NEXT HourCounter

  AvDay <- ROUND(DayTotal / Hours, 2)

  CASE OF DayCounter
    1 : DayName <- "Monday"
    2 : DayName <- "Tuesday"
    3 : DayName <- "Wednesday"
    4 : DayName <- "Thursday"
    5 : DayName <- "Friday"
    6 : DayName <- "Saturday"
    7 : DayName <- "Sunday"
  ENDCASE

  // R3: Output daily statistics
  OUTPUT DayName, " | Max: ", ROUND(MaxDay, 2), " Min: ", ROUND(MinDay, 2), " Avg: ", AvDay

  IF MaxDay > MaxWeek
    THEN
      MaxWeek <- MaxDay
  ENDIF
  IF MinDay < MinWeek
    THEN
      MinWeek <- MinDay
  ENDIF
  WeekTotal <- WeekTotal + AvDay
NEXT DayCounter

AvWeek <- ROUND(WeekTotal / Days, 2)
OUTPUT "Week Max: ", ROUND(MaxWeek, 2), " Week Min: ", ROUND(MinWeek, 2), " Week Avg: ", AvWeek`,
    testScenarios: [
      {
        name: 'Normal Weekly Dataset (Positive Readings)',
        category: 'Normal',
        inputs: [],
        expectedValues: ['Monday', 16, 10, 13, 'Saturday', 25, 'Sunday', 5, 13.79],
        forbiddenOutputs: [],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Boundary Sub-Zero Winter Dataset (All Negative)',
        category: 'Boundary',
        inputs: [],
        setupOverride: `CONSTANT Hours <- 2
CONSTANT Days <- 2
DECLARE Temperatures : ARRAY[1:2, 1:2] OF REAL
Temperatures[1, 1] <- -12.5
Temperatures[2, 1] <- -8.5
Temperatures[1, 2] <- -4.0
Temperatures[2, 2] <- -2.0`,
        expectedValues: ['Monday', -8.5, -12.5, -10.5, 'Tuesday', -2, -4, -3, -6.75],
        forbiddenOutputs: ['1000'],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Edge Precision Rounding (2 Decimal Places)',
        category: 'Edge',
        inputs: [],
        setupOverride: `CONSTANT Hours <- 3
CONSTANT Days <- 2
DECLARE Temperatures : ARRAY[1:3, 1:2] OF REAL
Temperatures[1, 1] <- 10.1
Temperatures[2, 1] <- 10.2
Temperatures[3, 1] <- 10.4
Temperatures[1, 2] <- 20.0
Temperatures[2, 2] <- 21.0
Temperatures[3, 2] <- 20.0`,
        expectedValues: ['Monday', 10.23, 'Tuesday', 20.33, 15.28],
        forbiddenOutputs: [],
        validates: ['R2', 'R3'],
      },
    ],
  },

  // ============================================================================
  // QUESTION 8 — 0478/22 Feb/Mar 2024 Q11
  // ============================================================================
  {
    id: 'fm-08',
    number: 8,
    title: 'Class Weekly Screen Time Tracker',
    paperRef: '0478/22 Feb/Mar 2024 Q11',
    allowImplicitDeclare: true,
    mandatoryStructures: ['StudentName', 'ScreenTime', 'ClassSize'],
    scenarioBrief: `A school class records each student's daily screen time in minutes. The 1D array StudentName[] stores the name of each student, and the 2D array ScreenTime[] stores each student's daily screen time in minutes. For example, student 2's name is stored in StudentName[2] and their screen time on day 3 is stored in ScreenTime[2, 3].

The arrays StudentName[] and ScreenTime[], and the constants ClassSize and WeekLength, have already been set up and the student names stored.

Write a program that meets the following requirements:
• inputs and validates each student's daily screen time in minutes (must not be negative) and stores the values in ScreenTime[]
• calculates each student's total screen time for the week and counts the number of days on which their screen time exceeded 300 minutes
• outputs for each student: their name, their total weekly screen time in whole hours and remaining minutes, and the number of days with more than 300 minutes of screen time
• calculates and outputs the class average weekly screen time in minutes, and outputs the name of the student with the lowest total weekly screen time.`,
    scaffoldHints: `A class records daily screen time in minutes. 1D array StudentName[1:ClassSize] holds student names and 2D array ScreenTime[1:ClassSize, 1:WeekLength] stores daily minutes. (Pre-set: CONSTANT ClassSize <- 3, CONSTANT WeekLength <- 3.)

Write a program that:
• inputs and validates (>= 0) daily screen time minutes for each student and stores them in ScreenTime[]
• calculates each student's total weekly minutes and counts days with > 300 minutes
• outputs for each student: name, total weekly time in hours and minutes (using DIV and MOD), and days > 300 minutes
• outputs the class average weekly minutes and the name of the student with the lowest weekly screen time.`,
    requirements: {
      R1: {
        summary: 'Input and validate (>= 0) daily minutes in nested loops, store in ScreenTime[], and total per student',
        techniques: ['nestedIteration', 'input', 'validation', 'totalling', 'array2D'],
      },
      R2: {
        summary: 'Count days > 300 minutes per student and calculate class average weekly minutes',
        techniques: ['selection', 'counting', 'totalling'],
      },
      R3: {
        summary: 'Convert totals to hours & minutes (DIV/MOD), find lowest weekly student, and output all results',
        techniques: ['divMod', 'minMax', 'output'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT ClassSize <- 3
CONSTANT WeekLength <- 3
DECLARE StudentName : ARRAY[1:3] OF STRING
DECLARE ScreenTime : ARRAY[1:3, 1:3] OF INTEGER
StudentName[1] <- "Amira"
StudentName[2] <- "Ben"
StudentName[3] <- "Chloe"

// --- Write Your Solution Below ---
// 0478/22 Feb/Mar 2024 Q11 — Class Weekly Screen Time
// Pre-set: ClassSize (3), WeekLength (3), StudentName[1:3], ScreenTime[1:3, 1:3]

// R1 & R2: Nested loops to input/validate (>= 0) daily minutes, total per student, count days > 300

// R3: Output each student's hours & minutes (DIV/MOD), class average, and lowest weekly student
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT ClassSize <- 3
CONSTANT WeekLength <- 3
DECLARE StudentName : ARRAY[1:3] OF STRING
DECLARE ScreenTime : ARRAY[1:3, 1:3] OF INTEGER
StudentName[1] <- "Amira"
StudentName[2] <- "Ben"
StudentName[3] <- "Chloe"

// --- Write Your Solution Below ---
// Declare counters, totals, and minimum tracker
DECLARE StudentIdx : INTEGER
DECLARE DayIdx : INTEGER
DECLARE Minutes : INTEGER
DECLARE StudentTotal : INTEGER
DECLARE DaysOver300 : INTEGER
DECLARE ClassTotal : INTEGER
DECLARE LowestMinutes : INTEGER
DECLARE LowestStudent : STRING

ClassTotal <- 0
LowestMinutes <- 999999
LowestStudent <- ""

// R1 & R2: Input daily screen time for each student
FOR StudentIdx <- 1 TO ClassSize
  StudentTotal <- 0
  DaysOver300 <- 0

  FOR DayIdx <- 1 TO WeekLength
    REPEAT
      OUTPUT "Enter minutes for ", StudentName[StudentIdx], " day ", DayIdx, ":"
      INPUT Minutes
    UNTIL Minutes >= 0

    ScreenTime[StudentIdx, DayIdx] <- Minutes
    StudentTotal <- StudentTotal + Minutes

    IF Minutes > 300
      THEN
        DaysOver300 <- DaysOver300 + 1
    ENDIF
  NEXT DayIdx

  // Track lowest weekly total
  IF StudentTotal < LowestMinutes
    THEN
      LowestMinutes <- StudentTotal
      LowestStudent <- StudentName[StudentIdx]
  ENDIF

  // R3: Output student summary in hours and minutes
  OUTPUT StudentName[StudentIdx], ": ", DIV(StudentTotal, 60), " hours ", MOD(StudentTotal, 60), " minutes | Days > 300: ", DaysOver300

  ClassTotal <- ClassTotal + StudentTotal
NEXT StudentIdx

OUTPUT "Class average weekly minutes: ", ROUND(ClassTotal / ClassSize, 1)
OUTPUT "Lowest weekly screen time: ", LowestStudent`,
    testScenarios: [
      {
        name: 'Normal Class Screen Time Data',
        category: 'Normal',
        inputs: ['120', '310', '200', '60', '90', '30', '350', '320', '50'],
        expectedValues: ['Amira', 10, 30, 1, 'Ben', 3, 0, 'Chloe', 12, 2, 510],
        forbiddenOutputs: [],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Negative Input Rejection & Boundary 300 Check',
        category: 'Validation',
        inputs: ['-15', '300', '300', '0', '100', '100', '100', '50', '50', '50'],
        expectedValues: [10, 0, 350, 'Chloe'],
        forbiddenOutputs: [],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Zero Screen Time Edge Case',
        category: 'Edge',
        inputs: ['0', '0', '0', '400', '400', '400', '65', '0', '0'],
        expectedValues: ['Amira', 0, 20, 3, 421.7],
        forbiddenOutputs: [],
        validates: ['R2', 'R3'],
      },
    ],
  },

  // ============================================================================
  // QUESTION 9 — 0478/21 May/June 2024 Q10
  // ============================================================================
  {
    id: 'fm-09',
    number: 9,
    title: 'Cricket League Results',
    paperRef: '0478/21 May/June 2024 Q10',
    allowImplicitDeclare: true,
    mandatoryStructures: ['Clubs', 'Statistics', 'Points', 'Matches'],
    scenarioBrief: `A cricket league stores details of its clubs in three arrays. The 1D array Clubs[] stores each club's name. The 2D array Statistics[] stores the number of matches won, drawn and lost by each club. The 1D array Points[] stores each club's total points. For example, club 2's name is stored in Clubs[2], its won, drawn and lost totals are stored in Statistics[2, 1], Statistics[2, 2] and Statistics[2, 3], and its total points are stored in Points[2].

The variable Matches stores the number of matches played by every club (between 1 and 22 inclusive). Points are awarded as follows: 12 points for a win, 5 points for a draw and 0 points for a loss.

The arrays Clubs[], Statistics[] and Points[], the variable Matches, and the constant NumClubs have already been set up.

Write a program that meets the following requirements:
• inputs and validates Matches
• for each club, inputs the club's name and the number of matches won, drawn and lost, validating that each count is not negative and that the sum of won, drawn and lost equals Matches
• calculates and stores each club's total points in Points[]
• finds the highest points total and outputs the name, number of wins and total points for every club achieving that highest score.`,
    scaffoldHints: `A cricket league stores club names in 1D array Clubs[1:NumClubs], match records (won, drawn, lost) in 2D array Statistics[1:NumClubs, 1:3], and total points in 1D array Points[1:NumClubs]. (Pre-set: CONSTANT NumClubs <- 3.)
Points awarded: Win = 12 points, Draw = 5 points, Loss = 0 points.

Write a program that:
• inputs and validates Matches played (1 to 22 inclusive)
• for each club, inputs club name and won/drawn/lost counts, validating that Won + Drawn + Lost = Matches (and >= 0)
• calculates and stores each club's points in Points[]
• finds the highest points total and outputs the name(s), number of wins, and points of ALL clubs tied for the highest score.`,
    requirements: {
      R1: {
        summary: 'Validate Matches (1..22), input club names, and validate Won + Drawn + Lost = Matches into Statistics[]',
        techniques: ['input', 'validation', 'iteration', 'array1D', 'array2D'],
      },
      R2: {
        summary: 'Calculate points (12*Won + 5*Drawn), store in Points[], and find maximum points',
        techniques: ['minMax', 'array1D', 'iteration'],
      },
      R3: {
        summary: 'Identify and output all winning club(s) (including ties), their wins, and winning points',
        techniques: ['selection', 'iteration', 'output'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT NumClubs <- 3
DECLARE Clubs : ARRAY[1:3] OF STRING
DECLARE Statistics : ARRAY[1:3, 1:3] OF INTEGER
DECLARE Points : ARRAY[1:3] OF INTEGER
DECLARE Matches : INTEGER

// --- Write Your Solution Below ---
// 0478/21 May/June 2024 Q10 — Cricket League & Tie-Breaker
// Pre-set: NumClubs (3), Clubs[1:3], Statistics[1:3, 1:3], Points[1:3], Matches

// R1: Input & validate Matches (1..22), then input club names and validated Won, Drawn, Lost

// R2: Calculate Points[i] <- Won * 12 + Drawn * 5 and find highest points

// R3: Output all club(s) matching the highest points, their wins, and total points
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT NumClubs <- 3
DECLARE Clubs : ARRAY[1:3] OF STRING
DECLARE Statistics : ARRAY[1:3, 1:3] OF INTEGER
DECLARE Points : ARRAY[1:3] OF INTEGER
DECLARE Matches : INTEGER

// --- Write Your Solution Below ---
// Declare variables for match stats and maximum tracking
DECLARE Counter : INTEGER
DECLARE Won : INTEGER
DECLARE Drawn : INTEGER
DECLARE Lost : INTEGER
DECLARE MaxPoints : INTEGER

// R1: Validate total matches played (1 to 22)
REPEAT
  OUTPUT "Enter matches played (1 to 22):"
  INPUT Matches
UNTIL Matches >= 1 AND Matches <= 22

// R1 & R2: Input club results, validate sum, and calculate points
FOR Counter <- 1 TO NumClubs
  OUTPUT "Enter cricket club name:"
  INPUT Clubs[Counter]

  REPEAT
    OUTPUT "Enter Won, Drawn, Lost for ", Clubs[Counter], ":"
    INPUT Won
    INPUT Drawn
    INPUT Lost
    IF Won < 0 OR Drawn < 0 OR Lost < 0 OR (Won + Drawn + Lost <> Matches)
      THEN
        OUTPUT "Error: Won + Drawn + Lost must equal ", Matches
    ENDIF
  UNTIL Won >= 0 AND Drawn >= 0 AND Lost >= 0 AND (Won + Drawn + Lost = Matches)

  Statistics[Counter, 1] <- Won
  Statistics[Counter, 2] <- Drawn
  Statistics[Counter, 3] <- Lost
  Points[Counter] <- Won * 12 + Drawn * 5
NEXT Counter

MaxPoints <- -1
FOR Counter <- 1 TO NumClubs
  IF Points[Counter] > MaxPoints
    THEN
      MaxPoints <- Points[Counter]
  ENDIF
NEXT Counter

// R3: Output winner(s), handling ties cleanly
FOR Counter <- 1 TO NumClubs
  IF Points[Counter] = MaxPoints
    THEN
      OUTPUT "Winner: ", Clubs[Counter], " | Wins: ", Statistics[Counter, 1], " | Points: ", Points[Counter]
  ENDIF
NEXT Counter`,
    testScenarios: [
      {
        name: 'Normal Outright League Winner',
        category: 'Normal',
        inputs: ['10', 'Lions', '8', '1', '1', 'Tigers', '5', '3', '2', 'Bears', '2', '2', '6'],
        expectedValues: ['Lions', 8, 101],
        forbiddenOutputs: ['Winner: Bears'],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Validation Rejection (Matches > 22 & Sum Mismatch)',
        category: 'Validation',
        inputs: ['25', '6', 'Aces', '4', '4', '1', '4', '1', '1', 'Kings', '2', '2', '2', 'Rooks', '0', '1', '5'],
        expectedValues: ['Aces', 4, 53],
        forbiddenOutputs: [],
        validates: ['R1', 'R2'],
      },
      {
        name: 'Two-Way Tie for First Place',
        category: 'Edge',
        inputs: ['10', 'Stars', '6', '2', '2', 'Comets', '6', '2', '2', 'Jets', '3', '1', '6'],
        expectedValues: ['Stars', 'Comets', 6, 82],
        forbiddenOutputs: ['Winner: Jets'],
        validates: ['R2', 'R3'],
      },
    ],
  },

  // ============================================================================
  // QUESTION 10 — 0478/22 May/June 2024 Q11
  // ============================================================================
  {
    id: 'fm-10',
    number: 10,
    title: "Hidden 'X' Grid Game",
    paperRef: '0478/22 May/June 2024 Q11',
    allowImplicitDeclare: true,
    mandatoryStructures: ['Grid'],
    scenarioBrief: `A one-player game uses a 5 by 5 grid stored in the 2D array Grid[]. Each element holds a single character. For example, the top-left square is Grid[1, 1] and the square in row 2, column 4 is Grid[2, 4].

The array Grid[] has already been set up.

At the start of the game, every square in Grid[] is cleared and the character 'X' is placed in a random square other than Grid[1, 1]. The player begins at Grid[1, 1] and is allowed up to 10 valid moves to find 'X'.

On each turn, the player enters a direction: 'L' (left), 'R' (right), 'U' (up) or 'D' (down). Any move that is not a valid direction or would take the player outside the grid must be rejected with a suitable message and must not count as one of the 10 moves.

Write a program that meets the following requirements:
• clears Grid[] and places 'X' in a randomly chosen square other than Grid[1, 1]
• repeatedly inputs and validates the player's move and updates their position in the grid
• immediately outputs "You Win" and ends the game if the player lands on 'X' within 10 valid moves
• outputs "You Lose" if the player uses all 10 valid moves without finding 'X'.`,
    scaffoldHints: `A one-player game uses a 2D CHAR array Grid[1:5, 1:5].
At the start of the game:
• Empty all cells in Grid[] (e.g. ' ') and place 'X' in a random cell that is NOT Grid[1, 1] using RANDOM() and ROUND().
• The player starts at Grid[1, 1] and has 10 valid moves.

During the game:
• Input a move ('L' left, 'R' right, 'U' up, 'D' down) and validate that it stays within 1..5 (invalid moves do not count toward the 10 moves and prompt re-entry).
• Output "You Win" immediately if the player lands on 'X' within 10 moves, or "You Lose" if 10 valid moves are used without finding 'X'.`,
    requirements: {
      R1: {
        summary: 'Clear 5x5 Grid[], place X in a random cell <> [1,1] using RANDOM() & ROUND(), and initialise position/moves',
        techniques: ['nestedIteration', 'random', 'rounding', 'array2D'],
      },
      R2: {
        summary: 'Input direction (L/R/U/D) and validate that the move stays inside the 1..5 grid bounds',
        techniques: ['input', 'validation', 'selection', 'iteration'],
      },
      R3: {
        summary: 'Check if Grid[PlayerRow, PlayerCol] = X ("You Win") or count up to 10 moves ("You Lose")',
        techniques: ['selection', 'counting', 'array2D', 'output'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
DECLARE Grid : ARRAY[1:5, 1:5] OF CHAR

// --- Write Your Solution Below ---
// 0478/22 May/June 2024 Q11 — 5x5 Hidden 'X' Grid Game
// Pre-set: Grid[1:5, 1:5] OF CHAR

// R1: Clear Grid[], generate random (XRow, XCol) not equal to (1,1), place 'X', start player at (1,1)

// R2: Loop up to 10 valid moves; input & validate move ('L', 'R', 'U', 'D') within 1..5

// R3: Output "You Win" if 'X' found, or "You Lose" after 10 unsuccessful moves
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
DECLARE Grid : ARRAY[1:5, 1:5] OF CHAR

// --- Write Your Solution Below ---
// Declare coordinates, flags, and counters
DECLARE Row : INTEGER
DECLARE Column : INTEGER
DECLARE XRow : INTEGER
DECLARE XColumn : INTEGER
DECLARE PlayerRow : INTEGER
DECLARE PlayerColumn : INTEGER
DECLARE TempRow : INTEGER
DECLARE TempColumn : INTEGER
DECLARE NumberMoves : INTEGER
DECLARE PlayerMove : CHAR
DECLARE MoveError : BOOLEAN
DECLARE Win : BOOLEAN

// R1: Initialise empty 5x5 grid and place secret 'X' away from [1,1]
FOR Row <- 1 TO 5
  FOR Column <- 1 TO 5
    Grid[Row, Column] <- ' '
  NEXT Column
NEXT Row

REPEAT
  XRow <- ROUND(RANDOM() * 4, 0) + 1
  XColumn <- ROUND(RANDOM() * 4, 0) + 1
UNTIL NOT (XRow = 1 AND XColumn = 1)

Grid[XRow, XColumn] <- 'X'
PlayerRow <- 1
PlayerColumn <- 1
NumberMoves <- 0
Win <- FALSE

// R2 & R3: Game loop for up to 10 valid moves
WHILE NumberMoves < 10 AND NOT Win DO
  REPEAT
    MoveError <- FALSE
    TempRow <- PlayerRow
    TempColumn <- PlayerColumn
    OUTPUT "Enter move (L, R, U, D):"
    INPUT PlayerMove
    PlayerMove <- UCASE(PlayerMove)

    CASE OF PlayerMove
      'L' : TempColumn <- PlayerColumn - 1
      'R' : TempColumn <- PlayerColumn + 1
      'U' : TempRow <- PlayerRow - 1
      'D' : TempRow <- PlayerRow + 1
      OTHERWISE MoveError <- TRUE
    ENDCASE

    IF TempRow < 1 OR TempRow > 5 OR TempColumn < 1 OR TempColumn > 5
      THEN
        MoveError <- TRUE
    ENDIF

    IF MoveError
      THEN
        OUTPUT "Invalid move — stay inside the 5x5 grid!"
    ENDIF
  UNTIL NOT MoveError

  PlayerRow <- TempRow
  PlayerColumn <- TempColumn
  NumberMoves <- NumberMoves + 1

  IF Grid[PlayerRow, PlayerColumn] = 'X'
    THEN
      Win <- TRUE
      OUTPUT "You Win"
  ENDIF
ENDWHILE

IF NOT Win
  THEN
    OUTPUT "You Lose"
ENDIF`,
    testScenarios: [
      {
        name: 'Normal Win in 3 Moves (X at [2, 3])',
        category: 'Normal',
        randomSequence: [0.25, 0.5],
        inputs: ['D', 'R', 'R'],
        expectedValues: ['You Win'],
        forbiddenOutputs: ['You Lose'],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Out-of-Bounds & Invalid Character Moves Rejected Without Losing Turn',
        category: 'Validation',
        randomSequence: [0.25, 0.5],
        inputs: ['U', 'L', 'Z', 'D', 'R', 'R'],
        expectedValues: ['You Win'],
        forbiddenOutputs: ['You Lose'],
        validates: ['R2', 'R3'],
      },
      {
        name: '10 Valid Moves Exhausted Without Finding X ("You Lose")',
        category: 'Edge',
        randomSequence: [0.75, 0.75],
        inputs: ['R', 'L', 'R', 'L', 'R', 'L', 'R', 'L', 'R', 'L'],
        expectedValues: ['You Lose'],
        forbiddenOutputs: ['You Win'],
        validates: ['R1', 'R3'],
      },
    ],
  },

  // ============================================================================
  // QUESTION 11 — 0478/23 May/June 2024 Q9
  // ============================================================================
  {
    id: 'fm-11',
    number: 11,
    title: 'Football League Table',
    paperRef: '0478/23 May/June 2024 Q9',
    allowImplicitDeclare: true,
    mandatoryStructures: ['Teams', 'Results', 'Played'],
    scenarioBrief: `A football league stores team names in the 1D array Teams[] and team results in the 2D array Results[]. Each row of Results[] holds the number of games won, games drawn, games lost and total points for the corresponding team. For example, team 2's name is stored in Teams[2], and its games won, drawn, lost and total points are stored in Results[2, 1], Results[2, 2], Results[2, 3] and Results[2, 4].

The variable Played stores the number of games played by each team (between 1 and 18 inclusive). Teams receive 3 points for a win, 1 point for a draw and 0 points for a loss.

The arrays Teams[] and Results[], the variable Played, and the constant NumTeams have already been set up.

Write a program that meets the following requirements:
• inputs and validates Played
• inputs each team's name and its number of games won, drawn and lost, validating that the counts are not negative and total Played
• calculates and stores each team's total points in Results[]
• sorts the teams into descending order of total points so that Teams[] and Results[] remain aligned
• outputs the name(s) of the winning team(s) (including any teams tied for first place) together with the winning points total.`,
    scaffoldHints: `A 1D array Teams[1:NumTeams] stores football team names, and a 2D INTEGER array Results[1:NumTeams, 1:4] stores: games won (col 1), drawn (col 2), lost (col 3), and points (col 4). Variable Played stores games played per team (maximum 18). (Pre-set: CONSTANT NumTeams <- 3.)
Points: Win = 3 points, Draw = 1 point, Loss = 0 points.

Write a program that:
• inputs and validates Played (1 to 18 inclusive)
• inputs each team's name and won/drawn/lost counts, validating Won + Drawn + Lost = Played
• calculates and stores points in Results[i, 4]
• sorts Results[] into DESCENDING order of points while keeping parallel array Teams[] in matching order
• outputs all winning team name(s) (handling ties at the top) and the winning points.`,
    requirements: {
      R1: {
        summary: 'Validate Played (1..18), input team names, and validate Won + Drawn + Lost = Played into Results[]',
        techniques: ['input', 'validation', 'iteration', 'array1D', 'array2D'],
      },
      R2: {
        summary: 'Calculate points (3*Won + Drawn) in Results[i, 4] and parallel bubble-sort Results[] & Teams[] descending',
        techniques: ['sorting', 'nestedIteration', 'array2D'],
      },
      R3: {
        summary: 'Determine how many top teams share the highest points and output their name(s) and points',
        techniques: ['selection', 'counting', 'output'],
      },
    },
    setupCode: ``,
    starterCode: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT NumTeams <- 3
DECLARE Teams : ARRAY[1:3] OF STRING
DECLARE Results : ARRAY[1:3, 1:4] OF INTEGER
DECLARE Played : INTEGER

// --- Write Your Solution Below ---
// 0478/23 May/June 2024 Q9 — Football League Parallel Sort
// Pre-set: NumTeams (3), Teams[1:3], Results[1:3, 1:4], Played

// R1: Validate Played (1..18) and input team names + validated Won, Drawn, Lost

// R2: Calculate Results[i, 4] points and sort Results[] + Teams[] descending by points

// R3: Count tied leaders at top of sorted array and output winning team(s) & points
`,
    modelSolution: `// --- Pre-set Exam Data (Do Not Delete) ---
CONSTANT NumTeams <- 3
DECLARE Teams : ARRAY[1:3] OF STRING
DECLARE Results : ARRAY[1:3, 1:4] OF INTEGER
DECLARE Played : INTEGER

// --- Write Your Solution Below ---
// Declare loop variables and swap temporaries
DECLARE InLoop : INTEGER
DECLARE Won : INTEGER
DECLARE Drawn : INTEGER
DECLARE Lost : INTEGER
DECLARE Flag : BOOLEAN
DECLARE Sort : INTEGER
DECLARE Col : INTEGER
DECLARE TempTeam : STRING
DECLARE TempVal : INTEGER
DECLARE TopPoints : INTEGER

// R1: Input and validate games played (1 to 18)
REPEAT
  OUTPUT "Enter number of games played (1 to 18):"
  INPUT Played
UNTIL Played >= 1 AND Played <= 18

FOR InLoop <- 1 TO NumTeams
  OUTPUT "Enter team name:"
  INPUT Teams[InLoop]

  REPEAT
    OUTPUT "Enter Won, Drawn, Lost for ", Teams[InLoop], ":"
    INPUT Won
    INPUT Drawn
    INPUT Lost
    IF Won < 0 OR Drawn < 0 OR Lost < 0 OR (Won + Drawn + Lost <> Played)
      THEN
        OUTPUT "Error: Totals must equal ", Played
    ENDIF
  UNTIL Won >= 0 AND Drawn >= 0 AND Lost >= 0 AND (Won + Drawn + Lost = Played)

  Results[InLoop, 1] <- Won
  Results[InLoop, 2] <- Drawn
  Results[InLoop, 3] <- Lost
  Results[InLoop, 4] <- Won * 3 + Drawn
NEXT InLoop

// R2: Parallel descending bubble sort by Results[Sort, 4]
Flag <- TRUE
WHILE Flag DO
  Flag <- FALSE
  FOR Sort <- 1 TO NumTeams - 1
    IF Results[Sort, 4] < Results[Sort + 1, 4]
      THEN
        TempTeam <- Teams[Sort]
        Teams[Sort] <- Teams[Sort + 1]
        Teams[Sort + 1] <- TempTeam
        FOR Col <- 1 TO 4
          TempVal <- Results[Sort, Col]
          Results[Sort, Col] <- Results[Sort + 1, Col]
          Results[Sort + 1, Col] <- TempVal
        NEXT Col
        Flag <- TRUE
    ENDIF
  NEXT Sort
ENDWHILE

// R3: Count how many teams share highest points and output winning team(s)
DECLARE LeaderCount : INTEGER
LeaderCount <- 0
TopPoints <- Results[1, 4]
FOR InLoop <- 1 TO NumTeams
  IF Results[InLoop, 4] = TopPoints
    THEN
      LeaderCount <- LeaderCount + 1
      OUTPUT "Leader: ", Teams[InLoop]
  ENDIF
NEXT InLoop
OUTPUT "Number of leaders: ", LeaderCount
OUTPUT "Winning Points: ", TopPoints`,
    testScenarios: [
      {
        name: 'Normal League Table Sort & Single Leader',
        category: 'Normal',
        inputs: ['10', 'Albion', '3', '1', '6', 'Rangers', '8', '1', '1', 'Wanderers', '5', '2', '3'],
        expectedValues: ['Rangers', 25],
        forbiddenOutputs: ['Leader: Albion'],
        validates: ['R1', 'R2', 'R3'],
      },
      {
        name: 'Validation Rejection (Played > 18 & Invalid W/D/L Sum)',
        category: 'Validation',
        inputs: ['20', '5', 'Athletic', '3', '3', '0', '4', '1', '0', 'Villa', '2', '1', '2', 'Town', '1', '0', '4'],
        expectedValues: ['Athletic', 13],
        forbiddenOutputs: [],
        validates: ['R1', 'R2'],
      },
      {
        name: 'Joint Leaders Tie-Break After Parallel Sort',
        category: 'Edge',
        inputs: ['6', 'Spurs', '4', '1', '1', 'Celtic', '1', '1', '4', 'Ajax', '4', '1', '1'],
        expectedValues: ['Spurs', 'Ajax', 13],
        forbiddenOutputs: ['Leader: Celtic'],
        validates: ['R2', 'R3'],
      },
    ],
  },
];
