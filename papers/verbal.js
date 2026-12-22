'use strict';
// Each column advances from introductory usage to more nuanced distinctions.
function verbalPaper(n,t,{add}){
 const i=n-1;
 function pairs(topic,prompt,text,why){
  const rows=text.split('|').map(r=>r.split('='));
  const [word,key]=rows[i];
  const choices=examShuffle(rows.filter((_,j)=>j!==i),n*127+text.length).slice(0,3).map(r=>r[1]);
  add(topic,prompt.replace('_',word),key,choices,why.replace('_',word).replace('@',key))
 }
 function vocab(text){pairs('Vocabulary','Choose the closest meaning of “_”.',text,'“_” is used to mean @.')}
 vocab('fragile=easily broken|swift=fast|vacant=unoccupied|plausible=believable|impartial=unbiased|tedious=boring and slow|prudent=careful in judgement|equivocal=open to more than one interpretation|incongruous=out of place|perfunctory=done with little care');
 vocab('assist=help|restrict=limit|obtain=acquire|rectify=correct|diminish=reduce|endorse=support publicly|disclose=reveal|mitigate=make less severe|corroborate=confirm with evidence|exacerbate=make worse');
 vocab('obstacle=barrier|reward=prize|defect=flaw|priority=matter of greatest importance|dispute=disagreement|incentive=motivation to act|consensus=general agreement|discrepancy=inconsistency|prerequisite=prior requirement|contingency=possible future event');
 vocab('annual=yearly|accurate=correct|distant=far away|spontaneous=unplanned|explicit=clearly stated|temporary=short-lived|coherent=logically connected|sporadic=occurring irregularly|ubiquitous=present everywhere|superfluous=more than necessary');
 vocab('inspect=examine closely|retain=keep|prohibit=forbid|allocate=assign|fluctuate=rise and fall|consolidate=bring together|anticipate=expect|reconcile=bring into agreement|circumvent=find a way around|repudiate=reject firmly');
 function opposite(text){pairs('Antonyms','Choose the opposite of “_”.',text,'“_” contrasts most directly with “@”.')}
 opposite('expand=contract|praise=criticise|accept=refuse|conceal=expose|accelerate=decelerate|permit=prohibit|simplify=complicate|strengthen=weaken|diverge=converge|vindicate=incriminate');
 opposite('ancient=modern|absent=present|generous=stingy|permanent=temporary|reluctant=eager|transparent=opaque|inferior=superior|meticulous=careless|ambiguous=unambiguous|transient=enduring');
 pairs('Idioms','What does “_” mean?','break the ice=put people at ease|under the weather=feeling ill|in a nutshell=in a few words|on the same page=in agreement|cut corners=skip necessary steps|hit the nail on the head=identify the exact issue|a blessing in disguise=an apparent setback that helps|read between the lines=infer an unstated meaning|move the goalposts=change the criteria unfairly|take it with a grain of salt=treat the claim with caution','In figurative usage, “_” means @.');
 pairs('Analogies','Complete the analogy. _','Painter is to brush as writer is to …=pen|Bird is to nest as bee is to …=hive|Doctor is to hospital as teacher is to …=school|Thermometer is to temperature as speedometer is to …=speed|Chapter is to book as scene is to …=play|Seed is to tree as caterpillar is to …=butterfly|Cartographer is to map as architect is to …=building plan|Orchestra is to conductor as crew is to …=captain|Glossary is to definitions as index is to …=page references|Odometer is to distance as barometer is to …=atmospheric pressure','Match the relationship in the first pair. _ The corresponding term is @.');
 pairs('Word choice','Which word means _?','a person who writes poetry=poet|a place where books are borrowed=library|a person who flies aircraft=pilot|a speech delivered without preparation=impromptu speech|the story of a person’s life written by that person=autobiography|a person who speaks several languages=polyglot|a person who studies the origin of words=etymologist|a remedy claimed to cure every disease=panacea|a statement that appears self-contradictory but may be true=paradox|an expression that softens an unpleasant fact=euphemism','The standard term for _ is “@”.');
 function row(topic,data,why){
  const [prompt,key,...rest]=data.split('\n')[i].split('|');
  add(topic,prompt,key,rest,why.replace('@',key))
 }
 row('Spelling',`Choose the correct spelling for a place of work.|office|ofice|offise|offfice
Which spelling describes what you need to achieve a goal?|necessary|neccessary|necesary|necessery
Choose the correctly spelt day of the week.|Wednesday|Wensday|Wednessday|Wednesdey
Choose the correctly spelt word for a chance to do something.|opportunity|oppertunity|oportunity|opportunitty
Which spelling means to suggest a course of action?|recommend|reccommend|recomend|recommmend
Choose the correct spelling for the care of equipment.|maintenance|maintainance|maintenence|maintnance
Select the correct spelling for the ability to withstand difficulty.|resilience|resiliance|ressilience|resillience
Choose the correctly spelt word for a person starting a business.|entrepreneur|entreprenuer|entreprenour|enterpreneur
Which spelling means careful and guided by a sense of duty?|conscientious|concientious|consciencious|consientious
Which spelling describes two things happening at the same time?|simultaneous|simultanious|simultaneus|simmultaneous`,'The standard spelling is “@”. Read it in syllables to check the vowels.');
 row('Agreement',`The box of tools ___ locked.|is|are|were|have been
Everyone in the two teams ___ the rules.|knows|know|have known|are knowing
Neither of these printers ___ colour ink.|uses|use|have used|are using
One of the new cameras ___ a cracked lens.|has|have|are having|were having
The cost of these repairs ___ beyond our budget.|is|are|were|have been
Each ticket, including the free passes, ___ a code.|carries|carry|were carrying|have carried
The engineer, together with two trainees, ___ arrived.|has|have|are|were
The number of applications received this year ___ doubled.|has|have|are|were
What the committee needs most ___ a clear deadline.|is|are|were|have been
More than one applicant ___ asked for a later date.|has|have|are|were`,'The main subject takes a singular verb here. The agreeing form is “@”.');
 row('Tenses',`She ___ the letter yesterday.|posted|posts|will post|has posted
When I was a child, we ___ here every summer.|stayed|stay|will stay|have stayed
The train ___ ten minutes ago.|departed|departs|will depart|has departed
By the time we woke up yesterday, the storm ___ already ended.|had|has|will have|is
When I reached the hall last night, the judge ___ already announced the result.|had|has|will have|was
Before she moved last year, she ___ never lived alone.|had|has|is|will have
The version they released last Friday ___ already passed all checks by Thursday night.|had|has|will have|is
By next June I ___ completed exactly ten years here.|will have|had|am|have been
By the time the new rule takes effect next year, the old licence ___ expired.|will have|had|is being|has been
By this time next week they ___ finished analysing the sample.|will have|had|are|have been`,['The finished time in the past calls for a simple past verb, “@”.','An event completed before another past event takes the past perfect with “@”.','Completion before a future deadline calls for the future perfect with “@”.'][t]);
 row('Prepositions',`We arrived ___ noon.|at|in|on|into
The result depends ___ the weather.|on|for|with|from
She is interested ___ music.|in|at|to|over
He apologised ___ the delay.|for|with|by|of
The new version is compatible ___ older devices.|with|at|for|by
Please refrain ___ speaking during the test.|from|of|for|with
The panel objected ___ the revised price.|to|with|for|on
All contractors must comply ___ the safety rules.|with|at|for|by
The delay was attributed ___ a shortage of parts.|to|for|with|on
The committee dispensed ___ the usual formalities.|with|from|by|of`,'The standard expression uses “@”. Read the phrase with its preposition as one unit.');
 row('Word choice',`Please ___ your name on the form.|write|right|rite|wright
I can ___ the station from here.|see|sea|sees|seen
Please put the parcel over ___.|there|their|they’re|theirs
The school ___ welcomed the students.|principal|principle|principles|principally
The brakes were faulty, so the car remained ___.|stationary|stationery|stationer|station
The lecturer gave useful ___ about interviews.|advice|advise|advises|advising
The blue curtains ___ the colour of the walls perfectly.|complement|compliment|complimentary|complements
A neutral judge must be ___ in the outcome and free of personal interests.|disinterested|invested|partial|biased
The report appeared to ___ a connection without stating it directly.|imply|infer|deduct|inference
The witness could not ___ which of the two signatures was genuine.|discern|discerning|discretion|discernible`,[
 'The verb means to put words on paper.','The sentence needs the verb for visual perception.','The gap refers to a place, so use the location adverb.','The head of a school is its principal. A principle is a rule.','Stationary means still. Stationery refers to writing materials.','Advice is the noun. Advise is the verb.','Complement means to go well with something. Compliment means to praise.','Disinterested means impartial in this context.','A speaker or text implies a suggestion. A reader infers it.','After could not, use the base verb meaning distinguish.'
 ][i]);
 row('Connectors',`Take an umbrella ___ it is raining.|because|despite|unless|whereas
I stayed home ___ I was ill.|because|in spite of|despite|in order to
The road was closed, ___ we took a detour.|so|despite|because of|unless
___ the heavy traffic, we arrived early.|Despite|Although|Because|Even though
___ repeated warnings, he ignored the alarm.|In spite of|Although|Even though|Whereas
She spoke slowly ___ everyone could follow.|so that|in order to|despite|because of
We saved a local copy ___ the network failed.|in case|despite|in order to|because of
The first proposal reduces costs, ___ the second prioritises speed.|whereas|in spite of|because of|unless
Scarcely had the train departed ___ the lights failed.|when|than|as if|unless
No sooner had the meeting begun ___ the power failed.|than|when|as|until`,[
 'Because introduces the reason for the instruction.','Because introduces a complete clause explaining the cause.','So links the closure to its consequence.','Despite takes a noun phrase and introduces contrast.','In spite of takes a noun phrase, here repeated warnings.','So that introduces a clause expressing purpose.','In case introduces a possible future problem that motivates a precaution.','Whereas contrasts two different priorities.','The standard pair is scarcely … when.','The standard construction is no sooner … than.'
 ][i]);
 row('Verb forms',`I enjoy ___ stories.|reading|read|to read|reads
She avoids ___ late.|arriving|arrive|to arrive|arrives
They finished ___ the room.|painting|paint|to paint|paints
He admitted ___ the key.|losing|lose|to lose|loses
Would you mind ___ the gate?|closing|close|to close|closes
The board considered ___ the deadline.|extending|extend|to extend|extends
We look forward to ___ you in person.|meeting|meet|met|meets
She is accustomed to ___ early.|waking|wake|woke|wakes
He denied ___ the instructions before the event.|receiving|receive|to receive|receives
The team succeeded in ___ the outage.|preventing|prevent|to prevent|prevents`,'This expression takes a gerund. Use the -ing form “@” for the activity.');
 row('Articles',`She bought ___ umbrella.|an|a|many|some few
He is ___ honest man.|an|a|many|these
We saw ___ elephant by the river.|an|a|several|those
She waited for ___ hour outside.|an|a|many|these
We need ___ unique reference number.|a|an|many|these
It was ___ one-time offer.|a|an|many|those
He works for ___ European company.|a|an|several|those
She submitted ___ FAQ document, pronouncing F as “eff”.|an|a|many|these
This is ___ useful distinction to remember.|a|an|many|these
He filed ___ FIR, pronouncing F as “eff”.|an|a|several|those`,'The next word begins with a '+([0,1,2,3,7,9].includes(i)?'vowel':'consonant')+' sound. Select “@” by sound.');
 row('Conditionals',`If water reaches its normal boiling point at standard pressure, it ___.|boils|would have boiled|boil|had boiled
If you heat ice sufficiently, it ___.|melts|melt|would have melted|had melted
If the bus arrives on time tomorrow, we ___ the train.|will catch|would have caught|caught|had caught
If I knew her number now, I ___ her immediately.|would call|would have called yesterday|had called|called yesterday
If the room were larger, it ___ more seats.|could hold|holds yesterday|has hold|had hold
If he were here now, he ___ the process.|could explain|had explained yesterday|has explain|will explained
If I had a spare key now, I ___ the door.|could open|would have opened yesterday|had open|can opened
If they had left earlier yesterday, they ___ the train.|would have caught|will catch tomorrow|would caught|had catch
Had I received the notice in time, I ___ the meeting yesterday.|would have attended|will attend|would attended|have attend
If the backup had worked, we ___ the records last night.|would have recovered|will recover tomorrow|would recovered|had recover`,i<2?'A general truth uses the simple present in both clauses.':i===2?'For a likely future result use will plus the base verb.':t===1?'For a hypothetical present outcome use would or could with the base verb.':'An unreal past condition takes would have followed by the past participle.');
 row('Pronouns',`The manager thanked Ravi and ___.|me|I|my|mine
Please send the details to Anita and ___.|me|I|my|mine
The gift is for you and ___.|me|I|my|mine
The person ___ called has left a message.|who|whom|whose|which
The student ___ laptop broke borrowed mine.|whose|who|whom|which
The author ___ book won the prize spoke first.|whose|who|whom|which
The engineer to ___ we wrote replied promptly.|whom|whose|who|which
The firms, both of ___ export tea, merged.|which|who|whom|whose
The candidate with ___ I shared a desk won the award.|whom|whose|which|that
The proposal, the details of ___ remain confidential, was approved.|which|who|whom|that`,i<3?'Remove the other person from the phrase. The remaining object pronoun is me.':i===3?'The relative pronoun is the subject of called. Use who.':i<6?'Use whose before the noun to express possession.':[6,8].includes(i)?'Use whom as the object of a preposition referring to a person.':'The relative pronoun refers to things after a preposition. Use which.');
 const orders=`Boil water|Pour it over tea leaves|Let the tea brew|Strain and serve the tea
Pick a ripe mango|Wash the fruit|Cut the washed fruit|Serve the slices
Write a letter|Put the letter in an envelope|Seal the envelope|Post the sealed envelope
Open a blank file|Enter the data|Check the entries|Send the checked file
A tyre went flat|The driver stopped to inspect it|He found a nail in the tyre|He removed the nail
The lamp failed|A mechanic checked the circuit|The check revealed a loose wire|She secured that wire
A survey was designed|Volunteers completed the survey|The responses were analysed|The findings were published
A new route was proposed|Residents objected to the proposal|Their objections led to a revision|The revised route was approved
The sample was collected|The laboratory tested it|The result suggested contamination|That finding triggered a recall
The audit revealed a shortfall|The board demanded an explanation|A report traced the shortfall to a duplicate payment|The board acted on the report
A cloud formed|Rain fell from the cloud|The rain filled a pond|The full pond overflowed
A runner entered a race|She received a race number|She pinned it to her shirt|She ran wearing that number
A student applied for a course|She was admitted|She completed the course|She received a completion certificate
A package was dispatched|It reached the depot|A courier collected it there|He delivered it to the customer
The server slowed down|The team measured the delay|The measurements exposed a bottleneck|The bottleneck was removed
A manager advertised a vacancy|Several people applied|The applicants were interviewed|One interviewee was hired
The team built a prototype|Users tried it|Their feedback suggested improvements|The team implemented those changes
An appeal was filed|The judge heard the appeal|She dismissed it in a written order|That order was later challenged
The archive was digitised|Software indexed the digital copies|Researchers searched the index|Their searches exposed gaps in the archive
The proposal was circulated|Reviewers flagged a risk|A new clause addressed that risk|The amended proposal was signed`.split('\n');
 for(const j of [i,i+10]){
  const steps=orders[j].split('|'),ids=examShuffle([0,1,2,3],313*(j+1));
  const labels=steps.map((_,idx)=>'PQRS'[ids.indexOf(idx)]);
  const seq=indices=>indices.map(x=>labels[x]).join(' ');
  add('Sentence order','Arrange these events in logical order. '+ids.map((x,h)=>'PQRS'[h]+'. '+steps[x]+'.').join(' '),labels.join(' '),[[1,0,2,3],[0,2,1,3],[0,1,3,2]].map(seq),steps.join(' → ')+'.')
 }
 const [passage,...questions]=`A bakery began taking orders online in July. By August, half its orders came through the website. Total orders were unchanged from June.|When did online ordering begin?|July|June|August|September|The opening sentence dates the launch to July.|Which share came online in August?|50%|25%|75%|100%|Half of the orders means one out of two.|Which conclusion is supported?|The ordering mix changed.|Total orders doubled.|All orders moved online.|Prices rose.|The total was unchanged even as the website acquired a share of orders.
A school installed water stations near its classrooms. Purchases of bottled water fell from 100 to 60 per day. The school did not measure total water intake.|Where were the stations placed?|Near classrooms|At the gate|In buses|Near the stadium|The location is given in the opening sentence.|How many fewer bottles were bought daily?|40|60|100|160|Subtract the new number of 60 from the original 100.|What remains unknown?|Whether pupils drank more water overall|Whether purchases fell|Whether stations were installed|The earlier daily sales|The school measured purchases but omitted total consumption.
A town added a Sunday bus to its market for six weeks. Ridership peaked in week three. Vendors reported more visitors but recorded no change in sales.|How long did the trial run?|Six weeks|Three weeks|One year|Two months|The passage specifies a six-week trial.|When was the bus busiest?|Week three|Week one|Week five|Week six|A peak is the highest recorded level of ridership.|What happened at the market?|Visitors increased while sales stayed level.|Sales rose with visitors.|Vendors closed on Sundays.|Visitor numbers fell.|The vendors distinguished visitor traffic from actual purchases.
Two teams tested a new checklist. Defects fell in the team that used it, but that team also received extra training. The other team changed neither practice.|Which outcome improved?|Defect count|Team size|Training cost|Number of shifts|Fewer defects are the only reported improvement.|Why is the checklist’s effect uncertain?|Training changed at the same time.|Both teams used it.|Defects were never counted.|The checklist was withdrawn.|Either the checklist or training could explain the difference.|Which comparison would best isolate the checklist?|Equally trained teams differing only in checklist use|Different products and different training|Team sizes alone|Training costs before launch|Holding training constant separates its effect from that of the checklist.
An office allowed flexible start times for three months. Late arrivals declined, while average daily hours stayed constant. Staff said they valued avoiding peak travel.|What changed in the trial?|Permitted starting times|Office location|Length of the workweek|Holiday entitlement|The policy gave flexibility over the start of the workday.|Which measure stayed stable?|Mean daily hours|Count of late arrivals|Traffic density|Number of staff surveyed|The average working day had the same length.|What explains the staff preference most directly?|Travel outside busy periods|A shorter working day|A pay increase|Additional leave|The staff specifically mentioned avoiding peak travel.
A supplier offered a lower unit price in return for larger orders. The buyer saved on purchases but paid more for storage. Finance postponed renewal until both effects could be compared.|What condition secured the lower price?|Larger orders|Shorter contracts|Faster delivery|Lower storage charges|Volume was the condition attached to the discount.|Why defer renewal?|Net savings were uncertain.|The supplier stopped trading.|The buyer no longer needed stock.|Storage became free.|The two changes affect costs in opposite directions.|Which calculation best informs renewal?|Purchase savings minus additional storage expense|New unit price alone|Order size plus unit price|Warehouse area alone|Net savings account for both the gain and the cost.
A park replaced some lawns with native plants. Irrigation fell during the first season, which was unusually wet. Managers will track usage through a dry season before expanding the scheme.|What is the intervention?|Replacing lawns with native plants|Building reservoirs|Closing the park|Increasing rainfall|Managers changed the planting rather than the weather.|Which factor complicates interpretation?|Exceptional rainfall|The number of managers|Distance to the park|The price of tickets|Wet weather itself may reduce irrigation demand.|Why monitor a dry season?|To see if savings persist under different conditions|To guarantee more rain|To measure ticket sales|To calculate the lawn area alone|Another season checks whether the observed pattern depends on unusual weather.
A help desk cut its median response time after adding an automated acknowledgement. Time to final resolution rose slightly. Management now publishes both measures to avoid overstating improvement.|What did automation directly supply?|An initial acknowledgement|A guaranteed solution|A customer refund|A final diagnosis|The new automated step merely confirms receipt.|Which inference is warranted?|A faster first reply can coexist with slower resolution.|Every ticket was solved faster.|All replies were automated.|Customer satisfaction doubled.|The two timing measures moved in opposite directions.|Why report both metrics?|To distinguish acknowledgement from completion|To remove the need for support|To hide the slower measure|To prove automation caused every delay|First contact and resolving the issue represent different outcomes.
A survey on remote work was sent only to employees who volunteered for a pilot. Most preferred the arrangement. The committee cautioned against applying the result to the entire workforce.|Who was surveyed?|Pilot volunteers|Every employee|Only managers|Former employees|Participation in the pilot determined eligibility.|What is the strongest concern?|Self-selection may bias the result.|The survey included the whole workforce.|The respondents opposed the pilot.|All respondents were anonymous.|Volunteers may already be especially interested in remote work.|Which follow-up improves generalisability?|Randomly sample across the whole workforce|Survey volunteers again only|Exclude staff who dislike remote work|Ask the pilot organisers alone|A broader representative sample can include people who did not volunteer.
A city’s express bus carried fewer passengers per trip than its regular service, yet moved more passengers per hour. Express trips were shorter and ran more frequently. Operating costs were excluded from the review.|What reconciles the two passenger measures?|More trips per hour|More passengers on every trip|Higher ticket prices|Longer express journeys|A higher trip frequency can offset a smaller passenger count per trip.|What cannot be concluded?|Which service costs less to operate|Which service runs more frequently|Which carries more people per hour|Which has shorter trips|The review excluded operating costs.|What is the passage’s main lesson?|The unit of comparison can change a performance ranking.|Express buses are always cheaper.|Regular buses are always faster.|Trip length is irrelevant to frequency.|Passengers per trip and passengers per hour rank the services differently.`.split('\n')[i].split('|');
 for(let j=0;j<questions.length;j+=6){
  const [ask,key,b,c,d,why]=questions.slice(j,j+6);
  add('Reading',passage+' '+ask,key,[b,c,d],why)
 }
}
