'use strict';

// Persist only named categories for graded cases. Never keep the hidden
// input, program output, stderr or an exit code that might encode test data.
const debugGuide={
 zero:['Division by zero','An integer division or remainder used a zero divisor.','Check the denominator before / or %. Decide what the problem requires when it is zero.'],
 memory:['Invalid memory access','The program tried to access memory outside its available range.','Check that each index is at least 0 and below the container size. Allocate space before writing.'],
 stack:['Stack exhausted','The call stack ran out of space.','Check the recursion base case and that each call gets closer to it. Move large local arrays into a vector.'],
 overflow:['Integer overflow','An arithmetic operation exceeded its representable range.','Check the operand types before calculating. Use 1LL * a * b to widen the multiplication itself.'],
 exit:['Nonzero exit','The program finished with a failure status.','Look at return values from main and calls to exit. Print the answer to stdout and return 0 on success.'],
 trap:['Execution stopped','The browser runtime stopped the program before it completed.','Check assertions, empty containers and invalid iterator access. Reproduce with a small input before adding more cases.'],
 runtime:['Runtime error','The program compiled but stopped during execution.','Check array bounds, divisors and recursion depth. Try the smallest valid input.'],
 timeout:['Time limit','A case took more than three seconds.','Check whether each loop advances. Estimate the iteration count for the maximum input size and look for repeated scans.'],
 outputLimit:['Output limit','The program exceeded the 64 KiB output budget for one case.','Remove debug printing and check the stopping condition of output loops.'],
 empty:['Missing output','The program printed no answer where one was expected.','Check early returns and branches without a print statement. Send the answer to cout, not cerr.'],
 extra:['Extra output','The answer contains more values than expected.','Remove prompts and intermediate values. Check whether an output statement is inside the wrong loop.'],
 short:['Incomplete output','The answer contains fewer values than expected.','Check the loop endpoint, missing branches and whether the last group is printed.'],
 format:['Whitespace mismatch','The values match, but spacing or line breaks differ.','Use the required separator between values. Check leading spaces and blank lines. Trailing whitespace at the end is ignored.'],
 letterCase:['Capitalisation mismatch','The answer differs in uppercase or lowercase letters.','Match the exact spelling and capitalisation in the problem statement.'],
 numeric:['Numeric mismatch','A number differs from the expected answer.','Check integer division, rounding, off-by-one errors and the size of intermediate values.'],
 value:['Wrong answer','The program finished, but a value did not match.','Trace a small example by hand. Compare the input order, branching and final output with the statement.']
};
function validDebug(r){
 const known=k=>typeof k==='string'&&Object.hasOwn(debugGuide,k);
 return (r.causes===undefined||Array.isArray(r.causes)&&r.causes.length<=5&&r.causes.every(known))&&
  (r.caseCauses===undefined||Array.isArray(r.caseCauses)&&r.caseCauses.length===5&&
   r.caseCauses.every((k,i)=>r.verdicts?.[i]==='Passed'?k===null:known(k)))
}
function runtimeCause(message){
 if(/64 KiB|output exceeded/i.test(message))return 'outputLimit';
 if(/divide by zero|division by zero|remainder by zero/i.test(message))return 'zero';
 if(/call stack|stack overflow/i.test(message))return 'stack';
 if(/memory access|out of bounds|out of memory/i.test(message))return 'memory';
 if(/integer overflow|divide result unrepresentable/i.test(message))return 'overflow';
 if(/exited with code/i.test(message))return 'exit';
 if(/unreachable|abort/i.test(message))return 'trap';
 return 'runtime'
}
function compareOutput(expected,actual){
 const want=normalizeOutput(expected),got=normalizeOutput(actual);
 if(want===got)return null;
 const words=s=>s.match(/\S+/g)||[];
 const a=words(want),b=words(got);
 let i=0;
 while(i<a.length&&a[i]===b[i])i++;
 const number=v=>/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(v);
 const kind=!b.length&&a.length?'empty':b.length>a.length?'extra':b.length<a.length?'short':
  i===a.length?'format':want.toLowerCase()===got.toLowerCase()?'letterCase':
  number(a[i])&&number(b[i])?'numeric':'value';
 let j=0;
 while(j<want.length&&want[j]===got[j])j++;
 const before=got.slice(0,j).split('\n');
 const symbol=s=>s===undefined?'end of output':s===' '?'space':s==='\n'?'line break':s==='\t'?'tab':JSON.stringify(s);
 return {kind,line:before.length,column:before.at(-1).length+1,expected:symbol(want[j]),actual:symbol(got[j])}
}

// Clang may report a cascade from one syntax mistake. Present the first
// actionable error, leaving the complete diagnostic expandable.
function compileIssue(log){
 const match=log.match(/(?:^|\n)(?:[^\n]*\/)?main\.cpp:(\d+):(\d+): (?:fatal )?error: ([^\n]+)/);
 const message=match?.[3]||log.match(/(?:fatal )?error: ([^\n]+)/)?.[1]||log.split('\n')[0];
 const rules=[
  [/expected ';'/,'Missing semicolon','The compiler expected the statement to end here.','Check this line and the line above it. Add a semicolon after the declaration or expression.'],
  [/undeclared identifier|not declared in this scope/,'Unknown name','The compiler cannot find a declaration for this name here.','Check spelling, case and scope. Declare the name before use. Standard library names such as cout need the correct header and std:: prefix.'],
  [/file not found|no such file/i,'Header not found','Clang could not load an included file.','Check the spelling of the header. Use standard C++17 headers such as <iostream>, <vector> or <algorithm>.'],
  [/expected '[})\]]'|unmatched/,'Unclosed delimiter','A bracket, parenthesis or brace is missing or misplaced.','Pair each opening delimiter with its closing one. Check the block before the highlighted position.'],
  [/missing terminating|unterminated/i,'Unclosed text','A quote or comment is still open.','Close strings with double quotes and single characters with single quotes. Escape embedded quotes.'],
  [/redefinition|redeclaration/,'Duplicate declaration','The same name was defined twice in one scope.','Remove the second declaration or assign to the existing variable. Keep only one main function.'],
  [/invalid operands|invalid argument type|no viable overloaded/,'Incompatible operands','This operator cannot be used with the supplied types.','Inspect both operands. Use >> with cin, << with cout, and integer operands with %.'],
  [/no matching function for call to ['"](?:std::)?exit['"]/,'Invalid exit call','C++ exit needs exactly one integer status argument.','Use return 0; to finish main successfully. If you need to terminate the whole program from another function, use std::exit(0) with <cstdlib>.'],
  [/no matching function|too (?:few|many) arguments|no matching constructor/,'Function arguments','No matching call accepts these arguments.','Compare the count, order and types with the function signature. Read the candidate notes below.'],
  [/cannot initialize|no viable conversion|incompatible|cannot convert|assigning to/,'Type mismatch','The expression and its destination have incompatible types.','Compare the declared types. Convert text and numbers explicitly and check the function return type.'],
  [/no member named|not a member/,'Unknown member','The type or namespace does not expose that name here.','Check the object type, member spelling and required header. For a vector, use size() for its length.'],
  [/unknown type name|does not name a type/,'Unknown type','This type is unavailable at the declaration.','Check the header, spelling and namespace. Declare custom types before using them.'],
  [/expected expression|expected unqualified-id/,'Incomplete expression','The compiler expected a value or name at this position.','Look for a missing operand, an extra comma or an unmatched quote on the previous line.'],
  [/undefined symbol|undefined reference/,'Missing definition','The linker could not find a required function or variable.','Provide the matching function body and verify that the program has one int main() entry point.']
 ];
 const [,title,why,fix]=rules.find(([rule])=>rule.test(message))||
  [null,'Compilation failed','Clang could not build the program.','Start with the first error below. Check the preceding statement, then compile again before fixing later errors.'];
 return {title,why,fix,message,line:Number(match?.[1])||0,column:Number(match?.[2])||0}
}
function debugPatterns(result){
 const tips=[];
 if(result.diagnostic){
  const {title,fix}=compileIssue(result.diagnostic);
  if(title!=='Compilation failed')tips.push([title,fix])
 }
 for(const kind of result.causes||[]){
  const [title,,fix]=debugGuide[kind];
  if(!result.verdicts.includes(title))tips.push([title,fix])
 }
 return tips
}
function sourceCheck(code,kind){
 const patterns={
  zero:[[/[/%]\s*(?![/*=])(?:[a-zA-Z_(0-9])/,'Check the divisor in this expression.']],
  memory:[[/\[[^\]]+\]|\.at\s*\(|\.(?:front|back)\s*\(/,'Verify this access against the actual container size.']],
  exit:[[/\b(?:return\s+[1-9]|exit\s*\()/,'Check whether this path signals a failure.']],
  timeout:[[/\b(?:while|for)\s*\(/,'Trace this loop for the smallest and largest inputs.']],
  outputLimit:[[/\b(?:cout|printf|cerr)\b/,'Check how many times this statement runs.']],
  empty:[[/\breturn\b/,'Check whether this return skips the output.']]
 };
 const logic=[
  [/\b(?:if|while)\s*\(\s*\w+\s*=(?!=)/,'This condition assigns a value. Use == if you intended to compare.'],
  [/\b(?:if|for|while)\s*\([^)]*\)\s*;/,'Check the semicolon here. It creates an empty statement.'],
  [/<=\s*\w+\.(?:size|length)\s*\(/,'For zero-based indexing, the container size itself is past the last element.'],
  [/\b(?:int|long)\s+\w+\s*=\s*\w+\s*\*/,'Check whether the product needs 64-bit arithmetic. Widen an operand before multiplication.'],
  [/\/\s*(?:[a-zA-Z_(0-9])/,'If both operands are integers, division truncates toward zero. Check the required rounding.']
 ];
 const checks=patterns[kind]||(['numeric','value','short','extra'].includes(kind)?logic:[]);
 if(!checks.length)return null;
 const rows=code.split('\n').map(s=>s.replace(/\/\/.*$/,'').replace(/"(?:\\.|[^"\\])*"/g,''));
 for(const [pattern,tip] of checks){
  const index=rows.findIndex(s=>pattern.test(s));
  if(index>=0)return {line:index+1,tip}
 }
 return null
}
function debugLocation(code,line,column,live){
 const row=code.split('\n')[line-1];
 if(row===undefined||!line)return '';
 const where='Line '+line+(column?' · Column '+column:'');
 const offset=Math.max(0,(column||1)-80);
 const excerpt=(offset?'…':'')+row.slice(offset,offset+200)+(row.length>offset+200?'…':'');
 return `<div class="debug-place"><div class="between actions"><b>${where}</b>
 ${live?button('debug-line:'+line,'Go to line','chip'):''}</div>
 <pre>${esc(excerpt)||'(blank line)'}</pre></div>`
}
function debugCompile(log,code,live=false){
 const issue=compileIssue(log);
 return `<section class="cpp-debug"><h3>${esc(issue.title)}</h3><p>${esc(issue.why)}</p>
 ${debugLocation(code,issue.line,issue.column,live)}
 <p><b>Try this</b> · ${esc(issue.fix)}</p>
 <details><summary>Compiler message</summary><pre>${esc(log)}</pre></details></section>`
}
function debugHint(kind,code,{diff=null,live=false,q=null}={}){
 const [title,why,fix]=debugGuide[kind];
 const check=sourceCheck(code,kind);
 const advice=['numeric','value','short','extra'].includes(kind)?q?.hints?.[0]||q?.advice:'';
 return `<section class="cpp-debug"><h3>${title}</h3><p>${why}</p>
 ${diff?`<p class="debug-diff">First difference in output · Line ${diff.line}, column ${diff.column}<br>Expected <b>${esc(diff.expected)}</b> · Got <b>${esc(diff.actual)}</b></p>`:''}
 ${check?`<small>Possible source · ${esc(check.tip)}</small>${debugLocation(code,check.line,0,live)}`:''}
 <p><b>Try this</b> · ${fix}</p>${advice?`<p>Problem hint · ${esc(advice)}</p>`:''}</section>`
}
function debugResult(q,r,code='',live=false){
 if(r.diagnostic)return debugCompile(r.diagnostic,code,live);
 const kinds=new Set(r.causes||[]);
 const groups={'Runtime error':'runtime','Output format':'format','Wrong answer':'value','Time limit':'timeout','Output limit':'outputLimit'};
 if(!kinds.size)for(const v of r.verdicts)if(groups[v])kinds.add(groups[v]);
 return [...kinds].map(kind=>debugHint(kind,code,{q,live})).join('')
}
document.addEventListener('click',e=>{
 const [act,line]=(e.target.closest('[data-act]')?.dataset.act||'').split(':');
 if(act!=='debug-line')return;
 const editor=$('#cpp-source');if(!editor)return;
 const rows=editor.value.split('\n'),index=Number(line)-1;
 if(rows[index]===undefined)return;
 const first=rows.slice(0,index).reduce((n,s)=>n+s.length+1,0);
 const last=first+rows[index].length;
 editor.closest('.workbench')?.revealEditor?.();
 editor.focus();
 editor.setSelectionRange(first,last);
 editor.scrollTop=Math.max(0,index-3)*parseFloat(getComputedStyle(editor).lineHeight);
 editor.dispatchEvent(new Event('scroll'));
 editor.scrollIntoView({block:'center'})
});
