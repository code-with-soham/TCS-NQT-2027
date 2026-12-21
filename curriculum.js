// Each line is a practice day. The two book references point at physical PDF pages.
const books={
 A:['Array Basic','Array Solution Basic'], E:['Array Easy Medium','Array Easy Medium Solution'],
 M:['Array Medium','Array Medium Solution'], S:['String Easy Medium','String Easy Medium Solution'],
 N:['TCS NQT Number Based Coding Questions'], T:['Previous Year Coding Questions'],
 Y:['TCS 2026 Solutions'], R:['Recursion','Recursion Solution'], G:['Graph'], D:['Dynamic Programming']
};
const schedule=`Input handling & arrays|A5,5 Min and max in an array|A1,1 Union of two arrays|0 18
Frequency maps & sets|T231 Sum of unique elements|T290 Replace elements with frequencies|2 17
Number systems & primes|A4,4 Check for a prime|T220 Prime digit sums|1 24
Strings & character counts|S1,1 Reverse a string|S5,15 Remove duplicate characters|4 16
Sorting & two pointers|E3,3 Move zeroes to the end|T214 Three-way sorting|8 20
Matrices & validation|E9 Hourglass sum|T270 Rotate a square matrix|10 25
Coding mock 01|T233 Shipping costs|T225 Rank the top K students|19 31
Subarrays & sliding windows|E6,11 Find a partition element|T235 Subarrays with a target sum|6 22
Digit logic & divisibility|T228 List Armstrong numbers|T259 Nearest divisible integer|3 27
Text parsing & formatting|S3,6 Extract and sum numbers|T296 Missing letters|14 29
Greedy choices & sorting|M4,13 Best time to trade|M6,18 Chocolate distribution|11 28
Binary search & rotation|T307 Search a sorted array|E5,8 Rotate an array|5 21
Recursion & subsets|R4,6 Binary strings without adjacent ones|R5,7 Generate subsets|12 34
Full mock 01|Y15 Parking charges|Y6 Custom pair sorting|2 16
Dynamic programming|D6 Minimum jump cost|T238 Count grid paths|9 30
Stacks & queues|R1,1 Reverse a stack|M10,26 Stock span|7 23
Hashing & string matching|S6,19 Isomorphic strings|T266 Sort unique words|13 24
Graphs & routes|G1 Breadth-first traversal|G17 Detect an undirected cycle|15 32
Advanced arrays|M2,5 Zero-sum triplets|M7,20 Trapping rain water|33 35
Full mock 02|Y18 Balloon weight limit|Y1 Repeated transactions|18 25
Mixed coding rehearsal|T252 Match pairs of shoes|T211 Majority elements|26 19
Final timed pair|T279 Product price difference|T242 Sales by item|4 31
Core revision|E2,2 Find the missing number|A2,2 Sum of a series|0 20
Input speed & accuracy|A2,2 Binary string operations|E1,1 Sorted and rotated arrays|1 17
Hashing under pressure|E7 Frequency reconstruction|E6,10 Count distinct shared elements|8 22
Prime factors & ranges|N35 Prime factorisation|N58 Sum of two primes|2 29
String construction|S8,31 Alternate two strings|T261 Transform a string|24 27
Full mock 03|T250 Maximum product of three|M9,24 Minimum platforms|10 16
Matrix drills|M3,11 Rotate a matrix|D50 Unique paths|6 28
Simulation & conditions|T223 Fizz Buzz|E8 Rat colony simulation|3 18
Optimising intervals|M8,22 Kth smallest element|E7 Maximise frequency|14 31
Number theory|N42 Greatest common divisor|N53 Add fractions|4 25
Character algorithms|S4,13 Largest odd prefix|S9,34 Count even substrings|22 35
Greedy optimisation|M1,2 Count record highs|D40 Multiple stock trades|32 19
Full mock 04|T268 Toggle binary digits|T247 Distinct subarray ORs|11 20
Backtracking|R7,9 Word search|Y12 Soldier sequences|5 30
DP on subsets|D14 Subset sum|T299 Truck capacity|34 21
Counting & combinations|D17 Coin change|D24 Target sum|12 24
Routes & cycle detection|G5 Depth-first traversal|G23 Directed cycles|15 33
Full mock 05|T294 Reverse signed numbers|T280 Reorder using a key|2 31
Advanced string practice|T286 Extract numbers|D36 Edit distance|0 16
Speed & precision|E1,2 Deduplicate a sorted array|E3,4 Sort three colours|4 18
Final full mock|T256 Student records|M3,9 Partition equally|10 28
Mistake review|T292 Swap letter case|T284 Factorial digit sums|17 25
Final warm-up|N24 Reverse digits|E8 Minimum comparisons|24 19`.split('\n').map(line=>line.split('|'));

// Original tasks. The second example is held back for an output check.
const challenges=`Parcel weight scanner|A warehouse sends one line of 1 to 100000 integer weights separated by spaces, with no count. Each must be between 1 and 10000 inclusive. Print the total and the number of weights strictly above the average, separated by one space. If any weight is invalid, print INVALID.|4 8 6 10|28 2|1 0 9|INVALID|Read until EOF. Compare weight times count with the total using long long. Also test equal weights.
Election desk|Read an integer n and then n single-word names. Print the most frequent name and its count. Break ties alphabetically, using case-sensitive order.|5~Ria Dev Dev Ria Sam|Dev 2|3~Z Z A|Z 2|An ordered map makes a strict greater-than update enough.
Prime station bonus|A line holds up to 100000 nonnegative ticket values, each at most one million. Add only those at prime zero-based indices. Print 0 if there are none.|10 20 30 40 50 60|130|9 8|0|Sieve the indices, starting at 2. Use a 64-bit total.
Gate log cleanup|A turnstile repeats letters in its log. Replace each consecutive run of identical letters by one copy, preserving case. Read one nonempty word and print the compressed word.|AAABBAAC|ABAC|aAAabb|aAab|Compare each letter to the last one kept.
Priority dispatch|Read n, then n lines of priority and duration. Print the pairs one per line, higher priority first. When priorities match, use shorter duration first.|3~2 5~3 9~2 1|3 9~2 1~2 5|2~1 8~1 3|1 3~1 8|Write a comparator that returns false on identical pairs.
Thermal grid|Read rows and columns, then a rectangular grid of integer temperatures. Print the 1-based row number with the smallest sum and that sum. Choose the earliest row on ties.|2 3~9 2 4~3 1 0|2 4|2 2~-2 1~0 -1|1 -1|Start with the first row as your candidate, even for negative totals.
Parking receipt|Read an integer duration in hours. For 1 to 24 hours charge 60 per hour for the first two, 40 per hour for the next three and 20 per hour after that. Print the total or INVALID outside that range.|7|280|2|120|Apply each rate only to the hours inside that slab.
Peak traffic|Read n and k, then n signed changes in traffic. Print the maximum sum of exactly k consecutive changes. Assume 1 ≤ k ≤ n ≤ 100000.|6 3~1 -3 7 2 4 0|13|3 2~-8 -2 -3|-5|Slide by adding the incoming value and removing the outgoing one. Initialise with a real window.
Ticket checksum|Read a digit string of up to 100000 characters. Print YES if the represented number is divisible by 9 and NO otherwise. Leading zeroes are valid.|0009126|YES|103|NO|Keep a running remainder using digit values.
Invoice reader|Read one text line with letters, spaces and digits. Every maximal run of digits represents a nonnegative cost. Print their total or 0 if there are no costs. The total fits in 64 bits.|A12 B003C7|22|Box9x11|20|Flush the accumulated number when a run ends and after the last character.
Rescue cabin|Read n and a weight limit, then n positive weights. Each is within the limit. At most two people can travel per trip. Print the minimum number of trips.|5 10~6 3 4 7 5|3|3 8~5 5 5|3|Pair the heaviest remaining passenger with the lightest if feasible.
Shelf lookup|Read n and target, then n sorted integer shelf IDs. Print the zero-based first and last index of the target or -1 -1 if absent. Use logarithmic search after reading.|6 5~1 3 5 5 5 9|2 4|2 3~1 2|-1 -1|Use lower_bound and upper_bound. Check before dereferencing.
Meal vouchers|Read n and target, then n positive voucher values. Count subsets that add to the target, treating positions as distinct. n ≤ 20. Include the empty subset for target 0.|4 5~1 2 3 5|2|3 3~1 1 2|2|At each position, recurse with and without it. Stop when the remaining total is negative.
Membership calculator|Read a positive number of months. A one-month pass costs 500, three months cost 1300, and twelve months cost 4500. Buy exactly that duration at minimum cost. Print the amount.|16|6300|11|4900|A longer bundle is always cheaper here than equivalent shorter passes.
Safe steps|A robot starts at 0 and moves forward by 1 or 2. Read n and a blocked step b, with 1 ≤ b ≤ n ≤ 50. Print the number of ways to reach n without landing on b.|5 3|2|4 4|0|Set ways[0] to one and skip the blocked step. Use 64 bits.
Bracket audit|Read a string containing only round and square brackets. Print VALID for balanced, correctly nested brackets and INVALID otherwise.|([][])|VALID|([)]|INVALID|Check the top before popping. An empty stack at the end is necessary.
First unique badge|A line contains a nonempty lowercase string of badges. Print the first letter occurring exactly once or NONE.|swiss|w|aabb|NONE|Count in one pass and scan in original order in another.
Metro hops|Read n, m and m directed edges u v between stations numbered 1 to n. Print the fewest edges from 1 to n, or -1 if unreachable. All rides have unit cost.|4 4~1 2~2 3~1 3~3 4|2|3 2~2 1~2 3|-1|Use a queue with distances initially set to -1.
Target ledger|Read n and K followed by n signed integers. Print how many nonempty contiguous segments sum to K. n ≤ 100000. Use 64-bit sums and counts.|5 3~1 2 3 -3 3|5|3 0~0 0 0|6|Store frequencies of prefix sums. Seed zero once, query sum minus K before inserting.
Payment alerts|Read n, then n records of account ID and timestamp in seconds, globally sorted by time. Count records that occur within 60 seconds inclusive of the previous record for the same account.|4~A 0~B 2~A 60~A 121|1|3~B 0~B 0~B 60|2|Keep the most recent time by account. Distinguish an unseen ID from time zero.
Pairing gloves|Read n and then n tokens such as 8L or 12R denoting size followed by side. Count matching left-right pairs of equal size. Each glove can be used once.|6~8L 8R 8L 9R 9L 9R|2|3~10R 10R 10L|1|Group counts by size and take the smaller side count.
Delivery ranges|Read n q, n integer daily totals, then q inclusive 1-based ranges L R. Print the sum per range on its own line. n and q are at most 100000.|4 2~1 2 4 8~2 3~1 4|6~15|1 1~-2~1 1|-2|Build a prefix array with a leading zero. Subtract prefix[L-1].
Sensor input retest|Read one line in the form [4, -1, 2] containing at least one integer. Ignore brackets, commas and extra spaces. Print the minimum, maximum and sum separated by spaces.|[4, -1, 2]|-1 4 5|[0]|0 0 0|Replace delimiters with spaces and parse using stringstream.`.split('\n').map(row=>row.split('|').map(s=>s.replaceAll('~','\n')));
// Index, priority and grouping follow the topic tracker screenshots.
// One short diagnostic per topic. Additional repetitions come from the study materials.
const topics=`Simplification|48 ÷ 6 × 3 − 5² + 7|6|Multiply and divide left to right. Then compute 24 − 25 + 7.
Number system|Find the smallest positive integer divisible by both 12 and 18.|36|Use the highest prime powers, 4 × 9.
Percentages|A price rises 20% then falls 20%. What is the net decrease in percent?|4|100 becomes 120, then 96.
Simple & compound interest|Find the difference between annual compound and simple interest on 5000 at 10% for two years.|50|Only the second year earns interest on the previous 500.
Profit, loss & discounts|An item costs 800 and is marked at 1200. After a 20% discount what is the profit percent?|20|The selling price is 960. Divide 160 by 800.
Quadratic equations|Find the larger root of x² − 11x + 24 = 0.|8|The factors are (x − 3) and (x − 8).
Time & work|Two workers take 12 and 18 days alone. How many days together?|7.2|The rate is 5/36 per day.
Pipes & cisterns|A pipe fills a tank in 8 hours. A leak empties it in 24. How many hours to fill with both open?|12|Subtract 1/24 from 1/8.
Ratio & proportion|Divide 640 in the ratio 3 to 5. What is the smaller share?|240|One part is 80.
Partnership|A invests 6000 for 8 months, B invests 4000 for 6 months. What is A’s share of 900 profit?|600|Capital times duration gives a 2 to 1 split.
Data interpretation|Units sold were 120, 150 and 180 in Q1 to Q3. By what percent did sales grow from Q1 to Q3?|50|Divide the rise of 60 by the starting value 120.
Mensuration|A rectangle has perimeter 54 and length 16. Find its area.|176|Width is 27 − 16.
Statistics|What is the median of 9, 12, 3, 14, 7 and 5?|8|The two central values after sorting are 7 and 9.
Averages|Six results average 42. Remove a score of 52. Find the new average.|40|Subtract 52 from 252 and divide by 5.
Time, speed & distance|A 180 m train crosses a pole in 9 seconds. Find its speed in km/h.|72|Multiply 20 m/s by 3.6.
Clocks & calendars|What is the smaller angle in degrees between the hands at 3:20?|20|The hour hand is at 100 degrees and the minute hand at 120.
Non-verbal reasoning|An arrow rotates 90° clockwise per step. ↑ → ↓ ← ↑. Enter the next direction in English.|right|After up, a quarter turn points right.
Coding & decoding|If CAT becomes DBU by advancing each letter once, what does NQT become?|ORU|Advance each of N, Q and T by one.
Blood relations|Asha is the sister of Ravi’s mother. How is Asha related to Ravi? Use one word.|aunt|A parent’s sister is an aunt.
Number series|Find the next number if the differences keep doubling. 3, 5, 9, 17, 33, …|65|Add 32 after increments of 2, 4, 8 and 16.
Arrangements|A sits immediately left of B. C sits immediately right of B. D is at the left end. Who sits third from the left?|B|The order is D A B C.
Data sufficiency|Find x. I gives x + y = 9. II gives x − y = 3. Enter I, II, both or neither for the statements needed.|both|Either alone is ambiguous. Together they give 2x = 12.
Syllogisms|All pens are tools. Some tools are blue. Must some pens be blue? Enter yes or no.|no|Only tools outside the set of pens might be blue.
Logic puzzles|Among 8 coins one is lighter. How many balance weighings are needed in the worst case with an optimal strategy?|2|Compare groups of three, then resolve the suspect group with one weighing.
Fill in the blanks|Neither of the two answers ___ correct. Choose is or are in standard formal usage.|is|Neither is the singular subject.
Passage recall|Read once, then look away. “The 8 am service was cancelled. Maya boarded the next train 35 minutes later.” What time did she board? Use H:MM.|8:35|The delay from 8 am was 35 minutes.
Email writing|Which subject gives clearer context? A. Help needed  B. Request to reschedule Friday’s interview. Enter A or B.|B|The specific action and event help the recipient prioritise the request.
Advanced mensuration|A cube of side 6 is painted and cut into unit cubes. How many have exactly two painted faces?|48|Each of 12 edges contributes 4 non-corner cubes.
Advanced arrangements|Five distinct people sit in a circle. With rotations equivalent, how many arrangements put A and B together?|12|Treat AB as one block. Arrange four units around a circle and double for BA.
Advanced coding & decoding|Reverse each word, then advance each letter once. What does TEAM become?|NBFU|MAET becomes NBFU.
Advanced data sufficiency|Is positive integer n even? I gives n² even. II gives 3n even. Enter either, both or neither for sufficiency.|either|Either condition independently forces n to be even.
Advanced data interpretation|Plant A makes 300 units at 2% defects and B makes 200 at 7%. Find the overall defect percent.|4|There are 20 defective units out of 500.
Advanced quadratics|If a and b solve x² − 7x + 10 = 0, find a² + b².|29|Square the sum and subtract twice the product.
Advanced statistics|If every value is multiplied by 3 then increased by 4, by what factor does variance change?|9|A translation leaves variance unchanged. Scaling squares the multiplier.
Permutations & combinations|How many distinct arrangements of the letters in LEVEL exist?|30|Divide 5 factorial by 2 factorial twice.
Advanced speed & distance|Two trains of lengths 120 m and 180 m travel in opposite directions at 54 and 36 km/h. How many seconds to cross?|12|Divide 300 metres by the relative speed of 25 m/s.`.split('\n').map(row=>row.split('|'));
const priority=[0,2,4,16,17,18,19,20,22,24,25,28,31];
const quantPages=[0,5,18,10,23,0,29,29,49,49,0,0,1,1,33,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,42,33];
const sections=['Quantitative aptitude','Reasoning','Verbal ability','Advanced aptitude'];
const categories=['Coding',...sections,'Full mock'];
const glyphs=['code-xml','calculator','brain','languages','chart-no-axes-column','clipboard-list'];
const course='https://knacademycourses.graphy.com/courses/TCS-NQT-Mock-test--677fe71c30656545a7e88eaa';
const legacy='https://code-with-soham.github.io/NQT-45-Days/session.html?date=2026-11-17';
const official='https://www.tcs.com/careers/india/tcs-all-india-nqt-hiring';
function createDay([name,a,b,subjects],i){
 const mock=name.includes('Full mock');
 const c=i<23?i:i-23;
 const tasks=[{title:challenges[c][0],challenge:c,type:0,min:30,tag:i<23?'TCS-style drill':'Timed retry'}];
 for(const entry of [a,b]){
  const [,key,page,sol,title]=entry.match(/^([A-Z])(\d+)(?:,(\d+))? (.+)$/);
  tasks.push({title,key,page:+page,sol:+sol,type:0,min:45,tag:key==='T'?'TCS PYQ':key==='Y'?'2026 practice':books[key][0].replace('TCS NQT Number Based Coding Questions','Numbers')});
 }
 if(mock){
  const review=tasks.shift();
  review.tag='Post-mock review';
  tasks.unshift({title:'Foundation & advanced sections',type:5,min:100,tag:'Mock test'});
  tasks.push(review);
 }
 else for(const id of subjects.split(' ').map(Number)){
  tasks.push({title:topics[id][0],topic:id,type:id<15?1:id<24?2:id<27?3:4,min:30,tag:priority.includes(id)?'High priority':'Practice'});
 }
 tasks.forEach((t,j)=>{t.id=i+'-'+j;t.day=i});
 return {name,tasks,phase:i<6?'Foundations':i<13?'Core patterns':i<23?'Exam readiness':i<35?'Extended practice':'Final revision',mock};
}
// Question numbers for both PDF assignments on each day.
const questionPairs=[
 [5,1],[8,33],[4,4],[1,6],[4,2],[15,25],[9,6],
 [10,10],[7,20],[3,36],[6,8],[40,8],[4,5],[6,3],
 [2,11],[1,12],[7,23],[1,4],[3,9],[7,1],[17,1],[28,13],[3,2],
 [3,1],[11,9],[21,33],[10,21],[16,11],[5,13],[5,13],[10,12],
 [24,31],[5,11],[2,10],[24,15],[6,5],[4,37],[5,7],[2,5],
 [35,29],[31,9],[2,5],[19,4],[34,30],[15,14]
];
const days=schedule.map(createDay),tasks=days.flatMap(d=>d.tasks);
days.forEach((d,i)=>d.tasks.filter(t=>t.key).forEach((t,j)=>t.question=questionPairs[i][j]));

// Revisit a topic with a different question each time.
const followups=`0|Evaluate 144 ÷ (6 + 6) × 5 − 17.|43|Divide by 12 before multiplying by 5.
0|Find 25% of 360 plus 15% of 200.|120|The two parts are 90 and 30.
1|What is the remainder when 7 raised to the power 22 is divided by 10?|9|Final digits cycle 7, 9, 3, 1. The exponent leaves remainder 2 on division by 4.
2|A salary falls by 20%. What percentage increase on the new salary restores it?|25|From 80 back to 100 requires a gain of 20 on a base of 80.
3|At 8% simple annual interest, in how many years does a sum grow to 140% of itself?|5|The required interest is 40% of principal.
4|A shop gives successive discounts of 10% and 20% on 1500. What is the final price?|1080|Multiply 1500 by 0.9 and then by 0.8.
4|An article sells for 680 at a 15% loss. Find its original cost.|800|The sale price is 85% of cost.
4|A seller marks an item 50% above cost, then offers a 10% discount. Find the profit percent.|35|A cost of 100 gives a sale price of 135.
5|The roots of x² − 9x + k = 0 differ by 3. Find k.|18|The roots sum to 9 and differ by 3, so they are 6 and 3.
6|A can complete a job in 10 days, B in 15. After two days together, B leaves. How many more days does A need? Give a fraction.|20/3|Together they finish a third. A needs two thirds of 10 days.
8|If A to B is 2 to 3, B to C is 4 to 5 and A is 24, find C.|45|The combined ratio is 8 to 12 to 15.
10|A branch receives 500 requests on Monday and 600 on Tuesday. It closes 80% and 75% respectively. How many remain open in total?|250|Monday leaves 100 and Tuesday leaves 150.
12|Find the range of −12, 3, 18, 7, −5.|30|Subtract −12 from 18.
14|A driver covers equal distances at 40 and 60 km/h. Find the average speed in km/h.|48|For 120 km each way, 240 km takes five hours.
15|If March 1 is a Tuesday, what weekday is April 1 of that year?|Friday|31 days shift the weekday forward by three.
16|A mirror stands to the right of the shape ↗. Which way does its reflection point? Enter NE, NW, SE or SW.|NW|A vertical mirror reverses the horizontal direction only.
17|A code replaces each letter by its opposite in the alphabet, A with Z, B with Y, and so on. Encode DOG.|WLT|The opposite letter positions for 4, 15 and 7 are 23, 12 and 20.
17|Use A = 1 through Z = 26. If a word’s score is the sum of its letters, find the score of CODE.|27|Add 3, 15, 4 and 5.
18|Rohan is the son of Maya’s only brother. How is Rohan related to Maya?|nephew|A brother’s son is a nephew.
18|Priya is the daughter of the only daughter of Arjun’s father. Priya is Arjun’s ___. Arjun is male.|niece|The only daughter is Arjun’s sister.
19|Each term is twice the previous term plus one. Find the next term after 2, 5, 11, 23.|47|Double 23, then add one.
19|The differences increase by 2 each time. Complete 4, 9, 16, 25, 36, …|49|The next difference is 13.
19|Alternate multiplying by 3 and subtracting 2. Continue 4, 12, 10, 30, 28, …|84|The next operation is multiplication by 3.
20|P, Q, R and S line up. P is third. Q is immediately before P. S is after P. Who is first?|R|The order is R Q P S.
21|Find integer x. I gives x² = 16. II gives x < 0. Enter I, II, both or neither for the statements needed.|both|The square gives two candidates. The sign selects −4.
22|No poet is a pilot. Some teachers are poets. Must some teachers be non-pilots? Answer yes or no.|yes|Each teacher who is a poet is excluded from the pilot group.
22|All roses are flowers. All flowers are plants. Must every plant be a rose? Answer yes or no.|no|The inclusion works from roses to plants only.
24|By the time we arrived, the film ___ already begun. Enter had or has.|had|The earlier of two past events takes the past perfect here.
24|She is interested ___ learning C++. Enter in, on or at.|in|Interested takes the preposition in before a gerund.
24|The list of items ___ on the desk. Enter is or are.|is|The singular noun list controls the verb.
24|If I had seen the notice, I ___ have applied. Enter will or would.|would|A past unreal conditional uses would have with a past participle.
25|Read once and look away. “Nila packed the red folder for Pune and left the blue file in Delhi.” Which city was the folder meant for?|Pune|The red folder was intended for Pune.
25|Read once and look away. “The audit moved from Tuesday to Thursday, while training stayed on Friday.” Which event was rescheduled?|audit|Training kept its original date.
27|A cylinder’s radius doubles and its height halves. By what factor does its volume change?|2|The squared radius contributes a factor of four, then the height halves it.
28|How many ways can six distinct people stand in a line if A and B must never be adjacent?|480|Subtract twice 5 factorial from 6 factorial.
28|Four people sit at a round table. With rotations equivalent, how many ways can A sit opposite B?|2|Fix A. B has one position and the other two can swap.
29|Shift alternating letters forward 1 and back 1, starting forward. Encode MATH.|NZUG|M advances to N, A wraps to Z, T advances to U and H goes back to G.
30|Is x positive? I gives x² = 9. II gives x³ = 27. Enter I, II, both or neither for the minimum information.|II|The cube alone fixes the real number x at 3.
31|Sales rise 25% in year two and fall 12% in year three. What is the net percentage increase over year one?|10|A starting figure of 100 becomes 125, then 110.
31|A company sells 400 units at 50 each and 600 units at 80 each. Find the average revenue per unit.|68|Divide 68000 in total revenue by 1000 units.
32|The roots of x² − 8x + k = 0 are equal. Find k.|16|Set 64 − 4k equal to zero.
33|Eight values average 12. Two more values bring the mean to 15. What is the average of those two values?|27|The total grows from 96 to 150. Divide the increase by 2.
34|Choose a three-person team from 4 engineers and 3 designers. How many choices include exactly two engineers?|18|There are six engineer pairs and three choices for the designer.
35|A boat travels 24 km downstream in 2 hours and returns in 3. Find the speed of the current in km/h.|2|Halve the difference between the downstream speed 12 and upstream speed 8.`.split('\n').map(line=>line.split('|'));
topics.forEach((topic,i)=>{
 const variants=[topic,...followups.filter(q=>Number(q[0])===i)];
 tasks.filter(t=>t.topic===i).forEach((t,j)=>t.quiz=variants[j]);
});
