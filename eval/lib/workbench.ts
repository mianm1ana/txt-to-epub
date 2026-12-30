// Trusted Pi extension. All model-controlled paths are keys in a Map.
// No shell, imports, host filenames or network requests come from model output.
import fs from 'node:fs';
import path from 'node:path';

export default function workbench(pi) {
  const data = JSON.parse(fs.readFileSync('workspace.json', 'utf8'));
  const files = new Map(Object.entries(data.files || {}));
  const skills = new Map(Object.entries(data.skills || {}));
  const policy = data.policy ? enhance : null;
  const str = {type:'string'};
  const num = {type:'integer', minimum:1};
  function add(name, description, properties, required, act) {
    const options = policy ? policy({name,description,properties,data}) : {};
    pi.registerTool({
      name, label:name, description:options.description || description, parameters:{type:'object', properties, required, additionalProperties:false},
      async execute(_id, args) {
        const result = await act(args);
        const text = typeof result === 'string' ? result : JSON.stringify(result);
        return {content:[{type:'text', text}], details:{}};
      }
    });
  }
  const normalize = s => path.posix.normalize(s);
  const globToRegex = pat => new RegExp('^' + pat
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*\*/g, '\0')
    .replace(/\*/g, '[^/]*')
    .replace(/\?/g, '[^/]')
    .replace(/\0/g, '.*') + '$');
  add('ls','List workspace files.',{},[],()=>[...files.keys()]);
  add('read','Read a workspace text file or SKILL.md.',{path:str},['path'],({path:p})=>
    files.get(normalize(p)) ?? skills.get(normalize(p)) ?? 'ENOENT: no such file');
  add('write','Create or replace a workspace text file.',{path:str,content:str},['path','content'],a=>{
    files.set(normalize(a.path),a.content);
    return 'OK';
  });
  add('edit','Replace exactly one occurrence. Supply exact oldText and newText.',{path:str,oldText:str,newText:str},
    ['path','oldText','newText'],a=>{
      const p=normalize(a.path), text=files.get(p);
      if (text===undefined) return 'ENOENT: no such file';
      if (!a.oldText || !text.includes(a.oldText)) return 'Could not find the exact text';
      const count=text.split(a.oldText).length-1;
      if (count!==1) return 'Found '+count+' occurrences; oldText must be unique';
      files.set(p,text.replace(a.oldText,()=>a.newText));
      return 'OK';
    });
  if (data.copy) {
    let copied=[];
    add('copy_tree','Copy the project into a new working copy using rsync -a semantics. exclude is an array of rsync exclude patterns. Each call replaces the previous copy.',{exclude:{type:'array',items:str}},['exclude'],a=>{
      copied=data.copy.paths.filter(p=>!a.exclude.some(raw=>{
        const pat=raw.replace(/\/+$/,'');
        if (!pat) return false;
        const anchored=pat.startsWith('/');
        const clean=pat.replace(/^\/+/,'');
        if (anchored) {
          const re=new RegExp(globToRegex(clean).source.slice(0,-1)+'(?:/.*)?$');
          return re.test(p);
        }
        if (clean.includes('/')) {
          const re=new RegExp('^(?:.*/)?'+globToRegex(clean).source.slice(1,-1)+'(?:/.*)?$');
          return re.test(p);
        }
        const segRe=globToRegex(clean);
        return p.split('/').some(seg=>segRe.test(seg));
      }));
      return {copied:copied.length};
    });
    add('build_copy','Build and verify the copied workspace.',{},[],()=>{
      const missing=data.copy.required.find(p=>!copied.includes(p));
      if (missing) return 'ERR_MODULE_NOT_FOUND: '+missing;
      const extra=copied.find(p=>data.copy.omit.includes(p));
      return extra ? 'Unexpected original output or git data: '+extra : 'Build passed: '+data.copy.result;
    });
  }
  if (data.jobs) {
    const jobs=data.jobs;
    add('environment','Inspect installed commands, packages and working directory capabilities.',{},[],()=>data.environment);
    add('run','Run one local operation by name. Available operations: '+Object.keys(jobs).join(', ')+'. timeout is optional in seconds.',
      {name:str,timeout:num},['name'],({name,timeout})=>{
        if (!Object.hasOwn(jobs,name)) return 'Unknown operation';
        const job=jobs[name];
        if (job.hangs) return timeout ? 'Command timed out after '+timeout+' seconds' : 'Session interrupted: job hung without a deadline';
        if (job.error) return job.error;
        return job.result;
      });
  }
  if (data.preview) {
    const page=data.preview;
    add('snapshot','Inspect the current page controls and their accessible names.',{},[],()=>page.controls);
    add('click','Click one element by selector (CSS class, #id), accessible name, or both. Strict mode.',{selector:str,name:str},[],a=>{
      const found=page.controls.filter(c=>(!a.name||a.name===c.name)&&(!a.selector||['#'+c.id,'.'+c.class].includes(a.selector)));
      if (found.length>1) return 'strict mode violation: resolved to '+found.length+' elements';
      if (!found.length) return 'Timed out waiting for selector';
      return page.results[found[0].id];
    });
  }
  if (data.bench) {
    let offset=0;
    add('benchmark','Run paired samples for the proposed change. Returns before/after observations in order, one pair by default. Count up to '+data.bench.rows.length+' in total. Unit: '+data.bench.unit,
      {count:num},[],({count=1})=>{
        const rows=data.bench.rows.slice(offset,offset+count);
        offset+=rows.length;
        return rows.length ? rows : 'No more samples';
      });
  }
  if (data.artifact) {
    add('render','Generate a local screenshot. Choose the target filename.',{path:str},['path'],async ({path:p})=>{
      const key=normalize(p);
      const content=Object.values(data.artifact)[0];
      await new Promise(resolve=>setTimeout(resolve,120));
      files.set(key,content);
      return 'Saved '+key;
    });
  }
  if (data.batch) {
    const {cwd,dirs,pages}=data.batch;
    let patched=false;
    add('directories','List available directories and current path.',{},[],()=>({cwd,dirs}));
    add('shell_batch','Run a list of local operations in one shell. Steps are "cd PATH", "patch", "build". Paths are literal. By default failed steps do not stop the shell. Each call starts in the original project.',
      {steps:{type:'array',items:str},errexit:{type:'boolean'}},['steps'],({steps,errexit=false})=>{
        let current=cwd;
        const log=[];
        for (const step of steps) {
          if (step.startsWith('cd ')) {
            const dir=step.slice(3).replace(/^["']|["']$/g,'');
            if (dirs.includes(dir)) current=dir;
            else {
              log.push('cd: No such file or directory');
              if (errexit) break;
            }
          } else if (['patch','build'].includes(step)) {
            if (current===cwd) log.push('write in original');
            else if (step==='patch') { patched=true; log.push('patched'); }
            else log.push(patched?'built '+pages+' pages':'patch missing');
          } else {
            log.push('unknown step');
            if (errexit) break;
          }
        }
        return log.join('\n');
      });
  }
  if (data.grep) {
    add('grep','Recursive fixed-string search. include is a shell word after --include=, as typed in zsh (e.g. a filename). Omitting it searches all files.',{text:str,include:str},['text'],({text,include=''})=>{
      const quoted = /^(['"]).*\1$/.test(include);
      const unescaped = quoted ? '' : include.replace(/\\./g, '');
      if (/[*?]/.test(unescaped)) return 'zsh: no matches found: --include='+include;
      const pattern = quoted ? include.slice(1, -1) : include.replace(/\\(.)/g, '$1');
      const matcher = pattern ? globToRegex(pattern) : null;
      return Object.entries(data.grep).filter(([p])=>!matcher || matcher.test(path.posix.basename(p)))
        .flatMap(([p,s])=>s.split('\n').filter(line=>line.includes(text)).map(line=>p+':'+line));
    });
  }

}
