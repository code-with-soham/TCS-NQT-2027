'use strict';
function numericalPaper(n,t,{num,add}){
 const x=n+2,y=x+3,p=5*n+5;
 const item=['','routers','jackets','bicycles','headsets','chairs','watches','cameras','printers','tablets','suitcases'][n];
 const cost=200*x,discount=cost*p/100;
 const shop=`A shop sells ${item}. `;
 if(!t)num('Discounts',shop+`After ${p}% off a list price of ₹${cost}, how much does one cost in rupees?`,cost-discount,`Subtract ${p}% of ${cost}, which is ₹${discount}.`,10);
 else if(t===1)num('Discounts',shop+`A customer pays ₹${cost-discount} after a ${p}% discount. Find the list price in rupees.`,cost,`The amount paid represents ${100-p}% of the original price. Divide by ${(100-p)/100}.`,50);
 else num('Profit and loss',shop+`Each costs the shop ₹${cost}. A 25% markup is followed by a ${p}% discount. Find the loss percentage on cost.`,1.25*p-25,`On a cost of 100, the marked price is 125. Subtract the selling price 125 × ${100-p}/100 from 100.`,1.25,'%');
 const k=n+4;
 num('Ratios',[
  `Two teams divide ${(x+y)*k} tickets in the ratio ${x} to ${y}. How many tickets does the smaller team get?`,
  `Tea and milk are mixed in the ratio ${x} to ${y}. There are ${3*k} more litres of milk than tea. How many litres of tea are there?`,
  `A jar contains red and blue beads in the ratio ${x} to ${y}. Adding ${3*k} red beads makes the counts equal. How many beads were red at first?`
 ][t],x*k,`One ratio unit is ${k}. The smaller quantity is ${x} × ${k}.`,k);
 const avg=30+2*n;
 num('Averages',[
  `The mean of ${k} marks is ${avg}. Their sum increases by ${k*3} after correction. What is the new average?`,
  `The mean of ${k} readings is ${avg}. Remove a reading of ${avg-2*(k-1)}. Find the new average.`,
  `The mean of ${k} salaries is ₹${avg} thousand. Two people earning ₹${avg-5} and ₹${avg+5} thousand leave. Their replacements together earn ₹${2*avg+4*k} thousand. Find the new mean in thousands.`
 ][t],avg+[3,2,4][t],[`Divide the extra ${3*k} marks by ${k} and add 3 to the old mean.`,`Subtract ${avg-2*(k-1)} from ${k*avg} and divide by ${k-1}.`,`The total rises by ${4*k} thousand with the headcount unchanged. Add 4 to the mean.`][t]);
 const a=3*x,b=6*x;
 num('Work rates',[
  `Two taps fill a tank separately in ${a} and ${b} hours. How many hours do they take together?`,
  `Two printers finish a job together in ${2*x} hours. The faster alone takes ${a}. How many hours would the slower need?`,
  `A pump fills a tank in ${a} hours and a leak drains it in ${b}. Run both for ${2*x} hours from empty, then seal the leak. How many more hours to fill the tank?`
 ][t],t===1?b:2*x,[`Add rates 1/${a} and 1/${b} to obtain 1/${2*x} of a tank per hour.`,`Subtract the faster rate 1/${a} from 1/${2*x}. The remaining rate is 1/${b}.`,`The net rate is 1/${b}. One third fills before sealing. The pump alone takes two thirds of ${a} hours for the rest.`][t],2);
 const v=10+n;
 num('Speed',[
  `A train passes a pole in ${k} seconds at ${Number((3.6*v).toFixed(1))} km/h. Find its length in metres.`,
  `A train passes a pole in ${k} seconds and a ${10*v} m platform in ${k+10} seconds. Find the train length in metres.`,
  `Two trains approach at ${v} and 12 m/s. They clear each other in ${k} seconds. The shorter train is ${12*k} m long. Find the other length in metres.`
 ][t],v*k,[`Divide km/h by 3.6. The speed is ${v} m/s for ${k} seconds.`,`Crossing the platform adds 10 seconds, giving ${v} m/s. Multiply by the pole time.`,`The trains cover ${v+12} × ${k} metres together. Subtract ${12*k} metres.`][t],v);
 const principal=1000*k;
 if(!t)num('Interest',`How much simple interest in rupees does ₹${principal} earn in 3 years at ${x}% a year?`,30*k*x,`Multiply ${principal} by ${x}/100 and by 3 years.`,10*x);
 else num('Interest',`₹${principal} earns 10% annually, compounded yearly. Find the ${t===1?'interest earned in year two':'extra interest over simple interest across three years'} in rupees.`,k*(t===1?110:31),t===1?'After one year the balance is 110% of principal. Year two earns 11% of principal.':'Compound growth is 33.1% over three years. Simple growth is 30%. The gap is 3.1% of principal.',k);
 const rem=n+1;
 num('Number systems',[
  `What remainder does ${k*17+rem} leave when divided by 17?`,
  `Find the smallest integer greater than 100 leaving remainder ${rem} upon division by both 12 and 15.`,
  `Find the greatest integer below 1000 leaving remainder ${rem} upon division by 12, 15 and 18.`
 ][t],[rem,120+rem,900+rem][t],[`Subtract ${k} multiples of 17 to get the remainder.`,`Subtract ${rem}. The result must be a multiple of 60. Use 120.`,`After subtracting ${rem}, the number must be a multiple of 180. The largest possible is 900.`][t],t?12:1);
 num('Geometry',[
  `A triangular sign has base ${2*k} cm and height ${x} cm. Find its area in square centimetres.`,
  `A square lawn of side ${k} m has a path 2 m wide around the outside. Find the area of the path in square metres.`,
  `A rectangular sheet ${k+4} cm by ${x+4} cm has 2 cm squares removed from each corner. Fold up the sides. Find the open box volume in cubic centimetres.`
 ][t],[k*x,8*k+16,2*k*x][t],[`Multiply half the base, ${k}, by the height ${x}.`,`Subtract the inner area ${k}² from the outer area ${k+4}².`,`Remove 4 cm from each base dimension. The volume is ${k} × ${x} × 2.`][t],x);
 const son=3*k;
 num('Ages',[
  `The sum of two siblings’ ages is ${2*son+x} years. The elder is ${x} years older. Find the younger age.`,
  `A mother is three times her child’s age. In ${son} years she will be twice the child’s age. How old is the child today?`,
  `A parent and child had ages in the ratio 4 to 1 exactly ${k} years ago. In ${k} years the ratio will be 5 to 2. Find the child’s present age.`
 ][t],son,[`Subtract the age difference ${x} and halve the rest.`,`Set 3c + ${son} = 2(c + ${son}). Solving gives the current age c.`,`Let the old ages be 4u and u. Then 2(4u + ${2*k}) = 5(u + ${2*k}), giving u = ${2*k}. Add ${k} years.`][t],3);
 const sale=x*100;
 const sold=y*100;
 num('Data interpretation',[
  `A branch sold ${sale} units in April and ${sold} in May. How many more did it sell in May than half its April sales?`,
  `In April ${sale} units shipped with 4% returns. In May ${sold} shipped with 6% returns. How many units were kept across both months?`,
  `Two stores report sales of ${sale} and ${sold} units. Next month the first grows by 15% and the second falls by 8%. Find the change in total sales, in units.`
 ][t],[sold-sale/2,96*x+94*y,15*x-8*y][t],[`Subtract half of ${sale} from ${sold}.`,`Add 96% of ${sale} and 94% of ${sold}.`,`Combine the gain of ${15*x} and the loss of ${8*y} units.`][t],t===0?50:4);
 const m=4*k;
 num('Mixtures',[
  `How many litres of juice are in ${m} L of a drink containing 25% juice by volume?`,
  `A container holds ${m} L of 25% juice. How much water in litres must evaporate for it to become 50% juice?`,
  `A full ${m} L tank of pure juice is mixed after replacing half its contents with water. Replace half once more. How many litres of pure juice remain?`
 ][t],t===1?2*k:k,[`A quarter of ${m} litres is ${k} litres.`,`The ${k} L of juice must be half of ${2*k} L. Subtract that from ${m}.`,`Both removals leave half the juice then present. Take a quarter of ${m}.`][t]);
 num('Algebra',[
  `Solve for u if ${x}u + ${y} = ${x*k+y}.`,
  `Two numbers sum to ${x+y} and differ by 3. Find the product.`,
  `If z + 1/z = ${k}, find z³ + 1/z³.`
 ][t],[k,x*y,k**3-3*k][t],[`Subtract ${y} and divide by ${x}.`,`Half the sum plus or minus 1.5 gives ${y} and ${x}. Multiply them.`,`Cube both sides and subtract 3 times the original sum. This gives ${k}³ − 3 × ${k}.`][t],t?k:1);
 num('Sequences',[
  `A hall has ${x} rows of seats. The first has 12 seats and every next row has 2 more. How many seats in the last row?`,
  `A saver deposits ₹${x*10} in week one and ₹20 more each following week. Find the total deposit over ${k} weeks in rupees.`,
  `The ${x}th term of an arithmetic progression is ${3*x+4} and the ${2*x}th term is ${6*x+4}. Find the sum of the first ${k} terms.`
 ][t],[12+2*(x-1),k*(x+k-1)*10,k*(3*k+11)/2][t],[`Add 2 seats for each of the ${x-1} gaps between rows.`,`The average deposit is ₹${(x+k-1)*10}. Multiply by ${k} weeks.`,`The common difference is 3 and the first term is 7. Multiply ${k} by the average of 7 and ${3*k+4}.`][t],t?k:2);
 const red=x,blue=2*n+1;
 num('Counting',`A shelf has ${red} distinct novels and ${blue} distinct manuals. How many ways can you choose ${['one of each','two novels and one manual','three books containing both categories'][t]}?`,
 [red*blue,red*(red-1)*blue/2,red*blue*(red+blue-2)/2][t],
 ['Each novel can be paired with any manual. Multiply the two counts.',`Choose two novels in ${red*(red-1)/2} ways. For each, choose any of ${blue} manuals.`,'Add the cases with two novels and with two manuals. For a pair from n books use n(n−1)/2.'][t],red);
 num('Time and distance',`A boat moves at ${x+6} km/h in still water against a ${x} km/h current. ${[
  `How far upstream in kilometres can it travel in ${k} hours?`,
  `How many hours are needed to go ${6*k} km upstream and ${(2*x+6)*2} km downstream?`,
  `It travels the same distance each way in a total of ${2*x+12} hours. What is the one-way distance in kilometres?`
 ][t]}`,[6*k,k+2,6*(2*x+6)][t],`The upstream and downstream speeds are 6 and ${2*x+6} km/h. ${['Multiply the upstream speed by the time.',`The legs take ${k} and 2 hours. Add them.`,'Set distance × (1/upstream speed + 1/downstream speed) equal to the total time.'][t]}`,t===1?1:6);
 num('Unit rates',`${x} identical machines produce ${x*y*5} parts in ${y} hours. ${[
  'How many parts does the entire team of machines produce in one hour?',
  `How many parts can ${k} machines produce in ${x} hours?`,
  `How many parts can ${2*k} machines produce in ${x} hours if half run at only 60% speed?`
 ][t]}`,[5*x,5*k*x,8*k*x][t],`Each machine produces 5 parts per hour. ${t===2?'Each pair now produces 5 + 3 = 8 per hour.':'Multiply by the required machine-hours.'}`,5);
 const years=2020+n;
 num('Percentages',`In ${years} a college had ${x*200} students, of whom ${p}% took robotics. ${[
  'How many students took robotics?',
  'If half the robotics students entered a contest, how many did not enter from the entire college? Only robotics students could enter.',
  'The next year total enrolment grew 20% and robotics participation rose by 5 percentage points. By how many students did the robotics group grow?'
 ][t]}`,[2*x*p,x*(200-p),2.4*x*(p+5)-2*x*p][t],`Initially ${2*x*p} students took robotics. ${['Multiply enrolment by the given fraction.',`Subtract ${x*p} entrants from the college total.`,`The new group has ${240*x} × ${p+5}% students. Subtract the initial count.`][t]}`,x);
 const legs=4*k+2*y;
 if(n%3===1)num('Equations',`A farm has chickens and goats only, with ${k+y} heads and ${legs} legs. ${['How many goats are there?',`What is the daily feed cost in rupees if a chicken costs ₹${x} and a goat costs ₹10 to feed?`,`After buying ${x} more chickens, how many additional goats make the number of goats twice the number of chickens?`][t]}`,[k,y*x+10*k,2*(y+x)-k][t],`Subtract two legs for every head, then halve the remaining legs. This gives ${k} goats and ${y} chickens. ${['', 'Multiply each count by its feed cost and add.',`The target is ${2*(y+x)} goats. Subtract the original goats.`][t]}`,t===1?x:1);
 else if(n%3===2)num('Mensuration',`A rectangular garden is ${6*x} m by ${4*x} m. A fence has ${t+1} gate openings of width ${k} m each. How many metres of fencing are needed for ${t+1} runs around the garden, omitting every gate on each run?`,(20*x-(t+1)*k)*(t+1),`The perimeter is ${20*x} m. Subtract ${(t+1)*k} m for the gates on each run, then multiply by ${t+1}.`,k);
 else num('Fractions',`A reader finishes half a novel on Monday and one third of the remaining pages on Tuesday. ${t?'On Wednesday she reads half of what was left. ':''}She now has ${k*5} pages left. How many pages are in the book?`,k*5*(t?6:3),`After Tuesday one third of the book remains. ${t?'After Wednesday one sixth remains. Multiply by six.':'Multiply the remainder by three.'}`,5*k);
 const length=6*k;
 if(n%3===2)num('Measurement',`A ${length} m cable is cut into equal pieces of length ${t?3:2} m with no waste. ${['How many pieces result?',`Each cut takes ${x} seconds. Find the total cutting time in seconds, one cut at a time.`,`Each cut takes ${x} seconds. After every 4 cuts except the final cut, the operator rests for 10 seconds. Find the total seconds including breaks.`][t]}`,[length/2,(2*k-1)*x,(2*k-1)*x+10*Math.floor((2*k-2)/4)][t],t?`There are ${2*k} pieces and ${2*k-1} cuts. ${t===2?'Count a break after each complete group of four cuts before the last cut.':'Multiply the cut count by the time per cut.'}`:`Divide the full length by 2 m per piece.`,t?5:1);
 else if(n%3===0){
  const d=[9,24,63][t],r=(x*115+3)%d;
  num('Divisibility',`What is the least nonnegative number to add to ${x*115+3} to obtain a multiple of ${t===2?'both 7 and 9':t?'both 3 and 8':'9'}?`,(d-r)%d,`Use divisor ${d}. The original remainder is ${r}. If it is nonzero, subtract it from the divisor.`)
 }else num('Currency',`A cashier has ₹${k*100}. ${t?'She sets aside ₹'+(k*30)+' in cash. ':''}She exchanges the available sum for equal numbers of ₹20 and ₹${t?50:5} vouchers. How many vouchers does she issue in total?`,t?2*k:8*k,`Group one of each denomination together. Each pair costs ₹${t?70:25}. Divide the available amount by this sum and double the result.`,2);
 const z=n+3;
 if(n%3===0)num('Probability',`A box has ${z} green and ${20-z} black tokens. Draw ${t?'two tokens uniformly without replacement':'one token uniformly'}. Find the probability of ${['green','two green tokens','exactly one green token'][t]} expressed as a numerator over ${t?380:20}.`,[z,z*(z-1),2*z*(20-z)][t],['Each of the 20 tokens is equally likely. Count the green tokens.',`There are ${z} choices then ${z-1} green choices. The denominator is 20 × 19.`,`Either colour can come first, so use 2 × ${z} × ${20-z} favourable ordered pairs.`][t],t?2:1);
 else if(n%3===2)num('Probability',`A dial has ${4*k} equal sectors numbered 1 through ${4*k}. A winning number is divisible by ${t?'2 or 3 or both':'4'}. How many sectors win?`,t?2*k+Math.floor(4*k/3)-Math.floor(4*k/6):k,t?'Add the counts of multiples of two and three. Subtract multiples of six to correct double counting.':'One integer in each group of four wins. Divide the number of sectors by four.');
 else num('Remainders',`${k*100+3} parcels are loaded into vans with ${x} spaces each. ${t?'Each van must also carry two empty crates using two of those spaces. ':''}How many vans are required at minimum?`,Math.ceil((k*100+3)/(x-(t?2:0))),`The usable capacity per van is ${x-(t?2:0)}. Divide the parcel count by it, rounding up even for a partial load.`)
}

function advancedPaper(n,t,{num,add}){
 const k=n+3,m=k+2,x=n+1;
 const choose2=a=>a*(a-1)/2;
 num('Combinations',`A panel needs ${t+2} people from ${k} engineers and ${m} designers. It must include ${['one of each','exactly two designers','two of each, but two named engineers may not serve together'][t]}. How many panels qualify?`,[k*m,k*choose2(m),(choose2(k)-1)*choose2(m)][t],[`Each of ${k} engineers can work with any of ${m} designers.`,`There are ${choose2(m)} designer pairs and ${k} choices for the engineer.`,`Exclude the forbidden pair from ${choose2(k)} engineer pairs. Multiply by ${choose2(m)} designer pairs.`][t],k);
 const dist=6*k*m;
 num('Relative speed',`Two buses leave opposite ends of a ${dist} km route and travel towards each other at ${6*k} and ${6*m} km/h. ${['When the first has travelled for 2 hours, how many kilometres has the second covered if they started together?',`If they start together, how much distance in kilometres remains between them after ${Math.floor(k/2)} hours?`,`The slower bus leaves two hours earlier. How many minutes after the faster one starts do they meet? Round to the nearest minute.`][t]}`,[12*m,dist-6*(k+m)*Math.floor(k/2),Math.round(60*k*(m-2)/(k+m))][t],[
  `At ${6*m} km/h the second bus covers ${12*m} km in two hours.`,
  `Subtract the combined speed ${6*(k+m)} times ${Math.floor(k/2)} hours from the route length.`,
  `Subtract the ${12*k} km head start. Divide the remaining distance by ${6*(k+m)} km/h and multiply by 60.`][t],t===2?5:6);
 const base=10*k;
 num('Work rates',`The pairs A+B, B+C and C+A need respectively ${6*k}, ${4*k} and ${3*k} days for a job. Find the time in ${t?'days':'hours'} for ${['all three together','B alone','A alone'][t]}.`,[64*k,24*k,8*k][t],`In units of 1/${12*k} job per day the pair rates are 2, 3 and 4. ${['Their sum counts everyone twice, so the total daily rate is 4.5 units. Convert days to hours.','Twice B’s rate is 2 + 3 − 4 = 1 unit.','Twice A’s rate is 2 + 4 − 3 = 3 units.'][t]} Divide the job by the rate.`,t?k:1);
 const e=4*k+t+1;
 num('Modular arithmetic',`What is the last digit of ${['3','7','3'][t]} raised to power ${e}${t===2?' plus 7 raised to power '+(e+1):''}?`,[3,9,8][t],`Powers of 3 end in 3, 9, 7, 1 and powers of 7 in 7, 9, 3, 1. The exponent ${e} leaves remainder ${t+1} modulo four.${t===2?' Add 7 and 1.':''}`);
 const profit=base*12;
 num('Partnership',`A invests ₹${base*100} for 12 months and B invests ₹${base*200} for 6 months. ${t?'A withdraws half after month 6. ':''}${t===2?'B receives ₹700 as a management fee before the rest is divided. ':''}Total profit is ₹${t?7*profit+(t===2?700:0):2*profit}. Divide by capital × time. Find A’s share in rupees.`,t?3*profit:profit,t?'A contributes 9 units of capital-time for every 12 from B. A earns 3/7 of the distributable profit.':'The doubled capital and halved time balance out. Each partner gets half.',base);
 const vol=8*k;
 if(n%2)num('Dilution',`A tank initially holds ${vol} litres of dye. Remove half the mixture and refill with water ${t+1} time(s), mixing thoroughly each time. How many litres of ${t===1?'water':'dye'} are now present?`,[4*k,6*k,k][t],`Every step halves the amount of dye. ${vol} divided by ${2**(t+1)} gives the dye left.${t===1?' Subtract from the full volume for water.':''}`,2);
 num('Data interpretation',`A factory runs lines X, Y and Z. Daily output is ${100*k}, ${200*x} and ${100*m} units, with defects of 3%, 2% and 5%. Find ${['the total defective units','the number of usable units from X and Z combined','how many more usable units result if X output doubles and the defect rate on Z drops to 2%, with other rates unchanged'][t]}.`,[3*k+4*x+5*m,97*k+95*m,97*k+3*m][t],[
  `Add the individual losses of ${3*k}, ${4*x} and ${5*m} units.`,
  `Keep 97% of X and 95% of Z. Add ${97*k} and ${95*m}.`,
  `The increase equals 97% of ${100*k} extra X units plus 3% of ${100*m} Z units.`][t],k);
 if(n%2===0)num('Pipes',`Two pipes fill a reservoir in ${2*k} and ${3*k} minutes respectively. They alternate in ${k}-minute turns, starting with the faster pipe. How many seconds elapse before it is full?`,140*k,`After two turns the reservoir is 5/6 full. The remaining sixth takes ${2*k}/6 minutes with the faster pipe. Multiply the total by 60.`,10*k);
 if(n%2===0)num('Absolute values',`How many integers u satisfy ${['|u| ≤ '+k,'|u − '+x+'| < '+m,'|u − '+x+'| ≤ '+m+' and u is even'][t]}?`.replaceAll('|','∣'),[2*k+1,2*m-1,m+(x%2===m%2?1:0)][t],`The interval extends ${t?m:k} units either side of ${t?x:0}. ${['Include both endpoints and zero.','Exclude both endpoints for a strict inequality.','Count every other integer starting at the first even integer in the interval.'][t]}`);
 else num('Factor counting',`How many ${t===0?'positive':t===1?'odd positive':'even positive'} divisors does 2^${k} × 3^${x} × 5² have?`,[k+1,1,k][t]*(x+1)*3,`Choose an allowed exponent for each prime. There are ${[k+1,1,k][t]} choices for 2, ${x+1} for 3 and three for 5. Multiply them.`,3);
 const h=k+1;
 num('Geometry',`A cylinder has radius 7 cm and height ${h} cm. Use π = 22/7. Find ${['its curved area in cm²','its total closed surface area in cm²',`the volume in cm³ remaining after drilling a coaxial cylindrical hole of radius 3.5 cm through the full height`][t]}.`,[44*h,44*h+308,115.5*h][t],`The base area is 154 and the circumference is 44. ${['Multiply the circumference by the height.','Add both circular ends to the curved area.', 'Halving the radius removes one quarter of the volume. Keep 3/4 × 154 times the height.'][t]}`,t===2?38.5:22);
 const items=['solar cells','filters','batteries','keyboards','tickets','lamps','sensors','invoices','modules','orders'][n-1];
 const all=10*m,first=5*m,second=4*m,over=x;
 num('Sets',`Of ${all} ${items}, ${first} pass check A, ${second} pass B, and ${over} pass both. How many ${['pass at least one check','pass exactly one check','either fail both checks or pass both checks'][t]}?`,[first+second-over,first+second-2*over,all-first-second+2*over][t],`A only gives ${first-over}, B only gives ${second-over}, both gives ${over}, neither gives ${all-first-second+over}. Add the requested groups.`,x);
 const test=2*k+1;
 const statements=[
  [`Is u divisible by ${2*test}? I. u is even. II. u is divisible by ${test}.`,2,`2 and ${test} are coprime, so both conditions together imply divisibility by their product.`],
  [`Is u greater than ${k}? I. u² > ${k*k}. II. u > ${k-2}.`,0,'Squaring preserves order for positive integers. The second bound allows values on both sides of the target.'],
  [`What is the units digit of u? I. u is a multiple of ${10*k}. II. u leaves remainder 0 when divided by 10.`,3,'Each statement forces a zero units digit independently.'],
  [`What is u? I. u divides ${2*k}. II. u is a multiple of ${k}.`,4,`Both ${k} and ${2*k} satisfy both facts. The exact number remains unknown.`],
  [`Is u a perfect square? I. u is divisible by ${k}. II. u = ${k*k}.`,1,`The second statement gives ${k} squared. Divisibility alone cannot determine whether u is square.`]
 ][n%5];
 const labels=['I alone only','II alone only','Both together only','Either alone','Even both insufficient'];
 add('Data sufficiency',`For a positive integer u, determine sufficiency. ${statements[0]}`,labels[statements[1]],labels.filter((_,j)=>j!==statements[1]).slice(0,3),statements[2]);
 const pa=2*k,pb=3*k,pc=5*k;
 num('Scheduling',`Three bells chime every ${pa}, ${pb} and ${pc} minutes. They chime together at noon. ${['After how many minutes will all three next coincide?',`How often will all three coincide in the next ${30*k*x+15} minutes, excluding noon?`,`In the next ${30*k*x} minutes, including the endpoint but excluding noon, how many times do the first two coincide without the third?`][t]}`,[30*k,x,4*x][t],`All three align every ${30*k} minutes. ${['This is the least common multiple of the three intervals.','Count complete intervals after noon.',`The first two align every ${6*k} minutes. Four of every five such events exclude bell three.`][t]}`,t?1:k);
 const caps=[12+k,14+k,16+k,18+k];
 num('Optimisation',`Four boxes hold at most ${caps.join(', ')} files respectively. You must store ${2*k+33} files. What is the ${['fewest boxes needed','fewest empty spaces possible if exactly three boxes are used','largest number of files you can guarantee in every box if you distribute them as evenly as possible'][t]}?`,[2,k+9,Math.floor((2*k+33)/4)][t],[
  'One box is too small. The two largest together have one spare space.',
  `The three smallest have capacity ${3*k+42}. Subtract ${2*k+33} files to get unused space.`,
  'Divide the total by four and take the floor. Even the smallest capacity is enough for that many files.'][t]);
 const target=x*5-2*k;
 if(n%2)num('Linear constraints',`Each correct response earns 5 marks, each wrong one loses 2 and blanks score zero. A candidate answers ${k+x} questions and scores ${target}. ${t===2?`The test has ${2*k+15} questions. `:''}Find the number ${['correct','wrong','wrong or blank'][t]}.`,[x,k,2*k+15-x][t],`Let c be correct. Solve 5c − 2(${k+x} − c) = ${target} to find c. ${t?'Subtract c from the relevant total.':'Use the number answered, excluding blanks.'}`);
 else num('Probability',`A box contains ${k} red and ${m} white balls. Two are drawn uniformly without replacement. If the probability of ${t===2?'at least one red':t?'matching colours':'two white'} is written over the unreduced denominator ${choose2(k+m)}, find its numerator.`,[choose2(m),choose2(k)+choose2(m),choose2(k+m)-choose2(m)][t],`Count unordered pairs. There are ${choose2(m)} white pairs, ${choose2(k)} red pairs and ${k*m} mixed pairs. Add the qualifying cases.`,k);
 const root=k+1;
 num('Quadratics',`The roots of z² − ${2*root+3}z + ${root*(root+3)} = 0 are a and b. Find ${['the larger root','a² + b²','(a + 1)(b + 1) + (a − 1)(b − 1)'][t]}.`,[root+3,root**2+(root+3)**2,2*root*(root+3)+2][t],`The polynomial factors as (z − ${root})(z − ${root+3}). Substitute these roots in the expression.`,t?2:1)
}
