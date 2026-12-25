'use strict';
// TCS section, Previous Year Coding Questions.pdf. Physical PDF pages, not printed folios.
// Prompts are restated. Input conventions, fixtures and reference implementations are portal editions.
const previousBank=[];
function past(no,page,skill,title,prompt,hint,approach,cases,solution,time,space){
 const shift=[null,[1,20,1],[2,20,1],[3,20,2],[5,21,1],[6,21,2],[7,21,2]][no-40];
 const year=shift?2026:[26,27,29,31,32].includes(no)?2023:null;
 const [sample,worked,...tests]=cases.split('|').map(pair=>pair.split('~'));
 const level=[10,15,37,44].includes(no)?'Hard':[1,2,4,6,7,11,13,17,19,21,22,23,25,29,31,36,40,41,43,46].includes(no)?'Medium':'Easy';
 const q={id:'ar-pyq-'+String(no).padStart(2,'0'),no,page,year,shift,skill,title,level,prompt,
  hints:[hint,approach,'Trace the worked example.'],sample,worked,tests,solution,time,space};
 previousBank.push(q);
 arenaBank.push(q)
}
past(1,212,'maps','Council majority',
 'Each member of a council submits a vote identified by an integer. Report every opinion supported by strictly more than one third of the council. Two opinions can qualify.\n\nRead n (1–100000) and n integer votes. Print qualifying IDs in ascending order, separated by spaces, or NONE.',
 'A vote count equal to exactly one third is insufficient.','Count votes in a sorted map. Keep entries for which 3 × count exceeds n.',
 '7 1 2 3 2 2 4 2~2|4 5 3 5 3~3 5|3 1 2 3~NONE|1 0~0|6 2 2 1 1 3 3~NONE|5 -2 4 4 -2 1~-2 4|4 7 7 7 7~7',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto &x : a)
        cin >> x;
    map<long long, int> f;
    for (auto x : a)
        ++f[x];
    bool any = false;
    for (auto p : f)
        if (3 * p.second > n) {
            if (any)
                cout << " ";
            cout << p.first;
            any = true;
        }
    if (!any)
        cout << "NONE";
    return 0;
}`,'n log n','n');
past(2,214,'greedy','Three-value conveyor',
 'A sorting machine can exchange two positions on its belt. Every item carries a 3, 6 or 7. Group all 3s first, followed by all 6s, then all 7s. Use swaps and constant extra storage after reading the belt.\n\nRead n (1–100000) and n labels. Print the final sequence separated by spaces.',
 'Separate the processed ends from the unknown middle.','Swap a 3 to the left and a 7 to the right. Inspect the replacement for a 7 before advancing.',
 '7 3 7 6 7 3 6 3~3 3 3 6 6 7 7|3 7 6 3~3 6 7|1 6~6|4 7 7 7 7~7 7 7 7|5 7 3 7 3 3~3 3 3 7 7|4 3 3 6 7~3 3 6 7|6 6 7 3 6 3 7~3 3 6 6 7 7',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto &x : a)
        cin >> x;
    int l = 0, i = 0, r = n - 1;
    while (i <= r) {
        if (a[i] == 3)
            swap(a[l++], a[i++]);
        else if (a[i] == 7)
            swap(a[i], a[r--]);
        else
            ++i;
    }
    for (int i = 0; i < n; ++i) {
        if (i)
            cout << " ";
        cout << a[i];
    }
    return 0;
}`,'n','n');
past(3,218,'arrays','Missing number tag',
 'Students have consecutive tags from 1 through N. One tag was left at home. The teacher has all the other tags, each exactly once, in no particular order. Identify the missing number.\n\nRead the original class size N (2–100000), then N−1 tag numbers. Print one integer.',
 'N counts everyone, including the student without a tag.','Subtract each scanned tag from the sum 1 through N. Multiply in 64 bits.',
 '5 1 2 4 5~3|4 4 3 2~1|2 1~2|2 2~1|6 5 4 3 2 1~6|7 2 7 1 4 6 3~5|8 1 8 7 3 5 2 4~6',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    long long n;
    cin >> n;
    long long sum = n * (n + 1) / 2;
    for (int i = 1, x; i < n; ++i) {
        cin >> x;
        sum -= x;
    }
    cout << sum;
    return 0;
}`,'n','1');
past(4,220,'numbers','Prime numbers with prime digit sums',
 'A number qualifies only if it is prime and the sum of its decimal digits is also prime. Find all qualifying numbers in a closed interval.\n\nRead L R (1 ≤ L ≤ R ≤ 100000). Print the qualifying values in increasing order separated by spaces. Print NONE when the interval has no matches.',
 'Neither 0 nor 1 is prime.','Use the same trial division check for the candidate and its digit sum.',
 '10 30~11 23 29|1 9~2 3 5 7|1 1~NONE|2 2~2|12 22~NONE|29 31~29|100 110~101',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    auto prime = [](int x) {
        if (x < 2)
            return false;
        for (int d = 2; d <= x / d; d++)
            if (x % d == 0)
                return false;
        return true;
    };
    int l, r;
    cin >> l >> r;
    bool any = false;
    for (int i = l; i <= r; i++)
        if (prime(i)) {
            int sum = 0;
            for (int x = i; x; x /= 10)
                sum += x % 10;
            if (prime(sum)) {
                if (any)
                    cout << " ";
                cout << i;
                any = true;
            }
        }
    if (!any)
        cout << "NONE";
    return 0;
}`,'(R−L+1) √R','1');
past(5,223,'rules','Three and Five',
 'For each integer, replace multiples of both 3 and 5 with ThreeFive, multiples of only 3 with Three and multiples of only 5 with Five. Keep all other integers unchanged.\n\nRead n (1–100000) followed by n signed integers. Print the results in order, separated by spaces.',
 'Handle numbers satisfying both tests first.','Check divisibility by 15, then 3, then 5. Zero is divisible by both.',
 '5 1 3 5 15 16~1 Three Five ThreeFive 16|2 7 30~7 ThreeFive|1 0~ThreeFive|2 -3 -5~Three Five|1 45~ThreeFive|3 2 4 8~2 4 8|4 9 10 12 25~Three Five Three Five',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto &x : a)
        cin >> x;
    for (int i = 0; i < n; i++) {
        if (i)
            cout << " ";
        auto x = a[i];
        if (x % 15 == 0)
            cout << "ThreeFive";
        else if (x % 3 == 0)
            cout << "Three";
        else if (x % 5 == 0)
            cout << "Five";
        else
            cout << x;
    }
    return 0;
}`,'n','n');
past(6,225,'greedy','Top K students',
 'A teacher wants the K highest scores in descending order. If fewer than K students took the test, list them all. Keep input order when scores tie.\n\nRead K then N (both 1–10000), followed by N records of integer marks and a single-word name. Print one line per selected student in the form Name: marks. The example follows the ranking rule, so Eva (88) finishes ahead of Alice (85).',
 'Pay attention to the order of K and N.','Use stable_sort by decreasing marks and stop at min(K,N).',
 '3 5\n85 Alice\n92 Bob\n78 Charlie\n90 David\n88 Eva~Bob: 92\nDavid: 90\nEva: 88|1 2 10 A 20 B~B: 20|3 1 0 X~X: 0|1 2 7 Z 7 A~Z: 7|2 3 4 A 5 B 5 C~B: 5\nC: 5|2 2 1 P 3 Q~Q: 3\nP: 1|1 3 3 A 2 B 1 C~A: 3',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int k, n;
    cin >> k >> n;
    vector<pair<int, string>> a(n);
    for (auto &x : a)
        cin >> x.first >> x.second;
    stable_sort(a.begin(), a.end(),
                [](auto x, auto y) { return x.first > y.first; });
    for (int i = 0; i < min(k, n); ++i)
        cout << a[i].second << ": " << a[i].first << "\n";
    return 0;
}`,'n log n','n');
past(7,228,'numbers','Armstrong numbers in a list',
 'A number with d decimal digits is an Armstrong number if raising each digit to power d and adding the results reproduces that number. Report every qualifying entry in its original order, including repeats.\n\nRead n (1–10000) and n integers from 0 to 10^9. Separate answers with spaces or print NONE.',
 'The exponent changes with the number of digits.','Convert each number to a string. Accumulate integer powers in long long.',
 '4 153 30 370 10~153 370|2 1 2~1 2|1 0~0|3 11 12 13~NONE|3 407 371 153~407 371 153|2 1634 1634~1634 1634|3 10 9474 9999~9474',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto &x : a)
        cin >> x;
    bool any = false;
    for (auto x : a) {
        string s = to_string(x);
        long long sum = 0;
        for (char c : s) {
            long long v = 1;
            for (size_t j = 0; j < s.size(); j++)
                v *= c - '0';
            sum += v;
        }
        if (sum == x) {
            if (any)
                cout << " ";
            cout << x;
            any = true;
        }
    }
    if (!any)
        cout << "NONE";
    return 0;
}`,'n d²','n');
past(8,231,'maps','Sum of single occurrences',
 'A list may contain repeated integers. Exclude every copy of every repeated value. Return the sum of the values that appeared exactly once. An empty selection has sum zero.\n\nRead n (1–100000) followed by n integers of magnitude at most 10^9. Print the sum.',
 'Distinct values may still have multiple occurrences.','Count first, then add the keys whose count equals one using a wide accumulator.',
 '7 1 2 2 3 4 4 5~9|4 1 2 1 2~0|1 -6~-6|3 0 0 7~7|5 2 2 2 5 -9~-4|3 1000000000 999999999 999999998~2999999997|4 4 1 2 3~10',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto &x : a)
        cin >> x;
    unordered_map<long long, int> f;
    for (auto x : a)
        ++f[x];
    long long sum = 0;
    for (auto p : f)
        if (p.second == 1)
            sum += p.first;
    cout << sum;
    return 0;
}`,'n','n');
past(9,233,'rules','Shipping quotation',
 'A courier charges $5 per package, $2 per kilogram and $0.50 per ten kilometres. Distance charges are proportional, including partial groups of ten.\n\nRead weight in kg and distance in km as nonnegative integers up to 1000000. Print a dollar sign and the total with exactly two decimal places.',
 '25 km costs $1.25.','Compute in cents. Each kilometre adds five cents.',
 '10 25~$26.25|1 10~$7.50|0 0~$5.00|2 1~$9.05|9 99~$27.95|10 20~$26.00|1000000 1000000~$2050005.00',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    long long w, d;
    cin >> w >> d;
    long long cents = 500 + 200 * w + 5 * d;
    cout << "$" << cents / 100 << "." << setw(2) << setfill('0')
         << cents % 100;
    return 0;
}`,'1','1');
past(10,235,'prefix','All intervals with a target sum',
 'Find every nonempty contiguous interval with sum T. Values may be negative and two different positions can yield identical output lines. Print each matching interval as its values separated by spaces. Order by increasing end index, then increasing start index. Print NONE if there is no match. The example includes the longer match omitted from the booklet.\n\nRead n T then n signed integers (1 ≤ n ≤ 40, magnitudes up to 1000000).',
 'A negative entry can undo an earlier increase.','Record all positions for every prefix total. A prefix equal to the current total minus T identifies a valid start.',
 '8 7 3 4 -7 1 3 3 1 -4~3 4\n3 4 -7 1 3 3\n1 3 3\n3 3 1|3 3 1 2 3~1 2\n3|1 0 0~0|2 0 0 0~0\n0 0\n0|3 -1 1 -2 1~1 -2\n-2 1|3 8 1 2 3~NONE|3 2 1 1 1~1 1\n1 1',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, t;
    cin >> n >> t;
    vector<int> a(n);
    unordered_map<int, vector<int>> pos;
    pos[0].push_back(0);
    int sum = 0;
    bool any = false;
    for (int r = 0; r < n; ++r) {
        cin >> a[r];
        sum += a[r];
        for (int l : pos[sum - t]) {
            any = true;
            for (int j = l; j <= r; j++) {
                if (j > l)
                    cout << " ";
                cout << a[j];
            }
            cout << "\n";
        }
        pos[sum].push_back(r + 1);
    }
    if (!any)
        cout << "NONE";
    return 0;
}`,'n + output size','n');
past(11,238,'grids','Paths across a grid',
 'Start at the upper left cell of a rectangular grid and finish at the lower right. Every move goes exactly one cell right or down. Count distinct routes. Staying on a single cell counts as one route.\n\nRead rows m and columns n (1–20). Print an integer.',
 'A route uses m−1 down moves and n−1 right moves.','Choose which of the m+n−2 moves go down using a binomial coefficient.',
 '3 3~6|3 2~3|1 1~1|1 20~1|5 4~35|2 9~9|20 20~35345263800',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int m, n;
    cin >> m >> n;
    long long ans = 1;
    for (int i = 1; i < m; i++)
        ans = ans * (n - 1 + i) / i;
    cout << ans;
    return 0;
}`,'m','1');
past(12,241,'numbers','Cubes in a closed interval',
 'A teacher selects two integers. Add the cubes of all integers between them, including both endpoints. The interval may contain a single integer.\n\nRead L R with 1 ≤ L ≤ R ≤ 50000. Print the exact sum.',
 'The total can exceed a 32-bit integer.','Accumulate x × x × x using long long for x.',
 '1 3~36|2 4~99|1 1~1|10 10~1000|3 5~216|1 10~3025|50000 50000~125000000000000',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    long long a, b, sum = 0;
    cin >> a >> b;
    for (long long x = a; x <= b; x++)
        sum += x * x * x;
    cout << sum;
    return 0;
}`,'R−L+1','1');
past(13,242,'maps','Shop revenue report',
 'For each sale the cashier records an item name, quantity and unit price. Find the item with highest combined revenue, breaking ties alphabetically. Also calculate total revenue and average revenue per sale record.\n\nRead n (1–10000) then n records with a lowercase word and two integers from 1 to 10000. Print the winning name, total and average on separate lines. Use two decimal places, rounding half up.',
 'Revenue is quantity times price. A repeated name still adds another sale.','Accumulate revenue by name. For the average divide by n and round to cents.',
 '5 apple 2 100 banana 3 50 apple 1 100 banana 1 50 cherry 5 20~apple\n600.00\n120.00|1 tea 3 5~tea\n15.00\n15.00|2 z 5 2 a 1 10~a\n20.00\n10.00|3 a 1 1 b 2 1 a 2 1~a\n5.00\n1.67|3 x 1 2 y 1 1 z 1 1~x\n4.00\n1.33|2 a 1 4 b 3 3~b\n13.00\n6.50|2 a 10 1 a 1 1~a\n11.00\n5.50',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    map<string, long long> f;
    long long total = 0, best = 0;
    for (int i = 0; i < n; i++) {
        string s;
        int q, p;
        cin >> s >> q >> p;
        f[s] += q * p;
        total += q * p;
    }
    string name;
    for (auto p : f)
        if (p.second > best) {
            best = p.second;
            name = p.first;
        }
    long long c = (total * 100 + n / 2) / n;
    cout << name << "\n"
         << total << ".00\n"
         << c / 100 << "." << setw(2) << setfill('0') << c % 100;
    return 0;
}`,'n log n','n');
past(14,246,'rules','Multiplication table and total',
 'Generate the multiplication table for a student’s chosen integer. Use multipliers 1 through 10, then add all ten products.\n\nRead one integer of magnitude at most 1000000. Print the ten products separated by spaces on the first line and their sum on the second.',
 'Include both endpoints.','Keep a running total while printing the products.',
 '2~2 4 6 8 10 12 14 16 18 20\n110|1~1 2 3 4 5 6 7 8 9 10\n55|0~0 0 0 0 0 0 0 0 0 0\n0|3~3 6 9 12 15 18 21 24 27 30\n165|-1~-1 -2 -3 -4 -5 -6 -7 -8 -9 -10\n-55|10~10 20 30 40 50 60 70 80 90 100\n550|5~5 10 15 20 25 30 35 40 45 50\n275',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, total = 0;
    cin >> n;
    for (int i = 1; i <= 10; i++) {
        if (i > 1)
            cout << " ";
        cout << n * i;
        total += n * i;
    }
    cout << "\n" << total;
    return 0;
}`,'1','1');
past(15,247,'arrays','Distinct subarray OR values',
 'Take every nonempty contiguous subarray and combine all its elements with bitwise OR. Different subarrays may give the same result. Count only the distinct results.\n\nRead n (1–2000) followed by n integers between 0 and 10^9. Print one count.',
 'The OR of a single entry is that entry.','Start a fresh OR at each left endpoint and extend it rightward. Insert every result into a set.',
 '3 1 2 4~6|2 1 3~2|1 0~1|4 7 7 7 7~1|3 0 1 2~4|4 1 2 1 2~3|3 2 4 8~6',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto &x : a)
        cin >> x;
    unordered_set<int> seen;
    for (int i = 0; i < n; i++) {
        int bits = 0;
        for (int j = i; j < n; j++) {
            bits |= a[j];
            seen.insert(bits);
        }
    }
    cout << seen.size();
    return 0;
}`,'n²','n + distinct results');
past(16,250,'arrays','Maximum team efficiency',
 'Three employees must be selected from a team. Each employee has a positive productivity rating. Team efficiency is the product of the three ratings. Equal ratings may belong to different employees.\n\nRead n (3–100000) then n ratings from 1 to 1000000. Print the maximum efficiency.',
 'All ratings are positive.','Sort and multiply the three largest entries in 64-bit arithmetic.',
 '5 2 7 3 9 1~189|3 2 3 4~24|3 1 1 1~1|4 5 5 5 2~125|5 9 8 1 3 2~216|4 1000000 1000000 1000000 1~1000000000000000000|4 1 2 3 4~24',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto &x : a)
        cin >> x;
    sort(a.begin(), a.end());
    cout << a[n - 1] * a[n - 2] * a[n - 3];
    return 0;
}`,'n log n','n');
past(17,252,'maps','Matching shoes',
 'A shipment contains individual shoes. Form as many pairs as possible using a left and a right shoe of identical size. Each shoe may be used once.\n\nRead n (1–100000) then n records of an integer size and a side L or R. Print the number of complete pairs.',
 'Several pairs can share a size.','For each size add the smaller of its left and right counts.',
 '5 7 L 8 R 7 R 7 L 8 L~2|2 5 L 6 R~0|1 9 L~0|4 3 L 3 L 3 R 3 R~2|3 1 R 1 R 1 L~1|4 9 R 4 L 9 L 4 R~2|3 7 L 6 L 7 L~0',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    unordered_map<int, int> l, r;
    while (n--) {
        int x;
        char c;
        cin >> x >> c;
        if (c == 'L')
            l[x]++;
        else
            r[x]++;
    }
    int ans = 0;
    for (auto p : l)
        ans += min(p.second, r[p.first]);
    cout << ans;
    return 0;
}`,'n','n');
past(18,254,'rules','Divisibility by nine',
 'A terminal accepts a three-digit positive integer and reports whether it is divisible by nine. Its output must include the number itself.\n\nRead N from 100 to 999. Print Number N is divisible by 9 or Number N is not divisible by 9, replacing N with the input.',
 'A zero remainder means exact division.','Use N % 9 to choose the message.',
 [126,123,100,999,900,101,108].map(n=>n+'~Number '+n+' is '+(n%9?'not ':'')+'divisible by 9').join('|'),
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    cout << "Number " << n << (n % 9 ? " is not" : " is")
         << " divisible by 9";
    return 0;
}`,'1','1');
past(19,256,'arrays','Student record audit',
 'Read student records and list the names of students older than 20 in input order. Separately compute the average ASCII code of all female students’ grades, regardless of age.\n\nRead n (1–10000), then name, age, uppercase grade and Male or Female for each student. Print names separated by spaces or NONE, then the average rounded half up to one decimal on a new line. Use 0.0 if no female student is present.',
 'The age condition applies only to the names.','Keep a sum of character codes and a separate count for the average.',
 '4 Alice 21 A Female Bob 19 B Male Clara 22 B Female David 20 C Male~Alice Clara\n65.5|1 A 20 A Female~NONE\n65.0|1 B 21 C Male~B\n0.0|2 A 18 B Female B 19 D Female~NONE\n67.0|2 Z 30 X Male A 22 Z Female~Z A\n90.0|1 Q 19 B Male~NONE\n0.0|3 A 30 A Female B 22 B Female C 19 B Female~A B\n65.7',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, s = 0, k = 0;
    cin >> n;
    bool any = false;
    while (n--) {
        string name, gender;
        int age;
        char grade;
        cin >> name >> age >> grade >> gender;
        if (age > 20) {
            if (any)
                cout << " ";
            cout << name;
            any = true;
        }
        if (gender == "Female") {
            s += grade;
            ++k;
        }
    }
    if (!any)
        cout << "NONE";
    int v = k ? (10 * s + k / 2) / k : 0;
    cout << "\n" << v / 10 << "." << v % 10;
    return 0;
}`,'n','1');
past(20,259,'numbers','Nearest multiple',
 'Find the multiple of y closest to x. Zero is a multiple. If two candidates have the same distance choose the larger one.\n\nRead x and y, with 0 ≤ x ≤ 10^9 and 1 ≤ y ≤ 10^9. Print one integer.',
 'The two candidates are consecutive multiples.','Subtract the remainder to find the lower multiple. Compare twice the remainder with y.',
 '29 6~30|21 10~20|0 7~0|5 10~10|4 12~0|32 8~32|999999999 1000000000~1000000000',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    long long x, y;
    cin >> x >> y;
    cout << x - x % y + (2 * (x % y) >= y ? y : 0);
    return 0;
}`,'1','1');
past(21,261,'strings','Shifting letters and digits',
 'Encode a token by advancing each letter around its own uppercase or lowercase alphabet and each digit around 0–9. Convert @ to #. Replace every other punctuation mark with @.\n\nRead one ASCII token of up to 1000 characters without spaces and an integer shift from 0 to 1000000. Print the encoded token.',
 'Letters and digits have different cycle lengths.','Subtract the first character in each range, add the shift, take the remainder, then restore the base.',
 'Ab9@! 1~Bc0#@|zZ 2~bB|A0 0~A0|9a 26~5a|@@# 0~##@|Z9z 10~J9j|aB5 27~bC2',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    string s;
    int k;
    cin >> s >> k;
    for (char c : s) {
        if (isalpha(c) || isdigit(c)) {
            int base = isdigit(c) ? '0' : isupper(c) ? 'A' : 'a';
            cout << char(base + (c - base + k) % (isdigit(c) ? 10 : 26));
        } else
            cout << (c == '@' ? "#" : "@");
    }
    return 0;
}`,'n','n');
past(22,264,'strings','Every contiguous character group',
 'Generate all nonempty contiguous groups from a character sequence. Start at each position from left to right. For a fixed start, print shorter groups before longer groups. Keep repeated groups.\n\nRead n (1–25) followed by n space-separated letters. Separate characters inside a group by spaces and groups by a comma followed by one space.',
 'There are n(n+1)/2 groups.','Use a pair of endpoints and extend the current group by one character at a time.',
 '3 x y z~x, x y, x y z, y, y z, z|2 b a~b, b a, a|1 X~X|2 a a~a, a a, a|3 a b a~a, a b, a b a, b, b a, a|2 Z z~Z, Z z, z|3 b b b~b, b b, b b b, b, b b, b',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    vector<char> a(n);
    for (char &c : a)
        cin >> c;
    for (int i = 0; i < n; i++) {
        string group;
        for (int j = i; j < n; j++) {
            if (i || j)
                cout << ", ";
            if (j > i)
                group += " ";
            group += a[j];
            cout << group;
        }
    }
    return 0;
}`,'n³ including printing','n');
past(23,266,'maps','Word keys in both orders',
 'A word counter has a key for each distinct word. Produce its keys in alphabetical order and again in reverse alphabetical order. Do not print the counts.\n\nRead n (1–10000) and n lowercase words. Print two lines with words separated by single spaces.',
 'Only one copy of each key is needed.','An ordered set supports both forward and reverse iteration.',
 '6 apple banana mango banana orange apple~apple banana mango orange\norange mango banana apple|2 z a~a z\nz a|1 tea~tea\ntea|3 b b b~b\nb|3 x xx xxx~x xx xxx\nxxx xx x|4 e a e c~a c e\ne c a|3 zoo apple ant~ant apple zoo\nzoo apple ant',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    set<string> keys;
    while (n--) {
        string s;
        cin >> s;
        keys.insert(s);
    }
    vector<string> a(keys.begin(), keys.end());
    for (int k = 0; k < 2; k++) {
        for (size_t i = 0; i < a.size(); i++) {
            if (i)
                cout << " ";
            cout << a[i];
        }
        cout << "\n";
        reverse(a.begin(), a.end());
    }
    return 0;
}`,'n log n','n');
past(24,268,'numbers','Toggle significant bits',
 'Invert every bit of a positive integer’s binary representation. Use only the digits from its first 1 through the final bit. Return the decimal result without leading zeros.\n\nRead N (1–10^9). Print one integer.',
 'Flipping a fixed 32-bit word would also flip unused positions.','Build a mask containing one set bit per significant position and XOR it with N.',
 '5~2|10~5|1~0|8~7|15~0|32~31|100~27',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, mask = 0;
    cin >> n;
    for (int x = n; x; x >>= 1)
        mask = (mask << 1) | 1;
    cout << (n ^ mask);
    return 0;
}`,'log N','1');
past(25,270,'grids','Quarter-turn matrix',
 'Rotate a square matrix clockwise by 90 degrees. The original bottom-left corner becomes the top-left corner of the result.\n\nRead N (1–60) followed by N rows of N signed integers. Print N rows with spaces between neighbouring elements.',
 'Track the destination of the first column.','Read each original column from bottom to top to form one output row.',
 '3\n1 2 3\n4 5 6\n7 8 9~7 4 1\n8 5 2\n9 6 3|2 1 2 3 4~3 1\n4 2|1 -5~-5|2 0 0 0 1~0 0\n1 0|2 -1 -2 0 3~0 -1\n3 -2|3 1 0 0 0 1 0 0 0 1~0 0 1\n0 1 0\n1 0 0|2 5 5 5 5~5 5\n5 5',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    vector<vector<int>> a(n, vector<int>(n));
    for (auto &row : a)
        for (int &x : row)
            cin >> x;
    for (int j = 0; j < n; j++) {
        for (int i = n - 1; i >= 0; i--) {
            if (i < n - 1)
                cout << " ";
            cout << a[i][j];
        }
        cout << "\n";
    }
    return 0;
}`,'n²','n²');
past(26,274,'strings','Letter frequency threshold',
 'A letter qualifies if it occurs at least p times in a lowercase word. When several qualify, choose the alphabetically smallest one, even if another letter appeared earlier.\n\nRead the word (1–100000 letters) and the positive threshold p. Print the chosen letter or NONE if no letter qualifies.',
 'Equal to p is sufficient.','Build 26 counts, then scan from a to z.',
 'zzbaab 2~a|cbb 2~b|abc 4~NONE|a 1~a|zzzz 4~z|bbbaa 3~b|caabb 1~a',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    string s;
    int p, f[26] = {};
    cin >> s >> p;
    for (char c : s)
        ++f[c - 'a'];
    for (int i = 0; i < 26; i++)
        if (f[i] >= p) {
            cout << char('a' + i);
            return 0;
        }
    cout << "NONE";
    return 0;
}`,'n','n');
past(27,277,'rules','Watchmaker’s time check',
 'A watchmaker sets a watch to the reference time. Exactly X hours later the watch displays a second reading. Report the number of minutes it is behind. A fast watch has a negative result.\n\nRead h m h1 m1 X as five integers. Hours are 0–23 and minutes 0–59. Both times and the expected reading fall on the same day. Print the signed difference.',
 'Use expected time minus observed time.','Convert both readings to minutes and add 60X to the first.',
 '9 15 11 10 2~5|8 30 9 40 1~-10|0 0 0 0 0~0|10 59 12 0 1~-1|1 0 22 59 22~1|6 5 6 0 0~5|9 0 11 30 1~-90',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int h, m, a, b, x;
    cin >> h >> m >> a >> b >> x;
    cout << (h + x - a) * 60 + m - b;
    return 0;
}`,'1','1');
past(28,279,'numbers','Mall scanner price',
 'The printed code on each product determines its price. Multiply all decimal digits, add all decimal digits separately, and return the absolute difference of those results.\n\nRead one positive integer N up to 10^9. Print the price.',
 'A single zero forces the product to zero.','Initialise the product to one, the sum to zero, and consume one digit per iteration.',
 '234~15|105~6|7~0|111~2|99~63|1000000000~1|2222~8',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    long long n, p = 1, s = 0;
    cin >> n;
    while (n) {
        p *= n % 10;
        s += n % 10;
        n /= 10;
    }
    cout << abs(p - s);
    return 0;
}`,'log N','1');
past(29,280,'maps','Key-ordered string',
 'Rearrange a word according to the letter order of a key. Emit all copies of each key letter together. The key contains distinct lowercase letters and covers every character in the word. Some key letters may be unused.\n\nRead the word (1–100000 letters) and key. Print the rearranged word.',
 'Repeated letters in the word must all survive.','Count the word, then visit the key in its original order.',
 'apple eapl~eappl|banana abn~aaabnn|x x~x|aaaa za~aaaa|cab cba~cba|abca bcaz~bcaa|mississippi pism~ppiiiissssm',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    string s, key;
    cin >> s >> key;
    unordered_map<char, int> freq;
    for (char c : s)
        ++freq[c];
    for (char c : key)
        cout << string(freq[c], c);
    return 0;
}`,'n','n');
past(30,284,'numbers','Relative Blood Number',
 'A Relative Blood Number equals the sum of the factorials of its decimal digits. Each occurrence contributes independently and 0! equals 1.\n\nRead a positive integer up to 10^9. Print Yes, it is a Relative Blood Number or No, it is not a Relative Blood Number.',
 'For 145, 1! + 4! + 5! gives 145.','Precompute 0! through 9!, then add the lookup values for the digits.',
 [145,123,1,2,10,40585,100].map(x=>x+'~'+([145,1,2,40585].includes(x)?'Yes, it is a':'No, it is not a')+' Relative Blood Number').join('|'),
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, f[10] = {1}, sum = 0;
    cin >> n;
    for (int i = 1; i < 10; i++)
        f[i] = i * f[i - 1];
    for (int x = n; x; x /= 10)
        sum += f[x % 10];
    cout << (n == sum ? "Yes, it is a" : "No, it is not a")
         << " Relative Blood Number";
    return 0;
}`,'log N','1');
past(31,286,'strings','Bastin’s number extraction',
 'Bastin receives a line of text containing numbers embedded in words. Each maximal consecutive run of digits forms one number. Reject the entire run if it contains a 9. Find the largest remaining number.\n\nRead one line of up to 10000 ASCII characters. Digit runs have at most 18 digits. Print the numeric maximum or -1 if none qualifies.',
 'A forbidden digit invalidates its whole run, including any valid prefix.','Append a separator and evaluate each full token at a nondigit.',
 'hello this is alpha 5051 and 9475~5051|a991b007~7|nothing here~-1|12a99188z~12|0~0|99999~-1|abc123456788888888888~123456788888888888',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    string s;
    getline(cin >> ws, s);
    long long best = -1;
    string token;
    for (char c : s + " ") {
        if (isdigit(c))
            token += c;
        else if (!token.empty()) {
            if (token.find('9') == string::npos) {
                long long v = 0;
                for (char x : token)
                    v = v * 10 + x - '0';
                best = max(best, v);
            }
            token.clear();
        }
    }
    cout << best;
    return 0;
}`,'n','n');
past(32,289,'strings','Quotes and hashes',
 'A validation string contains only double quote characters and hash signs. A balanced string scores zero. Surplus quotes count positively and surplus hashes negatively.\n\nRead a nonempty token of up to 100000 characters. Print the number of double quotes minus the number of hashes.',
 'The sign matters.','Add one for a quote and subtract one for a hash.',
 '""#~1|"#~0|#~-1|"~1|####~-4|#""#~0|###"#~-3',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    string s;
    cin >> s;
    int net = 0;
    for (char c : s)
        net += c == '"' ? 1 : -1;
    cout << net;
    return 0;
}`,'n','n');
past(33,290,'maps','Replace values by frequency',
 'Replace every array element with its number of occurrences in the original array. Preserve the order and length of the input. Replacements must not affect later counts.\n\nRead n (1–100000) and n signed integers. Print the n frequencies separated by spaces.',
 'The output is indexed by original positions.','Build a hash table in a first pass, then look up each original value.',
 '4 1 2 2 6~1 2 2 1|3 4 4 4~3 3 3|1 0~1|3 2 1 2~2 1 2|5 -1 0 -1 -1 0~3 2 3 3 2|4 9 8 7 6~1 1 1 1|5 1000000000 1 2 1 1000000000~2 2 1 2 2',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto &x : a)
        cin >> x;
    unordered_map<long long, int> freq;
    for (auto x : a)
        ++freq[x];
    for (auto &x : a)
        x = freq[x];
    for (int i = 0; i < n; ++i) {
        if (i)
            cout << " ";
        cout << a[i];
    }
    return 0;
}`,'n','n');
past(34,292,'strings','Opposite letter case',
 'Change every lowercase English letter to uppercase and every uppercase English letter to lowercase. Preserve the order of the characters and leave digits, spaces and punctuation untouched.\n\nRead a line of up to 10000 ASCII characters without outer spaces. Print the converted line.',
 'Read the entire line.','Choose the conversion from the original character’s case. Use mutually exclusive branches.',
 'KNacademy~knACADEMY|Hello World~hELLO wORLD|z~Z|Z~z|123!~123!|a-B c~A-b C|AaBb~aAbB',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    string s;
    getline(cin >> ws, s);
    for (char c : s)
        cout << char(islower(c) ? toupper(c) : tolower(c));
    return 0;
}`,'n','n');
past(35,294,'numbers','Accountant’s reversed entry',
 'An accountant entered the digits of an integer backwards. Reverse the magnitude, remove leading zeros from the result, and keep the original sign. Represent zero simply as 0.\n\nRead a signed decimal integer with magnitude at most 10^9. Print the corrected integer.',
 'A trailing zero becomes a leading zero.','Work on the absolute magnitude, appending digits with result × 10 + digit. Restore the sign once.',
 '500~5|-4512~-2154|0~0|-100~-1|7~7|12345~54321|1000000000~1',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    long long n, r = 0;
    cin >> n;
    for (long long x = abs(n); x; x /= 10)
        r = r * 10 + x % 10;
    cout << (n < 0 ? -r : r);
    return 0;
}`,'digits','1');
past(36,296,'strings','Missing English letters',
 'Determine which letters of the English alphabet never appear in a sentence. Uppercase and lowercase versions count as the same letter. Ignore digits, punctuation and spaces.\n\nRead one nonempty ASCII line of up to 10000 characters. Print all missing lowercase letters in alphabetical order without spaces, or 0 if none are missing.',
 'Track presence, not order of arrival.','Mark lowercase letters in a table of size 26, then visit the unmarked entries.',
 'The quick brown fox jumps over the lazy dog~0|abc~defghijklmnopqrstuvwxyz|ABc!!~defghijklmnopqrstuvwxyz|123~abcdefghijklmnopqrstuvwxyz|abcdefghijklmnopqrstuvwxy~z|bcdefghijklmnopqrstuvwxyz~a|a A z Z~bcdefghijklmnopqrstuvwxy',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    string s;
    getline(cin >> ws, s);
    bool seen[26] = {};
    for (char c : s)
        if (isalpha(c))
            seen[tolower(c) - 'a'] = true;
    string missing;
    for (int i = 0; i < 26; i++)
        if (!seen[i])
            missing += char('a' + i);
    cout << (missing.empty() ? "0" : missing);
    return 0;
}`,'n','n');
past(37,299,'dp','Moving truck capacity',
 'Mr Rao must select belongings for a truck with capacity C. Each item has a value and a weight. Take each item at most once, in full or not at all. Maximise total value without exceeding C.\n\nRead N C (1–100 items, capacity 1–10000), then N values and N weights in matching order. Values and weights are positive integers up to 100000. Print the maximum value.',
 'Taking the highest value per unit weight can miss the best combination.','For each item update capacities in descending order to avoid selecting it twice.',
 '3 50 60 100 120 10 20 30~220|2 4 9 8 5 4~8|1 4 3 2~3|1 2 8 3~0|3 5 9 6 6 5 2 3~12|2 2 3 3 1 1~6|3 6 10 5 5 4 3 3~10',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, c;
    cin >> n >> c;
    vector<int> v(n), dp(c + 1);
    for (int &x : v)
        cin >> x;
    for (int x : v) {
        int w;
        cin >> w;
        for (int j = c; j >= w; j--)
            dp[j] = max(dp[j], dp[j - w] + x);
    }
    cout << dp[c];
    return 0;
}`,'N × C','N + C');
past(38,302,'numbers','Unequal factor pairs',
 'Count the distinct unordered pairs of positive integers whose product is N. The two factors must differ. For example, (2,6) and (6,2) count once and (4,4) is disallowed.\n\nRead N from 1 to 10^9. Print the pair count.',
 'Only check the smaller member of each pair.','For each divisor d through the square root, skip d when d equals N/d.',
 '14~2|16~2|1~0|2~1|36~4|49~1|100~4',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, count = 0;
    cin >> n;
    for (int d = 1; d <= n / d; d++)
        if (n % d == 0 && d != n / d)
            ++count;
    cout << count;
    return 0;
}`,'√N','1');
past(39,304,'strings','Lucky number of a hidden name',
 'A name is hidden among punctuation and digits. Assign A through Z the values 1 through 26, ignoring case. Add the values of all letters and ignore nonletters. Repeatedly replace the total with its decimal digit sum until one digit remains.\n\nRead one nonempty ASCII line of at most 32 characters. Print that digit, including 0 if there are no letters.',
 'The first digit sum may itself have two digits.','Use a loop until the total is less than ten.',
 'D@h*o1n&i%~5|Z~8|123!~0|Aa~2|zzz~6|A b-C~6|zzzz~5',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    string s;
    getline(cin >> ws, s);
    int sum = 0;
    for (char c : s)
        if (isalpha(c))
            sum += tolower(c) - 'a' + 1;
    while (sum >= 10) {
        int v = 0;
        while (sum) {
            v += sum % 10;
            sum /= 10;
        }
        sum = v;
    }
    cout << sum;
    return 0;
}`,'n','n');
past(40,307,'search','Binary search',
 'A sorted array contains distinct integer keys. Search for a requested key using binary search. Positions begin at zero. If the key is absent, report -1.\n\nRead n (1–100000), n strictly increasing signed integers and the target. Print a single index or -1.',
 'Keep track of the inclusive candidate interval.','Compare with the middle element and discard the half that cannot contain the target.',
 '7 1 2 3 4 5 6 7 4~3|3 1 3 5 2~-1|1 5 5~0|1 7 9~-1|4 -5 -1 0 9 -5~0|4 0 1 2 3 3~3|3 -3 0 1 -4~-1',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto &x : a)
        cin >> x;
    long long key;
    cin >> key;
    int l = 0, r = n - 1;
    while (l <= r) {
        int m = l + (r - l) / 2;
        if (a[m] == key) {
            cout << m;
            return 0;
        }
        if (a[m] < key)
            l = m + 1;
        else
            r = m - 1;
    }
    cout << -1;
    return 0;
}`,'log n after input','n');

// The 2026 booklet uses its own numbering. Keep storage IDs independent of source labels.
past(41,1,'maps','Duplicate bank transactions',
 'Flag every transaction that has another record with the same sender, receiver and amount within 60 seconds, inclusive. The input may be out of time order. Report both sides of each match, but never print a record twice.\n\nRead n (1–2000), then n records of sender, receiver, amount with exactly two decimals and integer timestamp in seconds (0–10^9). Print flagged records unchanged in input order, one per line with single spaces. Print NONE if there are no matches.',
 'A matching amount alone is insufficient.','Hash the three identifying fields together. Sort each group by time and check adjacent pairs, retaining their original positions.',
 '5\nANU JON 200.50 1000\nANU JON 200.50 1050\nRAM SAM 300.00 2000\nANU JON 200.50 2000\nRAM SAM 300.00 2050~ANU JON 200.50 1000\nANU JON 200.50 1050\nRAM SAM 300.00 2000\nRAM SAM 300.00 2050|1 A B 1.00 1~NONE|2 A B 2.00 60 A B 2.00 0~A B 2.00 60\nA B 2.00 0|2 A B 1.00 0 A B 1.00 61~NONE|2 A B 1.00 2 B A 1.00 2~NONE|3 A B 1.00 0 A B 1.00 59 A B 1.00 118~A B 1.00 0\nA B 1.00 59\nA B 1.00 118|2 X Y 3.01 5 X Y 3.00 5~NONE',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    unordered_map<string, vector<pair<int,int>>> groups;
    vector<string> key(n);
    vector<int> t(n), bad(n);
    for (int i = 0; i < n; i++) {
        string a, b, c;
        cin >> a >> b >> c >> t[i];
        key[i] = a + " " + b + " " + c;
        groups[key[i]].push_back({t[i], i});
    }
    for (auto &group : groups) {
        auto &entries = group.second;
        sort(entries.begin(), entries.end());
        for (size_t j = 1; j < entries.size(); ++j)
            if (entries[j].first - entries[j-1].first <= 60)
                bad[entries[j].second] = bad[entries[j-1].second] = 1;
    }
    bool any = false;
    for (int i = 0; i < n; i++)
        if (bad[i]) {
            cout << key[i] << " " << t[i] << "\n";
            any = true;
        }
    if (!any)
        cout << "NONE";
    return 0;
}`,'n log n','n');
past(42,5,'rules','Gym membership duration',
 'A gym offers 3, 6, 9 and 12 month plans costing 5000, 7000, 12000 and 15000 respectively. Follow the booklet’s pricing method. Use only one plan length, repeating it as necessary. Choose the longest length that divides the requested duration exactly, even if a shorter option would cost less.\n\nRead an integer number of months (1–1000000). Print the total cost or Error if no plan fits.',
 'Check exact divisibility in decreasing order of duration.','Use 12 before 9, then 6, then 3. Use a 64-bit total.',
 '18~24000|7~Error|12~15000|3~5000|6~7000|15~25000|36~45000',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    long long n;
    cin >> n;
    if (n % 12 == 0)
        cout << n / 12 * 15000;
    else if (n % 9 == 0)
        cout << n / 9 * 12000;
    else if (n % 6 == 0)
        cout << n / 6 * 7000;
    else if (n % 3 == 0)
        cout << n / 3 * 5000;
    else
        cout << "Error";
    return 0;
}`,'1','1');
past(43,6,'greedy','Custom pair ordering',
 'Sort pairs of signed integers using your own sorting routine. Compare the first components in ascending order, then the second components when the first values tie. Retain duplicates.\n\nRead n (1–2000) and n pairs with whitespace between numbers. Print the sorted pairs on one line using a space within a pair and a comma followed by a space between pairs.',
 'Do not discard pairs with the same first coordinate.','Use selection sort with a two-part comparison. Find the minimum remaining pair before each swap.',
 '3 3 6 2 4 7 8~2 4, 3 6, 7 8|2 1 9 1 3~1 3, 1 9|1 0 -1~0 -1|2 1 1 1 1~1 1, 1 1|3 0 1 -1 2 0 -3~-1 2, 0 -3, 0 1|2 1 2 2 1~1 2, 2 1|3 3 0 2 0 1 0~1 0, 2 0, 3 0',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    vector<pair<int, int>> a(n);
    for (auto &p : a)
        cin >> p.first >> p.second;
    for (int i = 0; i < n; i++) {
        int k = i;
        for (int j = i + 1; j < n; j++)
            if (a[j] < a[k])
                k = j;
        swap(a[k], a[i]);
        if (i)
            cout << ", ";
        cout << a[i].first << " " << a[i].second;
    }
    return 0;
}`,'n²','n');
past(44,12,'dp','Soldier arrangements',
 'Form a line of N soldiers. Assign each soldier a number from an allowed set. The first must have number 1, the last must have the required end number, and adjacent numbers must differ. Allowed numbers can be reused. Count valid lines.\n\nRead N R end, then R distinct positive integers (1 ≤ N ≤ 18, 1 ≤ R ≤ 10). Print the exact count. A missing required value makes the count zero.',
 'Track how many partial lines end at each allowed number.','Start with one way to end at 1. Each new ending receives all previous ways except those ending at itself.',
 '4 4 3 1 2 3 4~7|2 2 1 1 2~0|1 1 1 1~1|3 2 1 1 2~1|4 2 1 1 2~0|4 3 5 1 2 3~0|3 3 1 1 2 3~2',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, r, last;
    cin >> n >> r >> last;
    vector<int> a(r);
    vector<long long> ways(r);
    for (int i = 0; i < r; i++) {
        cin >> a[i];
        ways[i] = a[i] == 1;
    }
    while (--n) {
        long long sum = accumulate(ways.begin(), ways.end(), 0LL);
        for (auto &x : ways)
            x = sum - x;
    }
    long long ans = 0;
    for (int i = 0; i < r; i++)
        if (a[i] == last)
            ans = ways[i];
    cout << ans;
    return 0;
}`,'N × R','R');
past(45,15,'rules','Parking fee validation',
 'A parking lot charges 100 per hour for the first two hours, 50 per hour for the next three and 20 per hour after that. Charge each slab only for hours spent in it.\n\nRead a single token of at most 10 characters. Accept decimal digits only, including zero and leading zeros. Print the integer fee. Print error for a negative, fractional or otherwise invalid token.',
 'Validate the entire token before calculating the fee.','Parse each digit into a long long. The running charge is 200 after two hours and 350 after five.',
 '7~390|3~250|0~0|2~200|5~350|-1~error|4.5~error',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    string s;
    cin >> s;
    long long h = 0;
    for (char c : s) {
        if (!isdigit(c)) {
            cout << "error";
            return 0;
        }
        h = h * 10 + c - '0';
    }
    if (h <= 2)
        cout << 100 * h;
    else if (h <= 5)
        cout << 200 + (h - 2) * 50;
    else
        cout << 350 + (h - 5) * 20;
    return 0;
}`,'digits','digits');
past(46,18,'greedy','Balloon passenger limit',
 'A balloon can carry a fixed total weight. Choose the largest possible group from a queue of passengers without exceeding the capacity. You may change the boarding order. Every passenger occupies one place in the count.\n\nRead n, then n positive weights and finally capacity Y. There are at most 100000 passengers. All weights and Y are at most 10^9. Print the maximum passenger count.',
 'For a given number of passengers, the lightest group has the smallest total.','Sort by weight and board from lightest to heaviest until the next passenger would exceed the remaining capacity.',
 '5 40 50 60 30 20 100~3|2 3 4 7~2|1 8 0~0|1 5 5~1|4 2 2 2 2 5~2|3 8 1 1 2~2|3 1000000000 1000000000 1 1000000000~1',
 String.raw`#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto &x : a)
        cin >> x;
    long long capacity;
    cin >> capacity;
    sort(a.begin(), a.end());
    int count = 0;
    for (auto w : a) {
        if (w > capacity)
            break;
        capacity -= w;
        ++count;
    }
    cout << count;
    return 0;
}`,'n log n','n');

const previousGroups=[
 ['Arrays & records',[3,16,19,15]],
 ['String processing',[34,32,21,22,31,36,39]],
 ['Arithmetic & conditions',[18,5,14,9,27,42,45]],
 ['Digits & number theory',[28,35,7,30,4,12,20,24,38]],
 ['Sorting & greedy',[2,6,23,43,46]],
 ['Hash maps & counting',[8,33,1,17,26,29,13,41]],
 ['Prefix sums',[10]],
 ['Matrices & paths',[25,11]],
 ['Binary search',[40]],
 ['Optional · Dynamic programming',[37,44]]
].map(([name,ids])=>({name,questions:ids.map(id=>previousBank[id-1])}));
const previousLessons=[[3,16,19],[34,21,22,31],[5,9,14,18,27,42,45],[7,28,30,35,39],[4,12,20,24,38],[2,6,23,43],[8,33,1,17,13,41],[26,29,32,36],[1,17,23,41],[10],[],[],[25,11],[6,16,46]];
// [one-based daily slot, bank number]. Lock the sequence to the topic,
// never to the score, so submitting a solution cannot replace the next task.
const dailyPapers=[
 [[3,3],[5,19]], [[2,34],[5,21]], [[2,27],[4,45]], [[2,35],[4,28]],
 [[2,38],[4,4]], [[2,2],[4,43]], [[2,33],[4,8]], [[2,26],[4,29]],
 [[2,23],[5,41]], [[5,10]], [], [], [[5,25]], [[2,46]]
];
for(const topic of foundationTopics){
 topic.practiceIds=[...topic.ids];
 for(const [slot,no] of dailyPapers[topic.index]){
  const q=previousBank[no-1];
  foundationById.delete(topic.ids[slot-1]);
  topic.ids[slot-1]=q.id;
  foundationById.set(q.id,topic)
 }
}
function paperStats(questions=previousBank){
 const s={total:questions.length,attempted:0,submissions:0,solved:0,firstPass:0,recovered:0,passed:0,firstCases:0};
 for(const q of questions){
  const h=arenaRecord(q)?.history;
  if(!h?.length)continue;
  const first=questionScore(h[0].result)/10,last=questionScore(h.at(-1).result)/10;
  s.attempted++;s.submissions+=h.length;s.firstCases+=first;s.passed+=last;
  if(first===5)s.firstPass++;
  if(last===5){s.solved++;if(first<5)s.recovered++}
 }
 s.cases=s.attempted*5;
 s.accuracy=s.cases?Math.round(100*s.passed/s.cases):null;
 return s
}
function lessonPapers(topic){
 return topic?topic.ids.map(id=>arenaById.get(id)).filter(q=>q.no):[]
}
// Derive the queue from synced submissions, including attempts made before this feature.

// Keep the timed results in the shared, synced attempt log. Only PYQ mocks
// contribute to this scorecard. Practice evidence is used for selection only.
function paperMocks(){
 return (state.coding?.history||[]).filter(a=>a.mode==='pyq')
}
function paperMockSelection(){
 const events=analyzeCoding(state.coding).flatMap(row=>row.events);
 for(const [id,record] of Object.entries(state.arena||{})){
  if(arenaById.get(id)?.course)continue;
  for(const e of record.history)events.push({id,submitted:e.submitted,score:questionScore(e.result)})
 }
 for(const a of paperMocks())a.ids.forEach((id,i)=>events.push({id,submitted:a.submitted,score:questionScore(a.results[i])}));
 events.sort((a,b)=>a.submitted-b.submitted);
 const skills=new Set(['arrays','strings',...previousBank.map(q=>q.skill)]);
 // Dynamic programming is an optional bank topic outside the core study plan.
 skills.delete('dp');
 const rows=[...skills].map(skill=>{
  const history=events.filter(e=>(arenaById.get(e.id)||revisionQuestion(e.id))?.skill===skill);
  const recent=history.slice(-5),n=recent.length;
  const rate=n?Math.round(recent.reduce((v,e,i)=>v+2*e.score*(i+1),0)/(n*(n+1)/2)):null;
  const pool=previousBank.filter(q=>q.skill===skill);
  const last=q=>history.findLast(e=>e.id===q.id)?.submitted||0;
  const distance=q=>Math.abs(arenaLevels.indexOf(q.level)-arenaLevels.indexOf(levelFor(rate)));
  pool.sort((a,b)=>last(a)-last(b)||distance(a)-distance(b)||a.no-b.no);
  return {rate,id:pool[0].id,last:recent.at(-1)?.submitted||0}
 });
 // Assess an unseen topic before repeating a perfect one.
 rows.sort((a,b)=>(a.rate??100)-(b.rate??100)||a.last-b.last);
 const picks=rows.slice(0,2);
 return {mode:'pyq',ids:picks.map(r=>r.id),rates:picks.map(r=>r.rate)}
}
function openPaperMock(){
 state.coding??={current:null,history:[]};
 if(state.coding.current)return openCoding();
 const pick=paperMockSelection();
 modal('Adaptive PYQ mock',`<div class="flow">
 <b>2 previous-year questions · C++17 · 90 minutes</b>
 <div class="adaptive-preview flow">${pick.ids.map((id,i)=>{
  const q=arenaById.get(id);
  return `<div class="between"><b>${practiceTopics[q.skill]}</b><span>${pick.rates[i]===null?'New':pick.rates[i]+'%'} · ${q.level}</span></div>`
 }).join('')}</div>
 <p>Your last five graded results per topic set the ranking. Recent scores count more. We choose the lowest scores first, using new topics before perfect scores. We favor unseen questions from your PDFs and skip optional DP.</p>
 <p>Each question has five hidden tests worth 10 points each. Closing the editor keeps the clock running. At zero, both drafts lock. Grading resumes when you return.</p>
 <small>Scores are separate from readiness. Misses enter Smart PYQ Revision.</small>
 ${button('begin-pyq','Start 90-minute PYQ mock','btn primary')}</div>`);
 $('#panel [data-act="begin-pyq"]').onclick=()=>{
  if(JSON.stringify(pick)!==JSON.stringify(paperMockSelection()))return openPaperMock();
  startCoding(pick)
 }
}
function paperMockCard(){
 const list=paperMocks(),n=list.length,active=state.coding?.current;
 const scores=list.map(examScore);
 const topics=new Map();
 let solved=0;
 for(const a of list)a.results.forEach((r,i)=>{
  const name=practiceTopics[mockQuestion(a,i).skill];
  const row=topics.get(name)||{cases:0,count:0};
  row.cases+=questionScore(r)/10;row.count++;
  if(questionScore(r)===50)solved++;
  topics.set(name,row)
 });
 const metric=(v,k)=>`<div><b>${v}</b><small>${k}</small></div>`;
 return `<section class="card pad flow pyq-mocks">
 <div class="between actions"><h2>Adaptive PYQ mock</h2>${button('pyq-mock',active?(active.mode==='pyq'?'Resume PYQ mock':'Resume active test'):'Preview mock','btn primary')}</div>
 <small>2 previous-year questions · 90 minutes · 10 hidden tests · Separate from readiness</small>
 ${n?`<div class="pyq-metrics">${metric(n,'Attempts')+metric(scores[0]+'/100','Latest')+metric(Math.round(scores.reduce((s,v)=>s+v,0)/n)+'%','Case accuracy')+metric(solved+'/'+(2*n),'Fully solved')}</div>
 <details><summary>Results by topic and attempt</summary>
 ${[...topics].map(([name,x])=>`<div class="between pyq-breakdown"><b>${name}</b><span>${x.cases}/${5*x.count} cases</span></div>`).join('')}
 ${list.map(a=>button('attempt-review:'+state.coding.history.indexOf(a),`<span class="flex">${examScore(a)}/100 · ${displayAttempt(a)}<small>${a.ids.map(id=>practiceTopics[arenaById.get(id).skill]).join(' + ')}</small></span>${ic('chevron-right')}`,'linkrow')).join('')}</details>`:'<p>Practice your weakest topics under exam conditions. Preview your topics before the clock starts.</p>'}
 </section>`
}

function paperReview(q,now=localDay()){
 const history=[...(arenaRecord(q)?.history||[])];
 for(const a of paperMocks()){
  const i=a.ids.indexOf(q.id);
  if(i>=0)history.push({submitted:a.submitted,result:a.results[i]})
 }
 history.sort((a,b)=>a.submitted-b.submitted);
 const miss=history.find(a=>questionScore(a.result)<50);
 if(!miss)return null;
 const schedule=reviewSchedule(history,now);
 const visits=[...schedule.visits.values()];
 return {q,schedule,mastered:schedule.round===reviewDays.length,
  baseline:questionScore(miss.result)/10,latest:visits.length?visits.at(-1).score/10:null,
  reviews:visits.length,passes:visits.filter(v=>v.score===50).length}
}
function paperReviews(now=localDay()){
 return previousBank.map(q=>paperReview(q,now)).filter(Boolean)
  .sort((a,b)=>(a.schedule.due??Infinity)-(b.schedule.due??Infinity)||a.q.no-b.q.no)
}
function paperImprovement(items){
 const reviewed=items.filter(x=>x.latest!==null);
 const sum=(list,key)=>list.reduce((n,x)=>n+x[key],0);
 return {due:items.filter(x=>x.schedule.ready).length,mastered:items.filter(x=>x.mastered).length,
  reviews:sum(items,'reviews'),passes:sum(items,'passes'),reviewed:reviewed.length,
  before:sum(reviewed,'baseline'),after:sum(reviewed,'latest')}
}
function paperReviewRow(x,label=''){
 const {q,baseline,latest,schedule}=x;
 return `<div class="pyq-breakdown">
 <div class="between actions"><b class="flex">${esc(q.title)}${label?'<small>'+esc(label)+'</small>':''}</b>
 ${button('arena-question:'+q.id,schedule.ready?'Review now':'Practice',schedule.ready?'btn primary':'chip')}</div>
 <small>First miss · ${baseline}/5 · ${latest===null?'Awaiting first review':'Latest review · '+latest+'/5'}</small>
 ${scheduleDetails(x)}</div>`
}
function paperRevisionCard(compact=false){
 // Today shows shared exercises in the Arjun card. Full reports retain both memberships.
 const items=paperReviews().filter(x=>!compact||typeof arjunRevisionCard!=='function'||!arjunNumbers.has(x.q.id));
 if(compact&&!items.some(x=>!x.mastered))return '';
 const s=paperImprovement(items);
 const due=items.filter(x=>x.schedule.ready),other=items.filter(x=>!x.schedule.ready);
 const delta=s.after-s.before;
 const stats=`<div class="pyq-metrics">
 <div><b>${s.due}</b><small>Due now</small></div>
 <div><b>${s.mastered}/${items.length}</b><small>Mastered</small></div>
 <div><b>${s.reviews?s.passes+'/'+s.reviews:'—'}</b><small>Reviews passed</small></div>
 <div><b>${s.reviewed?(delta>0?'+':'')+delta:'—'}</b><small>Change in cases passed</small></div></div>
 <p>${s.reviewed?`Across ${s.reviewed} reviewed PYQs, you went from ${s.before}/${5*s.reviewed} cases on the first miss to ${s.after}/${5*s.reviewed} on the latest scheduled review.`:'Your first scheduled review will show how many more test cases you pass.'}</p>`;
 return `<section class="card pad flow pyq-revision">
 <div class="between actions"><h2>Smart PYQ Revision</h2>${compact?button('pyq','All reviews','chip'):''}</div>
 ${compact?`<small>${s.due} due · Separate from your daily five${!s.due?' · '+dueLabel(items[0]):''}</small>`:items.length?stats:''}
 ${due.slice(0,2).map(x=>paperReviewRow(x)).join('')}
 ${due.length>2?`<details><summary>${due.length-2} more due</summary>${due.slice(2).map(x=>paperReviewRow(x)).join('')}</details>`:''}
 ${!compact&&other.length?`<details><summary>Upcoming and mastered · ${other.length}</summary>${other.map(x=>paperReviewRow(x)).join('')}</details>`:''}
 ${compact?'':`<small>${reviewRules} Only scheduled PYQ reviews count toward improvement.</small>`}
 </section>`
}
function paperReviewNotice(q){
 const arjun=typeof arjunNumbers!=='undefined'&&arjunNumbers.has(q.id);
 if(!arjun&&!q.no)return '';
 const x=paperReview(q);
 const title=arjun?'Smart Arjun Series Revision'+(q.no?' · Shared PYQ':''):'Smart PYQ Revision';
 return x?`<div class="note">${title} ${scheduleDetails(x)}</div>`:''
}
function paperReport(){
 const s=paperStats();
 const topic=studyPlan[today()].topic;
 const daily=paperStats(lessonPapers(topic));
 const rate=s.accuracy===null?'—':s.accuracy+'%';
 const metric=(value,label)=>`<div><b>${value}</b><small>${label}</small></div>`;
 const rows=previousGroups.map(({name,questions})=>{
  const g=paperStats(questions);
  const retry=questions.find(q=>arenaScore(q)!==null&&arenaScore(q)<50);
  return `<div class="between actions pyq-breakdown"><div><b>${esc(name)}</b><small>${g.solved}/${g.total} solved · ${g.attempted?g.passed+'/'+g.cases+' cases passed':'No submissions'}</small></div>
  ${retry?button('arena-question:'+retry.id,'Retry '+esc(retry.title),'chip'):''}</div>`
 }).join('');
 return `<section class="card pad flow pyq-report">
 <div class="between actions"><h2>PYQ performance</h2>${view==='progress'?button('pyq','Open PYQs','chip'):`<small>${s.submissions} submissions</small>`}</div>
 <div class="pyq-metrics">${metric(s.solved+'/'+s.total,'Solved')+metric(rate,'Latest case accuracy')+metric(s.attempted?s.firstPass+'/'+s.attempted:'—','First-try solves')+metric(s.recovered,'Solved after retry')}</div>
 ${daily.total?`<div class="note">Today · ${esc(topic.name)} · ${daily.solved}/${daily.total} assigned PYQs solved${daily.cases?' · '+daily.passed+'/'+daily.cases+' cases passed on attempted questions':''}</div>`:''}
 <p>${s.attempted?`Across ${s.attempted} attempted PYQ${s.attempted===1?'':'s'}, you passed ${s.firstCases}/${s.cases} cases on first attempts and ${s.passed}/${s.cases} on latest attempts. ${s.attempted-s.solved} to retry.`:'Submit a previous-year question to start tracking. Drafts and sample runs are excluded.'} Only untimed PYQ submissions count here. Mock readiness is unchanged.</p>
 <details><summary>Results by topic</summary>${rows}</details>
 </section>`
}
function previousLink(){
 return button('pyq',ic('code-xml',17)+'Previous-year questions · '+previousBank.length,'btn')
}
function previousLabel(q){
 if(q.shift)return q.shift[1]+' Mar 2026 · Shift '+q.shift[2]+' · Q'+q.shift[0]+' · p. '+q.page;
 return 'TCS Q'+q.no+' · p. '+q.page+(q.year?' · Off campus 2023':'')
}
function previousRow(q){
 const score=arenaScore(q);
 return button('arena-question:'+q.id,`<span class="flex">${esc(q.title)}<small>${previousLabel(q)} · ${q.level}</small></span>
 <span class="small ${score===50?'green':score===null?'muted':'accent'}">${arenaStatus(q)}${score===null?'':' · '+score/10+'/5'}</span>${ic('chevron-right',16)}`,'linkrow')
}
function lessonPrevious(topic){
 const ids=previousLessons[topic.index].filter(no=>!topic.ids.includes(previousBank[no-1].id));
 const extra=topic.practiceIds.filter(id=>!topic.ids.includes(id));
 if(!ids.length&&!extra.length)return '';
 return `<details class="past-lesson"><summary>Extra practice · ${ids.length+extra.length}</summary>
 <small>Optional · Separate from your daily five</small>${ids.map(id=>previousRow(previousBank[id-1])).join('')}${extra.map(id=>button('arena-question:'+id,esc(arenaById.get(id).title)+' · '+arenaStatus(arenaById.get(id)),'linkrow')).join('')}</details>`
}
const previousExpanded=new Set();
function previousPage(){
 const solved=previousBank.filter(q=>arenaScore(q)===50).length;
 const lesson=studyPlan[today()].topic;
 const focus=lessonPapers(lesson);
 return heading('Previous-year coding',arenaButton())+`<div class="flow previous-page">
 <section class="card pad flow">
 <div class="between actions"><h2>${solved} / ${previousBank.length} solved</h2>${notebookButton()}</div>
 <div class="track"><i style="width:${100*solved/previousBank.length}%"></i></div>
 <p>40 entries from Previous Year Coding Questions.pdf and 6 shift questions from TCS 2026 Solutions.pdf. Statements are restated for C++17. The input formats, edge cases and five hidden tests are for this portal. Year labels appear only where supplied.</p>
 ${focus.length?`<div class="actions"><b>Daily five · ${esc(lesson.name)}</b>${focus.map(q=>button('arena-question:'+q.id,esc(q.title)+' · '+arenaStatus(q),'chip')).join('')}</div>`:''}
 </section>
 ${paperMockCard()}
 ${paperRevisionCard()}
 ${paperReport()}
 <div class="actions"><label class="flex">Find a question<input id="pyq-search" type="search" placeholder="Topic, title, Q number or year" value="${esc(search)}"></label>
 <label>Progress<select id="pyq-status">${['All','New','Draft','Retry','Solved'].map(x=>`<option ${filter===x?'selected':''}>${x}</option>`).join('')}</select></label></div>
 <section class="card" id="pyq-list"></section></div>`
}
function previousResults(){
 const query=search.trim().toLowerCase();
 const list=$('#pyq-list');
 list.innerHTML=previousGroups.map(({name,questions},i)=>{
  const shown=questions.filter(q=>(!filter||filter==='All'||arenaStatus(q)===filter)&&
   (/^q?\d{1,2}$/.test(query)?(q.shift?.[0]??q.no)===Number(query.replace('q','')):[name,q.title,previousLabel(q),q.prompt].join(' ').toLowerCase().includes(query)));
  if(!shown.length)return '';
  const solved=questions.filter(q=>arenaScore(q)===50).length;
  return `<details class="past-group" data-group="${i}" ${query||filter&&filter!=='All'||previousExpanded.has(i)?'open':''}>
   <summary>${esc(name)} <small>${solved}/${questions.length} solved</small></summary>${shown.map(previousRow).join('')}</details>`
 }).join('')||'<p class="pad">No matching questions. Try another topic or progress filter.</p>';
 for(const el of list.querySelectorAll('details'))el.ontoggle=()=>{
  if(el.isConnected&&!query&&(!filter||filter==='All'))previousExpanded[el.open?'add':'delete'](Number(el.dataset.group))
 }
}
function previousNext(q){
 const group=previousGroups.find(g=>g.questions.includes(q));
 const i=group.questions.indexOf(q);
 const next=group.questions.slice(i+1).concat(group.questions.slice(0,i)).find(x=>arenaScore(x)!==50);
 return next?{q:next,reason:group.name}:null
}
document.addEventListener('input',e=>{
 if(e.target.id==='pyq-search'){search=e.target.value;previousResults()}
 if(e.target.id==='pyq-status'){filter=e.target.value;previousResults()}
});
document.addEventListener('click',e=>{
 if(e.target.closest('[data-act="pyq"]'))navigate('pyq')
});
