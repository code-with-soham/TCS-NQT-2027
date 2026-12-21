'use strict';
// Two practice variants per day in PDF assignment order. ~ separates input/output lines.
// These are self-contained standard I/O exercises, not verbatim PDF questions.
const variants=`Read n followed by n integers. Print the smallest and largest values, in that order, separated by a space.|5~7 -2 0 7 3|-2 7|1~5|5 5
Read n and m, followed by two lists of those lengths. Print how many distinct integers occur in their union.|4 3~1 2 2 4~3 4 5|5|2 2~0 0~0 0|1
Read integers until EOF. Print the sum of values that occur exactly once.|4 2 4 5 -3|4|7 7|0
Read n and n integers. For each position print the frequency of its original value in the entire array. Separate results with spaces.|5~3 3 1 5 1|2 2 2 1 2|1~9|1
Read one integer n between 0 and 1000000000. Print YES if it is prime, otherwise NO.|97|YES|1|NO
Read positive L and R with L ≤ R ≤ 100000. Print all primes in this inclusive range whose digit sum is also prime. Print them in ascending order separated by spaces, or NONE.|10 25|11 23|14 16|NONE
Read T, then T words. Reverse each word independently and print one result per line.|2~hello~TCS|olleh~SCT|1~abba|abba
Given one lowercase word, keep only the first occurrence of each character. Print the resulting word.|banana|ban|zzzz|z
Read n and n integers. Move every zero to the end while preserving the order of other elements. Print the resulting space-separated array.|6~0 5 1 0 2 0|5 1 2 0 0 0|3~0 0 0|0 0 0
Read n followed by n values drawn from 3, 6 and 7. Sort them in place and print them separated by spaces.|6~7 3 6 3 7 6|3 3 6 6 7 7|2~7 3|3 7
Read a 6 by 6 grid. For each 3 by 3 block sum the top and bottom rows and its centre. Print the maximum such sum.|1 1 1 0 0 0~0 1 0 0 0 0~1 1 1 0 0 0~0 0 0 2 2 2~0 0 0 0 2 0~0 0 0 2 2 2|14|-1 -1 -1 -1 -1 -1~-1 -1 -1 -1 -1 -1~-1 -1 -1 -1 -1 -1~-1 -1 -1 -1 -1 -1~-1 -1 -1 -1 -1 -1~-1 -1 -1 -1 -1 -1|-7
Read n and an n by n matrix. Rotate clockwise 90 degrees and print each new row on its own line with spaces between values.|2~1 2~3 4|3 1~4 2|1~-5|-5
Read weight in kg and distance in km. Shipping costs 5 plus 2 per kg and 0.05 per km. Print the price with a dollar sign and two decimal places.|10 25|$26.25|1 0|$7.00
Read k and n, then n pairs of score and single-word name. Print up to k names on separate lines by descending score, then ascending name.|2 3~80 Uma~90 Raj~90 Ali|Ali~Raj|3 1~70 Ira|Ira
Read n and n integers. Find the first interior element strictly larger than everything to its left and strictly smaller than everything to its right. Print its value or -1.|4~4 2 5 7|5|3~2 2 3|-1
Read n, target and n signed integers. Print the count of contiguous nonempty subarrays whose sum equals target.|4 3~1 2 0 3|4|3 0~-1 1 0|3
Read n and n nonnegative integers. Print the Armstrong numbers in input order separated by spaces, or NONE. A number qualifies when the sum of its digits raised to its digit count equals the number.|5~10 153 370 12 7|153 370 7|2~11 12|NONE
Read positive integers x and y. Print the closest multiple of y to x. Choose the larger multiple on ties.|29 6|30|15 10|20
Read one line containing letters and digits. Sum the integers represented by contiguous digit runs, treating leading zeroes as decimal. Print the total.|abc12x03z9|24|abc|0
Read a sentence. Print all absent English letters in alphabetical order, lowercase without spaces. Ignore case. Print NONE if all are present.|aBCdefghijklmnopqrstuvw|xyz|The quick brown fox jumps over the lazy dog|NONE
Read n then n daily stock prices. Print the best profit from buying once then selling on a later day. Print 0 if no profit is possible.|6~7 1 5 3 6 4|5|3~9 8 1|0
Read n and m, then n packet sizes. Select m packets with the smallest difference between largest and smallest. Print that difference.|7 3~7 3 2 4 9 12 56|2|4 1~9 8 3 4|0
Read n, a target and n distinct sorted integers. Print the zero-based index of the target, or -1. Use binary search.|5 7~1 3 5 7 9|3|3 0~1 2 3|-1
Read n and k followed by n integers. Rotate the array right by k places and print the result using spaces.|5 2~1 2 3 4 5|4 5 1 2 3|3 7~6 7 8|8 6 7
Read n between 1 and 12. Print all binary strings of length n without adjacent ones, in lexicographic order, one per line.|3|000~001~010~100~101|1|0~1
Read n up to 16 then n distinct positive integers. Print every subset sum in ascending order, including duplicates and the empty subset. Separate values with spaces.|3~1 2 3|0 1 2 3 3 4 5 6|1~8|0 8
Read one token. If it is not a nonnegative integer print error. Otherwise charge 100 per hour for the first two hours, 50 for each of the next three and 20 thereafter. Print the total.|7|390|-1|error
Read n and n integer pairs. Sort by first value ascending, breaking ties by second value ascending. Print one pair per line.|3~3 6~2 4~3 1|2 4~3 1~3 6|1~0 -1|0 -1
Read n and n heights. Starting at index 0, jump one or two positions at a time to reach the last index. Each jump costs the absolute height difference. Print the minimum total cost.|4~10 30 40 20|30|1~7|0
Read rows and columns, each 1 to 20. Count paths from the top-left to bottom-right cell using only right and down moves.|3 4|10|1 6|1
Read n followed by stack elements in bottom-to-top order. Reverse the stack recursively and print the new bottom-to-top order with spaces.|4~5 6 7 8|8 7 6 5|1~2|2
Read n daily prices after n. For each day count consecutive days ending today whose prices are at most today’s price. Print spans separated by spaces.|7~100 80 60 70 60 75 85|1 1 1 2 1 4 6|3~5 5 5|1 2 3
Read two words. Print YES if replacing characters in the first using a one-to-one mapping can produce the second. Otherwise print NO.|egg add|YES|ab aa|NO
Read a line of lowercase words separated by spaces. Print the unique words alphabetically on one line, then in reverse alphabetical order on the next. Use spaces between words.|pear apple pear kiwi|apple kiwi pear~pear kiwi apple|one one|one~one
Read n and m then m undirected edges on vertices 0 to n−1. Print the breadth-first traversal from 0, visiting neighbours in ascending order. Separate vertices by spaces.|5 4~0 2~0 1~1 4~2 3|0 1 2 4 3|2 0|0
Read n and m then m edges of an undirected simple graph on vertices 0 to n−1. Print YES if any component contains a cycle, otherwise NO.|4 3~1 2~2 3~3 1|YES|3 2~0 1~1 2|NO
Read n then n signed integers. Print the number of distinct unordered value triples that sum to zero, using three different positions.|6~-1 0 1 2 -1 -4|2|4~0 0 0 0|1
Read n and n nonnegative bar heights. Each bar is one unit wide. Print the total rainwater trapped between bars.|6~3 0 0 2 0 4|10|3~1 2 3|0
Read n, maximum capacity, and n positive passenger weights. Print the largest number that can fit on one balloon trip without exceeding capacity.|5 100~70 40 30 20 60|3|2 5~8 9|0
Read n then n transactions in time order, each with sender, receiver, amount in cents and timestamp in seconds. Count transactions with an identical sender, receiver and amount within the preceding 60 seconds inclusive.|4~A B 200 0~A B 200 60~A B 200 90~B A 200 92|2|2~C D 90 2~C D 90 63|0
Read n then n shoe records, each a size and side L or R. Print the maximum number of matching left and right pairs of equal size.|5~8 L~9 R~8 R~8 L~9 L|2|2~8 L~8 L|0
Read n and n integers. Print the values appearing strictly more than n/3 times in increasing order separated by spaces, or NONE.|7~1 1 1 2 2 2 3|1 2|3~1 2 3|NONE
Read a positive integer. Print the absolute difference between the product and the sum of its digits.|234|15|101|2
Read n sales, each containing item name, quantity and unit price. First read n. Print the item with greatest combined revenue (alphabetically first on ties), the total revenue and the average per record to two decimals, separated by spaces. Prices are integers.|3~pen 2 5~book 1 15~pen 3 4|pen 37 12.33|2~b 1 7~a 1 7|a 14 7.00
Read n followed by n distinct integers from 0 through n. Print the missing number.|4~4 0 1 3|2|1~1|0
Read n from 1 to 1000000000. Print the sum of integers from 1 to n in constant time.|5|15|1000000000|500000000500000000
Read a token alternating bits and operator letters. Evaluate strictly left to right with A for AND, B for OR and C for XOR. Print the bit result, or -1 for NULL.|1C0C1A1|0|NULL|-1
Read n then n integers. Print YES if a cyclic rotation can make the array nondecreasing, otherwise NO. Zero rotations are allowed.|5~3 4 5 1 2|YES|4~2 1 3 4|NO
Read n followed by n positive integers. Print the counts of values 1 through n in order, separated by spaces. Ignore values above n.|5~2 3 2 3 5|0 2 2 0 1|3~4 5 6|0 0 0
Read n and m and two arrays of those lengths. Print how many distinct elements occur in both.|5 4~1 2 2 3 5~2 2 5 6|2|1 1~3~4|0
Read n between 2 and 1000000000. Print its prime factors with multiplicity in ascending order, separated by spaces.|84|2 2 3 7|29|29
Read n between 2 and 1000000. Print YES if it is the sum of two primes, which may be equal. Otherwise print NO.|26|YES|11|NO
Read two words. Interleave their characters starting with the first word. Append the unused suffix when one word runs out.|abcd pq|apbqcd|a xyz|axyz
Read a word and a nonnegative shift. Rotate letters within their case modulo 26 and digits modulo 10. Replace @ with # and every other symbol with @. Print the result.|Az9@! 2|Cb1#@|zZ0 1|aA1
Read n and n positive integers. Print the largest product of three elements at distinct positions. The result fits in 64 bits.|5~1 9 3 7 4|252|3~2 2 2|8
Read n, then a line of n arrival times and a line of n departure times in HHMM format. Print the minimum platforms needed. Arrivals at a departure time require a separate platform.|6~0900 0940 0950 1100 1500 1800~0910 1200 1120 1130 1900 2000|3|2~0800 0900~0900 1000|2
Read n and an n by n matrix. Rotate it 90 degrees clockwise in place. Print rows on separate lines using spaces between columns.|3~1 2 3~4 5 6~7 8 9|7 4 1~8 5 2~9 6 3|2~0 1~1 0|1 0~0 1
Read m and n between 1 and 20. How many paths go from (1,1) to (m,n) using steps of one row down or one column right? Print the count.|3 7|28|2 2|2
Read n and n positive integers. On separate lines print FizzBuzz for multiples of 15, Fizz for other multiples of 3, Buzz for other multiples of 5, or the value itself.|4~3 5 15 7|Fizz~Buzz~FizzBuzz~7|1~30|FizzBuzz
Read the number of rats, food units per rat, n and then n food amounts. Print the smallest prefix length that feeds all rats. Print 0 if insufficient and -1 if n is zero.|7 2 5~2 8 3 5 7|4|5 5 2~6 7|0
Read n, k and n integers. Print the kth smallest value, counting duplicate occurrences and using one-based ranks.|6 3~7 10 4 3 20 15|7|4 2~2 2 3 4|2
Read n, a budget k and n integers. Each operation adds one to any element. Print the largest frequency of a single value achievable in at most k operations.|3 5~1 2 4|3|4 5~1 4 8 13|2
Read two positive integers and print their greatest common divisor.|48 18|6|17 13|1
Read a b c d with b and d positive. Add a/b and c/d. Print the reduced fraction as numerator/denominator, keeping the denominator positive.|1 2 1 3|5/6|-1 2 1 2|0/1
Read a positive decimal integer as a string. Print its longest odd-valued prefix or NONE if no such prefix exists.|354278|35427|4206|NONE
Read a digit string with at most 100000 digits. Count nonempty contiguous substrings whose final digit is even. Count positions separately.|1234|6|000|6
Read n then n integers. Count positions strictly larger than all earlier elements. The first element counts.|6~4 4 6 2 9 9|3|3~-1 -2 -3|1
Read n and n stock prices. Print the largest total profit from any number of trades. Sell each share before buying another, and hold at most one share at once.|6~7 1 5 3 6 4|7|3~5 4 3|0
Read one positive integer. Flip every bit of its binary representation up to and including its highest set bit. Print the decimal value.|10|5|7|0
Read n and n nonnegative integers. Print the number of distinct bitwise OR results across all nonempty contiguous subarrays.|3~1 2 4|6|3~1 1 1|1
Read rows, columns, then that many rows of letters without spaces and a target word. Print YES if adjacent cells can spell it without reusing a cell. Move vertically or horizontally. Otherwise print NO.|2 3~ABC~DEF~ABED|YES|2 2~AB~CD~ABA|NO
Read length n, count r, final value f, and r distinct allowed values. Count length-n sequences from this set that start at 1, end at f and have unequal neighbours. Reuse is allowed. The count fits in 64 bits.|4 4 3~1 2 3 4|7|3 2 2~1 2|0
Read n, target and n positive integers. Print YES if any subset totals the target, or NO otherwise.|6 9~3 34 4 12 5 2|YES|3 7~2 4 8|NO
Read n and capacity, then n weights and n corresponding values. Print the maximum total value that fits. Each item can be taken once.|3 50~10 20 30~60 100 120|220|2 2~3 4~5 6|0
Read n and a target, then n distinct positive coin values. Count unordered combinations totalling the target. You can use each denomination repeatedly.|3 4~1 2 3|4|2 3~2 4|0
Read n and a target followed by n nonnegative integers. Assign + or - to every position and print the number of assignments that reach the target.|5 3~1 1 1 1 1|5|2 1~0 1|2
Read n, m and m undirected edges on vertices 0 to n−1. Print a recursive depth-first traversal starting at 0, visiting neighbours in ascending order. Use spaces.|5 4~0 2~0 1~1 4~2 3|0 1 4 2 3|3 1~1 2|0
Read n, m and m directed edges on vertices 0 to n−1. Print YES if the graph contains a directed cycle or NO otherwise.|3 3~0 1~1 2~2 0|YES|3 3~0 1~1 2~0 2|NO
Read a signed integer. Reverse its digits, preserve its sign and omit leading zeroes. Print the resulting integer.|-1200|-21|0|0
Read a word and a key containing each distinct letter from the word exactly once. Print the word’s letters grouped in key order.|apple eapl|eappl|abba ba|bbaa
Read a line of text. Find all maximal runs of digits and discard any run containing 9. Print the largest remaining integer or -1. Values fit in 64 bits.|hi 5051 and 9475|5051|a91b9|-1
Read two words. Print the minimum number of single-character insertions, deletions and substitutions needed to turn the first word into the second.|kitten sitting|3|cat cat|0
Read n and n sorted integers. Remove duplicates in place and print the number of unique values.|6~1 1 1 2 2 3|3|4~5 5 5 5|1
Read n and n values in the range 0 to 2. Sort in place using one pass. Print the values with spaces.|6~2 0 1 2 1 0|0 0 1 1 2 2|2~2 1|1 2
Read n, then n records of name, age, uppercase grade and gender (F or M). Print names of students older than 20 on one line in order, separated by spaces, or NONE. On the next line print the average ASCII grade of F students to two decimals, or 0.00.|3~Uma 21 A F~Jai 20 B M~Lee 22 C F|Uma Lee~66.00|1~Jo 18 A M|NONE~0.00
Read n and n positive integers. Print YES if they can be partitioned into two groups with equal sums, otherwise NO.|4~1 5 11 5|YES|4~1 2 3 5|NO
Read a single line. Swap uppercase and lowercase English letters, leaving all other characters unchanged.|Hello 2027!|hELLO 2027!|Tcs NQT|tCS nqt
Read one positive integer. Print YES if it equals the sum of the factorials of its digits, otherwise NO. Remember that 0 factorial is 1.|145|YES|123|NO
Read a signed integer. Print the reversed integer with its sign preserved and leading zeroes dropped.|12345|54321|-900|-9
Read n and n integers. Find both minimum and maximum with as few comparisons as possible. Print them separated by one space.|6~4 2 9 -3 7 9|-3 9|2~4 4|4 4`.split(/\r?\n/).map(row=>row.split('|').map(s=>s.replaceAll('~','\n')));

// Boundary and tie cases for the original drills and their timed retries.
const edgeCases=[
 ['10000 10000','20000 0'],
 ['4\nZed Ana Zed Ana','Ana 2'],
 ['1 1 1 1 1 1 1 1','4'],
 ['Z','Z'],
 ['3\n1 4\n1 4\n2 3','2 3\n1 4\n1 4'],
 ['1 1\n-8','1 -8'],
 ['25','INVALID'],
 ['4 4\n4 -5 0 1','0'],
 ['0000','YES'],
 ['no numbers','0'],
 ['4 10\n5 5 5 5','2'],
 ['3 7\n7 7 7','0 2'],
 ['3 0\n1 2 3','1'],
 ['12','4500'],
 ['2 1','1'],
 [']','INVALID'],
 ['a','a'],
 ['1 0','0'],
 ['4 -1\n-1 0 -1 0','6'],
 ['3\nX 0\nX 61\nX 121','1'],
 ['3\n9L 9L 9L','0'],
 ['3 2\n-1 2 -1\n1 3\n2 2','0\n2'],
 ['[ -4, -1, -6 ]','-6 -1 -11']
];
function problemFor(t){
 if(t.skill)return drillById.get(t.id);
 if(t.key){
  const slot=days[t.day].tasks.filter(task=>task.key).indexOf(t);
  const [prompt,input,output,test,expected]=variants[2*t.day+slot];
  return {prompt,cases:[[input,output],[test,expected]]}
 }
 const [,prompt,input,output,test,expected,hint]=challenges[t.challenge];
 return {prompt,hint,cases:[[input,output],[test,expected],edgeCases[t.challenge]]}
}
