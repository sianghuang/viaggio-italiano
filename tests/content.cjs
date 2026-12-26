const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const source=name=>fs.readFileSync('dist/'+name+'.js','utf8');
const app=source('app');
const {words,lessons,conversations,audioClips,shuffle}=vm.runInNewContext([
  source('lessons'),source('voice'),app.slice(app.indexOf('function shuffle'),app.indexOf('let deck=')),
  '({words,lessons,conversations,audioClips,shuffle})'
].join('\n'));
const targets=new Set(['Buongiorno! Un caffè, per favore.']);
assert.equal(words.length,32);
assert.equal(new Set(words.map(w=>w.it)).size,32);
for(const w of words){
  assert(w.stress>=1&&w.stress<=w.split.length&&w.topic&&w.note&&w.translation&&w.zh);
  for(const part of w.split)targets.add('syllable:'+part.toLowerCase());
  targets.add(w.it);targets.add(w.example);
}
for(const [,patterns] of lessons){
  assert.equal(patterns.length,3);
  for(const [lead,,,examples] of patterns){
    assert.equal(examples.length,3);
    for(const [tail,zh] of examples){assert(zh);targets.add(lead+' '+tail);}
  }
}
assert.equal(conversations.length,32);
for(const line of conversations){
  assert(line.topic&&line.label&&line.zh);
  targets.add(line.it);
  for(const part of line.parts)targets.add(part.replace(/[,.!?]/g,''));
}
for(const target of targets){
  assert(Object.hasOwn(audioClips,target),target);
  const audio=Buffer.from(audioClips[target],'base64');
  assert(audio.length>600&&audio.toString('ascii',0,3)==='ID3',target);
}
assert.equal(Object.keys(audioClips).length,targets.size);
for(let i=0;i<100;i++){
  const a=shuffle(words,words[0]);
  assert.equal(new Set(a).size,words.length);
  assert.notEqual(a[0],words[0]);
}
console.log('OK',words.length,'words,',lessons.length*3,'patterns,',conversations.length,'phrases,',targets.size,'audio files');
