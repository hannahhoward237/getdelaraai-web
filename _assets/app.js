const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const dialog = $('dialog'), content = $('#content'), results = $('#results');
const examples = [
  ['Maya & Oliver','Wedding Registry','Linen napkins','Ceramic salad bowl','Brass candlesticks'],
  ['James & Sofia','Wedding Registry','Pasta maker','Oak serving board','Glass pitcher'],
  ['Baby Harper','Baby Registry','Cotton sleep sack','Muslin cloths','Stroller organizer'],
  ['The Chen Family','Baby Registry','Board books','Diaper tote','Hooded towel'],
  ['Noah’s Birthday','Gift List','Field notebook','Trail map','Canvas backpack'],
  ['Ava’s Graduation','Gift List','Travel mug','Laptop sleeve','City bike helmet'],
  ['Priya’s New Home','Gift List','Pepper mill','Linen tea towels','Table lamp'],
  ['Maple Street Pantry','Giving List','Canned beans','Rice','Cooking oil'],
  ['River Park School','Giving List','Sketch pads','Watercolor sets','Paintbrushes'],
  ['Sam & Alex','Wedding Registry','Coffee grinder','Serving tray','Picnic blanket']
].map(([name,type,...items])=>({name,type,items,example:true}));
let lists = [];
try { lists = JSON.parse(localStorage.getItem('delaraLists')) || []; } catch {}
function save(){
  try { localStorage.setItem('delaraLists', JSON.stringify(lists)); }
  catch { alert('Browser storage unavailable. Copy your lists before leaving this page.'); }
}
function element(tag,text,parent=content){
  const node=document.createElement(tag);
  node.textContent=text;
  parent.append(node);
  return node;
}
function button(text,action,style='pill',parent=content){
  const node=element('button',text,parent);
  node.className=style;
  node.onclick=action;
  return node;
}
function openPanel(title){
  content.replaceChildren();
  element('h2',title).id='modalTitle';
  if(!dialog.open) dialog.showModal();
  $('.close').focus();
}
$('.close').onclick=()=>dialog.close();
function entry(label,action,title){
  const form=element('form','');
  const input=element('input','',element('label',label,form));
  input.required=true;
  input.maxLength=500;
  input.pattern='.*\\S.*';
  element('button',title,form).className='pill';
  form.onsubmit=e=>{e.preventDefault();action(input.value.trim())};
  input.focus();
}
function create(type,gift){
  openPanel('Create a '+type);
  element('p','Saved in this browser only. You can copy your list to share it.');
  entry('List name',name=>{
    const list={type,name,items:gift?[gift]:[]};
    lists.unshift(list);
    save();
    view(list);
  },'Create list');
}
function choose(list,action,parent=content){
  const node=button(list.name,action,'choice',parent);
  element('small',(list.example?'Example':'On this device')+' · '+list.type,node);
}
function myLists(gift){
  openPanel(gift?'Save '+gift:'My Lists');
  if(!lists.length) element('p','Create your first list on this device.');
  lists.forEach(list=>choose(list,()=>{
    if(gift && !list.items.includes(gift)){list.items.push(gift);save()}
    view(list);
  }));
  button('Create a new list',()=>create('Gift List',gift));
}
function view(list){
  openPanel(list.name);
  element('p',(list.example?'Example · ':'')+list.type);
  const ul=element('ul','');
  list.items.forEach((item,i)=>{
    const row=element('li',item,ul);
    if(!list.example){
      const remove=button(' ×',()=>{list.items.splice(i,1);save();view(list)},'',row);
      remove.setAttribute('aria-label','Remove '+item);
    }
  });
  if(list.example){
    button('Use these ideas',()=>{const copy={name:list.name+' (copy)',type:list.type,items:[...list.items]};lists.unshift(copy);save();view(copy)});
    return;
  }
  entry('Gift name, details or store link',value=>{list.items.push(value);save();view(list)},'Add gift');
  button('Copy list',async e=>{
    const node=e.currentTarget;
    const text=[list.name,...list.items].join('\n');
    try{await navigator.clipboard.writeText(text);node.textContent='Copied!'}
    catch{element('textarea',text).select();node.textContent='Copy selected text'}
  },'secondary');
  button('My Lists',()=>myLists(),'secondary');
  button('Delete list',()=>{
    if(confirm('Delete this list and all its gifts?')){lists.splice(lists.indexOf(list),1);save();myLists()}
  },'secondary');
}
all('[data-new]').forEach(b=>b.onclick=()=>create(b.dataset.new));
all('[data-lists]').forEach(b=>b.onclick=()=>myLists());
function menu(show){
  $('#links').classList.toggle('show',show);
  $('#menu').setAttribute('aria-expanded',show);
}
$('#menu').onclick=()=>menu(!$('#links').classList.contains('show'));
function dismiss(){
  menu(false);
  $('nav details').open=false;
  if(results)results.hidden=true;
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss()});
document.addEventListener('click',e=>{
  if(!e.target.closest('#lookup') && results)results.hidden=true;
  if(!e.target.closest('nav summary,#menu')){menu(false);$('nav details').open=false}
});
if(results){
  const query=$('#query');
  function search(){
    const term=query.value.trim().toLowerCase();
    results.replaceChildren();
    results.hidden=false;
    const matches=[...lists,...examples].filter(l=>(l.name+' '+l.type).toLowerCase().includes(term));
    if(!matches.length)element('p','No lists found. Try a name like Maya or a category like Baby.',results);
    matches.forEach(l=>choose(l,()=>{results.hidden=true;view(l)},results));
    results.scrollTop=0;
  }
  query.oninput=query.onfocus=search;
  $('#lookup form').onsubmit=e=>{e.preventDefault();search()};
  $('.find').onclick=()=>query.focus();
  if(location.hash==='#lookup')query.focus();
}
const collections=[
  [['wedding','Champagne flutes',42],['home','Oak serving board',54],['gift','Linen dinner napkins',32]],
  [['baby','Soft cotton bear',18],['gift','Muslin blanket set',36],['home','Nursery night light',24]],
  [['home','Porcelain house lantern',28],['gift','Kitchen starter box',65],['wedding','Stemless glasses',38]],
  [['mail','Letter writing kit',16],['gift','Art supply box',34],['baby','Pocket teddy',12]]
];
const tabs=all('[role=tab]');
function selectTab(i){
  tabs.forEach((t,j)=>{t.setAttribute('aria-selected',i===j);t.tabIndex=i===j?0:-1});
  const panel=$('#panel');
  panel.replaceChildren();
  panel.setAttribute('aria-labelledby',tabs[i].id);
  collections[i].forEach(([icon,name,price])=>{
    const card=element('article','',panel);
    const image=element('img','',card);
    image.src='./_assets/'+icon+'.svg';image.alt='';
    element('h3',name,card);
    element('p','About $'+price,card);
    button('+ Save to list',()=>myLists(name),'',card);
  });
}
tabs.forEach((t,i)=>{
  t.onclick=()=>selectTab(i);
  t.onkeydown=e=>{
    if(['ArrowRight','ArrowLeft'].includes(e.key)){
      const j=(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
      selectTab(j);tabs[j].focus();
    }
  };
});
if(tabs.length)selectTab(0);
const budget=$('#budget form');
if(budget){
  const [total,people]=all('#budget input');
  budget.oninput=()=>{
    $('output').textContent=budget.checkValidity()?'$'+(Math.ceil(Math.round(total.value*100)/people.value)/100).toFixed(2)+' per person':'Enter a valid cost and headcount.';
  };
  budget.onsubmit=e=>e.preventDefault();
  budget.oninput();
}
all('#faq details').forEach(item=>item.ontoggle=()=>{
  if(item.open)all('#faq details[open]').forEach(other=>{if(item!==other)other.open=false});
});
