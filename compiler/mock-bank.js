'use strict';
// Public samples and private judge fixtures are kept separate from the practice runner.
// Set numbers are stable so existing attempts keep their question and feedback references.
const papers = [
 [
  {
   title:'The electricity counter',
   prompt:'A customer submits one meter reading in units. Charge 2 per unit for the first 100 units, 3 for the next 200, and 5 for every unit after 300. Add a fixed fee of 40, even for zero usage. Read one integer from −1000 to 1000000000. Print the total bill as an integer, or INVALID for a negative reading.',
   sample:['150','390'],
   tests:[
    ['-8','INVALID','Validate negative readings before billing.'],
    ['0','40','Include the fixed fee even when usage is zero.'],
    ['100','240','Check the first slab boundary.'],
    ['301','845','Charge only the excess units at the highest rate.'],
    ['1000000000','4999999340','Use 64-bit arithmetic before multiplying.']
   ]
  },
  {
   title:'Dispatch window',
   prompt:'A courier logs the net parcel change each hour. Find the consecutive block of exactly k hours with the greatest total change. Read n and k, then n integers. Print the maximum sum and the 1-based starting hour, separated by a space. Choose the earliest start on ties. 1 ≤ k ≤ n ≤ 100000. Changes range from −10⁹ to 10⁹.',
   sample:['6 3\n2 -1 4 5 -3 2','8 2'],
   tests:[
    ['1 1\n-7','-7 1','Initialise the best window from real data.'],
    ['5 2\n-8 -2 -1 -6 -4','-3 2','Check windows with only negative numbers.'],
    ['6 2\n4 1 0 2 3 2','5 1','Keep the earliest start when sums tie.'],
    ['4 4\n1000000000 1000000000 1000000000 -1','2999999999 1','Use a 64-bit sum for a full-length window.'],
    [()=> '100000 50000\n'+'0 '.repeat(99999)+'1','1 50001','Include the final window and update the sum in constant time.']
   ]
  }
 ],
 [
  {
   title:'Batch label audit',
   prompt:'A warehouse label contains letters, spaces and decimal digits. Every maximal run of digits is a batch number. Ignore a run if it contains 9. Print the largest remaining number without leading zeroes or NONE if no number qualifies. Read the entire line, up to 100000 characters. Each run contains at most 18 digits.',
   sample:['BX012 and B490 A44','44'],
   tests:[
    ['alpha beta','NONE','Handle a line without numbers.'],
    ['999x19 912','NONE','Discard the whole run when it contains 9.'],
    ['AB000X0900','0','A valid zero differs from no match.'],
    ['abc16a1 12b0045','45','Flush the last number at end of line.'],
    ['123456788888888888 8888','123456788888888888','Compare numeric values with 64-bit storage.']
   ]
  },
  {
   title:'Duplicate transfer alerts',
   prompt:'Read n bank transfers in chronological order. Each of the next n lines contains a case-sensitive account ID, a positive integer amount and a timestamp in seconds. Count transfers that have an earlier record for the same account and amount at most 60 seconds ago. Count a transfer only once, even with several matches. Equal timestamps are allowed. n ≤ 100000. IDs have no spaces. Amounts and timestamps fit in signed 32 bits.',
   sample:['4\nA 10 5\nA 11 10\nA 10 65\nB 10 65','1'],
   tests:[
    ['1\nU 7 0','0','Treat a missing record separately from time zero.'],
    ['3\nA 1 12\nA 1 72\nA 1 133','1','Include exactly 60 seconds but exclude 61.'],
    ['4\nA 8 1\na 8 1\nA 9 2\nB 8 2','0','Group by both case-sensitive account and amount.'],
    ['4\nA 2 10\nA 2 10\nA 2 11\nA 2 11','3','Count each flagged record once.'],
    ['5\nP 77 0\nP 77 90\nB 1 95\nP 77 149\nP 77 200','2','Always refresh the last timestamp, including after a match.']
   ]
  }
 ],
 [
  {
   title:'Factory access log',
   prompt:'A sensor reports consecutive uppercase zone codes. Compress each consecutive run as its letter followed by the decimal run length, including runs of one. Read one nonempty uppercase word of at most 100000 letters and print the encoded string without spaces.',
   sample:['AAABBCA','A3B2C1A1'],
   tests:[
    ['Z','Z1','Handle a single observation.'],
    ['ABAB','A1B1A1B1','Only combine adjacent identical codes.'],
    ['AAAAAAAAAAAA','A12','Write counts as full decimal numbers.'],
    ['YXXYYY','Y1X2Y3','Flush the last run.'],
    [()=> 'X'.repeat(100000),'X100000','Avoid fixed-size buffers for long runs.']
   ]
  },
  {
   title:'Load balancing point',
   prompt:'A line of stations records positive or negative energy changes. Find the first station whose total change strictly to its left equals the total strictly to its right. An empty side totals zero. Read n followed by n integers. Print its 1-based position or −1 if there is none. n is between 1 and 100000. Each absolute value is at most 10⁹.',
   sample:['5\n1 3 8 2 2','3'],
   tests:[
    ['1\n15','1','Both sides can be empty.'],
    ['4\n1 2 3 4','-1','Handle the absence of a balancing point.'],
    ['4\n0 0 0 0','1','Return the first valid station.'],
    ['5\n-2 5 -1 -2 6','5','Consider negative values and the last station.'],
    [()=> '100000\n'+'1 '.repeat(49999)+'0 '+'1 '.repeat(49999)+'0','50000','Use a running left sum and subtract the current value from the right.']
   ]
  }
 ],
 [
  {
   title:'Exam room pairs',
   prompt:'A teacher needs one left-handed and one right-handed desk of the same size per pair. Read n and then n tokens such as 10L or 7R. Each token contains a positive size up to 1000 followed by L or R. Print the maximum number of pairs. A desk may be used once. 1 ≤ n ≤ 100000.',
   sample:['5\n7L 7R 7L 10R 10L','2'],
   tests:[
    ['1\n5L','0','A single desk cannot make a pair.'],
    ['4\n2L 2L 2L 2R','1','Use the smaller count on each side.'],
    ['4\n10R 1L 1R 10L','2','Read every digit of the size.'],
    ['4\n6L 6L 3R 3R','0','Never match different sizes.'],
    ['7\n8R 8R 4L 4R 8L 8L 8R','3','Sum pairs across all sizes.']
   ]
  },
  {
   title:'Zero-balance periods',
   prompt:'An accountant needs the number of nonempty consecutive periods with net balance zero. Read n followed by n daily changes between −10⁹ and 10⁹. Print the number of qualifying periods. Count overlapping periods separately. 1 ≤ n ≤ 100000.',
   sample:['4\n2 -2 3 -3','3'],
   tests:[
    ['1\n0','1','Include the empty prefix when counting periods.'],
    ['3\n2 4 7','0','A period must be nonempty.'],
    ['5\n1 -1 1 -1 1','6','Count every earlier occurrence of each prefix sum.'],
    ['6\n5 -2 3 1 -4 2','2','Look for periods beginning after the first position.'],
    [()=> '100000\n'+'0 '.repeat(99999)+'0','5000050000','Use 64-bit counters and a frequency map.']
   ]
  }
 ],
 [
  {
   title:'Ticket digit filter',
   prompt:'A ticket is accepted if it is prime and the sum of its digits is prime. Read positive integers L and R with L ≤ R ≤ 1000000. Print the count of accepted numbers in the inclusive range.',
   sample:['10 25','2'],
   tests:[
    ['1 1','0','One is not a prime number.'],
    ['2 7','4','Check both endpoints.'],
    ['11 11','1','Test a range containing a single candidate.'],
    ['20 30','2','Test the digit sum as well as the ticket itself.'],
    ['90 110','1','Recompute the digit sum for each candidate.']
   ]
  },
  {
   title:'Emergency shuttle',
   prompt:'A shuttle carries at most two people per trip. Their combined weight must not exceed the limit. Read n and the weight limit followed by n positive passenger weights, each within the limit. Print the minimum number of trips. 1 ≤ n ≤ 100000. The limit is at most 10⁹.',
   sample:['4 10\n2 8 7 3','2'],
   tests:[
    ['1 10\n10','1','Count a passenger travelling alone.'],
    ['4 8\n5 5 5 5','4','Never exceed the weight limit.'],
    ['5 5\n1 2 3 4 5','3','Allow a pair exactly at capacity.'],
    ['6 10\n6 5 4 3 7 5','3','Sort first and compare the lightest with the heaviest.'],
    ['7 100\n20 50 80 90 99 10 30','4','Check the middle passenger for odd group sizes.']
   ]
  }
 ],
 [
  {
   title:'Temperature report',
   prompt:'Read rows and columns followed by a rectangular grid of integer readings. Report the 1-based row with the largest sum and that sum, separated by a space. Choose the earliest row on ties. Each dimension is between 1 and 500. Readings lie between −10⁹ and 10⁹.',
   sample:['2 3\n1 2 3\n4 3 2','2 9'],
   tests:[
    ['1 1\n-1','1 -1','Start with an actual row sum.'],
    ['3 2\n-9 -1\n-2 -2\n-7 -3','2 -4','Handle entirely negative grids.'],
    ['2 2\n1 3\n3 1','1 4','Keep the first maximum.'],
    ['4 1\n1\n3\n2\n9','4 9','Use the row count independently of the column count.'],
    ['1 3\n1000000000 1000000000 1000000000','1 3000000000','Accumulate into a 64-bit integer.']
   ]
  },
  {
   title:'Longest unique route',
   prompt:'A delivery route is recorded as a nonempty string of case-sensitive English letters and digits, one symbol per stop. Read one word of up to 100000 symbols. Print the length of the longest contiguous stretch that visits no symbol twice.',
   sample:['abcaef','5'],
   tests:[
    ['Z','1','Initialise a one-stop route correctly.'],
    ['aaaaaa','1','Shrink the window when a stop repeats.'],
    ['aAbB1','5','Uppercase and lowercase stops are different.'],
    ['abba','2','Never move the left boundary backwards.'],
    [()=> 'x'.repeat(99990)+'0123456789','11','Check the longest stretch at the end of the route.']
   ]
  }
 ]
];
