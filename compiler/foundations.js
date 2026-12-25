'use strict';
// Original practice, with stable Arena IDs. No course files are embedded.
const arrayExercises=[
 ['Conveyor inspection','A warehouse receives crates on a conveyor in the order shown by the scanner. The supervisor accepts a shipment only if no crate is lighter than the crate immediately before it. Equal weights are allowed. The scanner cannot reorder the shipment. Print YES if it passes inspection and NO otherwise.',
 'Compare consecutive weights. One decrease is enough to reject the shipment.',
 'for(int i=1;i<n;i++) if(a[i]<a[i-1]){ cout<<"NO"; return 0; }\ncout<<"YES";',
 a=>a.every((x,i)=>!i||x>=a[i-1])?'YES':'NO'],
 ['Dispatch record','A courier office records the number of parcels dispatched each day. A day earns a gold badge only when its count exceeds every earlier count. The first day always earns a badge, even if the office was closed. Matching an earlier record earns nothing. Print the number of badges awarded.',
 'Maintain the largest count already processed. Initialise it below every valid count.',
 'int best=-1,count=0;\nfor(int x:a) if(x>best){best=x; ++count;}\ncout<<count;',
 a=>{let high=-1,count=0;for(const x of a)if(x>high){high=x;count++}return count}],
 ['Missing roll number','A training centre issued consecutive roll numbers starting at 1. Exactly one student is absent. The other students scanned their badges once each, in arbitrary order. Given n scans, the original class had n + 1 students. Print the missing roll number. The absent student could be the first or the last.',
 'Subtract the sum of the scans from the sum of 1 through n+1. Multiply in 64 bits.',
 'long long left=1LL*(n+1)*(n+2)/2;\nfor(int x:a) left-=x;\ncout<<left;',
 a=>((a.length+1)*(a.length+2)/2-a.reduce((s,v)=>s+v,0))],
 ['Standby queue','A service centre records ticket numbers in the order customers arrive. Zero represents a standby slot. Move all standby slots to the back, while preserving the original order of every positive ticket, including repeated tickets. No slot may be deleted. Print the updated queue as space-separated integers.',
 'Copy nonzero tickets to the next write position. Fill the unused suffix with zeros.',
 'int w=0;\nfor(int x:a) if(x) a[w++]=x;\nwhile(w<n) a[w++]=0;\nfor(int i=0;i<n;i++){if(i) cout<<" "; cout<<a[i];}',
 a=>[...a.filter(Boolean),...a.filter(x=>!x)].join(' ')],
 ['Evening shift rotation','Each entry is the number of support calls handled by a desk. For the evening shift, the last desk takes the first position. Every other desk moves exactly one position to the right. Keep repeated and empty desks in the report. Print the rearranged counts separated by spaces. A single desk stays in place.',
 'Save the last entry before overwriting anything. Shift from right to left.',
 'int last=a[n-1];\nfor(int i=n-1;i>0;--i) a[i]=a[i-1];\na[0]=last;\nfor(int i=0;i<n;i++){if(i) cout<<" "; cout<<a[i];}',
 a=>[a.at(-1),...a.slice(0,-1)].join(' ')]
];
arrayExercises.forEach(([title,story,approach,body,solve],i)=>{
 const missing=i===2;
 const cases=missing?[[2,4,1],[3,1],[1],[2],[3,2,5,1],[4,2,1,3],[6,4,5,2,1]]:
 [[2,0,2,5,0],[1,1,3],[0],[0,0,0],[7,6,5,4],[0,1,1,9,1000000000],[1000000000,0,5,0,5,9]];
 const [sample,worked,...tests]=cases.map(a=>[a.length+'\n'+a.join(' '),String(solve(a))]);
 arenaBank.push({id:'ar-array-0'+(i+1),title,skill:'arrays',level:i<3?'Easy':'Medium',
  prompt:story+'\n\nRead n (1 to 100000), followed by n '+(missing?'distinct integers between 1 and n + 1.':'integers from 0 to 1000000000.'),
  sample,worked,tests,hints:['Trace the original array in order.',approach,'Check the smallest valid array.'],
  time:'n',space:'n',solution:'#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n int n; cin>>n;\n vector<int> a(n);\n for(int &x:a) cin>>x;\n '+body.replaceAll('\n','\n ')+'\n return 0;\n}'})
});

const pyqBook='Previous Year Coding Questions',numberBook='TCS NQT Number Based Coding Questions';
const foundationTopics=[
 ['Arrays','array',[1,2,3,4,5],
 'Read n values into a vector. Indices run from 0 to n−1. Start at 1 when comparing a value with its left neighbour. For an in-place update, check which values you still need before writing.',
 'vector<int> a(n);\nfor (int &x : a) cin >> x;\nfor (int i=1; i<n; ++i)\n    if (a[i] < a[i-1]) ++drops;',
 'For [2, 2, 1, 4], only 2 → 1 is a drop. A single entry has no neighbour. Initialise drops to zero.',pyqBook,218,'Missing roll number'],
 ['Strings','strings',[1,3,2,4,5],
 'Read a single word with cin. Walk its characters in order. Use a second string for filtered output. For a palindrome compare opposite positions only up to the middle.',
 'string out;\nfor (char c : s)\n    if (out.empty() || out.back()!=c) out+=c;',
 'For aaabba, the runs are aaa, bb, a. Keeping one letter per run gives aba. A later a is still needed.','String Easy Medium',1,'String practice'],
 ['Conditions & arithmetic','rules',[1,2,3,4,5],
 'Translate each business rule into a condition. Check equality separately at slab boundaries. Use integer division for complete groups and the remainder for leftovers.',
 'long long trips = a/b + (a%b != 0);\nlong long cost = trips*c;',
 'A bus with 5 seats needs 2 trips for 10 riders and 3 for 11. Use a wide type before multiplying.','TCS 2026 Solutions',16,'Parking charges'],
 ['Digit maths','numbers',[1,3,4,10,12],
 'Take the last decimal digit with % 10. Remove it with integer division by 10. Work on a copy if you need the original number later.',
 'int sum=0;\nfor (int x=n; x>0; x/=10) sum+=x%10;',
 'For 407 the digits arrive as 7, 0, 4. Their sum is 11. Reversing 120 numerically gives 21.',pyqBook,221,'Digit sum and primality'],
 ['Factors & divisibility','numbers',[7,8,14,11,16],
 'Factors come in pairs. Test divisors only up to the square root. A perfect square has one unpaired middle factor. For prime factorisation divide out all copies of each prime.',
 'int count=0;\nfor (int d=1; d<=n/d; ++d)\n    if (n%d==0) count += d==n/d ? 1 : 2;',
 '36 gives (1,36), (2,18), (3,12), (4,9), (6,6). Count 6 once to get 9 divisors.',numberBook,1,'Number practice index'],
 ['Sorting','greedy',[2,3,5,10,16],
 'Sort when the original positions do not matter. Equal values become neighbours. To minimise a pairwise difference, inspect adjacent elements in sorted order.',
 'sort(a.begin(), a.end());\nfor (int i=1; i<n; ++i)\n    gap=min(gap,a[i]-a[i-1]);',
 'For [8,2,8,4] sorting gives [2,4,8,8]. The smallest gap is 0. Initialise gap to INT_MAX and handle n below 2 first.', 'TCS 2026 Solutions',7,'Custom sort'],
 ['Hashing with unordered_map','maps',[4,2,3,6,7],
 'Use the ID as the key and its count as the value. A missing integer count starts at zero with operator[]. Iteration order is unspecified, so handle ties explicitly.',
 'unordered_map<int,int> freq;\nlong long pairs=0;\nfor (int x:a) {\n    pairs += freq[x];\n    ++freq[x];\n}',
 'For [8,3,8,8] the last two 8s add 1 and 2 pairs. Count before incrementing to avoid pairing an entry with itself.',pyqBook,232,'Sum of singleton IDs'],
 ['Character frequencies','strings',[8,7,12,13,19],
 'A lowercase alphabet has just 26 keys. Count characters in a fixed table. When the first occurrence matters, inspect the original string again in order.',
 "int freq[26]={};\nfor (char c:s) ++freq[c-'a'];\nfor (char c:s) if(freq[c-'a']==1){\n    cout<<c; break;\n}",
 'In cacao, c and a each appear twice. The first unique letter is o. One odd count can occupy the centre of a palindrome.', 'TCS 2026 Solutions',18,'Balloon problem'],
 ['Hashing positions & sets','maps',[1,13,9,10,12],
 'Use a set for membership. To measure distances, store an index instead of a count. Keep the earliest index for maximum separation and the latest for minimum separation.',
 'unordered_map<int,int> last;\nfor (int i=0; i<n; ++i) {\n    if (last.count(a[i])) gap=min(gap,i-last[a[i]]);\n    last[a[i]]=i;\n}',
 'In [6,2,6,6] the closest equal positions differ by 1. The farthest differ by 3. Index zero is valid, so test membership explicitly.',pyqBook,212,'Vote tracking'],
 ['Prefix sums','prefix',[2,3,5,8,9],
 'A prefix total records the sum before an index. Store an extra leading zero so a range beginning at index zero needs no special handling.',
 'vector<long long> p(n+1);\nfor(int i=0;i<n;i++) p[i+1]=p[i]+a[i];\n// Inclusive range [l,r]\nlong long sum=p[r+1]-p[l];',
 'For [4,−7,5] the prefix totals are [0,4,−3,2]. Indices 1 through 2 sum to 2−4 = −2.',pyqBook,236,'Running totals'],
 ['Fixed sliding window','windows',[2,1,3,7,8],
 'Every valid interval contains exactly k consecutive readings. Add the incoming value and remove the one k positions behind. Record a result only after the first k arrivals.',
 'long long sum=0;\nfor(int r=0;r<n;++r){\n    sum+=a[r];\n    if(r>=k) sum-=a[r-k];\n    if(r>=k-1) cout<<sum<<" ";\n}',
 'For [2,5,1,4] with k=2 the sums are 7, 6 and 5. Exactly n−k+1 windows exist.','Array Medium Solution',1,'Subarray practice'],
 ['Variable sliding window','windows',[9,10,13,18,20],
 'Here k describes a condition. Move the right boundary once per reading. For the longest valid sum, shrink while invalid. For the shortest sufficient sum, record and shrink while valid. Sum-based shrinking assumes nonnegative values.',
 'int l=0,best=0;\nlong long sum=0;\nfor(int r=0;r<n;++r){\n    sum+=a[r];\n    while(sum>k) sum-=a[l++];\n    best=max(best,r-l+1);\n}',
 'For [2,1,3,1] and a budget of 4, adding 3 forces 2 out. Adding the last 1 forces the first 1 out. The longest length is 2. For distinct counts keep a frequency table. For a range bound maintain ordered counts.',pyqBook,210,'Extra two-pointer example'],
 ['Matrices','grids',[1,4,5,2,3],
 'Visit rows on the outside and columns on the inside. Reset row-specific counters for every row. On a square board the main diagonal satisfies i==j and the other diagonal satisfies i+j==n−1.',
 'for(int i=0;i<n;i++)\n    for(int j=0;j<n;j++)\n        if(i+j==n-1) total+=a[i][j];',
 'In a 3×3 board the opposite diagonal visits (0,2), (1,1), (2,0). Add one to both coordinates for one-based output.','Problem Solving Sheet - Updated',0,'Matrix exercises · rows 37–42'],
 ['Greedy decisions','greedy',[1,4,11,8,18],
 'Identify what can safely be chosen first. Check whether swapping a chosen item for a cheaper or heavier one preserves feasibility. Sort when this makes the decision visible.',
 'sort(a.begin(),a.end());\nlong long cost=0;\nfor(int i=0;i<(n+1)/2;i++) cost+=a[i];',
 'When buying two of [9,2,4,7], choose 2 and 4. Replacing either with an unchosen item only raises the cost. For pairing problems, test both extremes.',pyqBook,226,'Choosing top-ranked entries']
].map(([name,skill,numbers,lesson,code,trace,book,page,reference],index)=>({
 name,index,lesson,code,trace,book,page,reference,ids:numbers.map(n=>'ar-'+skill+'-'+String(n).padStart(2,'0'))
}));

const foundationStories=[
 [],
 ['A speech engine estimates the duration of a station announcement from the vowels in its route code. A repeated vowel still needs its own time slot.',
 'A transmitter sends alternating letters over two channels. The first letter goes to the primary channel and the receiver needs just that stream.',
 'A warehouse prints a label that must be readable from either end of a conveyor. The machine may reverse the order but cannot rearrange any letters.',
 'A faulty keyboard repeats a character several times before releasing it. Restore the intended message under the assumption that every uninterrupted run came from a single key press.',
 'A courier masks each destination code before publication. After the final letter of the alphabet the substitution table begins again at a.'],
 ['A venue hires a shuttle for an event. Every rider must travel and the operator charges the full rate even on a partially occupied final trip.',
 'A production shift runs jobs back to back without breaks. The clock wraps at midnight, and the handover display does not show the date.',
 'The control room receives one reading from each of three sensors. A single extreme reading may be faulty. Report the middle observation even when sensors agree.',
 'A carpenter must use all three rods at their supplied lengths to build a rigid triangular frame. Three rods lying along a straight line cannot support the sign.',
 'A depot distributes the same whole number of items to each branch. Branches cannot pool partly filled boxes. Include both depot leftovers and unpacked branch stock in the final count.'],
 ['A turnstile validates a numeric badge by adding its printed digits once. The sum itself is the checksum, even when it has multiple digits.',
 'A locker was wired with its decimal display reversed. Recover the displayed integer after dropping any zeros that would appear on the left.',
 'The accounts team approves vouchers only when their ID can be split into equal groups using its digit sum as the group size.',
 'A keypad records which numeric keys were pressed for an access code. Pressing a key repeatedly does not increase the number of keys that need servicing.',
 'A rotating display moves its rightmost digit to the far left at every alarm. Report the numeric value after just one alarm.'],
 ['A factory distributes keys into identical bundles. Every key must belong to one bundle and bundle sizes of one and the entire stock are both allowed.',
 'A supplier labels a pack perfect when its smaller positive factors add up to the pack size. The size itself cannot contribute.',
 'A warehouse arranges a fixed number of identical square pallets in a filled rectangle. It needs the shortest possible fence around the outside with no empty positions.',
 'An engineer assigns one alarm to each different prime dividing a gear count. Repeated copies of the same prime trigger only one alarm.',
 'A ticket office assigns serials starting at one. A serial qualifies for a prize only when it shares no factor greater than one with the final serial.'],
 ['A buyer needs quotes from two different sellers. Identical quotes are permitted when submitted by different sellers. Report the combined minimum.',
 'An auctioneer needs a fallback bid if all winners at the highest price withdraw. Duplicate winning bids must be skipped.',
 'A shop compares products to flag the closest pair of prices. Two different products with the same price make a valid pair.',
 'A chain will standardise every branch price. Each unit of either increase or decrease costs the same. Management needs the least total adjustment.',
 'A team can select any three rods from a shipment to build a nondegenerate triangular stand. Among valid stands choose the longest total boundary.'],
 ['A visitor log stores one badge number per entry. At closing time the receptionist needs the total visits made by the last person to enter, including that final visit.',
 'A receipt printer may have issued the same number repeatedly. Investigate each duplicated number once regardless of the number of extra copies.',
 'A poll stores one candidate ID per vote. The election software must always return the same winner even when several candidates share the lead.',
 'An invoice audit excludes every occurrence of a duplicated number. Add the remaining invoice numbers themselves to obtain the audit checksum.',
 'Each guest can invite any other guest with the same badge code. Count a pair only once, even if both guests invite one another.'],
 ['A font designer wants a test word containing every lowercase letter. Append as few letters as possible. Existing letters cannot be removed.',
 'A stamping machine needs the earliest letter whose stamp will be used exactly once in the entire batch. The order of the original batch matters.',
 'An access panel displays each letter the first time it is scanned. Later scans of that letter are ignored, even after intervening scans.',
 'A sign maker can rearrange the available letter tiles freely. Every tile must be used to form a single mirror-symmetric word.',
 'Two inspectors take equal numbers of letters from opposite ends of a label. They need identical letter inventories, but the middle may be left untouched.'],
 ['A depot sees a route ID each time a van arrives. Several vans may follow the same route. Estimate the number of route boards the depot must print.',
 'A museum updates its unique visitor total after every scan. Returning guests must leave the displayed total unchanged, but a value is still printed.',
 'A fraud monitor flags the two closest uses of the same payment token. Measure separation by subtracting scan positions. Adjacent scans are one unit apart.',
 'An engineer tracks how long a repeated signal stays visible in a log. For each ID consider its first and final appearances, then report the widest separation.',
 'Two branches recorded their customer lists consecutively. Count a common customer only once even when that customer visited each branch multiple times.'],
 ['A bank migrated a ledger containing daily net changes. Reconstruct the statement in chronological order, applying each change before printing the balance.',
 'A treasury team audits a sequence of deposits and withdrawals. Find the lowest reserve observed under the reporting convention below.',
 'A prepaid account starts empty. Identify the earliest close of business when the balance is back at the opening value.',
 'A finance team considers splitting its reporting period after any day except the last. It needs the number of splits where the first period contributes more than the second.',
 'Two teams will audit consecutive portions of a ledger. Each must receive at least one complete day and together they must cover all entries. Balance their net changes as closely as possible.'],
 ['An analyst updates a rolling revenue report once per day. The first entry can be published only after k complete days, then the reporting interval moves forward one day at a time.',
 'A festival can advertise a single uninterrupted promotion lasting exactly k days. The organisers want the largest combined revenue of any eligible schedule.',
 'A transmitter records zero when a signal is lost. Find the most dropouts that would appear in any report spanning exactly k consecutive readings.',
 'A packaging line can divide a batch equally between two trucks only when its total is even. Evaluate every possible batch of exactly k adjacent production days.',
 'Several campaigns may tie for the largest revenue. Count every starting position that achieves that maximum over k consecutive days, including overlapping campaigns.'],
 ['A portable device can run while its total energy use remains within a budget. Each reading covers one minute. Find the longest uninterrupted session that the battery can support.',
 'A reservoir must collect enough water to meet a delivery target. The pump can start at any reading. Minimise the number of consecutive readings required.',
 'A monitoring team reviews every affordable interval, including overlapping ones. Two intervals with different endpoints count separately even if their totals are identical.',
 'A streaming service logs a channel ID per request. A qualifying interval must have exactly the requested variety of channels. Repeat requests do not increase variety.',
 'A microphone is stable while the difference between the loudest and quietest readings in an interval stays within tolerance. Individual adjacent changes alone cannot establish stability.'],
 ['A theatre records each occupied seat with a one and each empty seat with a zero. Reconcile the seating chart with ticket sales.',
 'A transit controller needs platforms with no arriving trains in any time slot. Each row lists one platform and a one denotes an arrival.',
 'A maintenance crew inspects rows from top to bottom and cells from left to right. It stops at the first active sensor and reports its location.',
 'An airport tests the line of lights joining the upper right and lower left corners of its square display. Ignore all lights away from that line.',
 'A museum counts active displays on one side of the diagonal running from top left to bottom right. Do not include the diagonal itself.'],
 ['A clearance sale makes the most expensive product in a basket free. If several products tie, only one is free. The cashier must still process the entire basket.',
 'A procurement team must select at least half the available items, rounding up. All prices are positive, and the team wants to spend as little as possible.',
 'A manager needs a selection worth strictly more than the remaining stock combined. Minimise the number of selected products. Exactly half is insufficient.',
 'A supermarket lets a shopper group products into disjoint pairs. The cheaper item in each pair is free. All unpaired products must be paid for in full.',
 'A transport company may combine light passengers in one coach but must obey both the seat and weight limits. Minimise the number of coaches sent out.']
];
// Keep every reference implementation in the frequency lesson on the same container.
const frequencySolutions=[
 'cout << freq[a.back()];',
 'int duplicates=0;\n    for(auto p:freq) if(p.second>=2) ++duplicates;\n    cout << duplicates;',
 'int winner=a[0];\n    for(auto p:freq)\n        if(p.second>freq[winner] || (p.second==freq[winner] && p.first<winner))\n            winner=p.first;\n    cout << winner;',
 'long long sum=0;\n    for(auto p:freq) if(p.second==1) sum+=p.first;\n    cout << sum;',
 'long long pairs=0;\n    for(auto p:freq) pairs+=1LL*p.second*(p.second-1)/2;\n    cout << pairs;'
];
const frequencyHints=['Look up the last ID in the frequency table.','Count keys with frequency at least two.','Break ties by comparing the IDs explicitly. Hash iteration order can vary.','Add only keys whose counts are one.','A group of size f contributes f × (f−1) / 2 unordered pairs.'];
const foundationById=new Map();
for(const topic of foundationTopics)topic.ids.forEach((id,i)=>{
 const q=arenaBank.find(x=>x.id===id);
 if(topic.index===6){
  q.time='n on average';
  q.hints[1]=frequencyHints[i];
  q.solution='#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n    int n; cin >> n;\n    vector<int> a(n);\n    unordered_map<int,int> freq;\n    for(int &x:a){ cin >> x; ++freq[x]; }\n    '+frequencySolutions[i]+'\n    return 0;\n}'
 }
 const story=foundationStories[topic.index][i];
 if(story)q.prompt=story+'\n\n'+q.prompt;
 foundationById.set(id,topic)
});
function topicSteps(topic){
 return topic.ids.map((id,i)=>{
  const q=arenaById.get(id),score=arenaScore(q);
  const arjun=typeof arjunLabel==='function'?arjunLabel(id):'';
  return {kind:'arena',id,pyq:!!q.no,arjun,title:q.title,min:arenaTime(q),complete:score===50,action:'arena-question:'+id,
   detail:'Q'+(i+1)+' · '+(arjun?arjun+' · ':'')+(q.no?'PYQ · '+previousLabel(q):topic.name)+' · '+q.level+(score===null?'':' · '+score/10+'/5 tests')}
 })
}
function applyFoundations(schedule,weekly){
 if(typeof assignArjunLessons==='function')assignArjunLessons();
 const order=[...foundationTopics];
 let pos=0;
 for(const d of schedule.slice(1)){
  if(pos===order.length)break;
  const off=d.archive?(state.availability?.[iso(date(d.index))]??weekly[date(d.index).getDay()])===0:d.available===0;
  if(off)continue;
  if(!d.archive&&d.left<=2)break;
  const chosen=state.topicDays?.[d.index],at=order.findIndex(t=>t.index===chosen);
  if(at>=pos)[order[pos],order[at]]=[order[at],order[pos]];
  const topic=order[pos++];
  d.topic=topic;d.phase='Coding foundations · '+pos+'/14';
  d.graded=false;d.full=false;d.deferred=false;d.blocked=false;d.carry=[];
  const candidates=topicSteps(topic);
  d.topicSet=candidates;
  d.budget=d.available??180;
  d.run=[];
  for(const t of candidates){
   if(plannedMinutes(d)+t.min>d.budget)break;
   d.run.push(t)
  }
  const aptitude=d.tasks.filter(t=>t.type>0&&t.type<5&&t.day===d.index);
  for(const t of aptitude)if(plannedMinutes(d)+t.min<=d.budget)d.run.push(t);
  d.optional=aptitude.filter(t=>!d.run.includes(t));
  d.policy={...d.policy,phase:topic.name}
 }
}
function topicPanel(d){
 const t=d.topic;
 const papers=d.topicSet.filter(s=>s.pyq);
 const arjun=d.topicSet.filter(s=>s.arjun);
 const count=d.topicSet.filter(s=>s.complete).length;
 const extras=d.topicSet.filter(s=>!d.run.includes(s));
 return `<div class="plan-summary foundation">
 <div class="between actions"><b>${count}/5 solved · ${t.name}</b>${button('topics','Choose topic','chip')}</div>
 <p>${arjun.length?arjun.filter(s=>s.complete).length+'/'+arjun.length+' Arjun solved · ':''}${papers.length?papers.filter(s=>s.complete).length+'/'+papers.length+' PDF PYQs solved':'Five focused exercises'}${papers.some(s=>s.arjun)?' · Shared questions use one slot':''}</p>
 <details><summary>Study · ${t.name}</summary>${topicLesson(t)}</details>
 ${lessonPrevious(t)}
 ${extras.length?`<details><summary>More on this topic · ${extras.length} outside your time budget</summary>${extras.map(s=>button(s.action,(s.arjun?s.arjun+' · ':s.pyq?'PYQ · ':'')+s.title+' · '+s.min+' min','linkrow')).join('')}</details>`:''}
 ${arjun.length?button('profile','Arjun performance','chip'):''}
 <div class="actions">${button('pyq','PYQ performance','chip')+button('smart','Review past mistakes','chip')+weeklyButton()}</div>
 </div>`
}
// PDF page numbers include the book cover and index.
const paperLinks=[
 [218,'Roll call','Try the roll-call PYQ in your daily five. Explain why the full class size is one greater than the scan count.'],
 [261,'Q21 · Character shifts','Trace the configurable shift in the encoding PYQ. Handle uppercase letters and digits in separate cycles.'],
 [233,'Q9 · Shipping charges','Write a table of charge boundaries before coding. Test one value below, at and above each boundary.'],
 [228,'Q7 · Armstrong numbers','Reuse the digit loop twice. First count the digits, then add each digit raised to that count.'],
 [220,'Q4 · Prime digit sums','Combine digit extraction with a divisor check. Remember that 0 and 1 are not prime.'],
 [225,'Q6 · Student rankings','Sort records by score and keep each name attached to its score. Check what happens at the cutoff.'],
 [231,'Q8 · Single occurrences','Try the single-occurrence PYQ from this lesson. Try a list in which every number repeats and explain the resulting sum.'],
 [264,'Q22 · Character input','Build a count table from individually supplied characters. Compare that input format with a single word.'],
 [212,'Q1 · Majority element','Change the stored value from last position to frequency. Check the threshold in the question before selecting a winner.'],
 [235,'Q10 · Target sum','Relate the target interval to the difference between two prefix totals. Test a negative entry.'],
 [235,'Q10 · Subarrays','As a separate variation, require exactly three elements. Track a running sum and compare it with the target at each position.'],
 [235,'Q10 · Subarrays','Try a positive-only variation first. Explain why shrinking by sum may miss an answer once negative values are allowed.'],
 [270,'Q25 · Matrix rotation','Track where the four corners go in a rotation before transforming the interior.'],
 [225,'Q6 · Student rankings','Use the same ranking idea to justify taking the largest available values first in Supply majority.']
];
function topicLesson(t){
 const [page,label,idea]=paperLinks[t.index];
 return `<div class="flow topic-lesson"><p>${esc(t.lesson)}</p><pre>${esc(t.code)}</pre><p>${esc(t.trace)}</p>
 <b>Previous-year connection · ${esc(label)}</b><p>${esc(idea)}</p>
 <div class="actions">${source(pyqBook,page,'TCS section')}${t.book===pyqBook&&t.page===page?'':source(t.book,t.page,t.reference)}${t.index===0?source('Array Easy Medium',1,'Array exercises'):''}${t.index===6?source('KN Academy Coding Sheet',0,'Frequency drill · row 19'):''}</div>
 <small>Solve from memory before opening hints.</small></div>`
}
function topicPicker(){
 const d=current();
 modal('Coding foundations',`<p>Choose a lesson to study now. Swap a later topic into this day to keep the rest of the track in order. Drafts and grades stay with their questions.</p>
 ${foundationTopics.map(t=>{
  const slot=studyPlan.find(x=>x.topic===t);
  return `<div class="between actions"><button class="flex linkrow" data-act="learn:${t.index}">${t.name} · ${topicSteps(t).filter(x=>x.complete).length}/5</button>
  ${slot?`<small>${fmt(date(slot.index),false)}</small>`:''}
  ${d.topic&&!d.archive&&slot?.index>d.index?button('swap-topic:'+t.index,'Swap into '+fmt(date(d.index),false),'chip'):''}</div>`
 }).join('')}`)
}
function topicNext(id){
 const topic=foundationById.get(id);
 if(!topic)return;
 const ids=topic.ids,i=ids.indexOf(id);
 const q=[...ids.slice(i+1),...ids.slice(0,i)].map(key=>arenaById.get(key)).find(q=>arenaScore(q)!==50);
 if(q)return {q,reason:topic.name}
}
document.addEventListener('click',event=>{
 const [cmd,key]=(event.target.closest('[data-act]')?.dataset.act||'').split(':');
 if(cmd==='topics')return topicPicker();
 const topic=foundationTopics[Number(key)];
 if(!topic)return;
 if(cmd==='learn'){
  if(state.coding?.current)return openCoding();
  modal(topic.name,topicLesson(topic)+lessonPrevious(topic)+topicSteps(topic).map(s=>button(s.action,`<span class="flex">${s.title}<small>${s.detail}</small></span>${s.complete?ic('circle-check'):ic('arrow-right')}`,'linkrow')).join(''));
 }
 if(cmd==='swap-topic'&&current().topic&&!current().archive){
  const slot=studyPlan.find(x=>x.topic===topic);
  if(!slot||slot.index<=day)return;
  state.topicDays??={};
  state.topicDays[day]=topic.index;
  save();navigate('today',day)
 }
});
