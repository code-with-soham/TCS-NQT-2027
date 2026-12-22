'use strict';
// Original practice form. Keep row and option order stable for saved attempts.
// Topic | prompt | key | distractors (3) | worked explanation
const examSections=[
 ['Numerical ability',`Percentages|An allowance rises by 20% and is then cut by 15%. What is the net change?|2% increase|5% increase|2% decrease|No change|Start with 100. The increase gives 120, then 85% of 120 is 102.
Ratios|A and B share ₹1,680 in the ratio 3 to 5. How much more does B get?|₹420|₹630|₹210|₹1,050|Each of the eight parts is ₹210. B gets two extra parts.
Averages|The mean of 8 readings is 42. A reading of 63 should have been 39. Find the corrected mean.|39|38|45|40|Subtract 24 from the total. The average falls by 24 ÷ 8 = 3.
Work rates|One machine finishes a job in 12 hours and another in 18 hours. How long do they take together at constant rates?|7 h 12 min|7 h 20 min|6 h|8 h 30 min|Together they finish 5/36 of a job per hour. 36/5 hours is 7 hours 12 minutes.
Speed|A train 180 m long crosses a 270 m platform in 18 seconds. Find its speed.|90 km/h|54 km/h|72 km/h|100 km/h|The train covers 450 m at 25 m/s. Multiply by 3.6 to get 90 km/h.
Profit and loss|A bag costs ₹800. It is marked up by 40% and sold at a 10% discount on the marked price. Find the profit percentage.|26%|30%|24%|36%|The selling price is 800 × 1.4 × 0.9 = ₹1,008. Profit is 208/800.
Interest|What is the difference between annual compound and simple interest on ₹5,000 over 2 years at 8% a year?|₹32|₹40|₹64|₹80|The extra interest is 8% of the first year’s ₹400 interest.
Number systems|What is the smallest positive integer divisible by 12, 18 and 30?|180|90|360|120|Take the highest powers of each prime. 4 × 9 × 5 = 180.
Mixtures|A tank contains 30 L of a 40% salt solution. How much water makes it a 25% solution? Assume volumes add.|18 L|12 L|15 L|20 L|There are 12 L of salt by volume. The new volume is 12/0.25 = 48 L.
Algebra|If x + 1/x = 5, find x² + 1/x².|23|25|27|21|Square the equation and subtract the cross term 2.
Geometry|A rectangle has perimeter 70 cm and length 5 cm more than its width. Find its area.|300 cm²|280 cm²|325 cm²|350 cm²|The side lengths sum to 35 and differ by 5. Multiply 20 by 15.
Probability|A box has 4 red and 6 blue pens. Two are drawn at random without replacement. Find the probability both are red.|2/15|4/25|1/5|3/10|Multiply 4/10 by 3/9 because only three red pens remain.
Data interpretation|Branch X sold 240 units in May and 300 in June. Branch Y sold 160 and 220 respectively. Find the percentage increase in combined sales.|30%|25%|32.5%|37.5%|The combined total rose from 400 to 520, a gain of 120 on 400.
Speed|A courier travels the same distance at 40 km/h outbound and 60 km/h on return. Find the average speed.|48 km/h|50 km/h|45 km/h|52 km/h|Try 120 km each way. The 240 km trip takes 3 + 2 hours.
Ages|A father is three times as old as his daughter. In 12 years he will be twice her age. How old is he now?|36|30|42|48|Write 3d + 12 = 2(d + 12). Then d = 12 and 3d = 36.
Number systems|Find the remainder when 7⁴³ is divided by 10.|3|1|7|9|The units digits cycle through 7, 9, 3, 1. The exponent leaves remainder 3 modulo 4.
Work rates|A pipe fills a pool in 6 hours. A drain empties it in 9 hours. How long to fill the empty pool with both open?|18 hours|15 hours|12 hours|3.6 hours|The net hourly rate is 1/6 − 1/9 = 1/18.
Ratios|The ratio of engineers to analysts is 7 to 4. After 9 analysts join, the ratio becomes 7 to 5. How many engineers are there?|63|49|56|72|The unchanged team of engineers represents seven parts. The added analysts are one part, or nine people.
Algebra|Two positive integers sum to 31 and their product is 210. Find their difference.|11|9|13|7|The pair is 21 and 10. Alternatively, square the sum and subtract four times the product.
Percentages|A positive number is 25% less than B. By what percentage is B greater than that number?|33⅓%|25%|20%|30%|Take B as 100. The difference of 25 is one third of 75.`],
 ['Verbal ability',`Agreement|Choose the correct verb. Each of the applicants ___ a unique login.|has|have|are having|were given|The subject is “Each”, which takes a singular present-tense verb. “Were given” also fails to agree.
Tenses|By the time the technician arrived, the server ___ twice already that morning.|had restarted|will restart|has restarted|is restarting|Use the past perfect for completed events before another past event.
Prepositions|The final plan differs ___ the original in two respects.|from|with|at|by|Use “differ from” to compare two plans.
Vocabulary|In “A concise report saves the reader time”, what does concise mean?|Brief and clear|Strictly confidential|Highly technical|Intentionally vague|A concise report conveys the essential information in few words.
Vocabulary|Choose the opposite of “scarce” in “Spare parts are scarce”.|Abundant|Costly|Rare|Durable|Scarce means in short supply. Abundant means plentiful.
Parallelism|The role involves testing software, writing reports and ___ users.|training|to train|train|trained|Match the two opening -ing forms in this list.
Connectors|___ the forecast predicted heavy rain, the match began on time.|Although|Because of|Despite|Unless|The contrast requires a connector followed by a full clause. “Despite” normally takes a noun phrase.
Articles|She completed ___ MBA after working for ___ year.|an, a|a, an|an, an|a, a|MBA begins with the vowel sound “em”. Year begins with a consonant sound.
Voice|Choose the passive equivalent of “The team will release the patch tomorrow.”|The patch will be released by the team tomorrow.|The patch was released by the team tomorrow.|The patch will release the team tomorrow.|The team will be released by the patch tomorrow.|Keep the future tense and make the patch the subject of “will be released”.
Conditionals|If I had saved the file, I ___ the changes when the power failed.|would not have lost|will not lose|would not lose tomorrow|do not lose|An unreal past condition takes “would have” and the past participle in the result.
Sentence order|Arrange the steps. P. Finally, send the verified file. Q. First, collect responses. R. Next, enter them in a file. S. Then verify each entry.|Q R S P|Q S R P|R Q P S|S P Q R|Collect before entering, check after entry and send the verified file last.
Spelling|Which word is spelt correctly?|Accommodation|Accomodation|Acommodation|Accommadation|Accommodation has two c’s, two m’s and an o after the m’s.
Word choice|The new policy will ___ all employees, but its full ___ is still unclear.|affect, effect|effect, affect|affect, affect|effects, effect|Affect is the verb meaning influence. Effect is the noun meaning result.
Agreement|The list of pending requests ___ on the desk.|is|are|have been|were|The head noun is the singular “list”. The plural “requests” belongs to a modifying phrase.
Idioms|The team agreed to “call it a day” after the final test. What did they agree to do?|Stop working for now|Cancel the project|Record the date|Start a new shift|The idiom means to end the current period of work.
Sentence correction|Which sentence avoids a dangling modifier?|While walking to work, I noticed a broken sign.|While walking to work, a broken sign caught my eye.|While walking to work, the rain began.|While walking to work, my bag tore.|The introductory phrase must describe the following subject. I was the person walking.
Connectors|Demand rose sharply. ___, production remained unchanged. Choose the connector that signals contrast.|However|Therefore|Similarly|Furthermore|However introduces an outcome that contrasts with the rise in demand.
Vocabulary|In “The committee deferred the decision until Monday”, deferred means ___ .|Postponed|Rejected|Approved|Announced|The phrase “until Monday” signals a delay.
Prepositions|The team is responsible ___ checking the backups.|for|of|to|by|Use “responsible for” before the activity that is someone’s duty.
Sentence order|Arrange the sentences. P. This revealed a faulty cable. Q. The team replaced that cable. R. The monitor went blank. S. A technician then tested the connections.|R S P Q|R P Q S|S Q R P|P R S Q|A failure triggers a test, “This” refers to the test, and “that cable” refers to the identified fault.
Reading|A library extended its opening hours for a month. Evening visits rose, but total daily visits stayed constant. What most likely happened?|Some visits shifted to the evening.|Total visits doubled.|The library closed at noon.|All visitors were new.|If the total stayed constant while evening visits grew, visits at other times must have fallen.
Reading|A library extended its opening hours for a month. Evening visits rose, but total daily visits stayed constant. Which claim needs additional evidence?|Visitors were more satisfied.|The trial lasted a month.|Evening visits increased.|Overall daily visits were unchanged.|Visit counts alone do not measure satisfaction.
Reading|A factory reused cooling water. Freshwater intake fell 30%, while output stayed steady. What follows directly?|Freshwater intake per unit fell.|Output fell by 30%.|Production costs doubled.|No water was consumed.|The numerator decreased and the number of units was unchanged.
Reading|A factory reused cooling water. Freshwater intake fell 30%, while output stayed steady. Which measure best tests whether the change saved money overall?|Water savings in rupees minus added operating and equipment costs|The colour of the cooling tanks|Number of factory gates|Daily attendance alone|Net savings must account for both the avoided water expense and the cost of reuse.
Word choice|Choose the most concise replacement for “due to the fact that” in “We left due to the fact that it was late.”|because|in spite of|as a consequence of the fact that|in addition to|Because preserves the cause and removes unnecessary words.`],
 ['Reasoning ability',`Series|Continue the pattern of increasing even differences. 3, 7, 13, 21, 31, …|43|41|42|45|The differences are 4, 6, 8, 10, then 12.
Series|Continue this repeated multiply-and-add pattern. 2, 5, 11, 23, 47, …|95|94|93|96|Double the preceding number and add 1.
Coding patterns|Each letter is shifted forward by the same amount. If LAMP becomes NCOR, what is BOOK?|DQQM|CPPL|DQQL|DPPM|Advance each letter two positions. B becomes D, both O’s become Q and K becomes M.
Directions|Walk 6 m north, turn right for 8 m, then right for 12 m. How far and in which direction is the start from you?|10 m northwest|10 m southeast|14 m northwest|8 m west|You finish 8 m east and 6 m south. The return vector points northwest with length √100.
Ranking|Tina is 12th from the top and 19th from the bottom with no ties. How many candidates are there?|30|31|29|32|Both counts include Tina, so subtract one from their sum.
Relations|Mira points to a boy and says, “His mother is my mother’s only daughter.” How is the boy related to Mira, who is female?|Son|Brother|Nephew|Cousin|Mira is her mother’s only daughter, so she is the boy’s mother.
Syllogisms|All poets are readers. No reader is a pilot. Which conclusion must follow?|No poet is a pilot.|All readers are poets.|Some poets are pilots.|Every pilot is a poet.|Poets form a subset of readers, which have no overlap with pilots.
Syllogisms|Some books are gifts. All gifts are wrapped. Which statement must be true?|Some books are wrapped.|All books are wrapped.|No book is wrapped.|Every wrapped item is a book.|The books that are gifts must belong to the wrapped group.
Arrangements|A, B, C and D sit in a row facing north. B is immediately right of A. C is at the left end. D is not next to C. Who is at the right end?|D|A|B|C|C occupies seat one. D cannot occupy seat two, so A and B take seats two and three.
Calendars|Today is Thursday. Which day will it be 100 days from today?|Saturday|Friday|Sunday|Monday|100 leaves a remainder of 2 when divided by 7. Move two days forward.
Clocks|Find the smaller angle between the clock hands at half past three.|75°|90°|60°|105°|The minute hand is at 180°. The hour hand has moved to 105°. Their difference is 75°.
Classification|Which number is the only one that is not a perfect cube?|144|64|125|216|The cubes of 4, 5 and 6 are 64, 125 and 216.
Coding patterns|If a word is scored by adding alphabet positions with A = 1, find the score of TEAM.|39|38|40|41|T + E + A + M gives 20 + 5 + 1 + 13.
Logic|If a server is offline, its status light is red. The status light is not red. What follows if the rule always holds?|The server is not offline.|The server is offline.|The server was offline yesterday.|The server has no power.|The necessary condition for being offline is absent.
Series|Continue the letter pattern with jumps increasing by one place. A, C, F, J, O, …|U|T|V|S|The jumps are 2, 3, 4, 5 and then 6. Position 15 + 6 gives U.
Directions|Facing west, turn 90° clockwise, 180° anticlockwise and 90° clockwise. Which way are you facing?|West|South|North|East|The two clockwise quarter-turns cancel the half-turn in the opposite direction.
Ranking|A is taller than B. C is shorter than B but taller than D. E is taller than A. Who is third tallest?|B|C|A|D|The descending order is E, A, B, C, D.
Sets|Of 60 students, 36 play chess and 28 play tennis. If 12 play both, how many play neither?|8|4|12|16|The union has 36 + 28 − 12 = 52 students. Subtract from 60.
Arrangements|P, Q, R and S present one at a time. R goes last. Q goes immediately after P. S goes before P. Who presents second?|P|Q|S|R|The only possible order is S, P, Q, R.
Logic|A notice says “Use the stairs during a fire because the power supply may fail.” Which assumption best supports this advice?|The lift depends on electricity.|Every fire starts in a lift.|The stairs require electrical power.|The lift always works during a power cut.|A possible power failure is relevant to the advice if the lift needs electricity.`],
 ['Advanced quant & reasoning',`Probability|Two fair dice are rolled. Given that their sum is even, what is the probability it is at least 10?|2/9|1/6|1/9|5/18|Of 18 even-sum outcomes, three give 10 and one gives 12. The conditional probability is 4/18.
Permutations|How many distinct arrangements of the letters of LEVEL have the two L’s separated by at least one other letter?|18|12|24|30|There are 5!/(2! × 2!) = 30 arrangements. Treat adjacent L’s as a block to count 4!/2! = 12 exclusions.
Work rates|A and B finish a project in 12 days, B and C in 15, and C and A in 20. At constant rates, how long would A take alone?|30 days|24 days|40 days|60 days|Twice A’s rate is 1/12 + 1/20 − 1/15 = 1/15. A completes 1/30 per day.
Data sufficiency|For positive integer n, is n divisible by 12? I. n is divisible by 6. II. n is divisible by 4.|Both together only|I alone only|II alone only|Even together insufficient|6 and 4 alone are counterexamples to sufficiency. Their least common multiple is 12.
Probability|From 5 developers and 4 testers, a committee of 3 is chosen uniformly. Find the probability it contains exactly two developers.|10/21|5/14|3/7|4/9|Choose 2 of 5 and 1 of 4 in 40 ways. There are 84 committees overall. Reduce 40/84.
Mixtures|A 40 L tank starts full of milk. Remove 10 L, refill with water and mix. Repeat the removal and refill once. How much milk remains?|22.5 L|20 L|25 L|30 L|Each removal keeps 3/4 of the milk then present. Multiply 40 by (3/4)².
Arrangements|Five jobs A to E occupy slots 1–5. C is immediately after A. D is two slots after B. E is in slot 1. Which statement is true?|No schedule is possible.|A must be in slot 2 in a valid schedule.|B can be in slot 4.|D can be in slot 3.|B and D must use 2 and 4 or 3 and 5. Either choice leaves two nonadjacent slots for A and C.
Algebra|A positive number and its reciprocal have sum 3. What is the sum of their cubes?|18|24|27|9|Use (x + y)³ − 3xy(x + y) with xy = 1. This gives 27 − 9.
Sets|In a group of 100, 55 know C++, 50 know Java and 40 know Python. Pairwise overlaps including all three are 25, 20 and 15. Ten know all three. How many know none?|5|15|0|10|Inclusion–exclusion gives 145 − 60 + 10 = 95 people who know at least one.
Number systems|Find the smallest integer greater than 100 that leaves remainder 3 when divided by 6, 8 and 10.|123|103|113|243|Subtracting 3 must give a multiple of lcm(6,8,10) = 120. The first qualifying multiple is 120.
Data interpretation|A plant made 800 units with 5% defects in June and 1,000 units with 8% defects in July. By what percentage did the number of good units rise, to one decimal place?|21.1%|25.0%|17.4%|20.0%|Good units rose from 760 to 920. Divide the gain of 160 by 760 and multiply by 100.
Logic|Only one of A, B and C is responsible. A says “B did it.” B says “C did it.” C says “B is lying.” Exactly one statement is false. Who is responsible?|B|A|C|Cannot be determined|B and C make contradictory claims, so one is already false. A must be truthful.
Speed|A boat travels 24 km downstream and 16 km upstream in 4 hours. The stream flows at 2 km/h. Find the boat’s speed in still water.|10 km/h|8 km/h|12 km/h|14 km/h|With speed v above 2, solve 24/(v + 2) + 16/(v − 2) = 4. This simplifies to v² = 10v.
Data sufficiency|For real x, is x positive? I. x² = 49. II. x > −3.|Both together only|I alone only|II alone only|Either alone|I permits ±7. II permits both signs but rules out −7 when combined with I.
Permutations|How many four-digit even numbers can be formed from 0, 1, 2, 3 and 4 without repeating digits?|60|48|72|36|Ending in 0 gives 4 × 3 × 2 = 24. Ending in 2 or 4 gives 2 × 3 × 3 × 2 = 36 more.`]
].map(([name,rows],s)=>({
 name,
 questions:rows.split(/\r?\n/).map((row,i)=>{
  const [topic,prompt,key,...rest]=row.split('|');
  const explanation=rest.pop(),options=[key,...rest];
  // Stable option positions across refresh, review and cloud restore.
  let seed=7919*(s+1)+137*i;
  for(let j=3;j>0;j--){
   seed=seed*16807%2147483647;
   const k=seed%(j+1);
   [options[j],options[k]]=[options[k],options[j]]
  }
  return {topic,prompt,options,correct:options.indexOf(key),explanation}
 })
}));
