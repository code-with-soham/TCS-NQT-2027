'use strict';
// Independent practice adaptations. Numbers refer to the Arjun Series course order.
// Keep course-only IDs out of the scheduled Arena pool.
const arjunBank=[];
function arjunQuestion(course,skill,level,title,prompt,first,approach,time,space,body,cases){
 const [sample,worked,...tests]=cases;
 const solution='#include <bits/stdc++.h>\nusing namespace std;\nusing ll = long long;\nint main() {\n'+
  body.trim().split('\n').map(line=>'    '+line).join('\n')+'\n    return 0;\n}';
 arjunBank.push({course,id:'ar-kn-'+String(course).padStart(2,'0'),skill,level,title,prompt,
  hints:[first,approach],time,space,solution,sample,worked,tests});
}

arjunQuestion(2, "maps", "Easy", "Two Sum",
 "Read n, n integers and a target. Exactly one pair of different positions sums to the target. Print its two zero-based indices in increasing order. Up to 100000 entries.",
 "Check before inserting.",
 "Look up target minus the current value among earlier indices. This also handles equal values.",
 "n",
 "n", String.raw`
int n;cin>>n;vector<ll>a(n);for(auto&v:a)cin>>v;
ll k;cin>>k;unordered_map<ll,int> seen;
for(int i=0;i<n;i++){
 if(seen.count(k-a[i])){cout<<seen[k-a[i]]<<" "<<i;break;}
 seen[a[i]]=i;
}
`, [
  ["4 2 7 11 15 9","0 1"],
  ["2 3 3 6","0 1"],
  ["3 -5 4 1 -4","0 2"],
  ["3 0 2 0 0","0 2"],
  ["4 4 2 1 8 10","1 3"],
  ["2 1000000000 1000000000 2000000000","0 1"],
  ["4 -1 -3 2 5 1","0 2"]
 ]);

arjunQuestion(3, "arrays", "Easy", "Displacement after stable sorting",
 "Read n and n integers. Sort ascending, preserving equal elements in input order. Print the sum of absolute changes of position.",
 "Tag each occurrence.",
 "Sort value-index pairs and accumulate distances in 64 bits.",
 "n log n",
 "n", String.raw`
int n;cin>>n;vector<pair<int,int>>a(n);
for(int i=0;i<n;i++){cin>>a[i].first;a[i].second=i;}
sort(a.begin(),a.end());ll s=0;
for(int i=0;i<n;i++)s+=abs(i-a[i].second);
cout<<s;
`, [
  ["4 40 10 30 20","6"],
  ["1 7","0"],
  ["3 2 1 2","2"],
  ["4 4 3 2 1","8"],
  ["3 -2 -1 0","0"],
  ["5 2 2 2 1 1","12"],
  ["3 1 1 1","0"]
 ]);

arjunQuestion(4, "strings", "Easy", "Binary addition",
 "Read two binary strings of up to 100000 digits each without redundant leading zeros. Print their binary sum.",
 "Avoid converting the entire number.",
 "Walk from the right, recording each low bit and carrying the high bit. Reverse once.",
 "n+m",
 "n+m", String.raw`
string a,b,r;cin>>a>>b;int i=a.size(),j=b.size(),c=0;
while(i||j||c){
 if(i)c+=a[--i]-'0';
 if(j)c+=b[--j]-'0';
 r+=char('0'+c%2);c/=2;
}
reverse(r.begin(),r.end());cout<<r;
`, [
  ["1010 1011","10101"],
  ["1 1","10"],
  ["0 0","0"],
  ["1111 1","10000"],
  ["10 100","110"],
  ["0 101","101"],
  ["1101 111","10100"]
 ]);

arjunQuestion(5, "arrays", "Easy", "Strict peaks",
 "Read n integers after n. Print in order every value strictly larger than all its existing immediate neighbours. Include eligible endpoints. Print NONE if there are no peaks.",
 "A singleton qualifies.",
 "Guard the left and right comparisons separately. Equality disqualifies a peak.",
 "n",
 "n", String.raw`
int n;cin>>n;vector<int>a(n);for(auto&v:a)cin>>v;
bool found=false;
for(int i=0;i<n;i++)if((!i||a[i]>a[i-1])&&(i+1==n||a[i]>a[i+1])){
 if(found)cout<<" ";cout<<a[i];found=true;
}
if(!found)cout<<"NONE";
`, [
  ["5 3 1 4 2 5","3 4 5"],
  ["2 1 1","NONE"],
  ["1 -3","-3"],
  ["3 1 2 3","3"],
  ["4 3 2 2 1","3"],
  ["3 1 2 2","NONE"],
  ["4 -5 -4 -6 -2","-4 -2"]
 ]);

arjunQuestion(6, "grids", "Easy", "Matrix trace",
 "Read n up to 1000 and a square matrix in row order. Print the sum of the main diagonal.",
 "Row and column indices must match.",
 "Read all cells but accumulate only diagonal entries into a long long.",
 "n²",
 "1", String.raw`
int n;cin>>n;ll sum=0,x;
for(int i=0;i<n;i++)for(int j=0;j<n;j++){cin>>x;if(i==j)sum+=x;}
cout<<sum;
`, [
  ["2 1 2 3 4","5"],
  ["1 -2","-2"],
  ["2 0 3 4 0","0"],
  ["3 1 2 3 4 5 6 7 8 9","15"],
  ["2 -5 0 0 2","-3"],
  ["1 0","0"],
  ["3 1000000000 0 0 0 1000000000 0 0 0 1000000000","3000000000"]
 ]);

arjunQuestion(7, "arrays", "Medium", "Interleave lists and sort even positions",
 "Read m and its list, then n and its list, each length 0 to 1000. Alternate nodes starting with the first list, then append the remainder. Bubble-sort only the values in one-based even positions. Print the resulting sequence or an empty line.",
 "Freeze the odd positions.",
 "Interleave in order. Compare positions two apart starting at index 1 on each bubble pass.",
 "(m+n)²",
 "m+n", String.raw`
int m,n;cin>>m;list<int>a(m);for(auto&x:a)cin>>x;
cin>>n;list<int>b(n);for(auto&x:b)cin>>x;
vector<int>v;
while(!a.empty()||!b.empty()){
 if(!a.empty()){v.push_back(a.front());a.pop_front();}
 if(!b.empty()){v.push_back(b.front());b.pop_front();}
}
for(int end=m+n;end>2;end-=2)
 for(int i=3;i<end;i+=2)if(v[i]<v[i-2])swap(v[i],v[i-2]);
for(int i=0;i<m+n;i++){if(i)cout<<" ";cout<<v[i];}
cout<<"\n";
`, [
  ["3 1 5 7 4 8 2 6 4","1 2 5 6 7 8 4"],
  ["0 2 1 2","1 2"],
  ["0 0",""],
  ["1 4 1 2","4 2"],
  ["4 5 3 2 1 0","5 1 2 3"],
  ["2 4 3 2 5 1","4 1 3 5"],
  ["1 1 4 6 5 4 3","1 4 5 6 3"]
 ]);

arjunQuestion(8, "rules", "Easy", "String stack after pops",
 "Read n up to 100, then n words pushed in order and m between 0 and n. Pop m times. Print the empty flag (True or False), top word (or -) and size.",
 "Only a prefix survives.",
 "Use the last surviving index n-m-1 unless the stack is empty.",
 "total characters",
 "total characters", String.raw`
int n,m;cin>>n;vector<string>s(n);for(auto&v:s)cin>>v;
cin>>m;if(m==n)cout<<"True - 0";else cout<<"False "<<s[n-m-1]<<" "<<n-m;
`, [
  ["3 A B C 1","False B 2"],
  ["1 hello 1","True - 0"],
  ["1 x 0","False x 1"],
  ["2 A B 2","True - 0"],
  ["3 cat dog cat 0","False cat 3"],
  ["2 hi yo 1","False hi 1"],
  ["4 a b c d 2","False b 2"]
 ]);

arjunQuestion(9, "search", "Medium", "Kth key of a BST",
 "Read n up to 10000, n distinct keys in insertion order and a one-based k. Build a binary search tree and print its kth smallest key.",
 "Inorder visits keys in increasing order.",
 "Insert by comparison and simulate inorder with an explicit stack to handle skewed trees.",
 "n² worst case",
 "n", String.raw`
int n,k;cin>>n;vector<int>a(n),l(n,-1),r(n,-1);
for(int i=0;i<n;i++){
 cin>>a[i];if(!i)continue;
 int p=0;
 while(true){int &next=a[i]<a[p]?l[p]:r[p];if(next<0){next=i;break;}p=next;}
}
cin>>k;stack<int>s;int p=0;
while(p>=0||!s.empty()){
 while(p>=0){s.push(p);p=l[p];}
 p=s.top();s.pop();if(!--k){cout<<a[p];break;}p=r[p];
}
`, [
  ["5 4 1 3 2 6 3","3"],
  ["1 8 1","8"],
  ["3 3 2 1 1","1"],
  ["4 1 2 3 4 4","4"],
  ["3 2 -1 0 2","0"],
  ["2 8 3 2","8"],
  ["5 3 7 4 2 8 4","7"]
 ]);

arjunQuestion(10, "arrays", "Hard", "Largest histogram rectangle",
 "Read n and n nonnegative unit-width heights up to 10^9. Print the largest area of a rectangle under contiguous bars.",
 "A shorter bar closes taller rectangles.",
 "Keep increasing height indices. Pop at a smaller height and measure width back to the previous smaller bar. Flush with zero.",
 "n",
 "n", String.raw`
int n;cin>>n;vector<ll>a(n+1);for(int i=0;i<n;i++)cin>>a[i];
stack<int>s;ll ans=0;
for(int i=0;i<=n;i++){
 while(!s.empty()&&a[s.top()]>=a[i]){
  ll h=a[s.top()];s.pop();ans=max(ans,h*(i-(s.empty()?-1:s.top())-1));
 }
 s.push(i);
}
cout<<ans;
`, [
  ["6 2 1 5 6 2 3","10"],
  ["1 0","0"],
  ["4 2 2 2 2","8"],
  ["4 1 2 3 4","6"],
  ["3 5 0 4","5"],
  ["3 1000000000 1000000000 1000000000","3000000000"],
  ["5 4 3 2 1 0","6"]
 ]);

arjunQuestion(11, "greedy", "Medium", "Minimum passenger pollution",
 "Read T cases of N X Y (positive, up to 10^9). Cars seat 4 and emit X each. Buses seat 100 and emit Y each. Print minimum emissions to seat at least N per line.",
 "One full bus replaces 25 cars.",
 "The cost is linear over full bus substitutions. Compare all cars, full buses with remaining cars and all buses.",
 "T",
 "1", String.raw`
int t;cin>>t;while(t--){
 ll n,x,y;cin>>n>>x>>y;
 cout<<min({(n+3)/4*x,n/100*y+(n%100+3)/4*x,(n+99)/100*y})<<"\n";
}
`, [
  ["1 120 3 50","65"],
  ["1 1 5 2","2"],
  ["1 100 1 30","25"],
  ["2 101 4 5 8 1 30","9\n2"],
  ["1 99 9 10","10"],
  ["1 4 2 2","2"],
  ["1 1000000000 1000000000 1000000000","10000000000000000"]
 ]);

arjunQuestion(12, "maps", "Medium", "Duplicate and missing values",
 "Read n and n entries in 0 through n−1. One appears twice and another is absent. Print the repeated value followed by the missing value.",
 "Zero belongs to the range.",
 "Count occurrences and scan for counts two and zero. XOR partitioning can eliminate the count array.",
 "n",
 "n", String.raw`
int n,d=-1,m=-1;cin>>n;vector<int>c(n);
for(int i=0,x;i<n;i++){cin>>x;c[x]++;}
for(int i=0;i<n;i++){if(!c[i])m=i;if(c[i]==2)d=i;}
cout<<d<<" "<<m;
`, [
  ["4 0 2 2 3","2 1"],
  ["2 0 0","0 1"],
  ["2 1 1","1 0"],
  ["3 2 1 2","2 0"],
  ["4 0 0 1 2","0 3"],
  ["5 3 2 1 1 4","1 0"],
  ["3 0 2 0","0 1"]
 ]);

arjunQuestion(13, "numbers", "Medium", "Three consecutive primes from a starting value",
 "Read N up to 10000 and S up to 1000000. Counting primes from S inclusive, print the sum of primes numbered N, N+1 and N+2.",
 "Count S if prime.",
 "Test divisors up to the square root and accumulate only the last three qualifying primes.",
 "candidates × √largest",
 "1", String.raw`
int n,s;cin>>n>>s;int sum=0;
for(int x=max(2,s),i=0;i<n+2;x++){
 bool prime=true;for(int d=2;d*d<=x;d++)if(x%d==0){prime=false;break;}
 if(prime&&++i>=n)sum+=x;
}
cout<<sum;
`, [
  ["10 7","131"],
  ["1 2","10"],
  ["1 1","10"],
  ["2 2","15"],
  ["1 4","23"],
  ["1 11","41"],
  ["3 10","59"]
 ]);

arjunQuestion(14, "arrays", "Easy", "Balanced parity",
 "Read n followed by n integers. Print n if the counts of even and odd entries match, otherwise print 0.",
 "Zero is even.",
 "Count nonzero remainders modulo two and compare twice that count with n.",
 "n",
 "1", String.raw`
int n,k=0;cin>>n;for(int i=0,x;i<n;i++){cin>>x;k+=x%2!=0;}
cout<<(2*k==n?n:0);
`, [
  ["4 1 2 3 4","4"],
  ["1 0","0"],
  ["2 -1 0","2"],
  ["3 1 2 3","0"],
  ["2 4 6","0"],
  ["4 -1 -3 2 0","4"],
  ["2 1 1","0"]
 ]);

arjunQuestion(15, "maps", "Medium", "Fraudulent transaction pairs",
 "Read n up to 1000, then sender, receiver, decimal amount with two places and timestamp in seconds per record. For equal sender, receiver and amount within 60 seconds inclusive, print every one-based pair i j with i below j in lexicographic order, one per line. Print -1 if none.",
 "Time order may differ from input order.",
 "Compare each pair once using absolute time distance. Normalize leading zeros in amounts.",
 "n²",
 "n", String.raw`
struct Row{string a,b,c;ll t;};
int n;cin>>n;vector<Row>v(n);
for(auto&r:v){cin>>r.a>>r.b>>r.c>>r.t;r.c.erase(0,r.c.find_first_not_of('0'));}
bool found=false;
for(int i=0;i<n;i++)for(int j=i+1;j<n;j++){
 auto&a=v[i];auto&b=v[j];
 if(a.a==b.a&&a.b==b.b&&a.c==b.c&&abs(a.t-b.t)<=60){
  cout<<i+1<<" "<<j+1<<"\n";found=true;
 }
}
if(!found)cout<<-1;
`, [
  ["2 A B 1.00 0 A B 1.00 60","1 2"],
  ["1 X Y 5.00 1","-1"],
  ["2 A B 1.00 0 A B 1.00 61","-1"],
  ["3 A B 2.00 3 A B 2.00 1 A B 2.00 1","1 2\n1 3\n2 3"],
  ["2 A B 2.01 1 A B 2.00 1","-1"],
  ["2 A B 1.00 1 B A 1.00 1","-1"],
  ["3 A B 1.00 80 A C 1.00 60 A B 1.00 20","1 3"]
 ]);

arjunQuestion(16, "greedy", "Easy", "Cheapest exact gym membership",
 "Read M months (1 to 100000). Combine unlimited 3, 6, 9 and 12 month passes costing 5000, 7000, 12000 and 15000 respectively. Print the least exact price or Error.",
 "Compare two six-month passes with twelve months.",
 "Nine ties six plus three. Twelve costs more than two sixes. Take as many sixes as possible then one three if needed.",
 "1",
 "1", String.raw`
int m;cin>>m;if(m%3)cout<<"Error";else cout<<m/6*7000+(m%6?5000:0);
`, [
  ["15","19000"],
  ["1","Error"],
  ["3","5000"],
  ["6","7000"],
  ["9","12000"],
  ["12","14000"],
  ["99999","116667000"]
 ]);

arjunQuestion(17, "dp", "Medium", "Soldier lines with restricted values",
 "Read N R, R distinct allowed values including 1 and the required ending value, then that ending value. Count length N sequences starting at 1, ending as required and having unequal neighbours. Print modulo 1000000007. N up to 100000, R up to 100.",
 "Track counts by last value.",
 "For each new ending subtract its old count from the previous total. Start with just the one-element line [1].",
 "NR",
 "R", String.raw`
int n,r,k;cin>>n>>r;vector<int>a(r);for(auto&x:a)cin>>x;cin>>k;
const ll mod=1000000007;vector<ll>d(r);
for(int j=0;j<r;j++)d[j]=a[j]==1;
while(--n){
 ll total=accumulate(d.begin(),d.end(),0LL)%mod;
 for(auto&x:d)x=(total-x+mod)%mod;
}
cout<<d[find(a.begin(),a.end(),k)-a.begin()];
`, [
  ["3 3 1 2 3 1","2"],
  ["2 2 1 5 5","1"],
  ["1 2 1 2 2","0"],
  ["1 1 1 1","1"],
  ["3 1 1 1","0"],
  ["4 3 3 1 2 2","3"],
  ["5 3 2 3 1 1","6"]
 ]);

arjunQuestion(20, "arrays", "Medium", "Largest nonempty subset product",
 "Read n from 1 to 10 and n values between -10 and 10. Print the maximum product of a nonempty subset of positions.",
 "The empty product is inadmissible.",
 "Enumerate all nonzero bit masks. Initialize below any possible product.",
 "n × 2ⁿ",
 "n", String.raw`
int n;cin>>n;vector<int>a(n);for(auto&x:a)cin>>x;
ll best=LLONG_MIN;
for(int m=1;m<(1<<n);m++){
 ll p=1;for(int i=0;i<n;i++)if(m>>i&1)p*=a[i];
 best=max(best,p);
}
cout<<best;
`, [
  ["4 -2 3 -4 0","24"],
  ["1 -3","-3"],
  ["2 -5 0","0"],
  ["3 -3 -2 -5","15"],
  ["3 1 2 4","8"],
  ["1 0","0"],
  ["10 10 10 10 10 10 10 10 10 10 10","10000000000"]
 ]);

arjunQuestion(21, "maps", "Medium", "Minimum swaps between arrays",
 "Read n then two arrays of length n with distinct keys in each. Print the minimum arbitrary swaps to turn the first into the second or -1 if impossible.",
 "Fix a mismatched position permanently.",
 "Maintain current positions by key. Each swap splits a permutation cycle, saving one misplaced link.",
 "n expected",
 "n", String.raw`
int n;cin>>n;vector<int>a(n);unordered_map<int,int>p;
for(int i=0;i<n;i++){cin>>a[i];p[a[i]]=i;}
int ans=0;
for(int i=0,x;i<n;i++){
 cin>>x;if(!p.count(x)){cout<<-1;return 0;}
 if(a[i]!=x){int j=p[x];p[a[i]]=j;p[x]=i;swap(a[i],a[j]);ans++;}
}
cout<<ans;
`, [
  ["3 1 2 3 3 1 2","2"],
  ["1 4 4","0"],
  ["2 1 2 2 1","1"],
  ["2 1 2 1 3","-1"],
  ["4 1 2 3 4 2 1 4 3","2"],
  ["3 -2 0 1 1 0 -2","1"],
  ["4 1 2 3 4 2 3 4 1","3"]
 ]);

arjunQuestion(22, "rules", "Easy", "Four rounds of mood changes",
 "Read a population n from 0 to 10^9 initially all happy. Each round 70% of happy people become sad and 50% of sad people become happy simultaneously. After four rounds print sad then happy totals on separate lines to two decimals.",
 "Keep fractional counts between rounds.",
 "Track sad people in ten-thousandths. Update from both old groups, then subtract from the total.",
 "1",
 "1", String.raw`
ll n;cin>>n;ll total=10000*n,s=0;
for(int i=0;i<4;i++)s=(7*(total-s)+5*s)/10;
cout<<fixed<<setprecision(2)<<s/10000.0<<"\n"<<(total-s)/10000.0;
`, [
  ["100","58.24\n41.76"],
  ["0","0.00\n0.00"],
  ["1","0.58\n0.42"],
  ["2","1.16\n0.84"],
  ["10","5.82\n4.18"],
  ["25","14.56\n10.44"],
  ["1000000000","582400000.00\n417600000.00"]
 ]);

arjunQuestion(23, "rules", "Easy", "Speed conversion",
 "Read distance in metres (zero allowed) and positive time in seconds, each at most 10^9 with up to two decimal places. Print speed in kilometres per hour with two decimal places.",
 "Convert seconds and metres in opposite directions.",
 "Multiply the distance by 3.6 and divide by time before formatting.",
 "1",
 "1", String.raw`
long double d,t;cin>>d>>t;cout<<fixed<<setprecision(2)<<d*3.6L/t;
`, [
  ["100 10","36.00"],
  ["1 3","1.20"],
  ["0.01 1","0.04"],
  ["1 7","0.51"],
  ["10 0.50","72.00"],
  ["1000000000 1","3600000000.00"],
  ["0 2","0.00"]
 ]);

arjunQuestion(24, "prefix", "Medium", "Best subarray with reconstruction",
 "Read n and n signed integers. Print the maximum nonempty contiguous sum then the actual subarray on a new line. Break ties by earliest start then shortest length.",
 "Do not discard a zero prefix.",
 "Restart Kadane only after a negative sum. Update the saved interval only for a strict improvement.",
 "n",
 "n", String.raw`
int n;cin>>n;vector<ll>a(n);ll s=0,b=LLONG_MIN;int start=0,l=0,r=0;
for(int i=0;i<n;i++){
 cin>>a[i];if(s<0){start=i;s=0;}s+=a[i];
 if(s>b){b=s;l=start;r=i;}
}
cout<<b<<"\n";for(int i=l;i<=r;i++){if(i>l)cout<<" ";cout<<a[i];}
`, [
  ["5 -1 2 -1 3 -5","4\n2 -1 3"],
  ["1 -3","-3\n-3"],
  ["3 -4 -1 -2","-1\n-1"],
  ["3 0 2 0","2\n0 2"],
  ["3 0 0 0","0\n0"],
  ["4 2 -2 1 1","2\n2"],
  ["3 1000000000 1000000000 1000000000","3000000000\n1000000000 1000000000 1000000000"]
 ]);

arjunQuestion(25, "maps", "Easy", "Frequency extremes",
 "Read one or more signed integers until EOF without a length prefix. Print the least frequent value then the most frequent on separate lines. Choose the smallest value in each tie.",
 "The first token is data.",
 "Iterate a sorted frequency table and update only on strict improvements.",
 "n log n",
 "n", String.raw`
map<int,int>c;int x;while(cin>>x)c[x]++;
int a=c.begin()->first,b=a;
for(auto p:c){if(p.second<c[a])a=p.first;if(p.second>c[b])b=p.first;}
cout<<a<<"\n"<<b;
`, [
  ["3 4 4 2","2\n4"],
  ["1","1\n1"],
  ["2 1 2 1","1\n1"],
  ["-3 0 0","-3\n0"],
  ["8 8 8","8\n8"],
  ["2 4 3 4 3","2\n3"],
  ["9 1 0 -2","-2\n-2"]
 ]);

arjunQuestion(26, "numbers", "Medium", "Josephus survivor",
 "Read n people numbered 1 to n in a circle and step k. Starting at 1 eliminate every kth person, resuming at the next survivor. Print the last label. n up to 10^6, k up to 10^9.",
 "Work with zero-based offsets.",
 "Expand the circle one person at a time, shifting the previous winner by k modulo the new size. Add one at the end.",
 "n",
 "1", String.raw`
ll n,k,p=0;cin>>n>>k;for(int i=2;i<=n;i++)p=(p+k)%i;cout<<p+1;
`, [
  ["7 3","4"],
  ["1 99","1"],
  ["4 1","4"],
  ["5 2","3"],
  ["6 2","5"],
  ["2 1000000000","1"],
  ["3 3","2"]
 ]);

arjunQuestion(27, "grids", "Easy", "Combine marks at a cell",
 "Read R C up to 1000, two R by C grids of marks from 0 to 100 and zero-based row i and column j. Print the sum at that cell.",
 "The coordinates follow both grids.",
 "Flatten each position to row times width plus column and add the second grid in place.",
 "RC",
 "RC", String.raw`
int r,c,i,j;cin>>r>>c;vector<int>a(r*c);
for(auto&x:a)cin>>x;
for(auto&x:a){int y;cin>>y;x+=y;}
cin>>i>>j;cout<<a[i*c+j];
`, [
  ["2 2 1 2 3 4 5 6 7 8 1 0","10"],
  ["1 1 0 0 0 0","0"],
  ["1 1 100 100 0 0","200"],
  ["1 2 1 2 5 4 0 1","6"],
  ["2 1 1 2 3 4 0 0","4"],
  ["2 2 0 1 2 3 1 1 2 5 1 1","8"],
  ["1 3 2 3 4 5 6 7 0 2","11"]
 ]);

arjunQuestion(28, "arrays", "Easy", "Largest team efficiency spread",
 "Read n t and n nonnegative efficiencies. Sort ascending, form consecutive teams of t and discard an incomplete tail. Print the largest within-team difference or zero if no complete team exists.",
 "Only full groups count.",
 "After sorting, subtract the first entry of each complete chunk from its last.",
 "n log n",
 "n", String.raw`
int n,t;cin>>n>>t;vector<int>a(n);for(auto&x:a)cin>>x;sort(a.begin(),a.end());
int ans=0;for(int i=t;i<=n;i+=t)ans=max(ans,a[i-1]-a[i-t]);cout<<ans;
`, [
  ["5 2 5 1 2 9 100","4"],
  ["2 3 4 5","0"],
  ["3 1 1 2 4","0"],
  ["3 3 1 7 2","6"],
  ["4 2 0 5 6 7","5"],
  ["2 1000000000 2 3","0"],
  ["4 2 2 2 2 2","0"]
 ]);

arjunQuestion(30, "greedy", "Hard", "Connect servers at minimum cost",
 "Read n up to 1000, n installation costs and a symmetric n by n matrix of link costs. Every server needs a path to an installed server, possibly itself. Print the cheapest total installation and link cost.",
 "Imagine one extra source vertex.",
 "Run Prim with initial keys equal to installation prices. Update keys with each chosen server’s links.",
 "n²",
 "n²", String.raw`
int n;cin>>n;vector<ll>d(n);for(auto&x:d)cin>>x;
vector<vector<ll>>a(n,vector<ll>(n));for(auto&r:a)for(auto&x:r)cin>>x;
ll cost=0;vector<bool>used(n);
for(int i=0;i<n;i++){
 int p=-1;for(int j=0;j<n;j++)if(!used[j]&&(p<0||d[j]<d[p]))p=j;
 used[p]=true;cost+=d[p];for(int j=0;j<n;j++)d[j]=min(d[j],a[p][j]);
}
cout<<cost;
`, [
  ["2 3 6 0 2 2 0","5"],
  ["1 9 0","9"],
  ["2 2 3 0 8 8 0","5"],
  ["3 5 6 7 0 2 9 2 0 1 9 1 0","8"],
  ["2 7 1 0 3 3 0","4"],
  ["2 1 1 0 1 1 0","2"],
  ["3 1 5 2 0 4 9 4 0 8 9 8 0","7"]
 ]);

arjunQuestion(31, "arrays", "Hard", "Quick sort pivot trace",
 "Read n up to 1000 and n integers. Use last-element Lomuto partition with values less than or equal to the pivot on the left. Visit left before right. Print global zero-based pivot positions in order for nontrivial partitions or -1 if none. Next line print the sorted array.",
 "Report the pivot after placement.",
 "Use absolute interval indices. Record the boundary before visiting either child.",
 "n² worst case",
 "n", String.raw`
int n;cin>>n;vector<int>a(n),p;for(auto&x:a)cin>>x;
function<void(int,int)>go=[&](int l,int r){
 if(l>=r)return;int k=l;
 for(int i=l;i<r;i++)if(a[i]<=a[r])swap(a[k++],a[i]);
 swap(a[k],a[r]);p.push_back(k);go(l,k-1);go(k+1,r);
};
go(0,n-1);if(p.empty())p.push_back(-1);
for(auto&v:{p,a}){for(int i=0;i<(int)v.size();i++){if(i)cout<<" ";cout<<v[i];}cout<<"\n";}
`, [
  ["3 3 1 2","1\n1 2 3"],
  ["1 9","-1\n9"],
  ["2 2 1","0\n1 2"],
  ["3 2 2 2","2 1\n2 2 2"],
  ["4 1 2 3 4","3 2 1\n1 2 3 4"],
  ["4 4 3 2 1","0 3 1\n1 2 3 4"],
  ["5 1 2 4 5 3","2 1 3\n1 2 3 4 5"]
 ]);

arjunQuestion(32, "windows", "Hard", "Shortest covering range",
 "Read k up to 10000 then k nonempty sorted arrays each preceded by its length, total up to 100000. Print endpoints of a shortest inclusive range hitting every array. Prefer a smaller left endpoint.",
 "Advance the current minimum.",
 "Keep one item per list in an ordered set and track both extremes. Stop when the minimum’s list runs out.",
 "n log(k+1)",
 "n", String.raw`
int k;cin>>k;vector<vector<int>>a(k);vector<int>p(k);set<pair<int,int>>s;
for(int i=0,n;i<k;i++){
 cin>>n;a[i].resize(n);for(auto&x:a[i])cin>>x;s.insert({a[i][0],i});
}
ll l=s.begin()->first,r=s.rbegin()->first;
while(true){
 auto u=*s.begin();int i=u.second;ll hi=s.rbegin()->first;
 if(hi-u.first<r-l){l=u.first;r=hi;}
 s.erase(s.begin());if(++p[i]==(int)a[i].size())break;s.insert({a[i][p[i]],i});
}
cout<<l<<" "<<r;
`, [
  ["3 2 1 7 2 3 8 2 6 9","6 8"],
  ["1 2 4 8","4 4"],
  ["2 2 1 3 1 2","1 2"],
  ["2 1 -3 1 1","-3 1"],
  ["2 2 4 5 2 1 5","5 5"],
  ["3 1 1 1 1 1 1","1 1"],
  ["2 3 1 5 9 2 6 10","5 6"]
 ]);

arjunQuestion(33, "search", "Easy", "Distance between equal endpoints",
 "Read n, a sorted array of n integers and a key. Print the last index minus the first index of that key or -1 when absent.",
 "One occurrence gives zero.",
 "Subtract lower bound from upper bound and subtract one. An empty range gives -1.",
 "n input + log n search",
 "n", String.raw`
int n,k;cin>>n;vector<int>a(n);for(auto&x:a)cin>>x;cin>>k;
auto p=equal_range(a.begin(),a.end(),k);cout<<p.second-p.first-1;
`, [
  ["5 1 2 2 2 3 2","2"],
  ["1 1 0","-1"],
  ["1 2 2","0"],
  ["3 1 1 1 1","2"],
  ["2 1 3 2","-1"],
  ["3 -2 -2 1 -2","1"],
  ["3 1 2 2 2","1"]
 ]);

arjunQuestion(34, "maps", "Medium", "Society vendor log",
 "Read r, r registered IDs, q and q operation-ID pairs. Entry adds a registered ID to the active set or counts one blocked attempt for an unknown ID. Exit removes an active ID. Check only counts an inquiry. Print final active count, blocks and inquiries on separate lines.",
 "Repeated entries are different from repeated blocks.",
 "Use sets for registration and occupancy. Count check events regardless of membership.",
 "(r+q) expected",
 "r", String.raw`
int r,q,b=0,c=0;cin>>r;unordered_set<string>known,in;string x,op;
while(r--){cin>>x;known.insert(x);}
cin>>q;while(q--){
 cin>>op>>x;if(op=="Check")c++;else if(op=="Exit")in.erase(x);
 else if(known.count(x))in.insert(x);else b++;
}
cout<<in.size()<<"\n"<<b<<"\n"<<c;
`, [
  ["1 1 3 Entry 1 Entry 2 Check 1","1\n1\n1"],
  ["1 2 1 Exit 2","0\n0\n0"],
  ["1 1 2 Entry 1 Entry 1","1\n0\n0"],
  ["1 1 2 Entry 2 Entry 2","0\n2\n0"],
  ["1 1 2 Check 2 Check 1","0\n0\n2"],
  ["2 1 2 3 Entry 1 Entry 2 Exit 1","1\n0\n0"],
  ["1 3 2 Entry 3 Exit 3","0\n0\n0"]
 ]);

arjunQuestion(35, "arrays", "Easy", "Merge opposite orders",
 "Read n m then n ascending values and m descending values. Print the combined ascending sequence with repeats.",
 "Begin at opposite ends.",
 "Merge the forward first range with reverse iterators over the second.",
 "n+m",
 "n+m", String.raw`
int n,m;cin>>n>>m;vector<int>a(n),b(m),v;
for(auto&x:a)cin>>x;for(auto&x:b)cin>>x;
merge(a.begin(),a.end(),b.rbegin(),b.rend(),back_inserter(v));
for(int i=0;i<n+m;i++){if(i)cout<<" ";cout<<v[i];}
`, [
  ["2 2 1 4 3 2","1 2 3 4"],
  ["1 1 3 3","3 3"],
  ["1 2 4 2 1","1 2 4"],
  ["2 1 -3 -1 -2","-3 -2 -1"],
  ["1 1 2 1","1 2"],
  ["3 1 1 1 1 2","1 1 1 2"],
  ["2 3 1 2 5 4 3","1 2 3 4 5"]
 ]);

arjunQuestion(37, "maps", "Easy", "Reverse first occurrences",
 "Read n then n integers. Print Invalid Input if fewer are provided. Otherwise retain the first occurrence of each value and print these distinct values in reverse order.",
 "Deduplicate before reversing.",
 "Check each read, track previously seen keys and traverse the retained vector backwards.",
 "n expected",
 "n", String.raw`
int n;cin>>n;unordered_set<int>s;vector<int>a;
for(int i=0,x;i<n;i++){
 if(!(cin>>x)){cout<<"Invalid Input";return 0;}
 if(s.insert(x).second)a.push_back(x);
}
while(!a.empty()){cout<<a.back();a.pop_back();if(!a.empty())cout<<" ";}
`, [
  ["4 1 2 3 1","3 2 1"],
  ["3 1 2","Invalid Input"],
  ["1 7","7"],
  ["4 1 1 1 1","1"],
  ["3 -1 0 -1","0 -1"],
  ["2","Invalid Input"],
  ["5 2 3 2 4 3","4 3 2"]
 ]);

arjunQuestion(38, "strings", "Easy", "Alternating character shifts",
 "Read an alphanumeric line. If it contains a space print Error. Otherwise shift characters by +2 at zero-based even indices and -1 at odd ones, wrapping separately within digits, capitals and lowercase letters. Print the result.",
 "Read the entire line.",
 "Subtract the class origin, apply the offset with positive modular arithmetic and restore the origin.",
 "n",
 "n", String.raw`
string s;getline(cin,s);if(s.find(' ')!=string::npos){cout<<"Error";return 0;}
for(int i=0;i<(int)s.size();i++){
 char c=s[i],base=isdigit(c)?'0':isupper(c)?'A':'a';int m=base=='0'?10:26;
 cout<<char(base+(c-base+m+(i%2?-1:2))%m);
}
`, [
  ["AbCz0","CaEy2"],
  ["a b","Error"],
  ["Z","B"],
  ["za","bz"],
  ["90","19"],
  ["YA","AZ"],
  ["a0A","c9C"]
 ]);

arjunQuestion(39, "search", "Easy", "Minimum depth from level order",
 "Read n up to 10000 and n level-order tokens. The root is present. A null token has no child slots. Print the number of nodes on the shortest root-to-leaf path.",
 "One missing child does not make a leaf.",
 "Queue depths of real nodes only. Consume at most two child tokens per parent and stop at the first leaf.",
 "n",
 "n", String.raw`
int n;cin>>n;vector<string>v(n);for(auto&x:v)cin>>x;queue<int>q;q.push(1);int i=1;
while(!q.empty()){
 int d=q.front();q.pop();bool leaf=true;
 for(int j=0;j<2&&i<n;j++)if(v[i++]!="null"){q.push(d+1);leaf=false;}
 if(leaf){cout<<d;break;}
}
`, [
  ["3 1 2 3","2"],
  ["1 9","1"],
  ["3 1 null null","1"],
  ["4 1 null 2 3","3"],
  ["5 1 2 3 4 5","2"],
  ["7 1 2 3 4 5 6 7","3"],
  ["5 1 2 null null 3","3"]
 ]);

arjunQuestion(40, "numbers", "Easy", "Sum of floor binary logs",
 "Read L R between 1 and 10^12. Print the sum of floor(log₂ x) for L through R inclusive.",
 "Each power of two starts a block.",
 "Intersect the query with every block [2^k,2^(k+1)−1] and multiply its size by k.",
 "log R",
 "1", String.raw`
ll l,r,s=0,k=0;cin>>l>>r;
for(ll p=1;p<=r;p*=2,k++)s+=k*max(0LL,min(r,p*2-1)-max(l,p)+1);
cout<<s;
`, [
  ["1 4","4"],
  ["1 1","0"],
  ["2 3","2"],
  ["7 8","5"],
  ["16 16","4"],
  ["1000000000000 1000000000000","39"],
  ["1 8","13"]
 ]);

arjunQuestion(41, "numbers", "Easy", "Extended Roman numerals",
 "Read an integer from 1 to 10^9. Use repeated M for thousands, then standard subtractive Roman notation. Print the numeral. The local runner caps output at 64 KiB, so use smaller inputs for custom runs.",
 "Handle subtractive pairs as single denominations.",
 "Visit denominations in descending order, repeatedly emitting the largest that fits.",
 "output length",
 "1", String.raw`
int n;cin>>n;
int d[]={1000,900,500,400,100,90,50,40,10,9,5,4,1};
string s[]={"M","CM","D","CD","C","XC","L","XL","X","IX","V","IV","I"};
for(int i=0;i<13;i++)while(n>=d[i]){cout<<s[i];n-=d[i];}
`, [
  ["10554","MMMMMMMMMMDLIV"],
  ["4","IV"],
  ["1","I"],
  ["9","IX"],
  ["944","CMXLIV"],
  ["1994","MCMXCIV"],
  ["4000","MMMM"]
 ]);

arjunQuestion(43, "maps", "Hard", "Disjoint pairs divisible by a modulus",
 "Read n, n signed integers then nonzero T. Maximize the number of disjoint pairs whose sums are divisible by T. Print the pair count.",
 "Normalize negative remainders.",
 "Match each value with one waiting complement if possible. Otherwise store its remainder. Each class has only one partner class.",
 "n expected",
 "n", String.raw`
int n;cin>>n;vector<ll>a(n);for(auto&x:a)cin>>x;ll t;cin>>t;t=abs(t);
unordered_map<ll,int>c;int ans=0;
for(ll x:a){ll r=(x%t+t)%t,b=(t-r)%t;if(c[b]){c[b]--;ans++;}else c[r]++;}
cout<<ans;
`, [
  ["4 1 2 3 4 5","2"],
  ["1 0 3","0"],
  ["4 0 0 0 0 2","2"],
  ["3 2 2 2 4","1"],
  ["4 -1 1 -2 2 -3","2"],
  ["3 1 1 2 3","1"],
  ["5 1 2 3 4 5 1","2"]
 ]);

arjunQuestion(44, "maps", "Easy", "One unpaired key",
 "Read an odd n of at least 3 and n integers. One occurs once and all others twice. Use a hash map to print the singleton.",
 "Count the occurrences of each key.",
 "Scan the frequency table for the only count equal to one.",
 "n expected",
 "n", String.raw`
int n;cin>>n;unordered_map<int,int>c;while(n--){int x;cin>>x;c[x]++;}
for(auto p:c)if(p.second==1)cout<<p.first;
`, [
  ["5 1 2 1 3 2","3"],
  ["3 0 1 1","0"],
  ["3 -1 0 0","-1"],
  ["3 7 7 8","8"],
  ["5 3 2 2 3 1","1"],
  ["5 -1 -2 -2 0 -1","0"],
  ["7 1 2 3 4 3 2 1","4"]
 ]);

arjunQuestion(45, "search", "Medium", "Closest sorted value",
 "Read n, n ascending integers and a key. Use binary search to print the nearest value, choosing the smaller in a tie.",
 "Check both sides of the insertion position.",
 "Lower bound finds the first candidate on the right. Guard both endpoints and compare distances in 64 bits.",
 "n input + log n search",
 "n", String.raw`
int n;cin>>n;vector<ll>a(n);for(auto&x:a)cin>>x;ll k;cin>>k;
auto p=lower_bound(a.begin(),a.end(),k);
if(p==a.end()||(p!=a.begin()&&k-p[-1]<=*p-k))--p;
cout<<*p;
`, [
  ["3 1 5 10 3","1"],
  ["1 4 7","4"],
  ["2 2 3 0","2"],
  ["2 1 3 3","3"],
  ["3 -4 -1 3 -2","-1"],
  ["2 1 8 6","8"],
  ["2 -1000000000 1000000000 0","-1000000000"]
 ]);

arjunQuestion(47, "prefix", "Medium", "First equilibrium index",
 "Read n then n signed values. Print the first zero-based position with equal sums strictly to either side or -1 if none. Empty sides sum to zero.",
 "Exclude the pivot.",
 "Subtract the current value from the remaining total before comparing with the accumulated left sum.",
 "n",
 "n", String.raw`
int n;cin>>n;vector<ll>a(n);ll r=0,l=0;for(auto&x:a){cin>>x;r+=x;}
for(int i=0;i<n;i++){r-=a[i];if(l==r){cout<<i;return 0;}l+=a[i];}
cout<<-1;
`, [
  ["5 1 2 4 2 1","2"],
  ["1 8","0"],
  ["3 1 2 3","-1"],
  ["4 0 0 0 0","0"],
  ["3 2 -2 5","2"],
  ["3 5 -2 2","0"],
  ["3 -1 -5 -1","1"]
 ]);

arjunQuestion(48, "dp", "Hard", "Increasing divisibility chains",
 "Read N K up to 2000. Count strictly increasing length K sequences chosen from 1 through N where every next term is a multiple of the preceding one. Print the count modulo 10000.",
 "A proper multiple is at least twice the previous number.",
 "Start with one chain per endpoint. Extend to proper multiples only, stopping if even the smallest possible endpoint exceeds N.",
 "KN log N",
 "N", String.raw`
int n,k;cin>>n>>k;vector<int>d(n+1,1);d[0]=0;
for(int len=2,low=2;len<=k;len++,low*=2){
 if(low>n){cout<<0;return 0;}
 vector<int>b(n+1);
 for(int i=1;i<=n;i++)for(int j=i+i;j<=n;j+=i)b[j]=(b[j]+d[i])%10000;
 d.swap(b);
}
cout<<accumulate(d.begin(),d.end(),0)%10000;
`, [
  ["4 2","4"],
  ["1 1","1"],
  ["2 3","0"],
  ["4 3","1"],
  ["6 3","3"],
  ["2000 1","2000"],
  ["2000 2000","0"]
 ]);

arjunQuestion(49, "greedy", "Easy", "Defeat monsters with bonuses",
 "Read n and initial energy E, then n power requirements and n corresponding nonnegative bonuses. You can defeat a monster once if energy meets its requirement, adding its bonus. Print the maximum number defeated.",
 "A victory never lowers energy.",
 "Sort power-bonus pairs by requirement. Stop at the first unaffordable one.",
 "n log n",
 "n", String.raw`
int n;ll e;cin>>n>>e;vector<pair<ll,ll>>v(n);
for(auto&p:v)cin>>p.first;for(auto&p:v)cin>>p.second;
sort(v.begin(),v.end());int ans=0;
for(auto p:v){if(e<p.first)break;e+=p.second;ans++;}
cout<<ans;
`, [
  ["3 3 8 3 4 1 1 4","3"],
  ["1 1 2 4","0"],
  ["1 2 2 0","1"],
  ["2 1 1 5 3 1","1"],
  ["3 5 5 5 5 0 0 0","3"],
  ["2 2 4 2 0 2","2"],
  ["3 2 1 8 4 1 1 1","1"]
 ]);

arjunQuestion(50, "strings", "Medium", "Minimize binary ugliness",
 "Read n, a binary string of length n, cash, swap price A and flip price B (costs up to 10^18). Swap any two positions or flip a bit within budget. Minimize the binary value before printing it modulo 1000000007.",
 "Commit a zero only when the whole prefix remains feasible.",
 "Track forced 1→0 and 0→1 changes. Pair opposite changes by swaps when cheaper than two flips. If a swap is cheaper than one flip, remaining suffix zeros can also supply partners. Test affordability without multiplying large costs.",
 "n",
 "n", String.raw`
int n;string s;ll cash,a,b;cin>>n>>s>>cash>>a>>b;
ll zeros=count(s.begin(),s.end(),'0'),x=0,y=0,ans=0;
auto feasible=[&](ll u,ll v){
 ll swaps=a<b?min(u,v+zeros):(a<2*b?min(u,v):0LL);
 if(a&&cash/a<swaps)return false;
 // A swap with an uncommitted suffix zero fixes only one prefix bit.
 ll flips=u+v-swaps-min(swaps,v);
 return !b||(cash-a*swaps)/b>=flips;
};
for(char c:s){
 zeros-=c=='0';ans=2*ans%1000000007;
 if(feasible(x+(c=='1'),y))x+=c=='1';
 else{y+=c=='0';ans=(ans+1)%1000000007;}
}
cout<<ans;
`, [
  ["3 100 1 1 2","1"],
  ["3 111 2 1 1","1"],
  ["4 1010 0 3 4","10"],
  ["4 1100 2 1 5","3"],
  ["4 1011 0 5 0","0"],
  ["5 11010 3 2 1","0"],
  ["5 11100 1000000000000000000 1000000000000000000 1000000000000000000","12"]
 ]);

arjunQuestion(51, "dp", "Medium", "Night watch rest schedule",
 "Read n W then n pairs of alert points and storm flag. Earn points when on watch. Rest is forbidden on storm days (1). Every W consecutive days need a rest. Print maximum points or -1 if impossible.",
 "Minimize points lost by resting.",
 "Maintain a deque of minimum lost costs for possible preceding rests at distance at most W. Start with a virtual rest at -1 and require a final rest in the last window.",
 "n",
 "W", String.raw`
int n,w;cin>>n>>w;deque<pair<int,ll>>d;d.push_back({-1,0});ll sum=0;
for(int i=0;i<n;i++){
 ll v;int storm;cin>>v>>storm;sum+=v;
 while(!d.empty()&&d.front().first<i-w)d.pop_front();
 if(!storm&&!d.empty()){
  ll cost=d.front().second+v;
  while(!d.empty()&&d.back().second>=cost)d.pop_back();
  d.push_back({i,cost});
 }
}
while(!d.empty()&&d.front().first<n-w)d.pop_front();
cout<<(d.empty()?-1:sum-d.front().second);
`, [
  ["3 2 5 0 1 0 5 0","10"],
  ["1 1 2 1","-1"],
  ["1 1 3 0","0"],
  ["3 2 3 0 2 1 4 0","2"],
  ["4 2 1 0 1 1 1 1 1 0","-1"],
  ["4 3 1 0 4 0 5 0 2 0","9"],
  ["4 2 3 0 1 0 1 0 3 0","6"]
 ]);

arjunQuestion(52, "greedy", "Easy", "Paint for all rooms",
 "Read n a b S then n litre requirements. Pool the paint. A litre costs a and a pack of S litres costs b. Buy at least the total required. Print minimum cost.",
 "Compare prices without overflowing.",
 "Use singles if no dearer per litre. Otherwise take full packs and the cheaper remainder option. Split the final product into decimal blocks to preserve large totals.",
 "n",
 "1", String.raw`
ll n,a,b,s,t=0;cin>>n>>a>>b>>s;while(n--){ll v;cin>>v;t+=v;}
ll count=t,price=a,extra=0;
if(a>b/s){count=t/s;price=b;extra=(t%s>b/a)?b:t%s*a;}
const ll base=1000000000;
ll lo=count%base*price+extra,hi=count/base*price+lo/base;
if(hi)cout<<hi<<setw(9)<<setfill('0');
cout<<lo%base;
`, [
  ["2 3 10 4 3 2","13"],
  ["1 1 10 2 3","3"],
  ["1 5 6 4 3","6"],
  ["2 5 10 2 2 2","20"],
  ["1 9 1 1 4","4"],
  ["3 2 5 3 1 2 3","10"],
  ["1 1000000000 1000000000 1 1000000000","1000000000000000000"]
 ]);

arjunQuestion(53, "dp", "Hard", "Dominoes and isolated singles",
 "Tile a 2 by N board with dominoes and unit squares. No two unit squares may share an edge. Read N up to 100000 and print the count modulo 1000000007.",
 "Remember incoming horizontal dominoes and the preceding singles.",
 "For each column choose no singleton or one free cell avoiding previous singles. Fill remaining cells horizontally or use one vertical domino if both are free. Reject overhangs.",
 "N",
 "1", String.raw`
int n;cin>>n;const ll mod=1000000007;
vector<ll>d(16);d[0]=1;
while(n--){
 vector<ll>e(16);
 for(int st=0;st<16;st++)if(d[st])for(int s=0;s<3;s++){
  if(s&((st&3)|(st>>2)))continue;
  int rem=3^((st&3)|s),to=rem+4*s;
  e[to]=(e[to]+d[st])%mod;
  if(rem==3)e[0]=(e[0]+d[st])%mod;
 }
 d.swap(e);
}
cout<<(d[0]+d[4]+d[8])%mod;
`, [
  ["1","1"],
  ["2","2"],
  ["3","5"],
  ["4","11"],
  ["5","24"],
  ["6","51"],
  ["7","109"]
 ]);

arjunQuestion(55, "prefix", "Medium", "Two separated advertising slots",
 "Read N L G and N signed earnings. Choose two contiguous slots each of length at least L with at least G unused positions between. Print maximum combined earnings or -1 if impossible. N up to 20000.",
 "Use both slots even if all earnings are negative.",
 "Compute best eligible subarray in every prefix using a running minimum prefix sum. Repeat backwards and combine across each permitted gap.",
 "N",
 "N", String.raw`
int n,l,g;cin>>n>>l>>g;vector<ll>a(n);for(auto&v:a)cin>>v;
if(2LL*l+g>n){cout<<-1;return 0;}
auto best=[&](){
 vector<ll>p(n+1),b(n+1,LLONG_MIN);ll low=0;
 for(int i=1;i<=n;i++){
  p[i]=p[i-1]+a[i-1];
  if(i>=l){low=min(low,p[i-l]);b[i]=max(b[i-1],p[i]-low);}
 }
 return b;
};
auto x=best();reverse(a.begin(),a.end());auto y=best();ll ans=LLONG_MIN;
for(int i=l;i<=n-l-g;i++)ans=max(ans,x[i]+y[n-i-g]);
cout<<ans;
`, [
  ["5 1 1 1 2 -1 4 5","12"],
  ["3 2 1 1 2 3","-1"],
  ["3 1 1 -2 -3 -4","-6"],
  ["5 2 1 2 1 9 3 2","8"],
  ["4 1 1 1 1 1 1","3"],
  ["4 1 2 3 2 1 4","7"],
  ["6 2 1 -5 3 2 -1 3 4","12"]
 ]);

arjunQuestion(56, "maps", "Easy", "Chair stacks by colour",
 "Read n H and n colour codes. Each stack holds at most H chairs of one nonzero colour plus optional zero-colour chairs on top. Zeros may also form their own stacks. Print minimum stacks.",
 "Zeros can occupy any spare capacity.",
 "Count stacks forced by nonzero colours and take the larger of that and total capacity demand.",
 "n expected",
 "n", String.raw`
int n,h;cin>>n>>h;unordered_map<int,int>c;
for(int i=0,x;i<n;i++){cin>>x;if(x)c[x]++;}
int k=0;for(auto p:c)k+=(p.second+h-1)/h;cout<<max(k,(n+h-1)/h);
`, [
  ["5 3 1 2 0 0 0","2"],
  ["3 2 0 0 0","2"],
  ["3 3 1 2 3","3"],
  ["4 2 1 1 1 0","2"],
  ["1 1 0","1"],
  ["5 2 1 2 3 4 0","4"],
  ["4 1 0 0 1 1","4"]
 ]);

arjunQuestion(60, "greedy", "Medium", "Reactor stabilizers",
 "Read n limit, then n strain increments A and n reductions B. At step i add A[i] and unlock B[i]. Each unlocked reduction is usable once, including immediately. Keep strain at most limit after each step. Reductions may take it below zero. Print minimum uses or -1.",
 "Only act when the limit is exceeded.",
 "Push each unlocked reduction onto a max heap. Whenever forced, take the largest available, which leaves maximum slack for future steps.",
 "n log n",
 "n", String.raw`
int n,k=0;ll limit,s=0;cin>>n>>limit;vector<ll>a(n);for(auto&x:a)cin>>x;
priority_queue<ll>q;
for(auto x:a){
 ll b;cin>>b;q.push(b);s+=x;
 while(s>limit){
  if(q.empty()){cout<<-1;return 0;}
  s-=q.top();q.pop();k++;
 }
}
cout<<k;
`, [
  ["3 5 2 4 3 5 1 2","1"],
  ["1 3 4 1","1"],
  ["1 2 5 2","-1"],
  ["2 10 3 7 1 1","0"],
  ["2 2 1 5 2 2","2"],
  ["2 2 3 6 10 1","1"],
  ["2 3 8 1 2 10","-1"]
 ]);

// Existing exercises retain their original IDs and grading contracts.
const arjunLinks={
 1:['ar-array-04','Move empty packets to the end','The local range also accepts larger nonnegative values.'],
 18:['ar-pyq-46','Balloon passenger capacity',''],
 19:['ar-pyq-45','Parking fee calculation','Local format uses one token up to ten characters. The course rejects empty input and hours over 10^9.'],
 29:['ar-maps-03','Most frequent product ID','Local version uses positive IDs and n up to 2000.'],
 42:['ar-maps-15','Replace values with dense ranks','Local version expects n followed by positive values. The course reads signed values to EOF.'],
 46:['daily','Prime factors with multiplicity','Opens the original daily exercise.']
};
const arjunReview={
 54:['Maximum rods of length L','Read n, target length L, cut budget K and the rod lengths. Maximize the number of L pieces.',
  'For lengths 12, 6, 4 with L=5 and K=2, free trimming gives three but the sample gives two. The reference charges the first cut on oversized rods.'],
 57:['Clothes on a rope','Read n, rope length L, clip count C, clip load limit M, widths and weights. Maximize items in blocks. Each block needs one more clip than items. Shared clips support half of both adjacent weights. Blocks need gaps.',
  'The reference tries the shortest widths and alternates weights. With widths 1,2,3 and weights 14,14,5 at L=6, C=3, M=10, the two shortest overload their shared clip. Items one and three fit.'],
 58:['Hallway tiling','Read L and K. Count ordered tilings of length L with unit tiles and at most K length-three tiles, modulo 1000000007. Each long tile must touch a unit tile.',
  'For L=5 and K=1 the written rule gives four tilings including all units. The sample says six. The reference uses matrix powers over tile-ending states.'],
 59:['Birdsong subsequences','Read N, M, G and a lowercase string. Count length-M subsequences by positions whose last and first positions differ by at most G, modulo 1000000007.',
  'For abca with M=3 and G=2 both abc and bca qualify. The sample says one. The reference builds counts per starting position.'],
 61:['Maximum rider groups','Read n, D, n values and n licence flags. Maximize disjoint pairs with absolute difference at most D and at least one licensed member.',
  'Pairing the earliest eligible riders can lose a pair. For 1,2,3,4 with flags 1100 and D=3, taking 1 and 2 gives one pair. Pairing 1 with 3 and 2 with 4 gives two.'],
 62:['Cost to reach step N+1','Read n, one-step cost A, two-step cost B and a binary string. Start at zero. Landing on a marked step moves you back one. Minimize cost to reach n+1.',
  'For n=4, A=3, B=5 and 0100, even ignoring the penalty, five steps cost at least 13. The sample says eight. The reference uses step-cost DP.']
};
// Shared exercises have one history regardless of where the student opened them.
// #36 shares #2. #46 is a daily task without a five-case judge.
const arjunNumbers=new Map(arjunBank.filter(q=>q.course<=47).map(q=>[q.id,q.course]));
for(const [no,[id]] of Object.entries(arjunLinks)){
 if(id!=='daily')arjunNumbers.set(id,Number(no));
}
function arjunLabel(id){
 const no=arjunNumbers.get(id);
 return no?'Arjun · '+(no===47?'Accenture':'TCS')+' #'+(no===2?'2/36':no):'';
}

// Rebuild from the existing graded timeline. Shared PDF exercises have one
// schedule, including any graded PYQ mock attempts, across both collections.
function arjunReviews(now=localDay()){
 return Array.from(arjunNumbers.keys(),id=>paperReview(arenaById.get(id),now))
  .filter(Boolean).sort((a,b)=>(a.schedule.due??Infinity)-(b.schedule.due??Infinity)||
   arjunNumbers.get(a.q.id)-arjunNumbers.get(b.q.id));
}
function arjunRevisionCard(compact=false){
 const items=arjunReviews();
 const due=items.filter(x=>x.schedule.ready);
 const upcoming=items.filter(x=>!x.schedule.ready&&!x.mastered);
 const mastered=items.filter(x=>x.mastered);
 if(compact&&!due.length&&!upcoming.length)return '';
 const s=paperImprovement(items),delta=s.after-s.before;
 const row=x=>paperReviewRow(x,arjunLabel(x.q.id));
 const fold=(label,list)=>list.length?
  `<details><summary>${label} · ${list.length}</summary>${list.map(row).join('')}</details>`:'';
 const stats=`<div class="pyq-metrics">
  <div><b>${s.due}</b><small>Due now</small></div>
  <div><b>${s.mastered}/${items.length}</b><small>Mastered</small></div>
  <div><b>${s.reviews?s.passes+'/'+s.reviews:'—'}</b><small>Reviews passed</small></div>
  <div><b>${s.reviewed?(delta>0?'+':'')+delta:'—'}</b><small>Change in cases passed</small></div></div>
  <p>${s.reviewed?`First miss · ${s.before}/${s.reviewed*5} cases. Latest scheduled review · ${s.after}/${s.reviewed*5} cases on the same questions.`:
   'Scores below 5/5 start a review schedule. Your first scheduled retry will show your improvement.'}</p>`;
 return `<section class="card pad flow pyq-revision">
  <div class="between actions"><h2>Smart Arjun Series Revision</h2>${compact?button('profile','All Arjun reviews','chip'):''}</div>
  ${compact?`<small>${s.due} due · Separate from your daily five${!due.length?' · '+dueLabel(upcoming[0]):''}</small>`:items.length?stats:'<p>No missed Arjun questions yet. Graded scores below 5/5 return here automatically.</p>'}
  ${due.slice(0,2).map(row).join('')}${fold('More due',due.slice(2))}
  ${compact?'':fold('Upcoming',upcoming)+fold('Mastered',mastered)+
   `<small>${reviewRules} Only scheduled reviews count toward improvement. Shared PDF questions include PYQ mock results. Infosys and ungraded tasks are excluded.</small>`}
 </section>`;
}

// One-based slots in the existing lessons. Only replace unstarted practice,
// never the PDF assignments. Broad skill tags alone mix unrelated techniques.
const arjunSlots={
 0:[[1,14],[2,5]],                // arrays, #1 already occupies slot 4
 1:[[1,38],[4,4]],                // strings
 2:[[1,23],[3,22]],               // arithmetic, #19 already occupies slot 4
 4:[[3,13]],                      // primes
 5:[[1,3],[3,28],[5,35]],         // sorting and merging
 6:[[1,44]],                      // frequency maps, #29 already occupies slot 3
 8:[[1,37],[3,2],[4,12]],         // first occurrences, complements, missing keys
 9:[[3,47]],                      // left/right sums, Accenture fallback
 12:[[1,6],[2,27]],               // matrices
 13:[[1,16],[4,11]]               // greedy costs, #18 already occupies slot 2
};
const originalLessonIds=foundationTopics.map(t=>[...t.ids]);
function assignArjunLessons(){
 foundationById.clear();
 for(const t of foundationTopics){
  t.ids=[...originalLessonIds[t.index]];
  for(const [slot,no] of arjunSlots[t.index]||[]){
   const id='ar-kn-'+String(no).padStart(2,'0');
   if(arjunNumbers.get(id)===no&&!state.arena?.[t.ids[slot-1]])t.ids[slot-1]=id;
  }
  for(const id of t.ids)foundationById.set(id,t);
 }
}
function arjunReport(){
 const questions=[...arjunNumbers.keys()].map(id=>arenaById.get(id));
 const tcs=questions.filter(q=>arjunNumbers.get(q.id)<=46);
 const s=paperStats(questions);
 const topic=studyPlan[today()]?.topic;
 const daily=paperStats(questions.filter(q=>topic?.ids.includes(q.id)));
 const metric=(value,label)=>`<div><b>${value}</b><small>${label}</small></div>`;
 const row=(label,list)=>{
  const stats=paperStats(list);
  const retry=list.find(q=>arenaScore(q)!==null&&arenaScore(q)<50);
  return `<div class="between actions pyq-breakdown"><div><b>${esc(label)}</b>
   <small>${stats.solved}/${stats.total} solved · ${stats.attempted} attempted${stats.cases?' · '+stats.passed+'/'+stats.cases+' cases':''}</small></div>
   ${retry?button('arena-question:'+retry.id,'Retry '+esc(retry.title),'chip'):''}</div>`;
 };
 const prime=days[25].tasks.find(t=>t.key);
 return `<section class="card pad flow pyq-report">
 <div class="between actions"><h2>Arjun Series performance</h2>${button('arena','Open Arena','chip')}</div>
 <div class="pyq-metrics">${metric(s.solved+'/'+s.total,'Solved')+metric(s.accuracy===null?'—':s.accuracy+'%','Latest case accuracy')+metric(s.attempted?s.firstPass+'/'+s.attempted:'—','First-try solves')+metric(s.recovered,'Solved after retry')}</div>
 ${daily.total?`<div class="note">Today · ${esc(topic.name)} · ${daily.solved}/${daily.total} Arjun solved</div>`:''}
 <p>${s.submissions} submissions · ${s.attempted-s.solved} to retry. Shared questions count once, including earlier Arena submissions. Drafts, sample runs, mocks and Infosys are excluded.</p>
 ${row('TCS NQT',tcs)}${row('Accenture',questions.filter(q=>!tcs.includes(q)))}
 <details><summary>Results by topic</summary>${[...new Set(questions.map(q=>q.skill))].map(skill=>row(practiceTopics[skill],questions.filter(q=>q.skill===skill))).join('')}</details>
 <small>TCS #46 · Prime factors · ${done(prime)?'Completed':'Pending'} · Daily task tracked separately from graded scores</small>
 </section>`;
}
function arjunCard(){
 const rows=new Map(arjunBank.map(q=>[q.course,[q.id,q.title,'']]));
 for(const [key,value] of Object.entries(arjunLinks))rows.set(Number(key),value);
 const group=(name,start,end)=>{
  let html='';
  for(let i=start;i<=end;i++){
   if(i===36)continue;
   if(arjunReview[i]){
    const [title,prompt,issue]=arjunReview[i];
    html+='<details class="pad"><summary>'+i+' · '+esc(title)+' · Review only</summary><p>'+esc(prompt)+'</p><small>'+esc(issue)+'</small></details>';
    continue;
   }
   const [id,title,note]=rows.get(i);
   const daily=id==='daily'?days[25].tasks.find(t=>t.key):null;
   const q=arenaById.get(id);
   const status=daily?(done(daily)?'Done':'Daily task'):arenaStatus(q);
   html+=button(daily?'task:'+daily.id:'arena-question:'+id,
    '<span class="flex">'+(i===2?'2 / 36':i)+' · '+esc(title)+'<small>'+esc(note||(q.level+' · '+practiceTopics[q.skill]))+'</small></span><span class="small">'+status+'</span>','linkrow');
  }
  return '<details><summary>'+name+' · '+start+'–'+end+'</summary>'+html+'</details>';
 };
 return '<section class="card pad flow"><h2>Arjun Series · All Companies PYQ Coding</h2>'+
  '<p>62 course entries · 55 practice exercises · 6 under review. Two Sum shares one draft across 2 and 36. Practice uses original adaptations and local tests.</p>'+
  group('TCS NQT',1,46)+group('Accenture',47,47)+group('Infosys SP / DSE',48,62)+'</section>';
}
