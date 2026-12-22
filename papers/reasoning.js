'use strict';
function reasoningPaper(n,t,{add,num}){
 const a=n+2,b=n+4,k=n+7;
 const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ',letter=i=>letters[(i+260)%26];
 const group=Array.from({length:5+t},(_,i)=>letter(n+i));
 const line=examShuffle(group,n*1789);
 const [p,q,r,s,u]=line;
 const sequence=Array.from({length:6},(_,i)=>[a+i*b+i*(i-1)/2,b+i*i*a,a*(i+1)**2+i][t]);
 num('Series',`Complete the series using constant second differences. ${sequence.slice(0,5).join(', ')}, …`,sequence[5],`The consecutive jumps increase by ${sequence[2]-2*sequence[1]+sequence[0]}. Add ${sequence[5]-sequence[4]} to the last term.`,a);
 const word=['PLANE','CABLE','SHIFT','RIVER','PLANT','TRAIN','CROWN','BRAIN','LIGHT','SCOPE'][n-1];
 const encode=(w,d,back=false)=>{
  const out=[...w].map((c,i)=>letter(letters.indexOf(c)+(t&&i%2?-d:d)));
  return (back?out.reverse():out).join('')
 };
 const key=encode(word,a,t===2);
 add('Coding patterns',`Move ${t?'odd-position letters forward and even-position letters backward':'every letter forward'} by ${a} places, wrapping around the alphabet. ${t===2?'Reverse the result. ':''}Encode ${word}.`,key,[encode(word,a+1,t===2),encode(word,a-1,t===2),encode(word,-a,t===2)],`Starting at position one, the shifted letters are ${encode(word,a)}. ${t===2?'Read them in reverse.':'Read them from left to right.'}`);
 const count=3*k+5,rank=k+1;
 num('Ranking',`In a queue of ${count}, ${p} is ${rank} from the front. ${['What is the position from the back?',`${q} is ${a} places behind ${p}. Find ${q}’s position from the back.`,`${q} is ${a} places behind ${p}. They swap and ${b} new people join at the back. Find ${p}’s position from the back.`][t]}`,count+1-rank-(t?a:0)+(t===2?b:0),`Add one to the final length ${count+(t===2?b:0)} and subtract the front position ${rank+(t?a:0)}.`);
 const walk=t===0?`Walk ${3*a} m east and ${4*a} m north.`:t===1?`Face east. Walk ${5*a} m, turn left for ${4*a} m and then left for ${2*a} m.`:`Starting north, walk ${6*a} m, right for ${7*a} m, right for ${2*a} m and right for ${4*a} m.`;
 num('Directions',walk+' Find your straight-line distance from the start in metres.',5*a,`The final offsets are ${3*a} m east and ${4*a} m north. Apply the 3–4–5 right triangle ratio.`,a);
 const weekdays=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
 const day=(n+1)%7,offset=[12*n+5,-18*n-1,42*n+9][t];
 const answer=weekdays[(day+offset+700)%7];
 add('Calendar',`An event falls on ${weekdays[day]}. What weekday is ${Math.abs(offset)} days ${offset>0?'after':'before'} it?`,answer,examShuffle(weekdays.filter(w=>w!==answer),127*n).slice(0,3),`Ignore complete weeks. Move ${Math.abs(offset)%7} days ${offset>0?'forward':'backward'} from ${weekdays[day]}.`);
 const mm=15*(1+n%3),angle=Math.abs(n*30-5.5*mm);
 num('Clocks',`At ${n} hours ${mm} minutes on an analogue clock, find the ${t===2?'larger':'smaller'} angle in degrees between the hands.`,t===2?Math.max(angle,360-angle):Math.min(angle,360-angle),`The hour hand has turned ${30*n+mm/2}° and the minute hand ${6*mm}°. Compare the difference with its complement to 360°.`,7.5);
 const values=Array.from({length:5},(_,i)=>letter(n+i*a+i*(i-1)/2));
 const last=letters.indexOf(values[4]);
 add('Letter series',`Each forward jump increases by one place, with wraparound after Z. Continue ${values.slice(0,4).join(', ')}.`,values[4],[letter(last-1),letter(last+1),letter(last+2)],`The first jump is ${a} positions. The fourth is ${a+3}, taking ${values[3]} to ${values[4]}.`);
 const labels=['pilots','artists','dancers','bakers','editors','scientists','drivers','singers','athletes','authors','nurses','designers'];
 const [A,B,C]=labels.slice(n-1);
 const syllogisms=[
  [`All ${A} are ${B}. No ${B} are ${C}.`,`No ${A} are ${C}.`,`Some ${A} are ${C}.`,`All ${B} are ${A}.`,`All ${C} are ${B}.`,`The entire ${A} group sits inside the ${B} group, which excludes ${C}.`],
  [`Some ${A} are ${B}. All ${B} are ${C}.`,`Some ${C} are ${A}.`,`Every one of the ${A} is among the ${C}.`,`No ${C} are ${A}.`,`All ${C} are ${B}.`,`At least one of the ${A} belongs to both other groups. The inclusion need not be reversible.`],
  [`No ${A} are ${B}. Some ${C} are ${B}.`,`Some ${C} are outside the group of ${A}.`,`All ${C} are ${A}.`,`No ${C} are ${A}.`,`Some ${A} are ${B}.`,`The members common to ${C} and ${B} cannot be ${A}. Other members may overlap.`]
 ][t];
 add('Syllogisms',syllogisms[0]+' What must follow?',syllogisms[1],syllogisms.slice(2,5),syllogisms[5]);
 const target=word.slice(0,3),scores=[...target].map(c=>letters.indexOf(c)+1);
 num('Coding patterns',`With A = 1 through Z = 26, ${['add the letter values of','double the middle value and add both outer values in','multiply the outer values and add the middle one in'][t]} ${target}.`,
 [scores[0]+scores[1]+scores[2],scores[0]+2*scores[1]+scores[2],scores[0]*scores[2]+scores[1]][t],`The values are ${scores.join(', ')}. ${['Add all three.','Use the middle one twice.','Multiply the first and last before adding the middle one.'][t]}`,2);
 const places=line.length;
 const clues=examShuffle(line.slice(1).map((v,i)=>i%2?`${v} immediately follows ${line[i]}`:`${line[i]} is immediately before ${v}`),n*91).join('. ');
 function pick(topic,text,ans,choices,why){add(topic,text,ans,examShuffle(choices.filter(c=>c!==ans),n*707).slice(0,3),why)}
 const order=`${group.join(', ')} present once each in consecutive slots. ${clues}. `;
 pick('Scheduling',order+`Who occupies slot ${t+2}?`,line[t+1],group,`Connect adjacent pairs into one chain. The presentation order is ${line.join(' → ')}.`);
 const swap=line.slice();[swap[0],swap[t+2]]=[swap[t+2],swap[0]];
 pick('Scheduling',order+`After the schedule is fixed, the first speaker swaps with ${line[t+2]}. Who now follows ${p}?`,swap[t+3],group,`After the exchange the new order is ${swap.join(' → ')}. Read the slot after ${p}.`);
 const rooms=['Red','Blue','Green','Gold','White','Black','Pink'].slice(0,places);
 const table=examShuffle(rooms,223*n);
 const seating=`${group.join(', ')} each choose one different room. ${line.slice(1).map((v,i)=>v+' chooses '+table[i+1]).join(', ')}. The rooms are ${rooms.join(', ')}. `;
 pick('Elimination',seating+`Which room is left for ${p}?`,table[0],rooms,`Cross off each assigned room. Only ${table[0]} is absent from the assignments.`);
 const series=Array.from({length:4},(_,i)=>a*2**i+b*(2**i-1));
 num('Series',`Each term doubles the previous one and adds a fixed integer. What replaces the gap in ${series[0]}, ${series[1]}, ?, ${series[3]}?`,series[2],`Subtract twice ${a} from ${series[1]} to get ${b}. Double ${series[1]} and add ${b}.`,2);
 const kin=[
  [`${p} is the sister of ${q}. ${q} is the father of ${r}. How is ${p} related to ${r}?`,'Aunt','A father’s sister is an aunt.'],
  [`${q} is the only son of ${p}. ${r} is the daughter of ${q}. How is ${r} related to ${p}?`,'Granddaughter','The daughter of a son is a granddaughter.'],
  [`${r} is the mother of ${s}. ${p} is the father of ${r}. ${u} is the sister of ${p}. How is ${u} related to ${s}?`,'Great-aunt','A sister of a grandparent is a great-aunt.']
 ][t];
 pick('Relations',kin[0],kin[1],['Aunt','Granddaughter','Great-aunt','Sister','Mother'],kin[2]);
 const total=k*4;
 num('Sets',`In a club of ${total}, ${2*k} members swim, ${2*k+1} cycle and ${n} do neither. How many ${['do both','swim but do not cycle','do exactly one sport'][t]}?`,[n+1,2*k-n-1,total-2*n-1][t],`The union is ${total-n}. Subtract it from the sum of memberships to find ${n+1} in both. ${['This is the required overlap.','Subtract the overlap from all swimmers.','Subtract the overlap from the union.'][t]}`);
 const pos=n%3;
 const rotation=`${group.join(', ')} stand clockwise in a circle in that order. `;
 pick('Circular order',rotation+`Start at ${group[pos]}, move ${b} places clockwise then ${t+1} anticlockwise. Where do you stop?`,group[(pos+b-t-1)%places],group,`The net movement is ${b-t-1} positions clockwise. Remove full laps of ${places}.`);
 const power=t+2;
 add('Classification',`Which number is not a perfect ${['square','cube','fourth power'][t]} in this group of values starting at ${a**power}?`,a**power+1,[a**power,(a+1)**power,(a+2)**power],`The other three are exact powers of ${a}, ${a+1} and ${a+2}. This value is one above ${a} raised to ${power}.`);
 const alpha=letter(n+1);
 pick('Implication',`If switch ${alpha} is on then ${q}1 lights up. If ${q}1 lights up then alarm ${s}2 sounds. The alarm is silent. Which claim follows?`,`${alpha} is off`,[`${alpha} is off`,`${alpha} is on`,`${q}1 is lit`,'The alarm sounded earlier'],`Silence rules out a lit ${q}1, which in turn rules out an active switch ${alpha}.`);
 const moves=2*k;
 num('Ranking',`${q} starts in position ${moves} in a race, overtakes ${a} runners and is then passed by ${n} others. ${t?'Two runners ahead drop out. ':''}What is the new position?`,moves-a+n-(t?2:0),`Subtract the people overtaken, add those passing and subtract any withdrawals ahead. Start at ${moves}.`);
 num('Number analogy',`Use the same rule as ${a} → ${a*a+b}, ${b} → ${b*b+b}. Square the input and add a constant. What is the output for ${k}?`,k*k+b,`After squaring, the fixed increment is ${b}. Compute ${k}² + ${b}.`,a)
}
