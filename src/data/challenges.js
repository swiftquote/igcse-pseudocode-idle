export const SCRATCHPAD_DEFAULT_CODE = `// Cambridge IGCSE 0478 / 0984 Pseudocode Scratchpad
// Try writing any pseudocode program here!

DECLARE Name : STRING
DECLARE Score : INTEGER

OUTPUT "Enter your name:"
INPUT Name
OUTPUT "Enter your score (0-100):"
INPUT Score

IF Score >= 50
  THEN
    OUTPUT "Well done, ", Name, "! You passed."
  ELSE
    OUTPUT "Keep practising, ", Name, "!"
ENDIF
`;

const RAW_CHALLENGES = [
  // ==========================================
  // TIER 1: FUNDAMENTALS (5 Challenges)
  // ==========================================
  {
    id: 'ch-01',
    tier: 'Tier 1: Fundamentals',
    title: 'Variables & Arithmetic',
    topic: '8.1.1 – 8.1.3 Sequence, Input & Output',
    scenario: `Write a program that:
1. Asks the user to input the length and then the width of a rectangle (both REAL).
2. Calculates the area (length × width) and the perimeter (2 × (length + width)) of the rectangle.
3. Outputs the area on line 1 and the perimeter on line 2 (numbers only).

Example
Input:
5
3
Output:
15
16`,
    ioFormat: {
      input: 'Line 1: Length (REAL)\nLine 2: Width (REAL)',
      output: 'Line 1: Area\nLine 2: Perimeter',
    },
    constraints: [
      { label: 'Must declare variables using DECLARE', check: 'hasNode', target: 'Declare' },
      { label: 'Must use INPUT and OUTPUT', check: 'hasNode', target: 'Input' },
    ],
    examinerTip:
      'Always DECLARE every variable with its Cambridge data type (REAL for decimals) before using it. Remember to use <- for assignment, not =.',
    conceptGuide: {
      explanation:
        'Every variable in Cambridge 0478 pseudocode is declared with DECLARE <Name> : <DataType> before use. Use <- to assign values, INPUT to read from the user, and OUTPUT to display results.',
      syntaxExample: `DECLARE Base : REAL
DECLARE Height : REAL
DECLARE HalfArea : REAL

INPUT Base
INPUT Height
HalfArea <- (Base * Height) / 2
OUTPUT HalfArea`,
    },
    starterCode: `// Rectangle Area & Perimeter
DECLARE Length : REAL
DECLARE Width : REAL
DECLARE Area : REAL
DECLARE Perimeter : REAL

INPUT Length
INPUT Width

// Calculate Area and Perimeter below

`,
    referenceSolution: `DECLARE Length : REAL
DECLARE Width : REAL
DECLARE Area : REAL
DECLARE Perimeter : REAL

INPUT Length
INPUT Width
Area <- Length * Width
Perimeter <- 2 * (Length + Width)
OUTPUT Area
OUTPUT Perimeter`,
    testCases: [
      { name: 'Normal integers', category: 'Normal', inputs: ['5', '3'], expectedOutput: ['15', '16'] },
      { name: 'Decimal dimensions', category: 'Normal', inputs: ['2.5', '4.0'], expectedOutput: ['10', '13'] },
      { name: 'Unit square (boundary)', category: 'Boundary', inputs: ['1', '1'], expectedOutput: ['1', '4'] },
      { name: 'Zero width (boundary)', category: 'Boundary', inputs: ['10', '0'], expectedOutput: ['0', '20'] },
    ],
  },
  {
    id: 'ch-02',
    tier: 'Tier 1: Fundamentals',
    title: 'DIV & MOD Time Converter',
    topic: '8.1.4(f) Integer Division & Remainder',
    scenario: `Write a program that:
1. Asks the user to input a total number of minutes (INTEGER).
2. Uses DIV and MOD to convert the total into whole hours and remaining minutes (1 hour = 60 minutes).
3. Outputs the hours on line 1 and the remaining minutes on line 2 (numbers only).

Example
Input:
135
Output:
2
15`,
    ioFormat: {
      input: 'Line 1: TotalMinutes (INTEGER)',
      output: 'Line 1: Hours (INTEGER)\nLine 2: Mins (INTEGER)',
    },
    constraints: [
      { label: 'Must use DIV operator/routine', check: 'hasOperator', target: 'DIV' },
      { label: 'Must use MOD operator/routine', check: 'hasOperator', target: 'MOD' },
    ],
    examinerTip:
      'In Cambridge 0478, you can write either DIV(TotalMinutes, 60) or TotalMinutes DIV 60, and MOD(TotalMinutes, 60) or TotalMinutes MOD 60. Never use / for whole hours!',
    conceptGuide: {
      explanation:
        'DIV returns the whole-number quotient of integer division (discarding any remainder), while MOD returns the remainder. Both can be written as functions DIV(a, b) / MOD(a, b) or infix operators.',
      syntaxExample: `DECLARE TotalDays : INTEGER
DECLARE Weeks : INTEGER
DECLARE ExtraDays : INTEGER

TotalDays <- 17
Weeks <- DIV(TotalDays, 7)      // 2
ExtraDays <- MOD(TotalDays, 7)  // 3`,
    },
    starterCode: `// Convert Minutes to Hours & Minutes
DECLARE TotalMinutes : INTEGER
DECLARE Hours : INTEGER
DECLARE Mins : INTEGER

INPUT TotalMinutes

// Use DIV and MOD below

`,
    referenceSolution: `DECLARE TotalMinutes : INTEGER
DECLARE Hours : INTEGER
DECLARE Mins : INTEGER

INPUT TotalMinutes
Hours <- DIV(TotalMinutes, 60)
Mins <- MOD(TotalMinutes, 60)
OUTPUT Hours
OUTPUT Mins`,
    testCases: [
      { name: 'Normal (135 mins)', category: 'Normal', inputs: ['135'], expectedOutput: ['2', '15'] },
      { name: 'Exact hours (120 mins)', category: 'Boundary', inputs: ['120'], expectedOutput: ['2', '0'] },
      { name: 'Under 1 hour (45 mins)', category: 'Boundary', inputs: ['45'], expectedOutput: ['0', '45'] },
      { name: 'Zero minutes (extreme)', category: 'Boundary', inputs: ['0'], expectedOutput: ['0', '0'] },
    ],
  },
  {
    id: 'ch-01b',
    tier: 'Tier 1: Fundamentals',
    title: 'Circle Area & Circumference',
    topic: '8.1.1 & 8.1.7 CONSTANT, Power (^) & ROUND',
    scenario: `Write a program that:
1. Asks the user to input the radius of a circle (REAL).
2. Calculates the area (π × radius²) and the circumference (2 × π × radius) of the circle, using the constant Pi and the ^ operator.
3. Uses ROUND() to round both answers to 2 decimal places.
4. Outputs the area on line 1 and the circumference on line 2 (numbers only).

Example
Input:
5
Output:
78.55
31.42`,
    ioFormat: {
      input: 'Line 1: Radius (REAL)',
      output: 'Line 1: Area (rounded to 2 d.p.)\nLine 2: Circumference (rounded to 2 d.p.)',
    },
    constraints: [
      { label: 'Must declare CONSTANT Pi <- 3.142', check: 'hasNode', target: 'Constant' },
      { label: 'Must use power operator ^', check: 'hasOperator', target: '^' },
      { label: 'Must use ROUND()', check: 'hasBuiltin', target: 'ROUND' },
    ],
    examinerTip:
      'In Cambridge pseudocode, ^ raises a number to a power (e.g., Radius ^ 2) and has higher precedence than *. Only literal values are allowed in CONSTANT declarations.',
    conceptGuide: {
      explanation:
        'Use CONSTANT for fixed values that never change during execution. The ^ operator raises a number to a power, and ROUND(Value, Places) rounds a REAL value to the specified number of decimal places.',
      syntaxExample: `CONSTANT Gravity <- 9.81
DECLARE Time : REAL
DECLARE Distance : REAL

INPUT Time
Distance <- 0.5 * Gravity * Time ^ 2
OUTPUT ROUND(Distance, 2)`,
    },
    starterCode: `// Circle Area & Circumference
CONSTANT Pi <- 3.142
DECLARE Radius : REAL
DECLARE Area : REAL
DECLARE Circumference : REAL

INPUT Radius

// Calculate and output Area and Circumference (2 d.p.)

`,
    referenceSolution: `CONSTANT Pi <- 3.142
DECLARE Radius : REAL
DECLARE Area : REAL
DECLARE Circumference : REAL

INPUT Radius
Area <- Pi * Radius ^ 2
Circumference <- 2 * Pi * Radius
OUTPUT ROUND(Area, 2)
OUTPUT ROUND(Circumference, 2)`,
    testCases: [
      { name: 'Normal (Radius = 5)', category: 'Normal', inputs: ['5'], expectedOutput: ['78.55', '31.42'] },
      { name: 'Decimal radius (2.5)', category: 'Normal', inputs: ['2.5'], expectedOutput: ['19.64', '15.71'] },
      { name: 'Unit circle (Radius = 1)', category: 'Boundary', inputs: ['1'], expectedOutput: ['3.14', '6.28'] },
      { name: 'Zero radius (boundary)', category: 'Boundary', inputs: ['0'], expectedOutput: ['0', '0'] },
    ],
  },
  {
    id: 'ch-01c',
    tier: 'Tier 1: Fundamentals',
    title: 'Celsius to Fahrenheit',
    topic: '8.1.4(f) Operator Precedence & REAL Arithmetic',
    scenario: `Write a program that:
1. Asks the user to input a temperature in degrees Celsius (REAL).
2. Converts the temperature to degrees Fahrenheit (multiply by 9, divide by 5, then add 32).
3. Uses ROUND() to round the answer to 1 decimal place.
4. Outputs the Fahrenheit temperature (number only).

Example 1
Input:
0
Output:
32

Example 2
Input:
100
Output:
212`,
    ioFormat: {
      input: 'Line 1: Celsius (REAL)',
      output: 'Line 1: Fahrenheit (rounded to 1 d.p.)',
    },
    constraints: [
      { label: 'Must declare variables using DECLARE', check: 'hasNode', target: 'Declare' },
      { label: 'Must use ROUND()', check: 'hasBuiltin', target: 'ROUND' },
    ],
    examinerTip:
      'Use parentheses to make complex arithmetic formulas clear and unambiguous, e.g., Fahrenheit <- (Celsius * 9 / 5) + 32.',
    conceptGuide: {
      explanation:
        'Arithmetic follows standard precedence: brackets (), then ^, then * and /, then + and -. Always use parentheses to keep multi-step REAL formulas clear and unambiguous.',
      syntaxExample: `DECLARE Km : REAL
DECLARE Miles : REAL

INPUT Km
Miles <- (Km * 5) / 8
OUTPUT ROUND(Miles, 1)`,
    },
    starterCode: `// Celsius to Fahrenheit Converter
DECLARE Celsius : REAL
DECLARE Fahrenheit : REAL

INPUT Celsius

// Convert and output Fahrenheit rounded to 1 d.p.

`,
    referenceSolution: `DECLARE Celsius : REAL
DECLARE Fahrenheit : REAL

INPUT Celsius
Fahrenheit <- (Celsius * 9 / 5) + 32
OUTPUT ROUND(Fahrenheit, 1)`,
    testCases: [
      { name: 'Boiling point (100 C)', category: 'Boundary', inputs: ['100'], expectedOutput: ['212'] },
      { name: 'Freezing point (0 C)', category: 'Boundary', inputs: ['0'], expectedOutput: ['32'] },
      { name: 'Body temperature (37 C)', category: 'Normal', inputs: ['37'], expectedOutput: ['98.6'] },
      { name: 'Negative crossover (-40 C)', category: 'Boundary', inputs: ['-40'], expectedOutput: ['-40'] },
    ],
  },
  {
    id: 'ch-01d',
    tier: 'Tier 1: Fundamentals',
    title: 'Sweet Bag Packer',
    topic: '8.1.1 & 8.1.4(f) Constants with DIV & MOD',
    scenario: `Write a program that:
1. Asks the user to input the total number of sweets a shop has to pack (INTEGER).
2. Uses DIV and MOD with the constant BagSize (sweets in one full bag) to find the number of full bags and the number of sweets left over.
3. Calculates the money made (number of full bags × price of one full bag), using the constant BagPrice, and rounds it to 2 decimal places.
4. Outputs the full bags on line 1, the leftover sweets on line 2 and the money made on line 3 (numbers only).

Example
Input:
27
Output:
3
3
4.5`,
    ioFormat: {
      input: 'Line 1: TotalSweets (INTEGER)',
      output: 'Line 1: FullBags (INTEGER)\nLine 2: Leftover (INTEGER)\nLine 3: Revenue (REAL, 2 d.p.)',
    },
    constraints: [
      { label: 'Must use CONSTANT', check: 'hasNode', target: 'Constant' },
      { label: 'Must use DIV', check: 'hasOperator', target: 'DIV' },
      { label: 'Must use MOD', check: 'hasOperator', target: 'MOD' },
    ],
    examinerTip:
      'Use DIV(TotalSweets, BagSize) for the whole bags and MOD(TotalSweets, BagSize) for the remainder. Multiply FullBags by BagPrice for revenue.',
    conceptGuide: {
      explanation:
        'Combining CONSTANT values with DIV and MOD makes packing and pricing calculations easy to read and update. Multiply the integer quotient by the unit price for total cost or revenue.',
      syntaxExample: `CONSTANT BoxSize <- 6
CONSTANT BoxCost <- 2.40
DECLARE Eggs : INTEGER
DECLARE Boxes : INTEGER
DECLARE Spare : INTEGER

INPUT Eggs
Boxes <- DIV(Eggs, BoxSize)
Spare <- MOD(Eggs, BoxSize)
OUTPUT ROUND(Boxes * BoxCost, 2)`,
    },
    starterCode: `// Sweet Bag Packer
CONSTANT BagSize <- 8
CONSTANT BagPrice <- 1.50
DECLARE TotalSweets : INTEGER
DECLARE FullBags : INTEGER
DECLARE Leftover : INTEGER
DECLARE Revenue : REAL

INPUT TotalSweets

// Calculate FullBags, Leftover, and Revenue below

`,
    referenceSolution: `CONSTANT BagSize <- 8
CONSTANT BagPrice <- 1.50
DECLARE TotalSweets : INTEGER
DECLARE FullBags : INTEGER
DECLARE Leftover : INTEGER
DECLARE Revenue : REAL

INPUT TotalSweets
FullBags <- DIV(TotalSweets, BagSize)
Leftover <- MOD(TotalSweets, BagSize)
Revenue <- FullBags * BagPrice
OUTPUT FullBags
OUTPUT Leftover
OUTPUT ROUND(Revenue, 2)`,
    testCases: [
      { name: 'Normal (27 sweets)', category: 'Normal', inputs: ['27'], expectedOutput: ['3', '3', '4.5'] },
      { name: 'Exact multiple (16 sweets)', category: 'Boundary', inputs: ['16'], expectedOutput: ['2', '0', '3'] },
      { name: 'Too few for a bag (5 sweets)', category: 'Boundary', inputs: ['5'], expectedOutput: ['0', '5', '0'] },
      { name: 'Zero sweets (extreme)', category: 'Boundary', inputs: ['0'], expectedOutput: ['0', '0', '0'] },
    ],
  },

  // ==========================================
  // TIER 2: SELECTION (5 Challenges)
  // ==========================================
  {
    id: 'ch-03',
    tier: 'Tier 2: Selection',
    title: 'Grade Boundary Classifier',
    topic: '8.1.4(b) IF...THEN...ELSE & Range Validation',
    scenario: `Write a program that:
1. Asks the user to input an exam mark (INTEGER).
2. Uses IF statements, with OR, to check whether the mark is outside the range 0 to 100. If it is, outputs "Invalid" and no grade.
3. Otherwise, outputs only the grade: "A" for 80 to 100, "B" for 60 to 79, "C" for 40 to 59 or "Fail" for 0 to 39.

Example
Input:
72
Output:
B`,
    ioFormat: {
      input: 'Line 1: Mark (INTEGER)',
      output: 'Line 1: "A", "B", "C", "Fail", or "Invalid"',
    },
    constraints: [
      { label: 'Must use IF...THEN...ELSE...ENDIF', check: 'hasNode', target: 'If' },
      { label: 'Must use OR for range check', check: 'hasOperator', target: 'OR' },
    ],
    examinerTip:
      'Cambridge pseudocode has NO "elif" keyword! Nest your next IF inside the ELSE branch, and make sure every IF has its own matching ENDIF.',
    conceptGuide: {
      explanation:
        'IF...THEN...ELSE...ENDIF selects between two branches. Cambridge pseudocode has no ELIF keyword — nest another IF inside ELSE for multiple boundaries, and close every IF with its own ENDIF.',
      syntaxExample: `IF Temp < 0 OR Temp > 100
  THEN
    OUTPUT "Out of range"
  ELSE
    IF Temp >= 30
      THEN
        OUTPUT "Hot"
      ELSE
        OUTPUT "Mild"
    ENDIF
ENDIF`,
    },
    starterCode: `// Grade Boundary Classifier
DECLARE Mark : INTEGER

INPUT Mark

// Validate range (0 to 100) and classify grade

`,
    referenceSolution: `DECLARE Mark : INTEGER

INPUT Mark

IF Mark < 0 OR Mark > 100
  THEN
    OUTPUT "Invalid"
  ELSE
    IF Mark >= 80
      THEN
        OUTPUT "A"
      ELSE
        IF Mark >= 60
          THEN
            OUTPUT "B"
          ELSE
            IF Mark >= 40
              THEN
                OUTPUT "C"
              ELSE
                OUTPUT "Fail"
            ENDIF
        ENDIF
    ENDIF
ENDIF`,
    testCases: [
      { name: 'Normal Grade B (72)', category: 'Normal', inputs: ['72'], expectedOutput: ['B'] },
      { name: 'Boundary Grade A (80)', category: 'Boundary', inputs: ['80'], expectedOutput: ['A'] },
      { name: 'Boundary Fail (39)', category: 'Boundary', inputs: ['39'], expectedOutput: ['Fail'] },
      { name: 'Erroneous mark (105)', category: 'Erroneous', inputs: ['105'], expectedOutput: ['Invalid'] },
    ],
  },
  {
    id: 'ch-04',
    tier: 'Tier 2: Selection',
    title: 'Vending Machine Selector',
    topic: '8.1.4(b) Multi-way CASE OF Selection',
    scenario: `Write a program that:
1. Asks the user to input an item code (CHAR).
2. Uses a CASE OF statement to output only the item name: "Water" for 'A', "Juice" for 'B', "Apple" for 'C' or "Crisps" for 'D'.
3. Outputs "Invalid Code" if any other character is entered.

Example
Input:
C
Output:
Apple`,
    ioFormat: {
      input: 'Line 1: Code (CHAR)',
      output: 'Line 1: Item name or "Invalid Code"',
    },
    constraints: [
      { label: 'Must use CASE OF ... ENDCASE', check: 'hasNode', target: 'Case' },
    ],
    examinerTip:
      'CHAR literals use single quotes like \'A\', while STRING literals use double quotes like "Water". Always place OTHERWISE as the final clause before ENDCASE.',
    conceptGuide: {
      explanation:
        'CASE OF checks one variable against multiple discrete values. Use single quotes for CHAR literals (\'A\') and double quotes for STRING literals ("Apple"). Include OTHERWISE to handle unexpected inputs.',
      syntaxExample: `DECLARE Option : CHAR
INPUT Option

CASE OF Option
  'Y' : OUTPUT "Confirmed"
  'N' : OUTPUT "Cancelled"
  OTHERWISE OUTPUT "Unknown choice"
ENDCASE`,
    },
    starterCode: `// Vending Machine (CASE OF)
DECLARE Code : CHAR

INPUT Code

CASE OF Code
  'A' : OUTPUT "Water"
  // Add remaining cases and OTHERWISE
ENDCASE
`,
    referenceSolution: `DECLARE Code : CHAR

INPUT Code

CASE OF Code
  'A' : OUTPUT "Water"
  'B' : OUTPUT "Juice"
  'C' : OUTPUT "Apple"
  'D' : OUTPUT "Crisps"
  OTHERWISE OUTPUT "Invalid Code"
ENDCASE`,
    testCases: [
      { name: 'Normal item A', category: 'Normal', inputs: ['A'], expectedOutput: ['Water'] },
      { name: 'Normal item C', category: 'Normal', inputs: ['C'], expectedOutput: ['Apple'] },
      { name: 'Boundary item D', category: 'Boundary', inputs: ['D'], expectedOutput: ['Crisps'] },
      { name: 'Erroneous code X', category: 'Erroneous', inputs: ['X'], expectedOutput: ['Invalid Code'] },
    ],
  },
  {
    id: 'ch-02b',
    tier: 'Tier 2: Selection',
    title: 'Cinema Ticket Pricing',
    topic: '8.1.4(b)(f) BOOLEAN Logic & Compound Conditions',
    scenario: `Write a program that:
1. Asks the user to input their age (INTEGER) and then whether they are a member (BOOLEAN: TRUE or FALSE).
2. Uses IF and OR to set the ticket price: 5 for anyone under 12 or aged 65 and over, and 10 for everyone else.
3. Takes 2 off the ticket price if the user is a member.
4. Outputs the final price (number only).

Example
Input:
8
TRUE
Output:
3`,
    ioFormat: {
      input: 'Line 1: Age (INTEGER)\nLine 2: IsMember (BOOLEAN)',
      output: 'Line 1: Final Price (INTEGER)',
    },
    constraints: [
      { label: 'Must use IF...THEN...ELSE...ENDIF', check: 'hasNode', target: 'If' },
      { label: 'Must use OR logical operator', check: 'hasOperator', target: 'OR' },
    ],
    examinerTip:
      'Use two sequential IF statements: the first sets the base Price using IF Age < 12 OR Age >= 65, and the second checks IF IsMember = TRUE (or simply IF IsMember) to subtract 2.',
    conceptGuide: {
      explanation:
        'BOOLEAN variables store TRUE or FALSE. Combine conditions with OR (true if either side is true) or AND (true only if both sides are true). Independent adjustments can use separate sequential IF blocks.',
      syntaxExample: `DECLARE Student : BOOLEAN
DECLARE Fee : INTEGER

Fee <- 20
IF Age < 16 OR Age >= 60
  THEN
    Fee <- 12
ENDIF
IF Student = TRUE
  THEN
    Fee <- Fee - 3
ENDIF`,
    },
    starterCode: `// Cinema Ticket Pricing
DECLARE Age : INTEGER
DECLARE IsMember : BOOLEAN
DECLARE Price : INTEGER

INPUT Age
INPUT IsMember

// Determine base price and apply member discount

`,
    referenceSolution: `DECLARE Age : INTEGER
DECLARE IsMember : BOOLEAN
DECLARE Price : INTEGER

INPUT Age
INPUT IsMember

IF Age < 12 OR Age >= 65
  THEN
    Price <- 5
  ELSE
    Price <- 10
ENDIF

IF IsMember = TRUE
  THEN
    Price <- Price - 2
ENDIF

OUTPUT Price`,
    testCases: [
      { name: 'Adult non-member (30, FALSE)', category: 'Normal', inputs: ['30', 'FALSE'], expectedOutput: ['10'] },
      { name: 'Child member (8, TRUE)', category: 'Normal', inputs: ['8', 'TRUE'], expectedOutput: ['3'] },
      { name: 'Boundary adult age (12, TRUE)', category: 'Boundary', inputs: ['12', 'TRUE'], expectedOutput: ['8'] },
      { name: 'Boundary senior age (65, FALSE)', category: 'Boundary', inputs: ['65', 'FALSE'], expectedOutput: ['5'] },
    ],
  },
  {
    id: 'ch-02c',
    tier: 'Tier 2: Selection',
    title: 'Leap Year Checker',
    topic: '8.1.4(f) Precedence of AND, OR & MOD',
    scenario: `Write a program that:
1. Asks the user to input a year (INTEGER).
2. Uses MOD, AND and OR to decide whether it is a leap year. A leap year divides exactly by 4 but not by 100, unless it also divides exactly by 400.
3. Outputs exactly "Leap Year" or "Not Leap Year".

Example 1
Input:
2024
Output:
Leap Year

Example 2
Input:
1900
Output:
Not Leap Year

Example 3
Input:
2000
Output:
Leap Year`,
    ioFormat: {
      input: 'Line 1: Year (INTEGER)',
      output: 'Line 1: "Leap Year" or "Not Leap Year"',
    },
    constraints: [
      { label: 'Must use MOD', check: 'hasOperator', target: 'MOD' },
      { label: 'Must use AND', check: 'hasOperator', target: 'AND' },
      { label: 'Must use OR', check: 'hasOperator', target: 'OR' },
    ],
    examinerTip:
      'Remember <> means "not equal to". Use parentheses to group the compound condition clearly: IF (MOD(Year, 400) = 0) OR (MOD(Year, 4) = 0 AND MOD(Year, 100) <> 0).',
    conceptGuide: {
      explanation:
        'Use <> for "not equal to" and parentheses to make compound AND / OR logic explicit. Checking MOD(Value, Divisor) = 0 tests whether Value is evenly divisible by Divisor.',
      syntaxExample: `IF (MOD(Num, 10) = 0) OR (MOD(Num, 2) = 0 AND MOD(Num, 3) <> 0)
  THEN
    OUTPUT "Match"
  ELSE
    OUTPUT "No Match"
ENDIF`,
    },
    starterCode: `// Leap Year Checker
DECLARE Year : INTEGER

INPUT Year

// Check leap year rules using MOD, AND, OR

`,
    referenceSolution: `DECLARE Year : INTEGER

INPUT Year

IF (MOD(Year, 400) = 0) OR (MOD(Year, 4) = 0 AND MOD(Year, 100) <> 0)
  THEN
    OUTPUT "Leap Year"
  ELSE
    OUTPUT "Not Leap Year"
ENDIF`,
    testCases: [
      { name: 'Normal leap year (2024)', category: 'Normal', inputs: ['2024'], expectedOutput: ['Leap Year'] },
      { name: 'Normal non-leap year (2023)', category: 'Normal', inputs: ['2023'], expectedOutput: ['Not Leap Year'] },
      { name: 'Century non-leap (1900)', category: 'Boundary', inputs: ['1900'], expectedOutput: ['Not Leap Year'] },
      { name: '400-year leap (2000)', category: 'Boundary', inputs: ['2000'], expectedOutput: ['Leap Year'] },
    ],
  },
  {
    id: 'ch-02d',
    tier: 'Tier 2: Selection',
    title: 'Day of Week Classifier',
    topic: '8.1.4(b) CASE OF with Value Ranges',
    scenario: `Write a program that:
1. Asks the user to input a day number (INTEGER), where 1 is Monday and 7 is Sunday.
2. Uses a CASE OF statement to output exactly "Weekday" for Monday to Friday or "Weekend" for Saturday and Sunday.
3. Outputs "Invalid Day" if any other number is entered.

Example
Input:
6
Output:
Weekend`,
    ioFormat: {
      input: 'Line 1: DayNum (INTEGER)',
      output: 'Line 1: "Weekday", "Weekend", or "Invalid Day"',
    },
    constraints: [
      { label: 'Must use CASE OF ... ENDCASE', check: 'hasNode', target: 'Case' },
    ],
    examinerTip:
      'You can match integer ranges in CASE OF using TO, such as 1 TO 5 : OUTPUT "Weekday" and 6 TO 7 : OUTPUT "Weekend", followed by OTHERWISE.',
    conceptGuide: {
      explanation:
        'CASE OF supports inclusive value ranges using TO (for example, 1 TO 5). Any value outside the listed ranges falls through to OTHERWISE.',
      syntaxExample: `DECLARE Month : INTEGER
INPUT Month

CASE OF Month
  1 TO 3   : OUTPUT "Quarter 1"
  4 TO 12  : OUTPUT "Later in year"
  OTHERWISE OUTPUT "Invalid Month"
ENDCASE`,
    },
    starterCode: `// Day of Week Classifier
DECLARE DayNum : INTEGER

INPUT DayNum

// Use CASE OF DayNum below

`,
    referenceSolution: `DECLARE DayNum : INTEGER

INPUT DayNum

CASE OF DayNum
  1 TO 5 : OUTPUT "Weekday"
  6 TO 7 : OUTPUT "Weekend"
  OTHERWISE OUTPUT "Invalid Day"
ENDCASE`,
    testCases: [
      { name: 'Normal weekday (3)', category: 'Normal', inputs: ['3'], expectedOutput: ['Weekday'] },
      { name: 'Boundary Friday (5)', category: 'Boundary', inputs: ['5'], expectedOutput: ['Weekday'] },
      { name: 'Boundary Saturday (6)', category: 'Boundary', inputs: ['6'], expectedOutput: ['Weekend'] },
      { name: 'Erroneous day (0)', category: 'Erroneous', inputs: ['0'], expectedOutput: ['Invalid Day'] },
    ],
  },

  // ==========================================
  // TIER 3: ITERATION (6 Challenges)
  // ==========================================
  {
    id: 'ch-05',
    tier: 'Tier 3: Iteration',
    title: 'Times Table & Running Total',
    topic: '8.1.4(c)(d) Count-Controlled FOR Loop',
    scenario: `Write a program that:
1. Asks the user to input a whole number (INTEGER).
2. Uses a FOR loop to output the first 5 multiples of that number, one per line (numbers only).
3. Adds up the 5 multiples and outputs their total on line 6 (number only).

Example
Input:
3
Output:
3
6
9
12
15
45`,
    ioFormat: {
      input: 'Line 1: N (INTEGER)',
      output: 'Lines 1–5: Multiples N*1 through N*5\nLine 6: Total sum of the 5 multiples',
    },
    constraints: [
      { label: 'Must use a FOR...TO...NEXT loop', check: 'hasNode', target: 'For' },
    ],
    examinerTip:
      'Initialize Total <- 0 before the loop begins! Remember to DECLARE your loop counter (e.g., DECLARE Count : INTEGER) and close with NEXT Count.',
    conceptGuide: {
      explanation:
        'A count-controlled FOR...TO...NEXT loop repeats a fixed number of times. Initialise running totals (Total <- 0) BEFORE the loop starts, and add to Total inside the loop.',
      syntaxExample: `DECLARE i : INTEGER
DECLARE Sum : INTEGER

Sum <- 0
FOR i <- 1 TO 4
  OUTPUT i * 10
  Sum <- Sum + (i * 10)
NEXT i
OUTPUT Sum`,
    },
    starterCode: `// Times Table (1 to 5) & Running Total
DECLARE N : INTEGER
DECLARE Count : INTEGER
DECLARE Product : INTEGER
DECLARE Total : INTEGER

INPUT N
Total <- 0

// Write your FOR loop below

`,
    referenceSolution: `DECLARE N : INTEGER
DECLARE Count : INTEGER
DECLARE Product : INTEGER
DECLARE Total : INTEGER

INPUT N
Total <- 0
FOR Count <- 1 TO 5
  Product <- N * Count
  OUTPUT Product
  Total <- Total + Product
NEXT Count
OUTPUT Total`,
    testCases: [
      { name: 'Normal (3 times table)', category: 'Normal', inputs: ['3'], expectedOutput: ['3', '6', '9', '12', '15', '45'] },
      { name: 'Normal (7 times table)', category: 'Normal', inputs: ['7'], expectedOutput: ['7', '14', '21', '28', '35', '105'] },
      { name: 'Boundary (0 times table)', category: 'Boundary', inputs: ['0'], expectedOutput: ['0', '0', '0', '0', '0', '0'] },
      { name: 'Negative number (-2)', category: 'Boundary', inputs: ['-2'], expectedOutput: ['-2', '-4', '-6', '-8', '-10', '-30'] },
    ],
  },
  {
    id: 'ch-03b',
    tier: 'Tier 3: Iteration',
    title: 'Rocket Countdown (STEP -1)',
    topic: '8.1.4(c) FOR Loop with Negative STEP',
    scenario: `Write a program that:
1. Asks the user to input a starting number (INTEGER).
2. Uses IF to check the starting number. If it is less than 1, outputs only "Invalid".
3. Otherwise, uses a FOR loop with STEP to count down from the starting number to 1, outputting each number on its own line (numbers only).
4. Outputs "Lift Off!" on the final line of the countdown.

Example
Input:
3
Output:
3
2
1
Lift Off!`,
    ioFormat: {
      input: 'Line 1: StartNum (INTEGER)',
      output: 'StartNum down to 1 (one per line), then "Lift Off!" — or "Invalid"',
    },
    constraints: [
      { label: 'Must use a FOR...TO...STEP...NEXT loop', check: 'hasNode', target: 'For' },
      { label: 'Must validate StartNum < 1 using IF', check: 'hasNode', target: 'If' },
    ],
    examinerTip:
      'In Cambridge 0478 (p. 44), counting backwards requires an explicit negative increment: FOR i <- StartNum TO 1 STEP -1.',
    conceptGuide: {
      explanation:
        'To count backwards with a FOR loop, add STEP -1 after the end value. Without a negative STEP, a loop whose start is greater than its end will not run.',
      syntaxExample: `DECLARE n : INTEGER
FOR n <- 5 TO 1 STEP -1
  OUTPUT n
NEXT n
OUTPUT "Done"`,
    },
    starterCode: `// Rocket Countdown with STEP -1
DECLARE StartNum : INTEGER
DECLARE i : INTEGER

INPUT StartNum

// Validate StartNum and count down using STEP -1

`,
    referenceSolution: `DECLARE StartNum : INTEGER
DECLARE i : INTEGER

INPUT StartNum

IF StartNum < 1
  THEN
    OUTPUT "Invalid"
  ELSE
    FOR i <- StartNum TO 1 STEP -1
      OUTPUT i
    NEXT i
    OUTPUT "Lift Off!"
ENDIF`,
    testCases: [
      { name: 'Normal countdown (3)', category: 'Normal', inputs: ['3'], expectedOutput: ['3', '2', '1', 'Lift Off!'] },
      { name: 'Normal countdown (5)', category: 'Normal', inputs: ['5'], expectedOutput: ['5', '4', '3', '2', '1', 'Lift Off!'] },
      { name: 'Boundary (1)', category: 'Boundary', inputs: ['1'], expectedOutput: ['1', 'Lift Off!'] },
      { name: 'Erroneous (0)', category: 'Erroneous', inputs: ['0'], expectedOutput: ['Invalid'] },
    ],
  },
  {
    id: 'ch-06',
    tier: 'Tier 3: Iteration',
    title: 'PIN Validator (Max 3 Attempts)',
    topic: '8.1.4(c) Post-Condition REPEAT...UNTIL',
    scenario: `Write a program that:
1. Uses a REPEAT...UNTIL loop to ask the user to input a PIN (INTEGER) until it matches the constant SecretPIN or 3 attempts have been used.
2. Outputs exactly "Access Granted" if the correct PIN was entered.
3. Outputs exactly "Account Locked" if all 3 attempts were wrong.

Example
Input:
1111
2222
1234
Output:
Access Granted`,
    ioFormat: {
      input: '1 to 3 lines of INTEGER PIN attempts',
      output: 'Line 1: "Access Granted" or "Account Locked"',
    },
    constraints: [
      { label: 'Must use a REPEAT...UNTIL loop', check: 'hasNode', target: 'Repeat' },
      { label: 'Must declare SecretPIN as CONSTANT', check: 'hasNode', target: 'Constant' },
    ],
    examinerTip:
      'A REPEAT...UNTIL loop stops when its condition becomes TRUE: UNTIL Pin = SecretPIN OR Attempts = 3. Use an IF after the loop to decide which message to output.',
    conceptGuide: {
      explanation:
        'A post-condition REPEAT...UNTIL loop always executes at least once and stops when the UNTIL condition becomes TRUE. Combine exit conditions with OR when there is a maximum attempt limit.',
      syntaxExample: `CONSTANT Passcode <- 9999
DECLARE Guess : INTEGER
DECLARE Tries : INTEGER

Tries <- 0
REPEAT
  INPUT Guess
  Tries <- Tries + 1
UNTIL Guess = Passcode OR Tries = 3`,
    },
    starterCode: `// PIN Entry Validator (Max 3 Attempts)
CONSTANT SecretPIN <- 1234
DECLARE Pin : INTEGER
DECLARE Attempts : INTEGER

Attempts <- 0

// Write your REPEAT...UNTIL loop below

`,
    referenceSolution: `CONSTANT SecretPIN <- 1234
DECLARE Pin : INTEGER
DECLARE Attempts : INTEGER

Attempts <- 0
REPEAT
  INPUT Pin
  Attempts <- Attempts + 1
UNTIL Pin = SecretPIN OR Attempts = 3

IF Pin = SecretPIN
  THEN
    OUTPUT "Access Granted"
  ELSE
    OUTPUT "Account Locked"
ENDIF`,
    testCases: [
      { name: 'Correct on 1st try', category: 'Normal', inputs: ['1234'], expectedOutput: ['Access Granted'] },
      { name: 'Correct on 3rd try (boundary)', category: 'Boundary', inputs: ['1111', '2222', '1234'], expectedOutput: ['Access Granted'] },
      { name: '3 wrong attempts (locked)', category: 'Erroneous', inputs: ['0000', '9999', '4321'], expectedOutput: ['Account Locked'] },
      { name: 'Correct on 2nd try', category: 'Normal', inputs: ['5555', '1234'], expectedOutput: ['Access Granted'] },
    ],
  },
  {
    id: 'ch-03c',
    tier: 'Tier 3: Iteration',
    title: 'Range-Validated Input Loop',
    topic: '7.5 & 8.1.4(c) Input Validation with REPEAT...UNTIL',
    scenario: `Write a program that:
1. Uses a REPEAT...UNTIL loop, with AND, to ask the user to input a score (INTEGER) until it is between 0 and 100 inclusive.
2. Counts how many invalid scores were rejected.
3. Outputs the accepted score on line 1 and the number of rejected scores on line 2 (numbers only).

Example
Input:
-5
150
88
Output:
88
2`,
    ioFormat: {
      input: 'One or more INTEGERs until a value in 0..100 is entered',
      output: 'Line 1: Accepted Score\nLine 2: Number of rejected entries',
    },
    constraints: [
      { label: 'Must use a REPEAT...UNTIL loop', check: 'hasNode', target: 'Repeat' },
      { label: 'Must use AND for inclusive range', check: 'hasOperator', target: 'AND' },
    ],
    examinerTip:
      'Inside REPEAT...UNTIL, increment Rejected whenever Score < 0 OR Score > 100. Terminate with UNTIL Score >= 0 AND Score <= 100.',
    conceptGuide: {
      explanation:
        'REPEAT...UNTIL is ideal for range validation: read the value, increment a rejection counter if it is out of range, and loop UNTIL the value lies within the valid bounds (using AND).',
      syntaxExample: `DECLARE Age : INTEGER
DECLARE InvalidCount : INTEGER

InvalidCount <- 0
REPEAT
  INPUT Age
  IF Age < 1 OR Age > 120
    THEN
      InvalidCount <- InvalidCount + 1
  ENDIF
UNTIL Age >= 1 AND Age <= 120`,
    },
    starterCode: `// Range-Validated Input (0 to 100)
DECLARE Score : INTEGER
DECLARE Rejected : INTEGER

Rejected <- 0

// Write your REPEAT...UNTIL validation loop below

`,
    referenceSolution: `DECLARE Score : INTEGER
DECLARE Rejected : INTEGER

Rejected <- 0
REPEAT
  INPUT Score
  IF Score < 0 OR Score > 100
    THEN
      Rejected <- Rejected + 1
  ENDIF
UNTIL Score >= 0 AND Score <= 100

OUTPUT Score
OUTPUT Rejected`,
    testCases: [
      { name: 'Valid on 1st attempt', category: 'Normal', inputs: ['75'], expectedOutput: ['75', '0'] },
      { name: 'Two invalid then valid', category: 'Erroneous', inputs: ['-5', '150', '88'], expectedOutput: ['88', '2'] },
      { name: 'Boundary 0 accepted', category: 'Boundary', inputs: ['0'], expectedOutput: ['0', '0'] },
      { name: 'Boundary 100 after 101', category: 'Boundary', inputs: ['101', '100'], expectedOutput: ['100', '1'] },
    ],
  },
  {
    id: 'ch-07',
    tier: 'Tier 3: Iteration',
    title: 'Sentinel Average Calculator',
    topic: '8.1.4(c) Pre-Condition WHILE...DO...ENDWHILE',
    scenario: `Write a program that:
1. Uses a WHILE loop to ask the user to input positive whole numbers (INTEGER) until -1 is entered.
2. Calculates the average (total of the numbers ÷ how many were entered), without including the -1.
3. Uses ROUND() to round the average to 1 decimal place, then outputs it (number only).
4. Outputs only "No Data" if -1 is the first number entered.

Example
Input:
5
6
-1
Output:
5.5`,
    ioFormat: {
      input: 'Sequence of INTEGERs terminated by -1',
      output: 'Line 1: Average rounded to 1 d.p., or "No Data"',
    },
    constraints: [
      { label: 'Must use a WHILE...DO...ENDWHILE loop', check: 'hasNode', target: 'While' },
      { label: 'Must use ROUND()', check: 'hasBuiltin', target: 'ROUND' },
    ],
    examinerTip:
      'Use a "priming read" (INPUT Num) BEFORE the WHILE Num <> -1 DO loop, and another INPUT Num at the very end of the loop body so -1 is never added to Total!',
    conceptGuide: {
      explanation:
        'A pre-condition WHILE...DO...ENDWHILE loop checks its condition before every iteration. For sentinel loops, perform a "priming" INPUT before the loop and another INPUT at the end of the loop body so the sentinel is never processed.',
      syntaxExample: `DECLARE Val : INTEGER
DECLARE Count : INTEGER

Count <- 0
INPUT Val
WHILE Val <> 0 DO
  Count <- Count + 1
  INPUT Val
ENDWHILE
OUTPUT Count`,
    },
    starterCode: `// Sentinel-Controlled Average (-1 to stop)
DECLARE Num : INTEGER
DECLARE Total : INTEGER
DECLARE Count : INTEGER
DECLARE Avg : REAL

Total <- 0
Count <- 0
INPUT Num

// Write your WHILE loop below

`,
    referenceSolution: `DECLARE Num : INTEGER
DECLARE Total : INTEGER
DECLARE Count : INTEGER
DECLARE Avg : REAL

Total <- 0
Count <- 0
INPUT Num

WHILE Num <> -1 DO
  Total <- Total + Num
  Count <- Count + 1
  INPUT Num
ENDWHILE

IF Count = 0
  THEN
    OUTPUT "No Data"
  ELSE
    Avg <- Total / Count
    OUTPUT ROUND(Avg, 1)
ENDIF`,
    testCases: [
      { name: 'Normal (10, 20, 30)', category: 'Normal', inputs: ['10', '20', '30', '-1'], expectedOutput: ['20'] },
      { name: 'Decimal average (5, 6)', category: 'Normal', inputs: ['5', '6', '-1'], expectedOutput: ['5.5'] },
      { name: 'Single value (boundary)', category: 'Boundary', inputs: ['42', '-1'], expectedOutput: ['42'] },
      { name: 'Immediate sentinel (erroneous/empty)', category: 'Erroneous', inputs: ['-1'], expectedOutput: ['No Data'] },
    ],
  },
  {
    id: 'ch-03d',
    tier: 'Tier 3: Iteration',
    title: 'Doubling Savings Goal',
    topic: '8.1.4(c)(d) Pre-Condition WHILE Growth Loop',
    scenario: `Write a program that:
1. Asks the user to input a starting balance and then a target balance (both REAL).
2. Uses a WHILE loop to count how many years it takes to reach or pass the target, if the balance doubles every year. If the starting balance has already reached the target, the answer is 0 years.
3. Uses ROUND() to round the final balance to 2 decimal places.
4. Outputs the number of years on line 1 and the final balance on line 2 (numbers only).

Example
Input:
100
500
Output:
3
800`,
    ioFormat: {
      input: 'Line 1: Balance (REAL)\nLine 2: Target (REAL)',
      output: 'Line 1: Years (INTEGER)\nLine 2: Final Balance (REAL, 2 d.p.)',
    },
    constraints: [
      { label: 'Must use a WHILE...DO...ENDWHILE loop', check: 'hasNode', target: 'While' },
      { label: 'Must use ROUND()', check: 'hasBuiltin', target: 'ROUND' },
    ],
    examinerTip:
      'Because a WHILE loop checks its condition BEFORE running the body, if Balance is already >= Target, the loop runs 0 times and outputs 0 years!',
    conceptGuide: {
      explanation:
        'Use WHILE...DO...ENDWHILE when the number of iterations is unknown in advance and might even be zero (for instance, if the starting value already meets the target).',
      syntaxExample: `DECLARE Amount : REAL
DECLARE Steps : INTEGER

Amount <- 10.0
Steps <- 0
WHILE Amount < 100.0 DO
  Amount <- Amount * 2
  Steps <- Steps + 1
ENDWHILE
OUTPUT Steps`,
    },
    starterCode: `// Doubling Savings Goal (WHILE Loop)
DECLARE Balance : REAL
DECLARE Target : REAL
DECLARE Years : INTEGER

INPUT Balance
INPUT Target
Years <- 0

// Write your WHILE loop below

`,
    referenceSolution: `DECLARE Balance : REAL
DECLARE Target : REAL
DECLARE Years : INTEGER

INPUT Balance
INPUT Target
Years <- 0

WHILE Balance < Target DO
  Balance <- Balance * 2
  Years <- Years + 1
ENDWHILE

OUTPUT Years
OUTPUT ROUND(Balance, 2)`,
    testCases: [
      { name: 'Normal (100 to 500)', category: 'Normal', inputs: ['100', '500'], expectedOutput: ['3', '800'] },
      { name: 'Exact match (25 to 100)', category: 'Boundary', inputs: ['25', '100'], expectedOutput: ['2', '100'] },
      { name: 'Already at target (500, 500)', category: 'Boundary', inputs: ['500', '500'], expectedOutput: ['0', '500'] },
      { name: 'Decimal balance (1.5 to 10)', category: 'Normal', inputs: ['1.5', '10'], expectedOutput: ['3', '12'] },
    ],
  },

  // ==========================================
  // TIER 4: STRINGS & ARRAYS (3 Challenges)
  // ==========================================
  {
    id: 'ch-08',
    tier: 'Tier 4: Strings & Arrays',
    title: 'Username Generator',
    topic: '8.1.4(e) String Manipulation (1-Based SUBSTRING)',
    scenario: `Write a program that:
1. Asks the user to input their first name and then their last name (both STRING).
2. Uses SUBSTRING(), UCASE() and LCASE() to create a username: the first letter of the first name in upper case, followed by the first 3 letters of the last name in lower case. If the last name has fewer than 3 letters, use all of it.
3. Outputs the username on line 1.
4. Uses LENGTH() to output the number of characters in the username on line 2 (number only).

Example
Input:
Alice
Smith
Output:
Asmi
4`,
    ioFormat: {
      input: 'Line 1: FirstName (STRING)\nLine 2: LastName (STRING)',
      output: 'Line 1: Username (e.g., "Asmi")\nLine 2: Length of Username (INTEGER)',
    },
    constraints: [
      { label: 'Must use SUBSTRING()', check: 'hasBuiltin', target: 'SUBSTRING' },
      { label: 'Must use UCASE() and LCASE()', check: 'hasBuiltin', target: 'UCASE' },
      { label: 'Must use LENGTH()', check: 'hasBuiltin', target: 'LENGTH' },
    ],
    examinerTip:
      'In Cambridge 0478, SUBSTRING(Str, 1, 3) starts at position 1 (NOT 0!) and extracts 3 characters. You can join strings with + or &.',
    conceptGuide: {
      explanation:
        'Cambridge string positions are 1-based: character 1 is the first character. SUBSTRING(Str, Start, Count) extracts Count characters starting at Start. UCASE/LCASE change case, LENGTH returns character count, and + or & joins strings.',
      syntaxExample: `DECLARE Word : STRING
DECLARE Code : STRING

Word <- "Cambridge"
Code <- UCASE(SUBSTRING(Word, 1, 3)) + LCASE(SUBSTRING(Word, 4, 2))
OUTPUT Code          // "CAMbr"
OUTPUT LENGTH(Code)  // 5`,
    },
    starterCode: `// Username Generator
DECLARE FirstName : STRING
DECLARE LastName : STRING

INPUT FirstName
INPUT LastName

// Declare any working variable(s), build Username using UCASE, LCASE, SUBSTRING, and output with LENGTH

`,
    referenceSolution: `DECLARE FirstName : STRING
DECLARE LastName : STRING
DECLARE Username : STRING

INPUT FirstName
INPUT LastName
Username <- UCASE(SUBSTRING(FirstName, 1, 1)) + LCASE(SUBSTRING(LastName, 1, 3))
OUTPUT Username
OUTPUT LENGTH(Username)`,
    testCases: [
      { name: 'Normal (Alice Smith)', category: 'Normal', inputs: ['Alice', 'Smith'], expectedOutput: ['Asmi', '4'] },
      { name: 'Lowercase input (ben JONES)', category: 'Normal', inputs: ['ben', 'JONES'], expectedOutput: ['Bjon', '4'] },
      { name: 'Short surname (Li Wu)', category: 'Boundary', inputs: ['Li', 'Wu'], expectedOutput: ['Lwu', '3'] },
      { name: 'Single-letter surname (Sam O)', category: 'Boundary', inputs: ['Sam', 'O'], expectedOutput: ['So', '2'] },
    ],
  },
  {
    id: 'ch-09',
    tier: 'Tier 4: Strings & Arrays',
    title: '1D Array & Linear Search',
    topic: '8.2 & 7.4 1-Based Array Linear Search',
    scenario: `Write a program that:
1. Asks the user to input 5 names (STRING) and stores them in the array Names.
2. Asks the user to input the name to search for (STRING).
3. Uses a FOR loop to carry out a linear search of the array for that name.
4. Outputs the position of the name in the array, from 1 to 5 (number only), or exactly "Not Found" if it is not there.

Example
Input:
Ali
Bea
Chen
Dan
Eva
Chen
Output:
3`,
    ioFormat: {
      input: 'Lines 1–5: 5 student names\nLine 6: Target name to search',
      output: 'Line 1: 1-based index (1–5) or "Not Found"',
    },
    constraints: [
      { label: 'Must declare a 1D ARRAY', check: 'hasArrayDim', target: 1 },
      { label: 'Must use a loop for searching', check: 'hasNode', target: 'For' },
    ],
    examinerTip:
      'Use a BOOLEAN flag Found <- FALSE and an INTEGER Pos <- 0. Remember: accessing Names[0] on ARRAY[1:5] will trigger an IndexOutOfBounds error!',
    conceptGuide: {
      explanation:
        '1D arrays are declared with explicit 1-based bounds: ARRAY[1:5] OF STRING. A linear search scans from 1 to 5 using a BOOLEAN flag (Found <- FALSE) and records the matching index when found.',
      syntaxExample: `DECLARE Items : ARRAY[1:3] OF STRING
DECLARE Found : BOOLEAN
DECLARE i : INTEGER

Found <- FALSE
FOR i <- 1 TO 3
  IF Items[i] = "Pen"
    THEN
      Found <- TRUE
  ENDIF
NEXT i`,
    },
    starterCode: `// 1D Array & Linear Search
DECLARE Names : ARRAY[1:5] OF STRING
DECLARE Target : STRING

// Declare your loop counter and search variables (e.g. Found, Pos)
// Input 5 names into Names[1..5], input Target, then implement Linear Search

`,
    referenceSolution: `DECLARE Names : ARRAY[1:5] OF STRING
DECLARE Target : STRING
DECLARE i : INTEGER
DECLARE Found : BOOLEAN
DECLARE Pos : INTEGER

FOR i <- 1 TO 5
  INPUT Names[i]
NEXT i
INPUT Target

Found <- FALSE
Pos <- 0
FOR i <- 1 TO 5
  IF Names[i] = Target AND NOT Found
    THEN
      Found <- TRUE
      Pos <- i
  ENDIF
NEXT i

IF Found
  THEN
    OUTPUT Pos
  ELSE
    OUTPUT "Not Found"
ENDIF`,
    testCases: [
      { name: 'Found in middle (index 3)', category: 'Normal', inputs: ['Ali', 'Bea', 'Chen', 'Dan', 'Eva', 'Chen'], expectedOutput: ['3'] },
      { name: 'Found at first index (boundary)', category: 'Boundary', inputs: ['Ali', 'Bea', 'Chen', 'Dan', 'Eva', 'Ali'], expectedOutput: ['1'] },
      { name: 'Found at last index (boundary)', category: 'Boundary', inputs: ['Ali', 'Bea', 'Chen', 'Dan', 'Eva', 'Eva'], expectedOutput: ['5'] },
      { name: 'Not in array (erroneous)', category: 'Erroneous', inputs: ['Ali', 'Bea', 'Chen', 'Dan', 'Eva', 'Zara'], expectedOutput: ['Not Found'] },
    ],
  },
  {
    id: 'ch-10',
    tier: 'Tier 4: Strings & Arrays',
    title: '1D Array Min, Max & Average',
    topic: '7.4 Standard Methods of Solution',
    scenario: `Write a program that:
1. Asks the user to input 5 scores (INTEGER) and stores them in the array Scores.
2. Finds the highest score, the lowest score and the average score (total of the scores ÷ number of scores).
3. Uses ROUND() to round the average to 1 decimal place.
4. Outputs the highest on line 1, the lowest on line 2 and the average on line 3 (numbers only).

Example
Input:
10
9
8
7
5
Output:
10
5
7.8`,
    ioFormat: {
      input: 'Lines 1–5: 5 INTEGER scores',
      output: 'Line 1: Highest\nLine 2: Lowest\nLine 3: Average (1 d.p.)',
    },
    constraints: [
      { label: 'Must declare a 1D ARRAY', check: 'hasArrayDim', target: 1 },
      { label: 'Must use ROUND()', check: 'hasBuiltin', target: 'ROUND' },
    ],
    examinerTip:
      'Initialize Highest <- Scores[1] and Lowest <- Scores[1] (NOT 0!) so your algorithm works even when all scores are negative or all above 0.',
    conceptGuide: {
      explanation:
        'To find the highest and lowest values in an array safely (even for negative numbers), initialise both Highest and Lowest to the first element (Scores[1]) rather than 0, then compare each element in a loop.',
      syntaxExample: `Highest <- Data[1]
Lowest <- Data[1]
FOR i <- 1 TO 5
  IF Data[i] > Highest
    THEN
      Highest <- Data[i]
  ENDIF
  IF Data[i] < Lowest
    THEN
      Lowest <- Data[i]
  ENDIF
NEXT i`,
    },
    starterCode: `// Highest, Lowest & Average Score
DECLARE Scores : ARRAY[1:5] OF INTEGER

// Declare your loop counter and tracking variables (Highest, Lowest, Total)
// Input 5 scores into Scores[1..5], then output Highest, Lowest, and Average (1 d.p.)

`,
    referenceSolution: `DECLARE Scores : ARRAY[1:5] OF INTEGER
DECLARE i : INTEGER
DECLARE Highest : INTEGER
DECLARE Lowest : INTEGER
DECLARE Total : INTEGER

FOR i <- 1 TO 5
  INPUT Scores[i]
NEXT i

Highest <- Scores[1]
Lowest <- Scores[1]
Total <- 0

FOR i <- 1 TO 5
  IF Scores[i] > Highest
    THEN
      Highest <- Scores[i]
  ENDIF
  IF Scores[i] < Lowest
    THEN
      Lowest <- Scores[i]
  ENDIF
  Total <- Total + Scores[i]
NEXT i

OUTPUT Highest
OUTPUT Lowest
OUTPUT ROUND(Total / 5, 1)`,
    testCases: [
      { name: 'Normal scores', category: 'Normal', inputs: ['60', '85', '70', '90', '55'], expectedOutput: ['90', '55', '72'] },
      { name: 'All equal (boundary)', category: 'Boundary', inputs: ['50', '50', '50', '50', '50'], expectedOutput: ['50', '50', '50'] },
      { name: 'Descending with decimal avg', category: 'Normal', inputs: ['10', '9', '8', '7', '5'], expectedOutput: ['10', '5', '7.8'] },
      { name: 'Negative temperatures (edge)', category: 'Erroneous', inputs: ['-5', '-12', '-3', '-8', '-2'], expectedOutput: ['-2', '-12', '-6'] },
    ],
  },

  // ==========================================
  // TIER 5: ADVANCED (6 Challenges)
  // ==========================================
  {
    id: 'ch-11',
    tier: 'Tier 5: Advanced',
    title: '2D Array Grid Counter',
    topic: '8.2 Two-Dimensional Arrays & Nested Loops',
    scenario: `Write a program that:
1. Fills the 4 by 4 array Grid with the character '.' and then places an 'X' in each cell on the diagonal from top left to bottom right.
2. Asks the user to input a character to search for (CHAR).
3. Uses nested FOR loops to count how many times that character appears in the grid. Upper and lower case letters are different.
4. Outputs the count (number only).

Example
Input:
X
Output:
4`,
    ioFormat: {
      input: 'Line 1: Target (CHAR)',
      output: 'Line 1: Count of occurrences (INTEGER)',
    },
    constraints: [
      { label: 'Must declare a 2D ARRAY[1:4, 1:4]', check: 'hasArrayDim', target: 2 },
      { label: 'Must use FOR loops', check: 'hasNode', target: 'For' },
    ],
    examinerTip:
      'Access 2D array cells using a comma inside single brackets: Grid[Row, Col], NOT Grid[Row][Col].',
    conceptGuide: {
      explanation:
        'A 2D array uses comma-separated bounds and indices: ARRAY[1:4, 1:4] OF CHAR and Grid[Row, Col]. Use nested FOR loops (outer loop for Row, inner loop for Col) to visit every cell.',
      syntaxExample: `DECLARE Board : ARRAY[1:3, 1:3] OF CHAR
DECLARE r : INTEGER
DECLARE c : INTEGER

FOR r <- 1 TO 3
  FOR c <- 1 TO 3
    Board[r, c] <- '-'
  NEXT c
NEXT r`,
    },
    starterCode: `// 2D Array Grid Counter (1:4, 1:4)
DECLARE Grid : ARRAY[1:4, 1:4] OF CHAR
DECLARE Target : CHAR

// Declare your Row, Col, and Count variables
// 1. Initialize Grid with '.' and put 'X' on main diagonal
// 2. INPUT Target and count occurrences

`,
    referenceSolution: `DECLARE Grid : ARRAY[1:4, 1:4] OF CHAR
DECLARE Row : INTEGER
DECLARE Col : INTEGER
DECLARE Target : CHAR
DECLARE Count : INTEGER

FOR Row <- 1 TO 4
  FOR Col <- 1 TO 4
    IF Row = Col
      THEN
        Grid[Row, Col] <- 'X'
      ELSE
        Grid[Row, Col] <- '.'
    ENDIF
  NEXT Col
NEXT Row

INPUT Target
Count <- 0
FOR Row <- 1 TO 4
  FOR Col <- 1 TO 4
    IF Grid[Row, Col] = Target
      THEN
        Count <- Count + 1
    ENDIF
  NEXT Col
NEXT Row
OUTPUT Count`,
    testCases: [
      { name: 'Count diagonal X', category: 'Normal', inputs: ['X'], expectedOutput: ['4'] },
      { name: 'Count background dots', category: 'Normal', inputs: ['.'], expectedOutput: ['12'] },
      { name: 'Absent character O (boundary)', category: 'Boundary', inputs: ['O'], expectedOutput: ['0'] },
      { name: 'Lowercase x (case sensitive)', category: 'Erroneous', inputs: ['x'], expectedOutput: ['0'] },
    ],
  },
  {
    id: 'ch-12',
    tier: 'Tier 5: Advanced',
    title: 'User-Defined Function (IsEven)',
    topic: '8.1.6 Defining & Calling Functions',
    scenario: `Write a function and program that:
1. Defines a function IsEven that takes a whole number (INTEGER) and returns TRUE if it is even (divides exactly by 2) or FALSE if it is odd.
2. Asks the user to input a limit (INTEGER).
3. Uses a FOR loop and the function IsEven to output every even number from 1 up to and including the limit, one per line (numbers only).
4. Outputs only "None" if there are no even numbers to output.

Example
Input:
6
Output:
2
4
6`,
    ioFormat: {
      input: 'Line 1: Limit (INTEGER)',
      output: 'All even integers from 1 to Limit (one per line), or "None"',
    },
    constraints: [
      { label: 'Must define FUNCTION IsEven', check: 'hasFunction', target: 'IsEven' },
      { label: 'Must use RETURN inside function', check: 'hasNode', target: 'Return' },
      { label: 'Must use a FOR loop', check: 'hasNode', target: 'For' },
    ],
    examinerTip:
      'Define functions at the top of your program. Never use CALL with a FUNCTION — call it directly in an expression like IF IsEven(i) = TRUE THEN.',
    conceptGuide: {
      explanation:
        'A FUNCTION returns a value of a declared type via RETURN and is called directly inside an expression (never with CALL). Parameters in IGCSE 0478 are declared as Name : DATATYPE and passed by value.',
      syntaxExample: `FUNCTION Double(X : INTEGER) RETURNS INTEGER
  RETURN X * 2
ENDFUNCTION

DECLARE Result : INTEGER
Result <- Double(7)
OUTPUT Result`,
    },
    starterCode: `// FUNCTION IsEven
FUNCTION IsEven(Num : INTEGER) RETURNS BOOLEAN
  // Return TRUE if Num is even, FALSE otherwise
ENDFUNCTION

DECLARE Limit : INTEGER

INPUT Limit

// Declare your loop counter, loop 1 TO Limit, and output even numbers (or "None" if Limit < 2)

`,
    referenceSolution: `FUNCTION IsEven(Num : INTEGER) RETURNS BOOLEAN
  IF MOD(Num, 2) = 0
    THEN
      RETURN TRUE
    ELSE
      RETURN FALSE
  ENDIF
ENDFUNCTION

DECLARE Limit : INTEGER
DECLARE i : INTEGER

INPUT Limit
IF Limit < 2
  THEN
    OUTPUT "None"
  ELSE
    FOR i <- 1 TO Limit
      IF IsEven(i) = TRUE
        THEN
          OUTPUT i
      ENDIF
    NEXT i
ENDIF`,
    testCases: [
      { name: 'Normal (Limit = 6)', category: 'Normal', inputs: ['6'], expectedOutput: ['2', '4', '6'] },
      { name: 'Odd limit (Limit = 7)', category: 'Normal', inputs: ['7'], expectedOutput: ['2', '4', '6'] },
      { name: 'Boundary (Limit = 2)', category: 'Boundary', inputs: ['2'], expectedOutput: ['2'] },
      { name: 'No evens (Limit = 1)', category: 'Erroneous', inputs: ['1'], expectedOutput: ['None'] },
    ],
  },
  {
    id: 'ch-13',
    tier: 'Tier 5: Advanced',
    title: 'Procedures & CALL',
    topic: '8.1.6 Defining & Calling Procedures',
    scenario: `Write a procedure and program that:
1. Defines a procedure DisplayLine that takes an item name (STRING), a quantity (INTEGER) and the price of one item (REAL).
2. Inside the procedure, calculates the total cost (quantity × price of one item), uses ROUND() to round it to 2 decimal places, and outputs the item name, a colon, a space and the total cost on one line.
3. Asks the user to input the name, quantity and price of the first item, and then the same for the second item.
4. After all 6 inputs, uses CALL to run DisplayLine once for each item.

Example
Input:
Pen
3
1.5
Book
2
4.25
Output:
Pen: 4.5
Book: 8.5`,
    ioFormat: {
      input: 'Lines 1–3: Item1 (STRING), Qty1 (INTEGER), Price1 (REAL)\nLines 4–6: Item2 (STRING), Qty2 (INTEGER), Price2 (REAL)',
      output: 'Line 1: <Item1>: <Total1>\nLine 2: <Item2>: <Total2>',
    },
    constraints: [
      { label: 'Must define PROCEDURE DisplayLine', check: 'hasProcedure', target: 'DisplayLine' },
      { label: 'Must invoke DisplayLine using CALL', check: 'hasNode', target: 'CallStmt' },
      { label: 'Must use ROUND()', check: 'hasBuiltin', target: 'ROUND' },
    ],
    examinerTip:
      'Unlike a FUNCTION, a PROCEDURE does not return a value and must be invoked on its own line with CALL DisplayLine(Item1, Qty1, Price1).',
    conceptGuide: {
      explanation:
        'A PROCEDURE groups reusable statements under a name and accepts parameters by value (Param : DATATYPE). Invoke a procedure using CALL followed by its name and arguments.',
      syntaxExample: `PROCEDURE ShowScore(Player : STRING, Points : INTEGER)
  OUTPUT Player, ": ", Points
ENDPROCEDURE

CALL ShowScore("Maya", 42)`,
    },
    starterCode: `// PROCEDURE DisplayLine
PROCEDURE DisplayLine(Item : STRING, Qty : INTEGER, UnitPrice : REAL)
  // Calculate total, round to 2 d.p., and output Item, ": ", Total
ENDPROCEDURE

DECLARE Item1 : STRING
DECLARE Qty1 : INTEGER
DECLARE Price1 : REAL
DECLARE Item2 : STRING
DECLARE Qty2 : INTEGER
DECLARE Price2 : REAL

// Input both items and CALL DisplayLine twice

`,
    referenceSolution: `PROCEDURE DisplayLine(Item : STRING, Qty : INTEGER, UnitPrice : REAL)
  DECLARE Total : REAL
  Total <- ROUND(Qty * UnitPrice, 2)
  OUTPUT Item, ": ", Total
ENDPROCEDURE

DECLARE Item1 : STRING
DECLARE Qty1 : INTEGER
DECLARE Price1 : REAL
DECLARE Item2 : STRING
DECLARE Qty2 : INTEGER
DECLARE Price2 : REAL

INPUT Item1
INPUT Qty1
INPUT Price1
INPUT Item2
INPUT Qty2
INPUT Price2

CALL DisplayLine(Item1, Qty1, Price1)
CALL DisplayLine(Item2, Qty2, Price2)`,
    testCases: [
      { name: 'Normal two items', category: 'Normal', inputs: ['Pen', '3', '1.5', 'Book', '2', '4.25'], expectedOutput: ['Pen: 4.5', 'Book: 8.5'] },
      { name: 'Rounding to 2 d.p.', category: 'Normal', inputs: ['Apple', '3', '0.335', 'Juice', '1', '2.99'], expectedOutput: ['Apple: 1.01', 'Juice: 2.99'] },
      { name: 'Zero quantity (boundary)', category: 'Boundary', inputs: ['Eraser', '0', '0.75', 'Ruler', '1', '1.2'], expectedOutput: ['Eraser: 0', 'Ruler: 1.2'] },
      { name: 'Whole dollar prices (boundary)', category: 'Boundary', inputs: ['Bag', '1', '25', 'Cap', '4', '10'], expectedOutput: ['Bag: 25', 'Cap: 40'] },
    ],
  },
  {
    id: 'ch-14',
    tier: 'Tier 5: Advanced',
    title: 'Length & Presence Validation',
    topic: '7.5 Validation Checks',
    scenario: `Write a program that:
1. Uses a REPEAT...UNTIL loop to input a password (STRING) until it is at least 8 characters long. Do not output a message asking for the password.
2. After each rejected password, outputs exactly "Missing" if nothing was entered (the user just presses Enter) or "Too Short" if it has fewer than 8 characters. Use LENGTH() to check this.
3. Counts how many passwords were rejected.
4. Outputs "Accepted" once the password is valid, then the number of rejected passwords on the next line (number only).

Example
Input:
1234567
12345678
Output:
Too Short
Accepted
1`,
    ioFormat: {
      input: 'One or more STRING password attempts until valid (length >= 8)',
      output: 'Any "Missing" / "Too Short" rejection messages, then "Accepted", then Rejected count (INTEGER)',
    },
    constraints: [
      { label: 'Must use a REPEAT...UNTIL loop', check: 'hasNode', target: 'Repeat' },
      { label: 'Must use LENGTH()', check: 'hasBuiltin', target: 'LENGTH' },
    ],
    examinerTip:
      'Check Password = "" BEFORE checking LENGTH(Password) < 8 using IF...ELSE IF so an empty string outputs "Missing" rather than "Too Short".',
    conceptGuide: {
      explanation:
        'Presence checks test whether a string is empty (Str = "") and length checks use LENGTH(Str). Combining both inside a REPEAT...UNTIL loop ensures invalid inputs are rejected with clear feedback before continuing.',
      syntaxExample: `DECLARE Code : STRING
REPEAT
  INPUT Code
  IF Code = ""
    THEN
      OUTPUT "Missing"
    ELSE
      IF LENGTH(Code) < 4
        THEN
          OUTPUT "Too Short"
      ENDIF
  ENDIF
UNTIL Code <> "" AND LENGTH(Code) >= 4`,
    },
    starterCode: `// Length & Presence Validation
DECLARE Password : STRING

// Declare your rejection counter, validate Password with REPEAT...UNTIL,
// output "Missing" or "Too Short" on invalid attempts, then "Accepted" and Rejected count

`,
    referenceSolution: `DECLARE Password : STRING
DECLARE Rejected : INTEGER

Rejected <- 0
REPEAT
  INPUT Password
  IF Password = ""
    THEN
      OUTPUT "Missing"
      Rejected <- Rejected + 1
    ELSE
      IF LENGTH(Password) < 8
        THEN
          OUTPUT "Too Short"
          Rejected <- Rejected + 1
      ENDIF
  ENDIF
UNTIL Password <> "" AND LENGTH(Password) >= 8

OUTPUT "Accepted"
OUTPUT Rejected`,
    testCases: [
      { name: 'Valid on first attempt', category: 'Normal', inputs: ['Secure99'], expectedOutput: ['Accepted', '0'] },
      { name: 'Boundary 8-character password', category: 'Boundary', inputs: ['abcd1234'], expectedOutput: ['Accepted', '0'] },
      { name: 'Missing then too short then valid', category: 'Erroneous', inputs: ['', 'abc', 'StrongPass1'], expectedOutput: ['Missing', 'Too Short', 'Accepted', '2'] },
      { name: 'Boundary 7 chars rejected then 8 accepted', category: 'Boundary', inputs: ['1234567', '12345678'], expectedOutput: ['Too Short', 'Accepted', '1'] },
    ],
  },
  {
    id: 'ch-15',
    tier: 'Tier 5: Advanced',
    title: 'Optimised Bubble Sort',
    topic: '7.4 Standard Sorting Algorithm',
    scenario: `Write a program that:
1. Asks the user to input 5 whole numbers (INTEGER) and stores them in the array Nums.
2. Uses a bubble sort to put the numbers in ascending order, with a FOR loop for each pass.
3. Uses a WHILE loop to stop the sort early if a pass makes no swaps.
4. Outputs the 5 sorted numbers, one per line (numbers only).

Example
Input:
42
15
8
23
4
Output:
4
8
15
23
42`,
    ioFormat: {
      input: 'Lines 1–5: 5 INTEGER values',
      output: 'Lines 1–5: The 5 INTEGER values in ascending order',
    },
    constraints: [
      { label: 'Must declare a 1D ARRAY[1:5]', check: 'hasArrayDim', target: 1 },
      { label: 'Must use a WHILE loop for early exit', check: 'hasNode', target: 'While' },
      { label: 'Must use a FOR loop for each pass', check: 'hasNode', target: 'For' },
    ],
    examinerTip:
      'Set Swapped <- TRUE before the WHILE loop. At the start of each pass set Swapped <- FALSE, loop FOR i <- 1 TO Top - 1, swap using Temp if Nums[i] > Nums[i + 1] (setting Swapped <- TRUE), and decrement Top <- Top - 1.',
    conceptGuide: {
      explanation:
        'An optimised Bubble Sort uses a BOOLEAN flag (Swapped) and an outer WHILE loop so sorting stops as soon as a full pass completes with zero swaps, plus a shrinking upper bound (Top) since the largest element settles at the end of each pass.',
      syntaxExample: `Swapped <- TRUE
Top <- 5
WHILE Swapped = TRUE AND Top > 1 DO
  Swapped <- FALSE
  FOR i <- 1 TO Top - 1
    IF Arr[i] > Arr[i + 1]
      THEN
        Temp <- Arr[i]
        Arr[i] <- Arr[i + 1]
        Arr[i + 1] <- Temp
        Swapped <- TRUE
    ENDIF
  NEXT i
  Top <- Top - 1
ENDWHILE`,
    },
    starterCode: `// Optimised Bubble Sort (Ascending)
DECLARE Nums : ARRAY[1:5] OF INTEGER

// Declare your loop, swap, and BOOLEAN Swapped variables
// Input 5 integers into Nums[1..5], sort ascending, and output each value

`,
    referenceSolution: `DECLARE Nums : ARRAY[1:5] OF INTEGER
DECLARE i : INTEGER
DECLARE Top : INTEGER
DECLARE Temp : INTEGER
DECLARE Swapped : BOOLEAN

FOR i <- 1 TO 5
  INPUT Nums[i]
NEXT i

Swapped <- TRUE
Top <- 5
WHILE Swapped = TRUE AND Top > 1 DO
  Swapped <- FALSE
  FOR i <- 1 TO Top - 1
    IF Nums[i] > Nums[i + 1]
      THEN
        Temp <- Nums[i]
        Nums[i] <- Nums[i + 1]
        Nums[i + 1] <- Temp
        Swapped <- TRUE
    ENDIF
  NEXT i
  Top <- Top - 1
ENDWHILE

FOR i <- 1 TO 5
  OUTPUT Nums[i]
NEXT i`,
    testCases: [
      { name: 'Unsorted normal list', category: 'Normal', inputs: ['42', '15', '8', '23', '4'], expectedOutput: ['4', '8', '15', '23', '42'] },
      { name: 'Already sorted (early-exit boundary)', category: 'Boundary', inputs: ['1', '2', '3', '4', '5'], expectedOutput: ['1', '2', '3', '4', '5'] },
      { name: 'Reverse sorted (worst case)', category: 'Boundary', inputs: ['50', '40', '30', '20', '10'], expectedOutput: ['10', '20', '30', '40', '50'] },
      { name: 'Duplicates and negatives', category: 'Erroneous', inputs: ['5', '-3', '5', '0', '-3'], expectedOutput: ['-3', '-3', '0', '5', '5'] },
    ],
  },
  {
    id: 'ch-16',
    tier: 'Tier 5: Advanced',
    title: 'Sequential File Filter (EOF)',
    topic: '8.3 File Handling',
    scenario: `Write a program that:
1. Asks the user to input 4 exam marks (INTEGER), writes each one to the file "Marks.txt", then closes the file.
2. Uses a WHILE loop and EOF() to read every mark back from "Marks.txt".
3. Writes each mark of 50 or more to the file "Passed.txt" and counts how many there are.
4. Closes both files, then outputs the count (number only).

Example
Input:
72
38
65
49
Output:
2`,
    ioFormat: {
      input: 'Lines 1–4: 4 INTEGER exam marks',
      output: 'Line 1: Count of marks >= 50 (INTEGER)',
    },
    constraints: [
      { label: 'Must use a WHILE loop', check: 'hasNode', target: 'While' },
      { label: 'Must use EOF() to detect end of file', check: 'hasBuiltin', target: 'EOF' },
    ],
    examinerTip:
      'Always CLOSEFILE "Marks.txt" after writing before reopening it FOR READ. Use WHILE NOT EOF("Marks.txt") DO to read every line safely until the end of the file.',
    conceptGuide: {
      explanation:
        'Cambridge 0478 file handling uses OPENFILE "<name>" FOR WRITE/READ, WRITEFILE, READFILE, CLOSEFILE, and EOF("<name>"). EOF() returns TRUE once all lines have been read.',
      syntaxExample: `OPENFILE "Log.txt" FOR WRITE
WRITEFILE "Log.txt", 75
CLOSEFILE "Log.txt"

OPENFILE "Log.txt" FOR READ
WHILE NOT EOF("Log.txt") DO
  READFILE "Log.txt", Value
  OUTPUT Value
ENDWHILE
CLOSEFILE "Log.txt"`,
    },
    starterCode: `// Sequential File Filter with EOF()
DECLARE Mark : INTEGER

// Declare your loop counter and passing count
// 1. Input 4 marks and write them to "Marks.txt", then close it
// 2. Reopen "Marks.txt" FOR READ and "Passed.txt" FOR WRITE
// 3. Loop WHILE NOT EOF("Marks.txt") DO, copy marks >= 50 to "Passed.txt", close both, and output count

`,
    referenceSolution: `DECLARE Mark : INTEGER
DECLARE i : INTEGER
DECLARE PassCount : INTEGER

OPENFILE "Marks.txt" FOR WRITE
FOR i <- 1 TO 4
  INPUT Mark
  WRITEFILE "Marks.txt", Mark
NEXT i
CLOSEFILE "Marks.txt"

PassCount <- 0
OPENFILE "Marks.txt" FOR READ
OPENFILE "Passed.txt" FOR WRITE
WHILE NOT EOF("Marks.txt") DO
  READFILE "Marks.txt", Mark
  IF Mark >= 50
    THEN
      WRITEFILE "Passed.txt", Mark
      PassCount <- PassCount + 1
  ENDIF
ENDWHILE
CLOSEFILE "Marks.txt"
CLOSEFILE "Passed.txt"

OUTPUT PassCount`,
    testCases: [
      { name: 'Mixed pass and fail marks', category: 'Normal', inputs: ['72', '38', '65', '49'], expectedOutput: ['2'] },
      { name: 'Boundary pass mark (50)', category: 'Boundary', inputs: ['50', '49', '50', '51'], expectedOutput: ['3'] },
      { name: 'All passing (100%)', category: 'Boundary', inputs: ['80', '90', '55', '100'], expectedOutput: ['4'] },
      { name: 'Zero passing marks', category: 'Erroneous', inputs: ['0', '12', '35', '49'], expectedOutput: ['0'] },
    ],
  },
];

export const CHALLENGES = RAW_CHALLENGES.map((ch, idx) => ({
  ...ch,
  number: idx + 1,
}));
